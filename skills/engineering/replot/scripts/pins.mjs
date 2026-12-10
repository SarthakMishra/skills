import { requiredPins } from './control.mjs';
import { resolveLocal, snapshot } from './files.mjs';

function pins(records) {
  return records
    .filter(Boolean)
    .flatMap((record) => [record.pin, ...record.artifacts]);
}

const key = ({ path, hash }) => `${path}:${hash}`;

function destination(ledger, pin) {
  let current = pin.path;
  const visited = new Set();
  while (true) {
    if (visited.has(current))
      throw new Error(`Relocation cycle for ${pin.path}`);
    visited.add(current);
    const next = ledger.aliases.find(
      ({ from, hash }) => from === current && hash === pin.hash,
    );
    if (!next) return current;
    current = next.to;
  }
}

function verify(root, ledger, pin) {
  try {
    const path = destination(ledger, pin);
    if (snapshot(root, path).pin.hash === pin.hash) return;
    return {
      path: pin.path,
      message: `Frozen record ${path} changed; restore it or record a reopening`,
    };
  } catch (error) {
    return {
      path: pin.path,
      message: `Frozen record ${pin.path} is unavailable: ${error.message}`,
    };
  }
}

export function auditPins(root, ledger, state, records) {
  const active =
    records ??
    (state.outcome || state.confirmation
      ? requiredPins(state, {
          action: 'close',
          data: state.outcome?.data ?? { verdict: 'achieved' },
        })
      : requiredPins(
          state,
          state.round
            ? { action: 'review', data: { next: 'finish' } }
            : { action: 'start' },
        ));
  const activePins = new Map(pins(active).map((pin) => [key(pin), pin]));
  const activeIssues = [...activePins.values()]
    .map((pin) => verify(root, ledger, pin))
    .filter(Boolean);
  if (records) return { activeIssues };
  const history = new Map(
    pins(ledger.events.filter(({ pin }) => pin)).map((pin) => [key(pin), pin]),
  );
  const historicalIssues = [...history.entries()]
    .filter(([id]) => !activePins.has(id))
    .map(([, pin]) => verify(root, ledger, pin))
    .filter(Boolean);
  return { activeIssues, historicalIssues };
}

export function relocate(root, ledger, data) {
  const { local: from } = resolveLocal(root, data.from);
  const { pin } = snapshot(root, data.to);
  if (typeof data.reason !== 'string' || !data.reason.trim())
    throw new Error('Relocation needs a reason');
  const origin = pins(ledger.events.filter(({ pin }) => pin)).find(
    (entry) => entry.hash === pin.hash && destination(ledger, entry) === from,
  );
  if (!origin)
    throw new Error(
      'Relocation target must match a currently pinned artifact byte-for-byte',
    );
  if (from === pin.path) throw new Error('Relocation must change the path');
  const alias = { from, to: pin.path, hash: pin.hash, reason: data.reason };
  ledger.aliases.push(alias);
  destination(ledger, origin);
}
