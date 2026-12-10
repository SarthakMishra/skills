const isAmount = (value) => Number.isSafeInteger(value) && value >= 0;
const isText = (value) => typeof value === 'string' && value.trim().length > 0;

export function time(value) {
  return typeof value === 'string' &&
    /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(value)
    ? Date.parse(value)
    : NaN;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

export function validateResource(resource) {
  const { id, kind, limit, meter, reserve } = resource;
  const dynamic = meter?.type === 'quota' && meter.share && limit === undefined;
  assert(
    ['budget', 'capacity'].includes(kind) &&
      (dynamic || (isAmount(limit) && limit > 0)),
    `${id} needs a positive budget, capacity, or metered quota share`,
  );
  if (reserve !== undefined)
    assert(
      kind === 'budget' && isAmount(reserve) && (dynamic || reserve <= limit),
      `${id} has an invalid verification reserve`,
    );
  if (resource.role === 'agent')
    assert(kind === 'budget' && meter, `${id} needs an agent budget meter`);
  if (!meter) return;
  assert(
    (kind === 'capacity'
      ? meter.type === 'capacity'
      : ['usage', 'quota'].includes(meter.type)) &&
      isText(meter.source) &&
      isAmount(meter.maxAgeSeconds) &&
      meter.maxAgeSeconds > 0,
    `${id} has an invalid meter type, source, or freshness limit`,
  );
  if (meter.external !== undefined)
    assert(
      typeof meter.external === 'boolean',
      `${id}.meter.external must be boolean`,
    );
  if (meter.share !== undefined)
    assert(
      meter.type === 'quota' &&
        ['total', 'remaining'].includes(meter.share?.of) &&
        isAmount(meter.share.basisPoints) &&
        meter.share.basisPoints > 0 &&
        meter.share.basisPoints <= 10000,
      `${id} needs a quota share of total or remaining in basis points (1–10000)`,
    );
}

export function saveMeter(state, event) {
  const data = event.data;
  const resource = state.goal?.data.resources.find(
    ({ id }) => id === data.resource,
  );
  assert(resource?.meter, `No configured meter for ${data.resource}`);
  const policy = resource.meter;
  const at = time(data.observedAt);
  assert(
    Number.isFinite(at) && at <= event.at && data.source === policy.source,
    `${resource.id} needs a non-future observation from ${policy.source}`,
  );
  const previous = state.meters.get(resource.id);
  assert(
    !previous || at > previous.at,
    `${resource.id} meter observation must be newer`,
  );
  assert(
    typeof data.complete === 'boolean' &&
      Array.isArray(data.unresolved) &&
      data.unresolved.every(isText),
    `${resource.id} meter needs completeness and unresolved-resource fields`,
  );
  if (policy.external)
    assert(
      typeof data.enforcement?.verified === 'boolean' &&
        isText(data.enforcement.evidence),
      `${resource.id} meter needs evidence of the independent cutoff`,
    );

  let used = data.used;
  let limit = resource.limit;
  let window;
  let opening;
  if (policy.type === 'capacity') {
    assert(
      isAmount(data.occupied),
      `${resource.id} needs measured capacity outside its reservations`,
    );
    used = data.occupied;
  } else if (policy.type === 'quota') {
    window = data.window;
    assert(
      isText(window?.id) &&
        isAmount(window.remaining) &&
        (window.total === undefined ||
          (isAmount(window.total) && window.total >= window.remaining)) &&
        time(window.resetAt) > at,
      `${resource.id} needs an observable quota window, remaining amount, and reset`,
    );
    if (previous) {
      assert(
        previous.window.id === window.id &&
          previous.window.resetAt === window.resetAt,
        `${resource.id} quota window changed; a new allocation requires a linked, authorized inquiry`,
      );
      assert(
        previous.opening.total === window.total,
        `${resource.id} quota denominator changed`,
      );
    }
    opening = previous?.opening ?? window;
    const share = policy.share;
    if (share) {
      const denominator = opening[share.of];
      assert(
        isAmount(denominator),
        `${resource.id} does not expose the requested ${share.of} quota`,
      );
      const slice = Number(
        (BigInt(denominator) * BigInt(share.basisPoints)) / 10000n,
      );
      limit = Math.min(resource.limit ?? slice, slice);
    }
    used = Math.max(previous?.used ?? 0, opening.remaining - window.remaining);
  } else {
    assert(
      isAmount(used) && used >= (previous?.used ?? 0),
      `${resource.id} cumulative usage cannot go backwards`,
    );
  }

  const liability = data.liability ?? 0;
  assert(
    isAmount(liability),
    `${resource.id} needs a nonnegative unposted-liability bound`,
  );
  const applied = new Map();
  if (policy.type !== 'capacity') {
    assert(
      Array.isArray(data.applied),
      `${resource.id} needs an applied-attempt list`,
    );
    for (const row of data.applied) {
      const check = [...state.checks.values()].find(
        ({ attempt }) => attempt === row.attempt,
      );
      assert(
        check &&
          check.resources[resource.id] > 0 &&
          !applied.has(row.attempt) &&
          isAmount(row.included) &&
          isAmount(row.pending ?? 0) &&
          (!row.settled || (row.pending ?? 0) === 0) &&
          typeof row.settled === 'boolean',
        `${resource.id} meter has an invalid or duplicate attempt`,
      );
      applied.set(row.attempt, row);
    }
    assert(
      [...applied.values()].reduce((sum, row) => sum + row.included, 0) <= used,
      `${resource.id} attributed charges exceed the meter total`,
    );
    for (const [attempt, old] of previous?.applied ?? []) {
      const row = applied.get(attempt);
      assert(
        row && row.included >= old.included && (!old.settled || row.settled),
        `${resource.id} cannot drop or reduce previously accounted usage for ${attempt}`,
      );
    }
  }
  state.meters.set(resource.id, {
    at,
    event,
    used,
    limit,
    liability,
    applied,
    window,
    opening,
  });
}

export function balance(state, resource, now, purpose = 'explore') {
  const checks = [...state.checks.values()].filter(
    (check) => check.resources[resource.id] > 0,
  );
  const reading = state.meters.get(resource.id);
  const { meter } = resource;
  const issues = [];
  if (meter) {
    if (!reading) issues.push('no meter observation');
    else {
      const sample = reading.event.data;
      if (now < reading.at || now - reading.at > meter.maxAgeSeconds * 1000)
        issues.push('meter is stale');
      if (reading.window && now >= Date.parse(reading.window.resetAt))
        issues.push('quota window expired');
      if (!sample.complete) issues.push('incomplete meter inventory');
      if (sample.unresolved.length)
        issues.push(`unresolved resources: ${sample.unresolved.join(', ')}`);
      if (meter.external && !sample.enforcement.verified)
        issues.push('independent cutoff is not verified');
    }
  }
  let held = 0;
  let verification = 0;
  let used = reading?.used ?? 0;
  const isBudget = resource.kind === 'budget';
  for (const check of checks) {
    if (check.status === 'pending') continue;
    const cap = check.resources[resource.id];
    const active = check.status === 'running';
    const row = reading?.applied.get(check.attempt);
    let charge = 0;
    if (isBudget && !meter && !active) {
      charge = check.usage?.[resource.id] ?? cap;
      used += charge;
    }
    let outstanding = 0;
    if (isBudget && meter) {
      const included = row?.included ?? 0;
      const reported = check.usage?.[resource.id] ?? 0;
      const keepCap = active || (check.attempt && !row?.settled);
      const pending = row?.pending ?? 0;
      outstanding = Math.max(
        pending,
        reported - included,
        keepCap ? cap - included : 0,
      );
      charge = included;
      if (active && included + pending > cap)
        issues.push(`${check.id} exceeded its reservation`);
    } else if (active) {
      outstanding = cap;
    }
    if (active && meter?.external) {
      if (!check.dispatch.jobId)
        issues.push(`${check.id} has no executor receipt`);
      if (now >= Date.parse(check.dispatch.deadline))
        issues.push(`${check.id} passed its cutoff without termination`);
    }
    held += outstanding;
    if (check.purpose !== 'explore') verification += outstanding + charge;
  }
  const limit = reading?.limit ?? resource.limit ?? 0;
  const reserve =
    purpose === 'explore'
      ? Math.max(0, (resource.reserve ?? 0) - verification)
      : 0;
  const available =
    Math.min(limit - used, reading?.window?.remaining ?? Infinity) -
    held -
    (reading?.liability ?? 0) -
    reserve;
  return {
    id: resource.id,
    unit: resource.unit,
    limit,
    used,
    held,
    reserve,
    available,
    observedAt: reading?.event.data.observedAt ?? null,
    issues,
  };
}

export function admitResources(state, check, event) {
  for (const resource of state.goal.data.resources) {
    const demand = check.resources[resource.id] ?? 0;
    if (!demand && resource.role !== 'agent') continue;
    const current = balance(state, resource, event.at, check.purpose);
    assert(
      current.issues.length === 0,
      `${resource.id} blocked: ${current.issues.join('; ')}`,
    );
    assert(
      demand <= current.available && (demand > 0 || current.available > 0),
      `${check.id} needs ${demand} ${resource.unit} of ${resource.id}; only ${current.available} available`,
    );
    if (demand && resource.meter?.external)
      assert(
        time(event.data.deadline) > event.at,
        `${check.id} needs a future externally enforced deadline`,
      );
  }
}
