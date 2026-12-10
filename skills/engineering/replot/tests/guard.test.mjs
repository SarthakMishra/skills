import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { replay } from '../scripts/control.mjs';
import { balance } from '../scripts/meters.mjs';

const script = fileURLToPath(new URL('../scripts/replot.mjs', import.meta.url));
const hook = fileURLToPath(
  new URL('../scripts/hook-command.mjs', import.meta.url),
);

function fixture(t) {
  const project = realpathSync(mkdtempSync(join(tmpdir(), 'replot-')));
  t.after(() => rmSync(project, { recursive: true, force: true }));
  const execute = (directory, ...args) =>
    spawnSync(process.execPath, [script, directory, ...args], {
      encoding: 'utf8',
    });
  const initialized = execute(project, 'init', 'Reports');
  assert.equal(initialized.status, 0, initialized.stderr);
  const root = JSON.parse(initialized.stdout).root;
  const control = join(root, 'runtime', 'control.json');
  let nextFile = 0;
  const write = (name, value) => {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(
      join(root, name),
      typeof value === 'string' ? value : JSON.stringify(value),
    );
    return name;
  };
  write('protocol.md', 'Pinned reproducible method');
  write('evidence.md', 'Fixture observations');
  write('reproduce.md', 'Fixture replay instructions');
  const resultPath = (check) => `checks/${check.toLowerCase()}/result.json`;
  const intent = (check, data = {}) =>
    write(`start-${check}.json`, {
      harness: 'local',
      result: resultPath(check),
      ...data,
    });
  function run(...args) {
    if (args[0] === 'start' && args.length === 2) args.push(intent(args[1]));
    const result = execute(root, ...args);
    assert.ifError(result.error);
    return result;
  }
  function ok(...args) {
    const result = run(...args);
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  }
  function recordArgs(action, data, check) {
    const { stopped, ...input } = data;
    const path =
      action === 'record' &&
      ['supported', 'refuted', 'inconclusive'].includes(data.outcome)
        ? resultPath(check)
        : `${action}-${nextFile++}.json`;
    const record =
      action === 'record' ? { attempt: `Reports/${check}`, ...input } : data;
    const file = write(path, record);
    return [
      ...(check ? [check] : []),
      file,
      ...(action === 'record' && stopped ? ['--stopped'] : []),
    ];
  }
  function submit(action, data, check) {
    return ok(action, ...recordArgs(action, data, check));
  }
  function reject(expected, action, data, check) {
    const args =
      data !== undefined
        ? recordArgs(action, data, check)
        : check
          ? [check]
          : [];
    const result = run(action, ...args);
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, expected);
  }
  return {
    project,
    root,
    control,
    execute,
    run,
    ok,
    write,
    submit,
    reject,
    intent,
    resultPath,
  };
}

function goal(overrides = {}) {
  return {
    id: 'Reports',
    objective: 'Make correct downloads available under the latency target',
    scope: 'Current hardware and both export routes',
    mode: 'delivery',
    approval: 'Approved spec §3',
    baselinePlan: 'Replay the deployed worker under matched load',
    requirements: [
      {
        id: 'R1',
        metric: 'p95 to usable download',
        unit: 'seconds',
        cases: ['main', 'legacy'],
        rule: { operator: '<', threshold: 45 },
      },
      {
        id: 'R2',
        metric: 'Row completeness',
        unit: 'pass/fail',
        cases: ['legacy'],
        rule: {
          operator: 'pass',
          rubric: 'Every expected row exists exactly once',
        },
      },
    ],
    resources: [
      { id: 'time', unit: 'seconds', kind: 'budget', limit: 100, reserve: 30 },
      { id: 'gpu', unit: 'slots', kind: 'capacity', limit: 1 },
    ],
    ...overrides,
  };
}

function check(id, overrides = {}) {
  return {
    id,
    key: id,
    owner: 'coordinator',
    protocol: 'protocol.md',
    code: false,
    resources: { time: 5, gpu: 1 },
    ...overrides,
  };
}

function plan(kind, checks, overrides = {}) {
  return {
    id: `Round-${kind}`,
    kind,
    checks,
    rule: 'Apply the registered outcome rule',
    stop: 'Stop at the reservation',
    ...overrides,
  };
}

function result(outcome = 'supported', extra = {}) {
  return {
    outcome,
    reason: 'Observed as recorded',
    stopped: true,
    usage: { time: 5 },
    evidence: 'evidence.md',
    ...extra,
  };
}

const hypotheses = [
  {
    id: 'H1',
    mechanism: 'Batching',
    prediction: 'Less time per complete export',
    refuter: 'No change on large exports',
  },
  {
    id: 'H2',
    mechanism: 'Streaming',
    prediction: 'Lower memory under load',
    refuter: 'No change in memory on the same inputs',
  },
];

const comparison = [
  {
    id: 'H1',
    disposition: 'supported',
    reason: 'Faster on the matched replay',
  },
  { id: 'H2', disposition: 'refuted', reason: 'No margin on the same test' },
];

const challenge = {
  action: 'tested',
  premise: 'Benefits extend beyond the main route',
  rival: 'Only main-route caching explains the lead',
  discriminator: 'Test uncached legacy exports',
  reason: 'The registered legacy check discriminated',
  check: 'E2',
};

const success = [
  { requirement: 'R1', case: 'main', value: 40 },
  { requirement: 'R1', case: 'legacy', value: 43 },
  { requirement: 'R2', case: 'legacy', value: true },
];

function setup(workspace, contract = goal(), afterScope = () => {}) {
  const { submit, ok } = workspace;
  submit('scope', contract);
  afterScope(workspace);
  submit('prepare', {
    baseline: 'deployed-v1',
    method: 'Replay',
    scoring: 'Correct complete outputs',
    controls: 'Pinned load and independent scorer',
  });
  submit('register', plan('setup', [check('E0')]));
  ok('start', 'E0');
  submit('record', result(), 'E0');
  if (contract.mode === 'baseline-only') {
    submit('review', {
      next: 'confirm',
      reason: 'The baseline is ready',
      candidate: 'deployed-v1',
    });
  } else {
    submit('review', {
      next: 'explore',
      reason: 'The baseline and controls passed',
    });
  }
}

function beginComparison(workspace) {
  workspace.submit('generate', { hypotheses });
  workspace.submit(
    'register',
    plan('explore', [
      check('E1', { hypotheses: ['H1'] }),
      check('E2', { hypotheses: ['H2'], challenge: true }),
    ]),
  );
}

function finishComparison(workspace) {
  workspace.ok('start', 'E1');
  workspace.submit('record', result(), 'E1');
  workspace.ok('start', 'E2');
  workspace.submit('record', result('refuted'), 'E2');
}

function selectCandidate(workspace) {
  workspace.submit('review', {
    next: 'confirm',
    reason: 'Only batching warrants confirmation',
    hypotheses: comparison,
    challenge,
    candidate: 'batch-v2',
  });
}

function confirm(workspace, measurements, candidate = 'batch-v2') {
  workspace.submit(
    'register',
    plan('confirm', [check('E3')], {
      candidate,
      independence: 'Fresh peak-load replay after freeze',
    }),
  );
  workspace.ok('start', 'E3');
  workspace.submit('record', result('supported', { measurements }), 'E3');
  workspace.submit('review', {
    next: 'finish',
    reason: 'The confirmation was reviewed against each criterion',
  });
}

function snapshots(workspace, resource, source) {
  const baseline = Date.now() - 5000;
  let offset = 0;
  return (fields) =>
    workspace.submit('meter', {
      resource,
      source,
      observedAt: new Date(baseline + ++offset * 100).toISOString(),
      complete: true,
      unresolved: [],
      applied: [],
      ...fields,
    });
}

test('freezes a subscription share against opening quota and blocks reset without new authority', (t) => {
  const workspace = fixture(t);
  const source = 'subscription-dashboard';
  const contract = goal();
  contract.resources.push({
    id: 'agent-quota',
    kind: 'budget',
    unit: 'credits',
    role: 'agent',
    meter: {
      type: 'quota',
      source,
      maxAgeSeconds: 120,
      share: { of: 'remaining', basisPoints: 2500 },
    },
  });
  const observe = snapshots(workspace, 'agent-quota', source);
  const resetAt = new Date(Date.now() + 600000).toISOString();
  const window = { id: 'current-window', remaining: 40, total: 100, resetAt };
  setup(workspace, contract, () => observe({ window }));
  assert.equal(
    workspace.ok('status').resources.find(({ id }) => id === 'agent-quota')
      .limit,
    10,
  );
  observe({ window: { ...window, remaining: 37 } });
  workspace.submit('generate', { hypotheses });
  workspace.submit(
    'register',
    plan('explore', [
      check('E1', {
        agent: true,
        hypotheses: ['H1'],
        resources: { 'agent-quota': 8 },
      }),
      check('E2', {
        agent: true,
        hypotheses: ['H2'],
        resources: { 'agent-quota': 5 },
      }),
    ]),
  );
  workspace.reject(/only 7 available/, 'start', undefined, 'E1');
  workspace.ok('start', 'E2');
  workspace.reject(/quota window changed/, 'meter', {
    resource: 'agent-quota',
    source,
    observedAt: new Date().toISOString(),
    complete: true,
    unresolved: [],
    applied: [],
    window: { ...window, id: 'next-window', remaining: 100 },
  });
});

test('requires an observable total for a percentage of total quota', (t) => {
  const workspace = fixture(t);
  const contract = goal();
  contract.resources.push({
    id: 'agent-quota',
    kind: 'budget',
    unit: 'requests',
    role: 'agent',
    meter: {
      type: 'quota',
      source: 'subscription-dashboard',
      maxAgeSeconds: 120,
      share: { of: 'total', basisPoints: 2500 },
    },
  });
  workspace.submit('scope', contract);
  const sample = {
    resource: 'agent-quota',
    source: 'subscription-dashboard',
    observedAt: new Date().toISOString(),
    complete: true,
    unresolved: [],
    applied: [],
    window: {
      id: 'window',
      remaining: 40,
      resetAt: new Date(Date.now() + 600000).toISOString(),
    },
  };
  workspace.reject(/does not expose the requested total/, 'meter', sample);
  workspace.submit('meter', {
    ...sample,
    window: { ...sample.window, total: 100 },
  });
  assert.equal(
    workspace.ok('status').resources.find(({ id }) => id === 'agent-quota')
      .limit,
    25,
  );
});

test('gates cloud spend on freshness, cutoff receipt, and actual accrued charges', (t) => {
  const workspace = fixture(t);
  const source = 'billing-and-job-inventory';
  const contract = goal();
  contract.resources.push({
    id: 'cloud',
    kind: 'budget',
    unit: 'USD cents',
    limit: 20000,
    reserve: 1000,
    meter: { type: 'usage', source, maxAgeSeconds: 120, external: true },
  });
  setup(workspace, contract);
  workspace.submit('generate', { hypotheses });
  workspace.submit(
    'register',
    plan('explore', [
      check('E1', { hypotheses: ['H1'], resources: { cloud: 10000 } }),
      check('E2', { hypotheses: ['H2'], resources: { cloud: 9000 } }),
    ]),
  );
  const enforcement = {
    verified: true,
    evidence: 'Provider expiry and independent inventory watcher verified',
  };
  const observe = snapshots(workspace, 'cloud', source);
  const deadline = new Date(Date.now() + 600000).toISOString();
  workspace.reject(/no meter observation/, 'start', undefined, 'E1');
  observe({
    used: 0,
    enforcement,
    observedAt: new Date(Date.now() - 240000).toISOString(),
  });
  workspace.reject(/meter is stale/, 'start', undefined, 'E1');
  observe({ used: 0, enforcement: { ...enforcement, verified: false } });
  workspace.reject(/cutoff is not verified/, 'start', undefined, 'E1');
  observe({ used: 0, enforcement });
  workspace.reject(/externally enforced deadline/, 'start', undefined, 'E1');
  workspace.ok('start', 'E1', workspace.intent('E1', { deadline }));
  workspace.reject(/no executor receipt/, 'start', workspaceIntent('E2'), 'E2');
  workspace.reject(/verified cutoff/, 'dispatch', { jobId: 'pod-1' }, 'E1');
  workspace.submit(
    'dispatch',
    {
      jobId: 'pod-1',
      cutoffAt: deadline,
      enforcement: 'Verified from executor',
    },
    'E1',
  );
  const accruing = {
    used: 6000,
    enforcement,
    applied: [{ attempt: 'Reports/E1', included: 6000, settled: false }],
  };
  observe({ ...accruing, unresolved: ['unclaimed-pod'] });
  workspace.reject(/unclaimed-pod/, 'start', workspaceIntent('E2'), 'E2');
  observe(accruing);
  const current = () =>
    workspace.ok('status').resources.find(({ id }) => id === 'cloud');
  assert.equal(current().used, 6000);
  assert.equal(current().held, 4000);
  assert.equal(current().available, 9000);
  const running = replay(
    JSON.parse(readFileSync(workspace.control, 'utf8')).events,
  );
  const cloud = contract.resources.find(({ id }) => id === 'cloud');
  assert.ok(
    balance(running, cloud, Date.parse(deadline) + 1).issues.some((issue) =>
      issue.includes('passed its cutoff'),
    ),
  );
  observe({
    ...accruing,
    applied: [{ ...accruing.applied[0], pending: 5000 }],
  });
  workspace.reject(
    /exceeded its reservation/,
    'start',
    workspaceIntent('E2'),
    'E2',
  );
  workspace.submit(
    'record',
    result('invalid', { usage: { cloud: null } }),
    'E1',
  );
  assert.equal(current().held, 5000);
  observe({
    used: 6500,
    enforcement,
    applied: [{ attempt: 'Reports/E1', included: 6500, settled: true }],
  });
  assert.equal(current().held, 0);
  assert.equal(current().available, 12500);
  workspace.ok('start', 'E2', workspace.intent('E2', { deadline }));

  function workspaceIntent(checkId) {
    return {
      harness: 'local',
      result: workspace.resultPath(checkId),
      deadline,
    };
  }
});

test('admits external capacity only from complete readings and deducts other workloads', (t) => {
  const workspace = fixture(t);
  const contract = goal();
  const source = 'pool-inventory';
  contract.resources.push({
    id: 'pool',
    kind: 'capacity',
    unit: 'GPUs',
    limit: 2,
    meter: { type: 'capacity', source, maxAgeSeconds: 120 },
  });
  setup(workspace, contract);
  workspace.submit('generate', { hypotheses });
  workspace.submit(
    'register',
    plan('explore', [
      check('E1', { hypotheses: ['H1'], resources: { pool: 1 } }),
      check('E2', { hypotheses: ['H2'], resources: { pool: 1 } }),
    ]),
  );
  const observe = snapshots(workspace, 'pool', source);
  observe({ occupied: 0, complete: false });
  workspace.reject(/incomplete meter inventory/, 'start', undefined, 'E1');
  observe({ occupied: 1 });
  workspace.ok('start', 'E1');
  workspace.reject(/only 0 available/, 'start', undefined, 'E2');
});

test('initializes a single inquiry and fails closed when its live ledger is missing', (t) => {
  const workspace = fixture(t);
  assert.equal(workspace.root, join(workspace.project, '.replot', 'reports'));
  assert.match(
    readFileSync(join(workspace.project, '.replot', '.gitignore'), 'utf8'),
    /\/\*\/runtime\//,
  );
  assert.equal(
    workspace.execute(workspace.project, 'init', 'Reports').status,
    1,
  );
  const saved = workspace.ok('checkpoint');
  assert.match(saved.checkpoint, /ledger-0-[a-f0-9]{12}\.json$/);
  unlinkSync(workspace.control);
  workspace.reject(/Missing ledger/, 'status');
  workspace.reject(/Missing ledger/, 'scope', goal());
  assert.equal(existsSync(workspace.control), false);
  assert.match(
    workspace.ok('restore', saved.checkpoint).paused,
    /Restored from checkpoint/,
  );
  workspace.reject(
    /Refusing to replace a live ledger/,
    'restore',
    undefined,
    saved.checkpoint,
  );
  workspace.reject(/paused/, 'scope', goal());
  workspace.submit('resume', {
    reason: 'No jobs were dispatched before the lost ledger',
  });
  assert.equal(workspace.ok('status').phase, 'scope');
});

test('does not initialize a second ledger in a linked Git worktree', (t) => {
  const temporary = realpathSync(mkdtempSync(join(tmpdir(), 'replot-git-')));
  t.after(() => rmSync(temporary, { recursive: true, force: true }));
  const project = join(temporary, 'canonical');
  const linked = join(temporary, 'worker');
  mkdirSync(project);
  const git = (...args) =>
    spawnSync('git', args, { cwd: project, encoding: 'utf8' });
  const init = git('init', '-q');
  if (init.error?.code === 'ENOENT') return t.skip('Git is unavailable');
  assert.equal(init.status, 0, init.stderr);
  const commit = git(
    '-c',
    'user.name=Replot Test',
    '-c',
    'user.email=replot@example.net',
    'commit',
    '--allow-empty',
    '-qm',
    'test fixture',
  );
  assert.equal(commit.status, 0, commit.stderr);
  const worktree = git('worktree', 'add', '--detach', linked);
  assert.equal(worktree.status, 0, worktree.stderr);
  const attempted = spawnSync(
    process.execPath,
    [script, linked, 'init', 'duplicate'],
    { encoding: 'utf8' },
  );
  assert.equal(attempted.status, 1, attempted.stdout);
  assert.match(attempted.stderr, /canonical checkout/);
  assert.equal(existsSync(join(linked, '.replot')), false);
});

test('recovers a worker hint and durable result without releasing an interrupted sibling', (t) => {
  const workspace = fixture(t);
  setup(workspace);
  workspace.submit('bind', { harness: 'custom-executor', sessionId: 'parent' });
  workspace.submit('generate', { hypotheses });
  workspace.submit(
    'register',
    plan('explore', [
      check('E1', { hypotheses: ['H1'] }),
      check('E2', { hypotheses: ['H2'], resources: { time: 5 } }),
    ]),
  );
  for (const id of ['E1', 'E2']) {
    workspace.ok(
      'start',
      id,
      workspace.intent(id, { harness: 'custom-executor', sessionId: 'parent' }),
    );
    workspace.submit('dispatch', { workerId: `worker-${id}` }, id);
  }
  const portableEvent = {
    harness: 'custom-executor',
    kind: 'tool-or-turn-error',
    sessionId: 'parent',
    workerId: 'worker-E1',
    nativeId: 'tool-1',
    rawInput: 'private arguments',
  };
  // If a writer is busy, the hook still publishes its observation for recovery.
  writeFileSync(`${workspace.control}.lock`, 'test writer');
  for (let index = 0; index < 2; index++) {
    const observed = spawnSync(process.execPath, [hook, workspace.project], {
      input: JSON.stringify(portableEvent),
      encoding: 'utf8',
    });
    assert.equal(observed.status, 0, observed.stderr);
  }
  unlinkSync(`${workspace.control}.lock`);
  const reported = workspace.write('worker-result.json', {
    ...result(),
    attempt: 'Reports/E2',
  });
  workspace.ok('report', 'E2', reported);
  workspace.ok('report', 'E2', reported);
  const recovered = workspace.ok('recover');
  assert.equal(recovered.observations.length, 1);
  assert.equal(recovered.observations[0].attempt, 'Reports/E1');
  assert.equal(JSON.stringify(recovered).includes('private arguments'), false);
  assert.deepEqual(
    recovered.attempts.map(({ result }) => result),
    ['missing', 'ready-to-review'],
  );
  const premature = workspace.run('record', 'E2', workspace.resultPath('E2'));
  assert.equal(premature.status, 1);
  assert.match(premature.stderr, /has stopped/);
  workspace.ok('record', 'E2', workspace.resultPath('E2'), '--stopped');
  workspace.reject(/every registered check/, 'review', {
    next: 'finish',
    reason: 'E1 remains unaccounted for',
  });
  assert.equal(workspace.ok('recover').attempts[0].id, 'E1');
  assert.match(
    readFileSync(join(workspace.root, 'SUMMARY.md'), 'utf8'),
    /1 active reservations/,
  );
});

test('audits missing pins and accepts relocation only for identical bytes', (t) => {
  const workspace = fixture(t);
  setup(workspace);
  beginComparison(workspace);
  renameSync(
    join(workspace.root, 'protocol.md'),
    join(workspace.root, 'protocol-archived.md'),
  );
  assert.match(
    workspace.ok('recover').pins.activeIssues[0].message,
    /protocol.md is unavailable/,
  );
  workspace.write('different.md', 'A changed protocol');
  workspace.reject(/byte-for-byte/, 'relocate', {
    from: 'protocol.md',
    to: 'different.md',
    reason: 'Moving files',
  });
  workspace.submit('relocate', {
    from: 'protocol.md',
    to: 'protocol-archived.md',
    reason: 'Same bytes in archive',
  });
  assert.deepEqual(workspace.ok('audit').activeIssues, []);
  workspace.ok('start', 'E1');
});

test('blocks candidate checks until scope, setup, and hypothesis generation are recorded', (t) => {
  const workspace = fixture(t);
  workspace.reject(/expected run/, 'start', undefined, 'E1');
  workspace.reject(
    /numeric threshold/,
    'scope',
    goal({
      requirements: [
        {
          id: 'R1',
          metric: 'latency',
          unit: 'seconds',
          cases: ['main'],
          rule: { operator: '<' },
        },
      ],
    }),
  );
  assert.equal(
    JSON.parse(readFileSync(workspace.control, 'utf8')).events.length,
    0,
  );
  setup(workspace);
  workspace.reject(
    /expected setup or register or confirm/,
    'register',
    plan('explore', [check('E1')]),
  );
  workspace.reject(/breadthReason/, 'generate', {
    hypotheses: [hypotheses[0]],
  });
});

test('runs a whole registered round before selection and confirms every required case', (t) => {
  const workspace = fixture(t);
  setup(workspace);
  beginComparison(workspace);
  workspace.reject(/every registered check/, 'review', {
    next: 'confirm',
    reason: 'Too early',
  });
  finishComparison(workspace);
  workspace.reject(/every generated hypothesis/, 'review', {
    next: 'explore',
    reason: 'Incomplete',
    hypotheses: [comparison[0]],
  });
  selectCandidate(workspace);
  confirm(workspace, success);
  const closed = workspace.submit('close', {
    verdict: 'achieved',
    reason: 'All criteria confirmed',
    coverage: 'Both routes at peak load',
  });
  assert.equal(closed.verdict, 'achieved');
  const { warnings, summaryUpdated, ...recorded } = closed;
  assert.deepEqual(warnings, []);
  assert.equal(summaryUpdated, true);
  assert.deepEqual(workspace.ok('status'), recorded);
  workspace.reject(/closed/, 'reopen', {
    next: 'explore',
    reason: 'Stretch request',
  });
});

test('blocks a duplicate claim and concurrent work that overcommits capacity', (t) => {
  const workspace = fixture(t);
  setup(workspace);
  beginComparison(workspace);
  workspace.ok('start', 'E1');
  workspace.reject(/already running/, 'start', undefined, 'E1');
  workspace.reject(/only 0 available/, 'start', undefined, 'E2');
  workspace.reject(
    /has stopped/,
    'record',
    result('invalid', { stopped: false }),
    'E1',
  );
  workspace.submit('record', result('invalid'), 'E1');
  assert.equal(workspace.ok('start', 'E2').checks[1].status, 'running');
});

test('does not admit the same check from two concurrent processes', async (t) => {
  const workspace = fixture(t);
  setup(workspace);
  beginComparison(workspace);
  const launch = () =>
    new Promise((resolve, reject) => {
      const child = spawn(
        process.execPath,
        [script, workspace.root, 'start', 'E1', workspace.intent('E1')],
        { stdio: 'ignore' },
      );
      child.once('error', reject);
      child.once('exit', resolve);
    });
  assert.deepEqual((await Promise.all([launch(), launch()])).sort(), [0, 1]);
  assert.equal(workspace.ok('status').checks[0].status, 'running');
});

test('holds selection when new counterevidence invalidates a prior challenge', (t) => {
  const workspace = fixture(t);
  setup(workspace);
  beginComparison(workspace);
  finishComparison(workspace);
  workspace.reject(/decisive check/, 'review', {
    next: 'confirm',
    reason: 'The comparison no longer distinguishes the rival',
    hypotheses: [
      comparison[0],
      { ...comparison[1], disposition: 'unresolved' },
    ],
    challenge,
    candidate: 'batch-v2',
    invalidates: ['E2'],
  });
  assert.equal(workspace.ok('status').phase, 'review');
});

test('holds verification budget and requires a justified repeat for an equivalent check', (t) => {
  const workspace = fixture(t);
  setup(workspace);
  workspace.submit('generate', { hypotheses });
  const first = check('E1', {
    key: 'same-procedure',
    hypotheses: ['H1'],
    resources: { time: 71 },
  });
  const second = check('E2', { key: 'same-procedure', hypotheses: ['H2'] });
  workspace.reject(
    /duplicates E1/,
    'register',
    plan('explore', [first, second]),
  );
  workspace.submit(
    'register',
    plan('explore', [
      first,
      { ...second, repeatOf: 'E1', repeatReason: 'Independent replication' },
    ]),
  );
  workspace.reject(/only 70 available/, 'start', undefined, 'E1');
});

test('rejects tampered preregistration, then permits an auditable return to setup', (t) => {
  const workspace = fixture(t);
  setup(workspace);
  workspace.submit('generate', { hypotheses });
  workspace.write('comparison.md', 'The registered analysis');
  workspace.submit(
    'register',
    plan('explore', [
      check('E1', { hypotheses: ['H1'], protocol: 'comparison.md' }),
      check('E2', {
        hypotheses: ['H2'],
        protocol: 'comparison.md',
        resources: { time: 5 },
      }),
    ]),
  );
  workspace.ok('start', 'E1');
  workspace.write('comparison.md', 'Changed rule after observing E1');
  workspace.reject(
    /Frozen record comparison.md changed/,
    'start',
    undefined,
    'E2',
  );
  workspace.reject(/Frozen record/, 'record', result(), 'E1');
  workspace.submit('pause', {
    reason: 'The analysis changed during execution',
  });
  workspace.submit('record', result('invalid'), 'E1');
  workspace.submit(
    'record',
    { outcome: 'not-run', reason: 'The round was invalidated' },
    'E2',
  );
  workspace.submit('resume', {
    reason: 'The canceled round is ready for review',
  });
  workspace.submit('review', {
    next: 'prepare',
    reason: 'Reopen the invalid comparison without using its scores',
    hypotheses: hypotheses.map(({ id }) => ({
      id,
      disposition: 'unresolved',
      reason: 'No valid discriminator',
    })),
  });
  const ledger = JSON.parse(readFileSync(workspace.control, 'utf8'));
  assert.equal(
    ledger.events.filter(({ action }) => action === 'register').length,
    2,
  );
  assert.equal(workspace.ok('status').phase, 'prepare');
});

test('makes a scheduled challenge a prerequisite to confirmation', (t) => {
  const workspace = fixture(t);
  setup(workspace);
  beginComparison(workspace);
  finishComparison(workspace);
  const scheduled = {
    ...challenge,
    action: 'schedule',
    reason: 'Current coverage cannot exclude the rival',
  };
  workspace.reject(/scheduled challenge before confirmation/, 'review', {
    next: 'confirm',
    reason: 'Premature',
    candidate: 'batch-v2',
    hypotheses: comparison,
    challenge: scheduled,
  });
  workspace.submit('review', {
    next: 'explore',
    reason: 'Need a challenge',
    hypotheses: comparison,
    challenge: scheduled,
  });
  const next = hypotheses.map((entry) => ({
    ...entry,
    id: `${entry.id}-next`,
  }));
  workspace.submit('generate', { hypotheses: next });
  workspace.reject(
    /include the scheduled challenge/,
    'register',
    plan('explore', [check('E4', { hypotheses: next.map(({ id }) => id) })], {
      id: 'Round-next',
    }),
  );
});

test('charges unknown usage until it is reconciled and rejects negative accounting', (t) => {
  const workspace = fixture(t);
  setup(workspace);
  workspace.submit('generate', { hypotheses });
  workspace.submit(
    'register',
    plan('explore', [
      check('E1', { hypotheses: ['H1'], resources: { time: 60 } }),
      check('E2', { hypotheses: ['H2'], resources: { time: 15 } }),
    ]),
  );
  workspace.ok('start', 'E1');
  workspace.reject(
    /Invalid actual usage/,
    'record',
    result('supported', { usage: { time: -1 } }),
    'E1',
  );
  workspace.submit(
    'record',
    result('supported', { usage: { time: null } }),
    'E1',
  );
  workspace.reject(/only 10 available/, 'start', undefined, 'E2');
  workspace.submit(
    'reconcile',
    { reason: 'Retrieved the metering record', usage: { time: 20 } },
    'E1',
  );
  assert.equal(workspace.ok('start', 'E2').checks[1].status, 'running');
});

test('records bounded infeasibility with a retrievable proof', (t) => {
  const workspace = fixture(t);
  workspace.submit('scope', goal());
  workspace.submit('prepare', {
    baseline: 'v1',
    method: 'Check an analytical lower bound',
    scoring: 'Compare the bound with the target',
    controls: 'Use the fixed bandwidth and exact output size',
  });
  workspace.submit('register', plan('setup', [check('E0')]));
  workspace.ok('start', 'E0');
  workspace.submit(
    'record',
    result('refuted', {
      reason: 'The bandwidth bound exceeds the maximum time',
    }),
    'E0',
  );
  workspace.submit('review', {
    next: 'finish',
    reason: 'The fixed transfer constraint rules out the goal',
  });
  workspace.write(
    'proof.md',
    'All permitted routes must transmit at least 1,000 MB at a fixed maximum of 20 MB/s. That takes at least 50 seconds.',
  );
  assert.equal(
    workspace.submit('close', {
      verdict: 'infeasible',
      reason: 'Unavoidable transfer time exceeds the latency target',
      coverage:
        'Every permitted implementation sends the same minimum required transfer',
      proofKind: 'bound',
      proof: 'proof.md',
      domain: 'Fixed output size and fixed network cap',
    }).verdict,
    'infeasible',
  );
});

test('requires a guarded baseline-only probe to retain the same baseline', (t) => {
  const workspace = fixture(t);
  setup(
    workspace,
    goal({
      mode: 'baseline-only',
      approval: 'Owner authorized baseline scoping only',
    }),
  );
  workspace.reject(
    /candidate selected at review/,
    'register',
    plan('confirm', [check('E3')], {
      candidate: 'new-worker',
      independence: 'Fresh replay',
    }),
  );
  confirm(workspace, success, 'deployed-v1');
  assert.equal(
    workspace.submit('close', {
      verdict: 'achieved',
      reason: 'Baseline measured',
      coverage: 'Agreed baseline cases',
    }).phase,
    'closed',
  );
});

for (const [scenario, values, missing] of [
  [
    'missing legacy coverage',
    success.filter(({ case: caseId }) => caseId === 'main'),
    'R1/legacy',
  ],
  [
    'near miss',
    success.map((row) =>
      row.requirement === 'R1' && row.case === 'legacy'
        ? { ...row, value: 46 }
        : row,
    ),
    'R1/legacy',
  ],
  [
    'failed completeness rubric',
    success.map((row) =>
      row.requirement === 'R2' ? { ...row, value: false } : row,
    ),
    'R2/legacy',
  ],
]) {
  test(`does not mark ${scenario} achieved or infeasible`, (t) => {
    const workspace = fixture(t);
    setup(workspace);
    beginComparison(workspace);
    finishComparison(workspace);
    selectCandidate(workspace);
    confirm(workspace, values);
    workspace.reject(new RegExp(missing), 'close', {
      verdict: 'achieved',
      reason: 'Premature success',
      coverage: scenario,
    });
    workspace.reject(/bound or complete enumeration/, 'close', {
      verdict: 'infeasible',
      reason: 'This test missed',
      coverage: scenario,
      proof: 'evidence.md',
      domain: 'Only the tested routes',
    });
    assert.equal(
      workspace.submit('close', {
        verdict: 'not-found',
        reason: 'Bounded search stopped',
        coverage: scenario,
      }).verdict,
      'not-found',
    );
  });
}

test('requires an actual evidence file and manual recipe for code-backed results', (t) => {
  const workspace = fixture(t);
  workspace.submit('scope', goal());
  workspace.submit('prepare', {
    baseline: 'v1',
    method: 'Replay',
    scoring: 'Output validation',
    controls: 'Representative export footprint',
  });
  workspace.submit('register', plan('setup', [check('E0', { code: true })]));
  workspace.ok('start', 'E0');
  workspace.reject(/reproduction is required/, 'record', result(), 'E0');
  workspace.reject(
    /ENOENT.*unavailable.md/,
    'record',
    result('supported', { reproduction: 'unavailable.md' }),
    'E0',
  );
  workspace.submit(
    'record',
    result('supported', { reproduction: 'reproduce.md' }),
    'E0',
  );
  assert.equal(workspace.ok('status').phase, 'review');
});
