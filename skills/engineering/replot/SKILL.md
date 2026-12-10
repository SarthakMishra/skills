---
name: replot
description: Reach a difficult goal through research and bounded experiments that can reopen earlier decisions. Use to prove an architecture, de-risk a proposal, choose among approaches when evidence could change the route, or adopt or resume a multi-step investigation. Skip routine implementation, known fixes, and plans that only sequence understood work.
compatibility: Guarded experimentation requires a shell with Node.js 22.13 or later and a writable inquiry directory. Without the guard, use scoping and evidence review only.
---

# Replot

Read the goal, project constraints, and existing inquiry record. Finish with
a verified result or a bounded negative verdict and an evidence trail showing
what changed the route.

Use the [workflow guard](references/workflow-control.md) at every transition.
[Initialize `.replot/<inquiry-id>/`](references/project-lifecycle.md#initialize-and-store)
explicitly in the canonical checkout. If useful, wire [portable lifecycle observations](references/project-lifecycle.md#wire-lifecycle-observations)
using the active harness's current documentation. On resume, [recover the ledger, jobs,
and evidence](references/project-lifecycle.md#resume-and-reconcile) before new
launches. If the guard is unavailable, scope and review evidence only. Keep
[the summary](references/user-summary.md) current; chat links to it and asks
for decisions or approvals.

## 1. Agree on success (`scope`)

[Adopt prior work](references/inquiry-record.md#start-or-resume) and establish
[the audience and summary](references/user-summary.md#initialize-the-summary).
Use [goal measurement](references/test-bench.md#measure-the-goal) to define
the outcome, necessary metrics or pass/fail rubrics, covered cases, fixed
constraints, and decision authority. Research existing facts before grilling
the user on material ambiguity. Use an agreed spec as authority; otherwise
obtain agreement on unsettled criteria. If a new baseline is necessary to
choose a target, use the [authorized baseline-only branch](references/test-bench.md#scope-a-baseline-only-probe).
Set [project limits](references/shared-execution.md#set-project-limits) for
the coordinator, workers, and external resources. Before authorizing metered
work, establish [fresh meters and independent cutoffs](references/resource-meters.md).

Advance when `scope` accepts the approved requirements and resources. Default
to recommending a decision; deliver a change when requested.

## 2. Validate the evidence method (`prepare`, `setup`)

[Establish the bench](references/test-bench.md#establish-the-bench) for
empirical comparisons, or define an inspection or analysis procedure for
direct verification. Lock the baseline, measurement, scoring, and operating
conditions. Apply [scoring protections](references/confirmatory-check.md#protect-the-score)
if the candidate or its author could access answers, alter scoring, or
bypass measured work.

Register a setup round and run it using step 4. Inspect applicable baseline
artifacts or measure the baseline and exercise known good and bad outputs.
Advance when the guarded setup review accepts the validity checks. Repair the
method or report the blocker if they fail.

## 3. Generate and register a round (`explore`, `register`)

Follow [hypothesis rounds](references/hypothesis-rounds.md#generate-before-testing).
Generate distinct explanations or approaches before designing tests for the
chosen set. Map the relevant premises and decisions. Give each alternative a
prediction, a potential refuter, and a link to a requirement. Lock the
comparison, rules, resources, and stopping conditions before collecting
outcomes. A discovery after this point belongs to a future round.

Before a costly or hard-to-reverse commitment, [define its evidence gate](references/reorientation.md#define-a-commitment-gate).
If the gate depends on a measured comparison or causal claim, use frozen
confirmation before clearing it.
Advance when `generate` and `register` have recorded separate, complete
outputs for the round.

## 4. Run the locked checks (`run`)

Before each launch or delegation, use `start` with a dispatch intent to claim
the check and reserve its resources. Attach the executor's job or worker ID
with `dispatch` as soon as it is known. For code-backed checks,
[organize shared code and the manual reproduction entry](references/experiment-artifacts.md).
Use [shared execution](references/shared-execution.md#claim-and-reserve-before-starting)
when agents or runs share capacity and [bounded delegation](references/shared-execution.md#delegate-bounded-checks)
when independent work would save time within quota.

Publish the worker result with `report`. The coordinator uses `record` after
verifying the work has stopped, and accounts for every non-run. After each result,
[check for invalidation](references/reorientation.md#classify-what-the-evidence-changes)
and [update the summary](references/user-summary.md#update-after-each-check).
Suspend threatened work immediately, preserving valid evidence. Apply
preregistered stops, reconcile usage, and account for every remaining check
before advancing. Keep comparisons and candidate selection for the review.

## 5. Review the round and choose the next phase (`review`)

[Review every hypothesis and challenge the leader](references/hypothesis-rounds.md#review-and-challenge).
Compare valid like-for-like evidence with the registered rule. Narrow toward
promising mechanisms only after checking what could overturn the choice. If
progress stalls or a shared premise fails, [repair the dependency chain](references/reorientation.md#repair-the-dependency-chain)
and return to the earliest affected phase.

Advance when `review` accounts for the whole round and accepts the next
phase. Generate a new round, confirm the selected route, or prepare to close
when no further authorized check can change the outcome.

## 6. Confirm and close (`confirm`, `finish`)

Register a separate [frozen confirmation](references/confirmatory-check.md#freeze-before-seeing-the-results)
and run it through steps 4 and 5. Verify every required case using the locked
goal criteria. For delivery, exercise the actual change through its normal
entry points. Route invalidations through step 5.

[Record the outcome](references/closeout.md), run the `close` guard, and
update the summary. Save a [checkpoint](references/project-lifecycle.md#checkpoint-and-audit)
at close or handoff. Distinguish verified achievement, bounded infeasibility,
no qualifying route found, and unverified work. Leave acceptance of a near
miss or a new stretch attempt to the user.
