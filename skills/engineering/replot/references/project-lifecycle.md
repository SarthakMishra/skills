# Keep inquiry files and execution state recoverable

## Initialize and store

Use the project's canonical checkout, even if workers use other worktrees.
Run `node <skill-dir>/scripts/replot.mjs <project-root> init <inquiry-id>`.
Pass the returned `.replot/<inquiry-id>/` path to all guard commands. A
worker in another checkout or host sends results back to that coordinator;
it does not initialize another copy. The guard stops if an existing inquiry's
ledger is missing. Restore an approved checkpoint instead of initializing
over the lost history.

| Keep in Git when shareable                                                                                                                                                                    | Keep out of Git                                                                                                           |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `SUMMARY.md`, `inquiry.md`, goal and bench revisions, protocols, run manifests, code or immutable snapshots, and reproduction instructions. Keep filenames lowercase apart from `SUMMARY.md`. | `runtime/`: live `control.json`, its lock and temporary files, hook receipts, local checkpoints, and scratch run outputs. |

Initialization adds a scoped rule in `.replot/.gitignore` for inquiry
`runtime/` directories. Back up the ledger at handoffs and reviews. Keep
raw evidence needed to defend a result in approved artifact storage and
track its digest and retrieval instructions. Keep restricted inputs in
their existing access boundaries. Commit shareable checkpoints when authorized.

## Wire lifecycle observations

Read the active harness's current first-party hook documentation before
wiring anything. Determine which callbacks report session start/resume,
worker start/end, interruption, tool or turn failure, and job changes.
Use only events the installed version supports. With approval, configure
the native callbacks in the active project and preserve unrelated settings.
The initializer does not find or modify harness settings.

Have the native adapter invoke
`node <skill-dir>/scripts/hook-command.mjs <canonical-project-root>` with
one JSON object on stdin. This is Replot's format, not the host's:

```json
{
  "harness": "workspace-agent",
  "kind": "worker-ended",
  "sessionId": "session-1",
  "workerId": "worker-4",
  "nativeId": "receipt-13",
  "observedStatus": "unknown"
}
```

Use a consistent harness label and one of `session-started`, `session-ended`,
`interrupted`, `worker-started`, `worker-ended`, `tool-or-turn-error`, or
`job-updated`. Include a correlatable `sessionId`, `workerId`, or `jobId`,
and `nativeId` if the host provides a stable receipt ID. Translate only
reported states; use `unknown` for an unclassified event. Omit prompts,
tool arguments, and transcripts.

After native review or activation, use `bind <binding.json>` with `harness`
and the current native `sessionId` when known. Use IDs exposed by the
harness, not a guessed match by job name or `cwd`. Confirm that a harmless
event for the bound session appears in `status` or `recover`. Run `recover`
explicitly at least once; initialization may occur after session start.
If the host cannot expose an ID or the callback does not arrive, continue
using explicit recovery.

Adapters submit only recognized lifecycle observations for bound sessions
or known attempts. They do not copy prompts or tool arguments. The guard
deduplicates receipts and refreshes the machine status block in `SUMMARY.md`.
An unmatched worker callback is at most a session observation. No callback
proves a job has stopped, releases resources, records a result, or starts
a retry.

## Resume and reconcile

1. Run `recover` before dispatching more work. Read the ledger revision,
   job and worker IDs, pending results, and active pin issues it reports.
   The command catches up the machine summary but cannot query every executor.
2. Check each uncertain attempt in its executor or through its durable job
   and result receipts. If it is running or cannot be found conclusively,
   retain its reservation. Do not turn a stale hook, lease, or writer lock
   into proof of termination. A writer lock and a job reservation are
   separate.
3. If the job stopped with a complete result, verify its evidence and record
   it once using `record ... --stopped`. If evidence is missing or partial,
   preserve what exists and record `blocked` or `invalid` with actual usage
   or `null`. A retry gets a new check and attempt ID in a newly registered
   round. If submission was interrupted before its job ID was saved, query by
   the recorded attempt key if the executor supports it; absence of a callback
   is not evidence that nothing ran.
4. Leave independent checks running if their premises and reserves still
   hold. If the incident affects a shared bench or assumption, pause and
   repair the dependent work. Account for every registered check before
   review. Update the narrative in `inquiry.md` and `SUMMARY.md` from the
   accepted results, preserving prior entries.

**Bad (conceptual):** A subagent-stop hook releases the GPU while a job
submitted by the subagent is still running.

**Good (conceptual):** The callback records an observation. Recovery
checks the job ID, holds the reservation until termination is verified,
and ingests the published result without rerunning the check.

## Checkpoint and audit

Use `checkpoint` to write an exact ledger snapshot under
`runtime/checkpoints/`. Save it with the frozen source files or immutable
locators in the approved durable backup. Keep its original filename.
For a missing ledger, use `restore <absolute-checkpoint-path>` in the
existing inquiry directory after confirming no live coordinator owns it.
The guard verifies the checkpoint name against its bytes and revision,
refuses to replace a live ledger, and pauses a restored active inquiry.
On handoff or restore, reconcile outstanding jobs, including any dispatched
after the checkpoint, before `resume`. A Git checkout of the research
files alone is not a running inquiry.

Use `audit` or `recover` to distinguish missing or changed active pins from
historical ones. Pin small local manifests for remote artifacts; audit checks
their bytes, and the coordinator verifies remote availability and digests
when the evidence is needed. Ordinary Markdown links and outside processes
may change without a hook. Use check IDs in narrative links so they can be
resolved against the recorded evidence.

- **Identical bytes moved:** restore the original path or
  `relocate <record.json>` with `from`, `to`, and `reason`. The guard only
  accepts a destination matching the frozen digest and appends an alias.
- **Content changed:** keep the old record, create a new revision, and
  [reopen affected decisions](reorientation.md#repair-the-dependency-chain).
  Update current links without rewriting historical claims.
- **Unavailable evidence:** restore it or record the gap and reassess the
  affected gates. If the inquiry is closed, add a linked correction instead
  of changing the original verdict.
