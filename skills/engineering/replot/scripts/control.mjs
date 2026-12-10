import {
  admitResources,
  saveMeter,
  time,
  validateResource,
} from './meters.mjs';

const checkOutcomes = [
  'supported',
  'refuted',
  'inconclusive',
  'invalid',
  'blocked',
  'not-run',
];
const usableOutcomes = new Set(['supported', 'refuted', 'inconclusive']);

function requireThat(condition, message) {
  if (!condition) throw new Error(message);
}

function text(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function fields(record, names, label) {
  for (const name of names)
    requireThat(text(record?.[name]), `${label}.${name} is required`);
}

function id(value) {
  return (
    typeof value === 'string' &&
    /^[A-Za-z][A-Za-z0-9_-]*$/.test(value) &&
    !Object.hasOwn(Object.prototype, value)
  );
}

function rowsById(rows, label) {
  requireThat(
    Array.isArray(rows) && rows.length > 0,
    `${label} must contain at least one row`,
  );
  const index = new Map();
  for (const row of rows) {
    requireThat(
      id(row?.id) && !index.has(row.id),
      `${label} has a missing or duplicate id`,
    );
    index.set(row.id, row);
  }
  return index;
}

function amount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function expectPhase(state, phases) {
  requireThat(
    phases.includes(state.phase),
    `Cannot proceed from ${state.phase}; expected ${phases.join(' or ')}`,
  );
}

function openScope(state, event) {
  expectPhase(state, ['scope']);
  const goal = event.data;
  fields(
    goal,
    ['id', 'objective', 'scope', 'approval', 'baselinePlan'],
    'goal',
  );
  requireThat(id(goal.id), 'goal.id must be a stable identifier');
  requireThat(
    ['decision', 'delivery', 'baseline-only'].includes(goal.mode),
    'Unknown goal mode',
  );
  if (state.goal) {
    requireThat(
      goal.id === state.goal.data.id,
      'A scope revision must keep its inquiry ID',
    );
    requireThat(
      goal.approval !== state.goal.data.approval,
      'A scope revision needs a new approval reference',
    );
    requireThat(
      JSON.stringify(goal.resources) ===
        JSON.stringify(state.goal.data.resources),
      'Changing project limits requires a new linked attempt',
    );
  }
  const requirements = rowsById(goal.requirements, 'goal.requirements');
  for (const requirement of requirements.values()) {
    fields(requirement, ['metric', 'unit'], requirement.id);
    requireThat(
      Array.isArray(requirement.cases) &&
        requirement.cases.length > 0 &&
        requirement.cases.every(id) &&
        new Set(requirement.cases).size === requirement.cases.length,
      `${requirement.id} needs unique required case IDs`,
    );
    const { rule } = requirement;
    if (rule?.operator === 'pass') {
      fields(rule, ['rubric'], `${requirement.id}.rule`);
    } else {
      requireThat(
        ['<', '<=', '>=', '>'].includes(rule?.operator) &&
          Number.isFinite(rule.threshold),
        `${requirement.id} needs a numeric threshold or a pass/fail rubric`,
      );
    }
  }
  for (const resource of rowsById(goal.resources, 'goal.resources').values()) {
    fields(resource, ['unit'], resource.id);
    validateResource(resource);
  }
  state.goal = event;
  state.phase = 'prepare';
}

function prepare(state, event) {
  expectPhase(state, ['prepare']);
  fields(event.data, ['baseline', 'method', 'scoring', 'controls'], 'bench');
  state.bench = event;
  state.comparison = [state.goal.pin, event.pin, ...event.artifacts]
    .map(({ hash }) => hash)
    .join(':');
  state.benchProof = [];
  state.phase = 'setup';
}

function generate(state, event) {
  expectPhase(state, ['explore']);
  const hypotheses = rowsById(event.data.hypotheses, 'hypotheses');
  for (const hypothesis of hypotheses.values()) {
    fields(hypothesis, ['mechanism', 'prediction', 'refuter'], hypothesis.id);
    requireThat(
      !state.hypotheses.has(hypothesis.id),
      `${hypothesis.id} is already registered; use a new ID for the next round`,
    );
    state.hypotheses.add(hypothesis.id);
  }
  const mechanisms = new Set(
    [...hypotheses.values()].map((hypothesis) => hypothesis.mechanism.trim()),
  );
  if (mechanisms.size < 2) fields(event.data, ['breadthReason'], 'generation');
  state.generation = event;
  state.phase = 'register';
}

function register(state, event) {
  expectPhase(state, ['setup', 'register', 'confirm']);
  const plan = event.data;
  const purpose = state.phase === 'register' ? 'explore' : state.phase;
  requireThat(plan.kind === purpose, `Expected a ${purpose} round`);
  requireThat(
    id(plan.id) && !state.roundIds.has(plan.id),
    'Round ID is missing or already used',
  );
  fields(plan, ['rule', 'stop'], 'round');
  if (purpose === 'confirm') {
    fields(plan, ['candidate', 'independence'], 'confirmation');
    requireThat(
      plan.candidate === state.candidate,
      'Confirmation must use the candidate selected at review',
    );
    if (state.goal.data.mode === 'baseline-only')
      requireThat(
        plan.candidate === state.bench.data.baseline,
        'Baseline-only confirmation must use the baseline',
      );
  }
  const checks = rowsById(plan.checks, 'round.checks');
  const hypotheses =
    purpose === 'explore'
      ? new Set(
          state.generation.data.hypotheses.map(
            ({ id: hypothesis }) => hypothesis,
          ),
        )
      : new Set();
  const covered = new Set();
  const resources = rowsById(state.goal.data.resources, 'goal.resources');
  const existing = new Map(
    [...state.checks.values()].map((check) => [check.key, check.id]),
  );
  for (const check of checks.values()) {
    fields(check, ['key', 'owner', 'protocol'], check.id);
    requireThat(
      typeof check.code === 'boolean',
      `${check.id}.code must say whether a reproduction entry is required`,
    );
    requireThat(!state.checks.has(check.id), `${check.id} is already in use`);
    if (purpose === 'explore') {
      requireThat(
        Array.isArray(check.hypotheses) && check.hypotheses.length > 0,
        `${check.id} must name the hypotheses it tests`,
      );
      for (const hypothesis of check.hypotheses) {
        requireThat(
          hypotheses.has(hypothesis),
          `${check.id} references unknown hypothesis ${hypothesis}`,
        );
        covered.add(hypothesis);
      }
    }
    const key = `${state.comparison}:${purpose}:${check.key.trim()}`;
    if (existing.has(key)) {
      requireThat(
        check.repeatOf === existing.get(key) && text(check.repeatReason),
        `${check.id} duplicates ${existing.get(key)}; reuse it or register a justified repeat`,
      );
    }
    existing.set(key, check.id);
    requireThat(
      check.resources &&
        Object.entries(check.resources).some(([, value]) => value > 0),
      `${check.id} needs a resource reservation`,
    );
    for (const [resource, value] of Object.entries(check.resources)) {
      requireThat(
        resources.has(resource) && amount(value),
        `${check.id} has an invalid ${resource} reservation`,
      );
      requireThat(
        resources.get(resource).limit === undefined ||
          value <= resources.get(resource).limit,
        `${check.id} exceeds the ${resource} project limit`,
      );
    }
    if (check.agent === true)
      requireThat(
        Object.entries(check.resources).some(
          ([resource, value]) =>
            value > 0 && resources.get(resource).role === 'agent',
        ),
        `${check.id} must reserve a metered agent budget`,
      );
    state.checks.set(check.id, {
      ...check,
      key,
      purpose,
      comparison: state.comparison,
      status: 'pending',
    });
  }
  if (purpose === 'explore') {
    for (const [hypothesis, reason] of Object.entries(plan.excluded ?? {})) {
      requireThat(
        hypotheses.has(hypothesis) && !covered.has(hypothesis) && text(reason),
        `Invalid exclusion for ${hypothesis}`,
      );
      covered.add(hypothesis);
    }
    requireThat(
      covered.size === hypotheses.size,
      'Each generated hypothesis needs a check or a reason for exclusion',
    );
    if (state.challengePending) {
      requireThat(
        plan.checks.some(({ challenge }) => challenge === true),
        'This round must include the scheduled challenge',
      );
    }
  }
  state.roundIds.add(plan.id);
  state.round = event;
  state.phase = 'run';
}

function roundCheck(state, checkId) {
  expectPhase(state, ['run']);
  requireThat(
    state.round.data.checks.some((check) => check.id === checkId),
    `${checkId} is not in the active round`,
  );
  return state.checks.get(checkId);
}

function start(state, event) {
  const check = roundCheck(state, event.check);
  requireThat(
    check.status === 'pending',
    `${check.id} is already ${check.status}; do not launch it again`,
  );
  fields(event.data, ['harness', 'result'], 'dispatch intent');
  if (event.data.harness !== 'local')
    fields(event.data, ['sessionId'], 'dispatch intent');
  requireThat(
    ![...state.checks.values()].some(
      (entry) => entry.dispatch?.result === event.data.result,
    ),
    'Use a unique result path for every attempt',
  );
  admitResources(state, check, event);
  check.status = 'running';
  check.attempt = `${state.goal.data.id}/${check.id}`;
  check.dispatch = {
    harness: event.data.harness,
    sessionId: event.data.sessionId ?? null,
    result: event.data.result,
    deadline: event.data.deadline ?? null,
  };
}

function dispatch(state, event) {
  const check = roundCheck(state, event.check);
  requireThat(
    check.status === 'running',
    `${check.id} does not have an active reservation`,
  );
  const { workerId, jobId } = event.data;
  if (check.dispatch.deadline) {
    const cutoff = time(event.data.cutoffAt);
    requireThat(
      text(jobId) &&
        text(event.data.enforcement) &&
        Number.isFinite(cutoff) &&
        cutoff <= Date.parse(check.dispatch.deadline),
      'External dispatch needs a job ID and verified cutoff by the admitted deadline',
    );
    check.dispatch.cutoffAt = event.data.cutoffAt;
    check.dispatch.enforcement = event.data.enforcement;
  }
  requireThat(
    text(workerId) || text(jobId),
    'A dispatch receipt needs a worker or executor job ID',
  );
  for (const [key, value] of Object.entries({ workerId, jobId })) {
    if (value === undefined) continue;
    requireThat(
      text(value) && (!check.dispatch[key] || check.dispatch[key] === value),
      `${check.id} already has a different ${key}; recover it before retrying`,
    );
    requireThat(
      ![...state.checks.values()].some(
        (other) =>
          other !== check &&
          other.status === 'running' &&
          other.dispatch?.harness === check.dispatch.harness &&
          other.dispatch[key] === value,
      ),
      `${key} is already attached to another active check`,
    );
    check.dispatch[key] = value;
  }
}

function record(state, event) {
  const check = roundCheck(state, event.check);
  const result = event.data;
  requireThat(checkOutcomes.includes(result.outcome), 'Unknown check outcome');
  fields(result, ['reason'], check.id);
  if (check.status === 'pending') {
    requireThat(
      ['not-run', 'blocked'].includes(result.outcome),
      `${check.id} must be admitted before recording a run`,
    );
    requireThat(
      result.usage === undefined,
      'An unstarted check cannot record resource use',
    );
    check.usage = Object.fromEntries(
      Object.keys(check.resources).map((resource) => [resource, 0]),
    );
  } else {
    requireThat(
      check.status === 'running',
      `${check.id} already has a disposition`,
    );
    requireThat(
      result.outcome !== 'not-run',
      'An admitted check requires a reconciled result',
    );
    requireThat(
      event.stopped === true,
      'Confirm the admitted work has stopped before releasing its reservation',
    );
    requireThat(
      result.attempt === check.attempt,
      `Result must identify attempt ${check.attempt}`,
    );
    if (usableOutcomes.has(result.outcome))
      requireThat(
        event.pin.path === check.dispatch.result,
        'Usable result must be published at the reserved result path',
      );
    const budget = state.goal.data.resources.filter(
      ({ kind, id: resource }) =>
        kind === 'budget' && Object.hasOwn(check.resources, resource),
    );
    for (const [resource, value] of Object.entries(result.usage ?? {})) {
      const definition = state.goal.data.resources.find(
        ({ id: item }) => item === resource,
      );
      requireThat(
        definition?.kind === 'budget' &&
          (amount(value) ||
            (value === null && Object.hasOwn(check.resources, resource))),
        `Invalid actual usage for ${resource}`,
      );
    }
    for (const resource of budget) {
      const value = result.usage?.[resource.id];
      requireThat(
        value === null || amount(value),
        `${check.id} needs actual usage or null for ${resource.id}`,
      );
    }
    check.usage = result.usage;
  }
  if (usableOutcomes.has(result.outcome))
    fields(
      result,
      check.code ? ['evidence', 'reproduction'] : ['evidence'],
      check.id,
    );
  if (result.measurements !== undefined) {
    requireThat(
      Array.isArray(result.measurements),
      `${check.id}.measurements must be a list`,
    );
    for (const { requirement, case: caseId, value } of result.measurements) {
      const definition = state.goal.data.requirements.find(
        ({ id: item }) => item === requirement,
      );
      requireThat(
        definition?.cases.includes(caseId),
        `${check.id} reports an unknown requirement or case`,
      );
      requireThat(
        definition.rule.operator === 'pass'
          ? typeof value === 'boolean'
          : Number.isFinite(value),
        `${check.id} reports an invalid value for ${requirement}/${caseId}`,
      );
    }
  }
  check.status = 'recorded';
  check.result = event;
  if (
    state.round.data.checks.every(
      ({ id: checkId }) => state.checks.get(checkId).status === 'recorded',
    )
  )
    state.phase = 'review';
}

function reconcile(state, event) {
  const check = state.checks.get(event.check);
  requireThat(
    check?.status === 'recorded',
    'Only a stopped, recorded check can be reconciled',
  );
  fields(event.data, ['reason'], 'reconciliation');
  const updates = Object.entries(event.data.usage ?? {});
  requireThat(updates.length > 0, 'No usage to reconcile');
  for (const [resource, value] of updates) {
    requireThat(
      check.usage?.[resource] === null && amount(value),
      `No unknown usage to reconcile for ${resource}`,
    );
    check.usage = { ...check.usage, [resource]: value };
  }
}

function invalidateChecks(state, report) {
  if (report.invalidates === undefined) return;
  requireThat(
    Array.isArray(report.invalidates),
    'invalidates must be a list of check IDs',
  );
  for (const checkId of report.invalidates) {
    const check = state.checks.get(checkId);
    requireThat(
      check?.status === 'recorded',
      `${checkId} is not a recorded check`,
    );
    check.invalidated = true;
  }
}

function decisive(check) {
  return (
    !check.invalidated &&
    ['supported', 'refuted'].includes(check.result.data.outcome)
  );
}

function evidenceStillApplies(state, evidence) {
  return evidence.every(
    (entry) =>
      entry?.action !== 'record' || !state.checks.get(entry.check).invalidated,
  );
}

function reopen(state, event) {
  expectPhase(state, [
    'prepare',
    'setup',
    'explore',
    'register',
    'confirm',
    'finish',
  ]);
  fields(event.data, ['reason', 'evidence', 'affected'], 'reopening');
  const target = event.data.next;
  requireThat(
    ['scope', 'prepare', 'explore'].includes(target),
    'Reopen to scope, prepare, or explore',
  );
  invalidateChecks(state, event.data);
  if (target === 'explore')
    requireThat(
      state.benchProof.length > 0 &&
        evidenceStillApplies(state, state.benchProof),
      'Validate the bench before reopening exploration',
    );
  state.phase = target;
  state.generation = undefined;
  state.candidate = undefined;
  state.confirmation = undefined;
  state.finishEvidence = [];
  state.selectionProof = [];
  state.challengePending = false;
  if (target !== 'explore') state.benchProof = [];
}

function review(state, event) {
  requireThat(
    state.phase === 'review',
    'Account for every registered check before review',
  );
  const { kind, checks } = state.round.data;
  const results = checks.map(({ id: checkId }) => state.checks.get(checkId));
  const report = event.data;
  fields(report, ['reason'], 'review');
  invalidateChecks(state, report);
  const allowed = {
    setup: ['explore', 'confirm', 'prepare', 'scope', 'finish'],
    explore: ['explore', 'confirm', 'prepare', 'scope', 'finish'],
    confirm: ['explore', 'prepare', 'scope', 'finish'],
  };
  requireThat(
    allowed[kind].includes(report.next),
    `Invalid next phase after ${kind}`,
  );
  if (['explore', 'confirm'].includes(report.next))
    requireThat(
      evidenceStillApplies(state, state.benchProof),
      'Reopen the invalidated bench validation',
    );
  if (kind === 'explore') {
    const dispositions = rowsById(report.hypotheses, 'review.hypotheses');
    const generated = state.generation.data.hypotheses;
    requireThat(
      dispositions.size === generated.length &&
        generated.every(({ id: item }) => dispositions.has(item)),
      'Review every generated hypothesis, including exclusions',
    );
    for (const row of dispositions.values()) {
      requireThat(
        ['supported', 'refuted', 'deprioritized', 'unresolved'].includes(
          row.disposition,
        ),
        `${row.id} needs a valid disposition`,
      );
      fields(row, ['reason'], row.id);
      if (['supported', 'refuted'].includes(row.disposition))
        requireThat(
          results.some(
            (check) => check.hypotheses.includes(row.id) && decisive(check),
          ),
          `${row.id} has no decisive check; leave it unresolved or deprioritized`,
        );
    }
    if (['explore', 'confirm'].includes(report.next)) {
      fields(
        report.challenge,
        ['premise', 'rival', 'discriminator', 'reason'],
        'challenge',
      );
      const { action, check } = report.challenge;
      requireThat(
        ['tested', 'schedule', 'not-material'].includes(action),
        'Record how the challenge was handled',
      );
      if (state.challengePending && report.next === 'confirm')
        requireThat(
          action === 'tested' &&
            results.some(({ id: checkId }) => checkId === check),
          'Resolve the scheduled challenge in this round before confirmation',
        );
      if (action === 'tested') {
        const prior = state.checks.get(check);
        requireThat(
          prior?.challenge === true &&
            prior.status === 'recorded' &&
            decisive(prior) &&
            prior.comparison === state.comparison,
          'A tested challenge needs a decisive check under the current bench',
        );
      }
      if (action === 'schedule')
        requireThat(
          report.next === 'explore',
          'Resolve the scheduled challenge before confirmation',
        );
      state.challengePending = action === 'schedule';
    }
  }
  if (kind === 'setup' && ['explore', 'confirm'].includes(report.next)) {
    requireThat(
      results.every(
        (check) =>
          !check.invalidated && check.result.data.outcome === 'supported',
      ),
      'Bench preflight did not pass',
    );
    requireThat(
      report.next !== 'confirm' || state.goal.data.mode === 'baseline-only',
      'Generate and review alternatives before confirmation',
    );
    requireThat(
      report.next !== 'explore' || state.goal.data.mode !== 'baseline-only',
      'A baseline-only inquiry cannot test candidates',
    );
    state.benchProof = [
      state.round,
      event,
      ...results.map(({ result }) => result),
    ];
  }
  if (report.next === 'confirm') {
    fields(report, ['candidate'], 'selection');
    if (kind === 'explore')
      requireThat(
        report.hypotheses.some(
          ({ disposition }) => disposition === 'supported',
        ),
        'Confirmation requires a supported hypothesis',
      );
    state.candidate = report.candidate;
    state.selectionProof = [
      state.generation,
      state.round,
      event,
      ...results.map(({ result }) => result),
    ];
    if (report.challenge?.action === 'tested')
      state.selectionProof.push(
        state.checks.get(report.challenge.check).result,
      );
  }
  state.confirmation =
    kind === 'confirm' && report.next === 'finish'
      ? { plan: state.round, review: event }
      : undefined;
  state.finishEvidence =
    report.next === 'finish'
      ? [
          state.generation,
          state.round,
          event,
          ...results.map(({ result }) => result),
        ]
      : [];
  if (!state.confirmation && report.next !== 'confirm')
    state.selectionProof = [];
  if (['prepare', 'scope'].includes(report.next)) state.benchProof = [];
  state.phase = report.next;
  state.round = undefined;
  state.generation = undefined;
}

function meets(rule, value) {
  switch (rule.operator) {
    case 'pass':
      return value === true;
    case '<':
      return value < rule.threshold;
    case '<=':
      return value <= rule.threshold;
    case '>':
      return value > rule.threshold;
    case '>=':
      return value >= rule.threshold;
    default:
      throw new Error('Unknown success rule');
  }
}

function close(state, event) {
  const outcome = event.data;
  expectPhase(
    state,
    outcome.verdict === 'unverified'
      ? ['prepare', 'setup', 'explore', 'register', 'confirm', 'finish']
      : ['finish'],
  );
  fields(outcome, ['reason', 'coverage'], 'outcome');
  requireThat(
    ['achieved', 'infeasible', 'not-found', 'unverified'].includes(
      outcome.verdict,
    ),
    'Unknown verdict',
  );
  if (outcome.verdict === 'achieved') {
    requireThat(
      state.confirmation,
      'An achieved outcome requires a reviewed confirmation round',
    );
    requireThat(
      evidenceStillApplies(state, [
        ...state.benchProof,
        ...state.selectionProof,
      ]),
      'Reopen the invalidated bench or selection before claiming achievement',
    );
    const values = new Map();
    for (const { id: checkId } of state.confirmation.plan.data.checks) {
      const check = state.checks.get(checkId);
      const { data } = check.result;
      requireThat(
        !check.invalidated && data.outcome === 'supported',
        `Confirmation check ${checkId} did not establish success`,
      );
      for (const measurement of data.measurements ?? []) {
        const key = `${measurement.requirement}/${measurement.case}`;
        requireThat(
          !values.has(key),
          `Specify one registered readout for ${key}`,
        );
        values.set(key, measurement.value);
      }
    }
    for (const requirement of state.goal.data.requirements) {
      for (const caseId of requirement.cases) {
        const key = `${requirement.id}/${caseId}`;
        requireThat(
          values.has(key) && meets(requirement.rule, values.get(key)),
          `Confirmation does not meet ${key}`,
        );
      }
    }
  }
  if (outcome.verdict === 'infeasible') {
    requireThat(
      ['bound', 'enumeration'].includes(outcome.proofKind),
      'Infeasibility requires a bound or complete enumeration',
    );
    fields(outcome, ['proof', 'domain'], 'infeasibility');
  }
  if (outcome.verdict === 'not-found') {
    const comparison = state.finishEvidence.find((entry) =>
      ['explore', 'confirm'].includes(entry?.data.kind),
    );
    requireThat(
      comparison?.data.checks.some(({ id: checkId }) =>
        decisive(state.checks.get(checkId)),
      ),
      'A not-found verdict needs a reviewed search with decisive evidence; otherwise use unverified',
    );
  }
  state.outcome = event;
  state.phase = 'closed';
}

const transitions = {
  scope: openScope,
  prepare,
  generate,
  register,
  start,
  dispatch,
  record,
  reconcile,
  review,
  reopen,
  close,
  meter: saveMeter,
  bind(state, event) {
    fields(event.data, ['harness', 'sessionId'], 'session binding');
    state.sessions.set(event.data.harness, event.data.sessionId);
  },
  pause(state, event) {
    fields(event.data, ['reason'], 'pause');
    state.pause = event.data.reason;
  },
  resume(state, event) {
    requireThat(state.pause, 'The inquiry is not paused');
    fields(event.data, ['reason'], 'resume');
    state.pause = undefined;
  },
};

export function applyEvent(state, event) {
  requireThat(
    Object.hasOwn(transitions, event.action),
    `Unknown action: ${event.action}`,
  );
  requireThat(
    state.phase !== 'closed' || event.action === 'meter',
    'The inquiry is closed; create a new linked attempt',
  );
  if (state.pause) {
    requireThat(
      ['bind', 'dispatch', 'record', 'reconcile', 'resume', 'meter'].includes(
        event.action,
      ),
      `Inquiry paused: ${state.pause}`,
    );
  }
  transitions[event.action](state, event);
}

export function replay(events) {
  const state = {
    phase: 'scope',
    checks: new Map(),
    hypotheses: new Set(),
    roundIds: new Set(),
    sessions: new Map(),
    meters: new Map(),
    benchProof: [],
    selectionProof: [],
    finishEvidence: [],
  };
  for (const event of events) applyEvent(state, event);
  return state;
}

export function status(state) {
  const { phase, pause, goal, round, checks, outcome } = state;
  return {
    phase,
    paused: pause ?? null,
    inquiry: goal?.data.id ?? null,
    round: round?.data.id ?? null,
    checks: (round?.data.checks ?? []).map(({ id: checkId }) => {
      const check = checks.get(checkId);
      return {
        id: checkId,
        status: check.status,
        outcome: check.result?.data.outcome ?? null,
        ...(check.attempt
          ? { attempt: check.attempt, dispatch: check.dispatch }
          : {}),
      };
    }),
    verdict: outcome?.data.verdict ?? null,
  };
}

export function requiredPins(state, event) {
  const confirm = state.confirmation;
  const bench = [state.goal, state.bench, ...state.benchProof];
  const round = [
    ...bench,
    state.generation,
    ...state.selectionProof,
    state.round,
  ];
  switch (event.action) {
    case 'prepare':
      return [state.goal];
    case 'generate':
      return bench;
    case 'register':
      return round;
    case 'start':
      return [
        ...round,
        ...[...state.meters.values()]
          .filter(
            ({ event: reading }) =>
              !event.check ||
              state.checks.get(event.check)?.resources[reading.data.resource] >
                0 ||
              state.goal?.data.resources.some(
                ({ id, role }) =>
                  id === reading.data.resource && role === 'agent',
              ),
          )
          .map(({ event: reading }) => reading),
      ];
    case 'meter':
      return [state.goal];
    case 'record':
      return usableOutcomes.has(event.data.outcome) ? round : [];
    case 'review':
      if (['prepare', 'scope'].includes(event.data.next)) return [];
      return [
        ...round,
        ...(state.round?.data.checks ?? []).map(
          ({ id: checkId }) => state.checks.get(checkId).result,
        ),
        ...(event.data.challenge?.action === 'tested'
          ? [state.checks.get(event.data.challenge.check)?.result]
          : []),
      ];
    case 'close':
      return event.data.verdict === 'achieved' && confirm
        ? [
            ...bench,
            ...state.selectionProof,
            confirm.plan,
            confirm.review,
            ...confirm.plan.data.checks.map(
              ({ id: checkId }) => state.checks.get(checkId).result,
            ),
          ]
        : event.data.verdict === 'unverified'
          ? []
          : [state.goal, ...state.finishEvidence];
    default:
      return [];
  }
}
