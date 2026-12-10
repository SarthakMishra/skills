import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, join, relative } from 'node:path';
import { applyEvent, replay, requiredPins } from './control.mjs';
import {
  createDirectories,
  hash,
  json,
  ledgerPath,
  parseLedger,
  readLedger,
  readObject,
  resolveLocal,
  requireCanonicalParent,
  snapshot,
  withLock,
  writeAtomic,
} from './files.mjs';
import {
  initialize,
  recoveryChecks,
  refreshSummary,
  syncObservations,
  view,
} from './lifecycle.mjs';
import { auditPins, relocate } from './pins.mjs';

const fileActions = new Set([
  'scope',
  'prepare',
  'generate',
  'register',
  'review',
  'reopen',
  'pause',
  'resume',
  'close',
  'bind',
  'meter',
]);
const checkActions = new Set(['start', 'dispatch', 'record', 'reconcile']);

function readEvent(root, ledger, action, check, file, stopped) {
  const { body, pin } = snapshot(root, file);
  const data = readObject(body, file);
  if (action === 'scope' && data.id !== ledger.inquiry)
    throw new Error(`Goal ID must match initialized inquiry ${ledger.inquiry}`);
  if (action === 'start') {
    data.result = resolveLocal(root, data.result).local;
    if (!data.result.startsWith('checks/') || !data.result.endsWith('.json'))
      throw new Error('Reserve a result JSON path under checks/');
    if (existsSync(join(root, data.result)))
      throw new Error('Reserved result path already exists');
  }
  const paths = [];
  if (['prepare', 'register'].includes(action) && data.files !== undefined) {
    if (!Array.isArray(data.files))
      throw new Error(`${file}.files must be a list of local artifact paths`);
    paths.push(...data.files);
  }
  if (action === 'register' && Array.isArray(data.checks))
    for (const entry of data.checks) paths.push(entry?.protocol);
  if (action === 'record') {
    if (data.evidence !== undefined) paths.push(data.evidence);
    if (data.reproduction !== undefined) paths.push(data.reproduction);
  }
  if (action === 'close' && data.verdict === 'infeasible')
    paths.push(data.proof);
  if (action === 'meter' && data.evidence !== undefined)
    paths.push(data.evidence);
  const artifacts = paths.map((path) => snapshot(root, path).pin);
  return {
    action,
    check,
    data,
    pin,
    artifacts,
    ...(['start', 'meter'].includes(action) ? { at: Date.now() } : {}),
    ...(stopped ? { stopped } : {}),
  };
}

function publishResult(root, state, checkId, file) {
  const check = state.checks.get(checkId);
  if (check?.status !== 'running')
    throw new Error('Only an active attempt can publish a result');
  const { body, pin } = snapshot(root, file);
  if (readObject(body, file).attempt !== check.attempt)
    throw new Error(`Result must identify attempt ${check.attempt}`);
  const destination = join(root, check.dispatch.result);
  createDirectories(root, relative(root, dirname(destination)));
  requireCanonicalParent(destination);
  if (existsSync(destination)) {
    if (snapshot(root, check.dispatch.result).pin.hash !== pin.hash)
      throw new Error(
        'A different result is already published; preserve it for coordinator review',
      );
  } else {
    writeAtomic(destination, body);
  }
  return {
    check: checkId,
    attempt: check.attempt,
    result: check.dispatch.result,
    reservation: 'held',
  };
}

function parseArgs([directory, action, ...args]) {
  if (directory && action === 'init') {
    if (args.length === 1) return { directory, action, inquiry: args[0] };
  }
  if (
    directory &&
    ['status', 'audit', 'recover', 'checkpoint'].includes(action) &&
    args.length === 0
  )
    return { directory, action };
  if (
    directory &&
    (fileActions.has(action) || ['relocate', 'restore'].includes(action)) &&
    args.length === 1
  )
    return { directory, action, file: args[0] };
  if (
    directory &&
    (checkActions.has(action) || action === 'report') &&
    (args.length === 2 ||
      (action === 'record' && args.length === 3 && args[2] === '--stopped'))
  )
    return {
      directory,
      action,
      check: args[0],
      file: args[1],
      stopped: args[2] === '--stopped',
    };
  throw new Error(
    'Usage: node replot.mjs <project-root> init <inquiry-id>, or <inquiry-dir> <action> [<check-id>] [<record.json>] [--stopped]',
  );
}

function requireProjectRoot(root) {
  const listing = spawnSync('git', ['worktree', 'list', '--porcelain', '-z'], {
    cwd: root,
    encoding: 'utf8',
  });
  if (listing.status !== 0) return;
  const first = listing.stdout.split('\0\0')[0];
  const [location, ...details] = first.split('\0');
  if (!location.startsWith('worktree ') || details.includes('bare')) return;
  const canonical = realpathSync(location.slice('worktree '.length));
  if (root !== canonical)
    throw new Error(
      `Initialize or configure hooks in the canonical checkout: ${canonical}`,
    );
}

function updateSummary(root, ledger, state, warnings) {
  try {
    return refreshSummary(root, ledger, state);
  } catch (error) {
    warnings.push(
      `Ledger is saved; could not refresh SUMMARY.md: ${error.message}`,
    );
    return false;
  }
}

function restore(root, file) {
  const body = readFileSync(file, 'utf8');
  const ledger = parseLedger(body, file);
  if (
    basename(dirname(root)) !== '.replot' ||
    basename(root) !== ledger.inquiry.toLowerCase()
  )
    throw new Error('Checkpoint inquiry does not match this .replot directory');
  const revision =
    ledger.events.length + ledger.observations.length + ledger.aliases.length;
  if (basename(file) !== `ledger-${revision}-${hash(body).slice(0, 12)}.json`)
    throw new Error('Checkpoint name does not match its revision and bytes');
  const state = replay(ledger.events);
  const path = ledgerPath(root);
  if (existsSync(path)) throw new Error('Refusing to replace a live ledger');
  createDirectories(root, 'runtime/inbox');
  return withLock(path, () => {
    if (existsSync(path)) throw new Error('Refusing to replace a live ledger');
    if (state.phase !== 'closed' && !state.pause) {
      const event = {
        action: 'pause',
        data: {
          reason:
            'Restored from checkpoint; reconcile all jobs before resuming',
        },
      };
      applyEvent(state, event);
      ledger.events.push(event);
    }
    writeAtomic(path, json(ledger));
    const warnings = [];
    return {
      ...view(ledger, state),
      warnings,
      summaryUpdated: updateSummary(root, ledger, state, warnings),
    };
  });
}

function main(args) {
  const { directory, action, file, check, stopped, inquiry } = parseArgs(args);
  const root = realpathSync(directory);
  if (action === 'init') {
    requireProjectRoot(root);
    return initialize(root, inquiry);
  }
  if (action === 'restore') return restore(root, file);
  const path = ledgerPath(root);
  if (['status', 'audit'].includes(action)) {
    const ledger = readLedger(root);
    const state = replay(ledger.events);
    return action === 'status'
      ? view(ledger, state)
      : auditPins(root, ledger, state);
  }
  // Check before taking the lock so a missing ledger cannot become a new inquiry.
  readLedger(root);
  return withLock(path, () => {
    const ledger = readLedger(root);
    const state = replay(ledger.events);
    if (action === 'report') return publishResult(root, state, check, file);
    const warnings =
      state.phase === 'closed' ? [] : syncObservations(root, ledger);
    if (action === 'recover') {
      return {
        ...view(ledger, state),
        attempts: recoveryChecks(root, state),
        pins: auditPins(root, ledger, state),
        warnings,
        summaryUpdated: updateSummary(root, ledger, state, warnings),
      };
    }
    if (action === 'checkpoint') {
      const directory = join(root, 'runtime', 'checkpoints');
      createDirectories(root, 'runtime/checkpoints');
      const body = json(ledger);
      const { revision } = view(ledger, state);
      const checkpoint = join(
        directory,
        `ledger-${revision}-${hash(body).slice(0, 12)}.json`,
      );
      requireCanonicalParent(checkpoint);
      if (existsSync(checkpoint)) {
        if (
          realpathSync(checkpoint) !== checkpoint ||
          readFileSync(checkpoint, 'utf8') !== body
        )
          throw new Error(`Checkpoint has been modified: ${checkpoint}`);
      } else {
        writeAtomic(checkpoint, body);
      }
      return { checkpoint, revision };
    }
    if (action === 'relocate') {
      relocate(root, ledger, readObject(snapshot(root, file).body, file));
    } else {
      const event = readEvent(root, ledger, action, check, file, stopped);
      const pins = requiredPins(state, event);
      applyEvent(state, event);
      const { activeIssues } = auditPins(root, ledger, state, pins);
      if (activeIssues.length) throw new Error(activeIssues[0].message);
      ledger.events.push(event);
    }
    writeAtomic(path, json(ledger));
    return {
      ...view(ledger, state),
      warnings,
      summaryUpdated: updateSummary(root, ledger, state, warnings),
    };
  });
}

try {
  console.log(JSON.stringify(main(process.argv.slice(2)), null, 2));
} catch (error) {
  console.error(`Replot: ${error.message}`);
  process.exitCode = 1;
}
