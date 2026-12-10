import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { replay, status } from './control.mjs';
import { balance } from './meters.mjs';
import {
  hash,
  json,
  ledgerPath,
  readLedger,
  readObject,
  snapshot,
  withLock,
  writeAtomic,
} from './files.mjs';

const startMarker = '<!-- replot:status:start -->';
const endMarker = '<!-- replot:status:end -->';

export function initialize(project, inquiry) {
  if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(inquiry))
    throw new Error('Invalid inquiry ID');
  const parent = join(project, '.replot');
  mkdirSync(parent, { recursive: true });
  if (realpathSync(parent) !== parent)
    throw new Error('Use a real .replot directory in the canonical checkout');
  const root = join(parent, inquiry.toLowerCase());
  if (existsSync(root))
    throw new Error(
      `Inquiry already exists: ${root}. Recover it instead of initializing again.`,
    );
  mkdirSync(root);
  mkdirSync(join(root, 'runtime', 'inbox'), { recursive: true, mode: 0o700 });
  const ignore = join(parent, '.gitignore');
  withLock(ignore, () => {
    if (existsSync(ignore) && realpathSync(ignore) !== ignore)
      throw new Error(`Refusing to replace a symlink: ${ignore}`);
    const original = existsSync(ignore) ? readFileSync(ignore, 'utf8') : '';
    if (!original.split(/\r?\n/).includes('/*/runtime/'))
      writeAtomic(
        ignore,
        `${original}${original && !original.endsWith('\n') ? '\n' : ''}/*/runtime/\n`,
      );
  });
  const ledger = {
    version: 2,
    inquiry,
    events: [],
    observations: [],
    aliases: [],
  };
  writeAtomic(ledgerPath(root), json(ledger));
  writeFileSync(
    join(root, 'inquiry.md'),
    `# ${inquiry}\n\n[User summary](SUMMARY.md)\n`,
    { flag: 'wx' },
  );
  writeFileSync(
    join(root, 'SUMMARY.md'),
    `# ${inquiry}\n\n## Current status\n\n${startMarker}\n${endMarker}\n\n## Update log\n`,
    { flag: 'wx' },
  );
  refreshSummary(root, ledger, replay([]));
  return { root, ...view(ledger, replay([])) };
}

export function view(ledger, state) {
  return {
    ...status(state),
    inquiry: ledger.inquiry,
    revision:
      ledger.events.length + ledger.observations.length + ledger.aliases.length,
    observations: ledger.observations.slice(-12),
    resources: (state.goal?.data.resources ?? []).map((resource) =>
      balance(state, resource, Date.now()),
    ),
  };
}

export function refreshSummary(root, ledger, state) {
  const path = join(root, 'SUMMARY.md');
  if (!existsSync(path) || realpathSync(path) !== path) return false;
  const original = readFileSync(path, 'utf8');
  const start = original.indexOf(startMarker);
  const end = original.indexOf(endMarker);
  if (
    start < 0 ||
    end < start ||
    original.lastIndexOf(startMarker) !== start ||
    original.lastIndexOf(endMarker) !== end
  )
    return false;
  const latest = view(ledger, state);
  const lines = [
    `- Ledger revision: ${latest.revision}`,
    `- Recorded phase: \`${latest.phase}\`${latest.paused ? ' (paused)' : ''}`,
  ];
  if (latest.round) {
    const active = latest.checks.filter(
      ({ status }) => status === 'running',
    ).length;
    const recorded = latest.checks.filter(
      ({ status }) => status === 'recorded',
    ).length;
    lines.push(
      `- Round \`${latest.round}\`: ${recorded}/${latest.checks.length} accounted for; ${active} active reservations`,
    );
  }
  if (latest.verdict) lines.push(`- Recorded verdict: \`${latest.verdict}\``);
  if (ledger.observations.length)
    lines.push(
      `- Lifecycle observations recorded: ${ledger.observations.length}`,
    );
  for (const resource of latest.resources.filter(
    ({ observedAt, issues }) => observedAt || issues.length,
  )) {
    const description = resource.issues.length
      ? 'blocked'
      : `${Math.max(0, resource.available)} ${resource.unit} available`;
    lines.push(
      `- ${resource.id}: ${description}${resource.observedAt ? ` as of ${resource.observedAt}` : ''}`,
    );
  }
  const updated = `${original.slice(0, start + startMarker.length)}\n${lines.join('\n')}\n${original.slice(end)}`;
  if (original !== updated) {
    if (readFileSync(path, 'utf8') !== original) return false;
    writeAtomic(path, updated);
  }
  return true;
}

export function inbox(root) {
  return join(root, 'runtime', 'inbox');
}

// Only receipt ingestion is automatic. Observations cannot settle checks.
export function syncObservations(root, ledger) {
  const seen = new Set(ledger.observations.map(({ id }) => id));
  const warnings = [];
  if (!existsSync(inbox(root))) return warnings;
  if (realpathSync(inbox(root)) !== inbox(root))
    return ['Refusing a symlinked hook inbox'];
  const arrivals = [];
  for (const name of readdirSync(inbox(root)).sort()) {
    if (!/^[a-f0-9]{64}\.json$/.test(name) || seen.has(name.slice(0, -5)))
      continue;
    try {
      const data = readObject(readFileSync(join(inbox(root), name)), name);
      const { id, observedAt, ...receipt } = data;
      if (
        id !== name.slice(0, -5) ||
        data.inquiry !== ledger.inquiry ||
        hash(JSON.stringify(receipt)) !== id ||
        !Number.isFinite(Date.parse(observedAt))
      )
        throw new Error('receipt identity does not match this inquiry');
      arrivals.push(data);
    } catch (error) {
      warnings.push(`Unreadable hook receipt ${name}: ${error.message}`);
    }
  }
  if (arrivals.length) {
    arrivals.sort((a, b) =>
      String(a.observedAt).localeCompare(String(b.observedAt)),
    );
    ledger.observations.push(...arrivals);
    writeAtomic(ledgerPath(root), json(ledger));
  }
  return warnings;
}

export function recoveryChecks(root, state) {
  return [...state.checks.values()]
    .filter(({ status }) => status === 'running')
    .map((check) => {
      const { dispatch, attempt, id } = check;
      let result = 'missing';
      try {
        const { body } = snapshot(root, dispatch.result);
        result =
          readObject(body, dispatch.result).attempt === attempt
            ? 'ready-to-review'
            : 'wrong-attempt';
      } catch (error) {
        if (error.code !== 'ENOENT') result = 'unreadable';
      }
      return {
        id,
        attempt,
        dispatch,
        result,
        reservation: 'held until the executor is verified stopped',
      };
    });
}

export function capture(project, observation) {
  const parent = join(project, '.replot');
  if (!existsSync(parent) || realpathSync(parent) !== parent) return;
  const candidates = [];
  for (const entry of readdirSync(parent, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const root = join(parent, entry.name);
    if (!existsSync(ledgerPath(root))) continue;
    let ledger;
    let state;
    try {
      ledger = readLedger(root);
      state = replay(ledger.events);
    } catch (error) {
      console.error(`Replot hook skipped ${entry.name}: ${error.message}`);
      continue;
    }
    if (state.phase === 'closed') continue;
    const checks = [...state.checks.values()].filter(
      ({ status }) => status === 'running',
    );
    const sameHarness = checks.filter(
      ({ dispatch }) => dispatch?.harness === observation.harness,
    );
    const workers = sameHarness.filter(
      ({ dispatch }) =>
        (observation.workerId && dispatch.workerId === observation.workerId) ||
        (observation.jobId && dispatch.jobId === observation.jobId) ||
        (!observation.workerId &&
          !observation.jobId &&
          dispatch.workerId === observation.sessionId),
    );
    if (workers.length === 1)
      candidates.push({ root, ledger, attempt: workers[0].attempt });
    else if (
      workers.length === 0 &&
      observation.sessionId &&
      (state.sessions.get(observation.harness) === observation.sessionId ||
        sameHarness.some(
          ({ dispatch }) => dispatch.sessionId === observation.sessionId,
        ))
    )
      candidates.push({ root, ledger });
  }
  const associated = candidates.filter(({ attempt }) => attempt);
  const matches = associated.length > 0 ? associated : candidates;
  if (matches.length !== 1) return;
  const { root, ledger, attempt } = matches[0];
  const receipt = {
    inquiry: ledger.inquiry,
    attempt: attempt ?? null,
    ...observation,
  };
  const id = hash(JSON.stringify(receipt));
  mkdirSync(inbox(root), { recursive: true, mode: 0o700 });
  if (realpathSync(inbox(root)) !== inbox(root))
    throw new Error('Refusing a symlinked hook inbox');
  const path = join(inbox(root), `${id}.json`);
  if (!existsSync(path))
    writeAtomic(
      path,
      json({ ...receipt, id, observedAt: new Date().toISOString() }),
    );
  try {
    withLock(ledgerPath(root), () => {
      const latest = readLedger(root);
      const state = replay(latest.events);
      if (state.phase === 'closed') return;
      syncObservations(root, latest);
      refreshSummary(root, latest, state);
    });
  } catch (error) {
    if (!error.message.startsWith('Control record is locked:')) throw error;
    // The next recover or transition will ingest the durable receipt.
  }
}
