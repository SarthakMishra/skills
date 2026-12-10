# Use the workflow guard

Run `node <skill-dir>/scripts/replot.mjs <inquiry-dir> <action> ...`. Use
the installed skill path and the initialized `.replot/<inquiry-id>/`.
Use [project lifecycle](project-lifecycle.md) for `init`, `bind`,
`recover`, `checkpoint`, `restore`, `audit`, and `relocate`. `status` is a read of
the ledger; it does not reconcile jobs or audit evidence.
Use [meter records](resource-meters.md#publish-snapshots-to-the-guard) for
`meter <snapshot.json>` and external or agent allocations.

The guard owns `runtime/control.json`. It retains accepted transitions, input
records, and hashes of frozen files. Give each new record a new path. Never
edit the ledger or overwrite a registered protocol. Keep `inquiry.md` for
technical rationale and `SUMMARY.md` for the user; link to the ledger and
evidence instead of maintaining another phase tracker. All input paths are
relative to the inquiry directory. For separately stored artifacts, pin a
local record with the immutable revision or digest and retrieval instructions.

| Phase reported by `status` | Action and arguments                                                   | Result                                                                        |
| -------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `scope`                    | `scope goal-v1.json`                                                   | Locks the approved goal and limits.                                           |
| `prepare`                  | `prepare bench-v1.json`                                                | Locks the bench plan.                                                         |
| `setup`                    | `register <setup-plan.json>`                                           | Locks baseline and validity checks.                                           |
| `explore`                  | `generate <hypotheses.json>`                                           | Saves the hypothesis set before test registration.                            |
| `register`                 | `register <explore-plan.json>`                                         | Locks the checks and their rules.                                             |
| `run`                      | `start <check-id> <intent.json>`                                       | Claims once, reserves resources, and saves the dispatch intent before launch. |
| `run`                      | `dispatch`, `report`, then `record <check-id> <result.json> --stopped` | Records worker identity and result separately from the verified disposition.  |
| `review`                   | `review <review.json>`                                                 | Routes the entire round to its next phase.                                    |
| `confirm`                  | `register <confirm-plan.json>`                                         | Locks independent confirmation for the selected candidate.                    |
| `finish`                   | `close <outcome.json>`                                                 | Sets the evidence-based verdict.                                              |

Use `pause <record.json>` at a checkpoint, approval boundary, or suspected
invalidation. A pause prevents new launches; continue recording stopped checks
and resource usage. Use `resume <record.json>` after the pause is resolved or
to complete the review of an aborted round. Both records require `reason`.
If execution status is uncertain, inspect actual jobs and artifacts; do not
start a recorded or running check again.

When a locked round is invalidated, record affected checks as `invalid` or
`not-run` after safely stopping any running work. Review the round with `next`
set to `prepare` or `scope` if the bench or goal needs repair. Between rounds,
use `reopen <record.json>` with `next` (`scope`, `prepare`, or `explore`),
`reason`, `evidence`, and `affected` (IDs or explanation). A goal revision
requires new approval and keeps the original inquiry ID and resource limits.
Use a new, linked inquiry for an authorized new budget or follow-up attempt.
In `review` or `reopen`, list any previously recorded checks newly invalidated
under `invalidates`. Their original results remain in the ledger and cannot
clear a challenge or verification requirement.

The guard checks the evidence trail and reservations against what is
recorded. It does not measure resource use, certify evidence, or block tools
called outside this path. Use one ledger on a filesystem with reliable
exclusive creates and atomic replacement. Workers return artifacts to the
coordinator. If the lock is stale, verify the writer has stopped before
clearing it; a cleared lock does not release any check reservation. If the
host cannot run the guard or meet these conditions, scope and review only.

## Scope and bench records

Example structure for `goal-v1.json` (illustrative values):

```json
{
  "id": "ExportLatency",
  "objective": "Make complete exports available in under 45 seconds",
  "mode": "delivery",
  "scope": "Main and legacy export routes at peak load",
  "approval": "Spec §3 and decision owner approval on Dec 10",
  "baselinePlan": "Measure the deployed worker in the setup round",
  "requirements": [
    {
      "id": "R1",
      "metric": "p95 time from request to complete, readable download",
      "unit": "seconds",
      "cases": ["main", "legacy"],
      "rule": { "operator": "<", "threshold": 45 }
    },
    {
      "id": "R2",
      "metric": "Completeness of each export",
      "unit": "pass/fail",
      "cases": ["main", "legacy"],
      "rule": {
        "operator": "pass",
        "rubric": "Every expected row is present exactly once"
      }
    }
  ],
  "resources": [
    {
      "id": "time",
      "unit": "seconds",
      "kind": "budget",
      "limit": 7200,
      "reserve": 1800
    },
    { "id": "cpu", "unit": "cores", "kind": "capacity", "limit": 4 }
  ]
}
```

Record mandatory constraints as requirements when confirmation must verify
them. Numeric operators are `<`, `<=`, `>=`, and `>`. Resource quantities are
nonnegative safe integers in named units; use cents, seconds, or another
appropriate base unit. `reserve` protects baseline and confirmation, and
applies to budgets. `mode` is `decision`, `delivery`, or the separately
authorized `baseline-only`. For a new attempt, link the prior inquiry and
approval in `inquiry.md` and use a different ID and directory.

`bench-v1.json` needs `baseline` (pinned snapshot or authoritative no-change
comparison), `method`, `scoring`, and `controls`. Include enough information
or links to reconstruct the locked method. The setup evidence must show the
baseline and controls work; a descriptive bench record alone does not
advance the phase.

In the bench or round plan, list local runner, configuration, or input
manifest files under `files` to freeze their contents with the record.
For evaluator-only files, use an immutable reference from the evaluator
and keep access separate.

## Hypothesis, plan, and result records

- `generate` takes `hypotheses`: an array of `{id, mechanism, prediction,
  refuter}` with new IDs. Include `breadthReason` if only one mechanism is
  defensible. Keep earlier hypothesis links and rationale in the inquiry
  record.
- `register` takes `id`, `kind` (`setup`, `explore`, `confirm`), `rule`,
  `stop`, and `checks`. Each check has a new `id`, a stable `key` for equivalent
  work under this bench and round kind, an `owner`, its `protocol` file path,
  `code` (boolean), and a `resources` object mapping resource IDs to requests.
  A repeated key needs `repeatOf` (the last check with that key) and
  `repeatReason`. For exploration, give each check `hypotheses` (IDs);
  list deliberately untested hypotheses under `excluded` (ID to reason).
  Set `challenge: true` on a discriminating check. Confirmation also needs
  `candidate` (the selected immutable snapshot) and `independence` explaining
  why the evidence did not inform selection or tuning.

### Dispatch and result records

`start <check-id> <intent.json>` requires `harness` (a stable label, or
`local`), `sessionId` for nonlocal dispatch, and a
unique `result` path such as `checks/e01/result.json`. It returns the stable
attempt ID (`<inquiry-id>/<check-id>`). Pass the attempt ID and canonical
inquiry path to the executor; use the attempt ID as the submission key when
the executor allows it.

`dispatch <check-id> <receipt.json>` attaches `workerId`, `jobId`, or both
without replacing an already recorded identity. The worker writes a draft
with `attempt` and calls `report <check-id> <draft.json>` to publish it
atomically at the reserved path. While the attempt is active, `report` is
idempotent for identical bytes and cannot release resources. A remote worker can return the draft and its
artifacts for the coordinator to publish.

`record` takes `outcome` (`supported`, `refuted`, `inconclusive`, `invalid`,
`blocked`, `not-run`) and `reason`. For an admitted check, pass `--stopped`
only after verifying the executor and its jobs have stopped. A started
check's record must contain its `attempt`. A usable result comes from the
reserved result path. An interrupted attempt can have a separate invalid
or blocked record that preserves the original partial artifacts. Record
non-runs without `start` or `--stopped`. Include `usage` for
each requested budget resource; use `null` if unknown. The guard charges
the full reservation for unknown usage until `reconcile <check-id>
  <record.json>` receives `reason` and the now-known `usage`. For usable
results link `evidence` and, if `code` is true, `reproduction`. Record
numeric or rubric results in `measurements`, an array of `{requirement,
  case, value}`. For confirmation, record one final, preregistered value per
required case. Use a boolean for rubrics.

## Review and close records

`review` takes `next` and `reason`. Use `explore` for a new round, `confirm`
with `candidate` to select one route, `prepare` or `scope` to repair the
corresponding basis, or `finish` to present the outcome. A setup round that
passes goes to `explore`, or directly to `confirm` for `baseline-only`.
Ordinary confirmation follows exploration and review, even if a registered
check verifies authoritative evidence by inspection rather than new execution.

An exploratory review includes a `hypotheses` row for each generated ID with
`id`, `disposition` (`supported`, `refuted`, `deprioritized`, `unresolved`),
and `reason`. To continue search or select a candidate, include `challenge`
with `premise`, `rival`, `discriminator`, `reason`, and `action`:

| Challenge action | Meaning                                                                                            |
| ---------------- | -------------------------------------------------------------------------------------------------- |
| `tested`         | Include `check`, the ID of a decisive check registered as a challenge on the current bench.        |
| `schedule`       | Use `next: "explore"` and register the challenge in the next round. Resolve it before confirming.  |
| `not-material`   | Explain why no affordable challenge could change the decision; keep the scope of the claim honest. |

`close` takes `verdict` (`achieved`, `infeasible`, `not-found`, `unverified`),
`reason`, and `coverage`. An `infeasible` verdict also needs `proofKind`
(`bound` or `enumeration`), `domain`, and a `proof` file. An `achieved` verdict
requires a reviewed confirmation whose recorded values meet every locked
case and criterion. Use `unverified` to stop between rounds without a
conclusive outcome. If blocked in `scope` before an agreement exists, record
the blocker in the summary rather than inventing an approved goal.

**Bad (conceptual):** Edit a frozen plan to make the first result pass, then
announce a winner while another check is still running.

**Good (conceptual):** Keep the old plan and the result. Account for every
registered check, review the set, and register a new comparison if a revised
rule is justified. The guard rejects a changed plan or an incomplete review.
