# Coordinate work and resources

## Set project limits

Before launching experiments, record the resources this inquiry will use and
who can approve changes. Use the project's allocation and current availability,
including capacity already used or reserved by other work. Record limits,
units, how usage will be checked, and reset windows for quotas.
Count the coordinating agent and delegated agents as resources. Read
[metering and shutdown](resource-meters.md) before allocating paid API use,
a share of subscription quota, or billable jobs. Create and verify the
needed collectors and independent stop controls before dispatch.

| Resource type             | Record                                                                                                            |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Consumed over the inquiry | Total allowable spend, model tokens or quota, cloud or local compute hours, and time or deadline, where relevant. |
| Shared while work runs    | Usable CPU cores, RAM, GPU slots and VRAM, worker slots, disk headroom, and request rate, where relevant.         |

Set aside what baseline and confirmatory runs require before allocating
exploration. Give each check a resource estimate, a cap, and a stop condition.
For each resource, track the project cap, verification reserve, active
reservations, and reconciled use. Prioritize checks by which decision they can
change. When only local capacity is known, use serial checks that fit it.
Ask the resource owner before committing scarce, paid, or shared capacity
whose availability you cannot establish.

Done when the inquiry has a documented allowance for each resource it will
use, a way to account for it, and a protected verification allowance where
verification will need it.

## Claim and reserve before starting

Use the canonical inquiry's control record for claims and capacity. One
coordinator owns dispatch and results. Worker worktrees or hosts receive
the canonical inquiry path or forward results to its coordinator. Keep
work in one session if they cannot use that arrangement.

1. **Check for overlap.** Match the hypothesis contrast, candidate and
   baseline, bench revision, and evidence coverage against active and
   completed checks, including work with different decision IDs. Reuse
   applicable results or wait for the active owner. For intentional
   replication, link a separate run to the existing check and account for it
   in the protocol and reserve.
2. **Claim and reserve.** Register the check ID, owner, hypothesis, allowed
   workspace, artifact destination, resource request, and stop point. Use
   `start` with a dispatch intent to reserve worst-case exposure. Inspect
   fresh meter records and attach the external ID and verified deadline
   with `dispatch` as soon as they are known. Run timed checks serially if contention could change their
   result.
3. **Reconcile.** The worker publishes the result under its attempt ID.
   The coordinator verifies termination, records usage and disposition,
   and keeps independently collecting until residual charges settle.
   Use the [interruption rules](project-lifecycle.md#resume-and-reconcile)
   when work disappears, errors, or returns out of order.

Done when every active check has a unique claim and reservation, completed
checks have traceable results, and recorded consumption includes failed or
interrupted attempts.

**Bad (conceptual):** Two agents start the same baseline while another job
uses the only GPU. A stale claim is cleared even though its process is alive.

**Good (conceptual):** Reserve the GPU for the baseline once and link the
result to both candidate checks. Queue timing runs for the same GPU. Release
the slot when the baseline process has ended and usage is recorded.

## Delegate bounded checks

Delegate only when the harness and user scope permit it, the hypotheses can
be tested independently, and parallel work saves time without compromising
the evidence or verification allowance. Keep decision updates and benchmark
scoring with the coordinator or an independent evaluator. Workers return
evidence; they do not dispatch more workers or change the shared bench.

1. Give each worker one claimed hypothesis contrast, the decision and
   requirement IDs, the protocol and baseline, permitted inputs and tools,
   its resource cap, and the stop rule. Give independent replicators the
   same protocol without each other's conclusions.
2. Use the lowest-cost capable worker model when the harness lets you select
   one. If the model itself is under test, pin it according to the protocol.
   Record the model or tier and estimated quota. Reserve frontier capacity for
   work that demonstrably needs it; record why an escalation could change the
   decision. If the worker model tier or limits are unknown, use bounded serial
   checks in the main session rather than launching a batch.
3. Require the check ID, raw evidence link, reproduction entry for code-backed
   work, deviations, measured usage, and conclusion within coverage. Review
   the evidence and apply re-orientation before scheduling the next batch.
   Use serial checks if delegation is unavailable or there are no independent
   questions worth assigning.

**Bad (conceptual):** Send two expensive agents the whole problem and ask both
to find the best approach.

**Good (conceptual):** Assign independent checks of batching and streaming
with the same baseline, explicit stop rules, fixed tool limits, and the
cheapest capable workers. Queue the timed comparisons on the reserved bench.
