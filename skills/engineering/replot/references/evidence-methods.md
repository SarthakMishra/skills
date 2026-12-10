# Choose evidence for the decision

## Prioritize by value of information

1. Consider only questions whose plausible answers would change a decision,
   its trigger to reopen, or the order of work. Record the decision each
   answer would change. Park questions with no such consequence.
2. Among unblocked questions, first check weakly supported premises whose
   failure would rule out the leading route, invalidate more dependent work,
   or change how success is measured. Give priority to a premise needed before
   the next costly or hard-to-reverse action.
3. For that decision, choose the lowest-effort authorized method that can
   distinguish the live options at the stakes of the choice. If equally useful
   checks remain, pick the cheaper and more reversible one. Break remaining
   ties using the order in the current plan.

For repeat comparisons, choose the next check from the evidence gap and reuse
the applicable [test bench](test-bench.md#establish-the-bench).

## Match the method to the unknown

| Unknown                                           | First check                                                                                                                                                   | Evidence limit                                                                                          |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| A requirement, capability, or documented behavior | Read the governing requirement, current official spec, or implementation and tests for the version in use. Ask the decision owner for unresolved preferences. | Documented support establishes a contract; check the installed behavior if the decision depends on it.  |
| What happens in the current system                | Trace the normal path. Inspect actual outputs, representative examples, or a minimal reproduction.                                                            | Observations establish what happened under the recorded conditions; distinguish association from cause. |
| Whether a route can work                          | Build a disposable prototype or exercise the riskiest interface with a representative input.                                                                  | Feasibility in the prototype covers the interfaces and cases it exercised.                              |
| Which cause or approach explains a difference     | Compare plausible explanations against the same baseline and marker. Isolate the change or use a design that can separate interacting factors.                | Control or disclose differences in conditions. Account for noise if it could flip the choice.           |

For a material claim, include both the strongest applicable evidence and any
credible counterevidence. Record a precise locator, revision or date, observed
fact, inference, and applicability. Prefer the source that can establish the
claim directly. If two sources disagree, check version, inputs, environment,
and population before treating them as contradictory. An unresolved conflict
is an evidence gap; decide what observation could settle it.

## Lock and interpret the check

If the comparison depends on an untested harness or proxy, first check that
it can distinguish known outcomes under the planned conditions.

Write conditions for support, refutation, and an inconclusive result before
collecting new evidence. For a new claim discovered mid-check, log it as
exploratory and write a new check before treating it as confirmed. A deviation
that breaks the comparison makes the affected result **invalid**. A valid
result that fits multiple explanations is **inconclusive**. A missing
prerequisite leaves the check **blocked**. Keep these distinct from results
that support or refute a prediction.

**Bad (conceptual):** Benchmark a candidate on handpicked inputs, call it
faster than the current implementation, then lower the threshold when a noisy
run misses it. The check cannot support the choice.

**Good (conceptual):** Compare the current and candidate paths on the same
representative inputs under the target conditions. Record which measured gap
would justify switching and what variance would leave it undecided. If the run
reveals that a major workload was omitted, keep the scoped result and plan a
new comparison that covers the workload.
