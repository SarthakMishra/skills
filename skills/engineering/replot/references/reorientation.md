# Reopen decisions and revise the plan

## Define a commitment gate

Before committing to a costly or hard-to-reverse action, record which
decision and assumptions it depends on, what evidence and cases unlock it,
and what to do if the bar is unmet. Keep it held until the evidence clears
it. Record the evidence and obtain any separate permission before acting.
Update or reopen gates with the decision map.

## Classify what the evidence changes

Keep the current objective, agreed success criteria, hard constraints, and
authorization when a finding calls them into question. Record why the
agreement may need to change and ask the owner to choose among concrete
options. Update the plan and preserve authorized independent work when its
premises and the guarded phase still allow it.

For the plan itself, apply the broadest applicable row to each finding. A bad
check can itself reveal a shared flaw; repair the check and reopen decisions
that relied on the flawed measurement.

| Finding                                                                                                                     | Update before choosing another check                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A central explanation, comparison, proxy, or required case is wrong or missing.                                             | Reframe. State the old and revised explanation, measurement, or coverage and what would distinguish them. Return to the decision map; the next check can be outside the original gates. |
| An earlier decision loses a premise, has narrower support, or faces a new plausible alternative that could change the call. | Reopen that decision. Restore viable options, including ones previously rejected for reasons that no longer hold, and identify the evidence needed to decide again.                     |
| An assumption or question is unaffected by the result.                                                                      | Keep its rationale and coverage. If the result is merely ambiguous, record the remaining gap and act on that gap rather than claiming a reversal.                                       |

A surprise can have several consequences. Preserve any valid scoped result
even when its broader interpretation needs to change.

## Repair the dependency chain

1. **Mark the earliest affected premise.** Cite the finding and show what it
   changes: a contradiction, narrowed coverage, new alternative, or newly
   relevant unknown. Update the assumption or frame in the current plan.
2. **Walk the dependents.** Follow links from that premise through decisions,
   gates, queued checks, and delivery work until no affected item remains.
   Reopen decisions whose rationale no longer holds. Reset any gate that lost
   a prerequisite or no longer has evidence for its bar to held, and block
   further action behind it. Retain a decision or cleared gate only when its
   prerequisites still hold and other evidence still supports it for the
   required scope; cite that evidence. Inspect dependents of retained items
   for their own coverage gaps. If a running check relied on the changed
   premise, stop it at a safe point unless its remaining evidence would
   answer a live decision under the revised plan.
3. **Record the change.** Append the evidence, old and new positions, and what
   was reopened, held, retired, or retained. Update the current view and leave
   old results and rules intact. List invalidated check IDs in the guarded
   review or reopening record. Apply revised criteria prospectively in a new
   check. Keep existing implementation intact while evaluating whether to
   reuse or replace it within the user's authorization.
4. **Pick the next action.** Test the earliest reopened premise that blocks
   useful work, or choose independent work if that premise cannot yet be
   tested. Record what would unblock it, and which evidence would reopen the
   revised decision. When a recorded trigger fires, use this procedure again.

## Example: an early decision no longer covers the goal

**Starting point (conceptual):** Reports must finish after the browser
disconnects for all supported export routes. The initial plan took a replay of
the main route as support for `A1` (every route uses the durable worker). `D1`
selects tuning the worker. `G1` had cleared a pilot rollout on that premise
and a passing throughput check. `D2` accepts the file format after checking
both supported routes.

**New evidence:** A trace shows that the legacy route streams from the request
and cancels on disconnect. The main-route replay remains valid for that route.

**Bad:** Tune worker concurrency and start the pilot. Both still depend
on a premise the trace disproved.

**Good:** Reject `A1` as a global claim. Reopen `D1`, set `G1` back to held,
and retain `D2` on the independent file-format evidence. Compare moving the
legacy route onto the worker with an alternative durable handoff. Require
disconnect behavior on both routes before clearing `G1` again. The objective
and the valid main-route result stay intact.
