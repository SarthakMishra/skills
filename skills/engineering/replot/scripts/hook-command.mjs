import { readFileSync, realpathSync } from 'node:fs';
import { capture } from './lifecycle.mjs';

const kinds = new Set([
  'session-started',
  'session-ended',
  'interrupted',
  'worker-started',
  'worker-ended',
  'tool-or-turn-error',
  'job-updated',
]);

function token(value) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string' || !/^[A-Za-z0-9_.:/-]{1,256}$/.test(value))
    throw new Error('Lifecycle IDs must be safe, explicit identifiers');
  return value;
}

try {
  const [project] = process.argv.slice(2);
  const event = JSON.parse(readFileSync(0, 'utf8'));
  if (!kinds.has(event?.kind) || !token(event.harness))
    throw new Error('Supply a Replot lifecycle kind and a harness label');
  const observation = {
    harness: token(event.harness),
    kind: event.kind,
    sessionId: token(event.sessionId),
    workerId: token(event.workerId),
    jobId: token(event.jobId),
    nativeId: token(event.nativeId),
    observedStatus: [
      'running',
      'completed',
      'error',
      'cancelled',
      'aborted',
      'failed',
      'interrupted',
    ].includes(event.observedStatus)
      ? event.observedStatus
      : 'unknown',
  };
  if (!observation.sessionId && !observation.workerId && !observation.jobId)
    throw new Error('Supply a known session, worker or job ID');
  capture(realpathSync(project), observation);
} catch (error) {
  console.error(
    `Replot lifecycle observation: ${error.message}. Reconcile with recover.`,
  );
}
// This endpoint records observations only. It does not ask the harness to run again.
console.log('{}');
