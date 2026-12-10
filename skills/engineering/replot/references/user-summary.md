# Keep a summary for the user

## Initialize the summary

Identify who makes decisions and what they already know about the project
domain and the measurement method. Use preferences and knowledge they have
expressed. If the needed level is unclear and affects an upcoming decision,
ask one focused question about what to explain. Otherwise start in plain
language and adjust when the user asks for more or less detail. Note the
audience and terms to explain in the inquiry record so later sessions follow
the same level. Keep the exact units, comparisons, and trade-offs the decision
needs.

Initialization creates `.replot/<inquiry-id>/SUMMARY.md` beside `inquiry.md`.
Keep it as the sole user-facing results log. The guard refreshes its
marked status block with the phase, reservations, and ledger revision.
Keep the markers and edit the user-facing interpretation around that block.
A stale revision means the summary may lag; use `recover` to refresh it.

## Update after each check

After applying the evidence to the plan, refresh **Current status** and append
one dated entry per completed, blocked, inconclusive, invalid, or canceled
check. Do this before starting more work. Use the same entry format for
material changes driven by user decisions or new evidence, and for the final
outcome. Refresh **Current status** when pausing or starting a check. On
resume, reconcile missing updates with the inquiry record. For parallel work,
the coordinator assigns one summary editor who collects updates from check
records.

```markdown
# <Goal in the user's terms>

## Current status

<!-- replot:status:start -->
<!-- replot:status:end -->

- Updated: <date and time of the user-facing interpretation>
- Success looks like: <target and required conditions>
- Where we are: <best comparable evidence against baseline and target;
  what remains unverified; inquiry status>
- Next or decision needed: <next step, or the choice the user needs to make>

## Update log

### <Date and time> · <Name of the check or decision> · <Status>

- Why it matters: <which part of the goal this could affect>
- Result: <observation, comparable baseline and target when relevant,
  important limit; link to the evidence and reproduction entry>
- What changes: <what this clears, reopens, or leaves unsettled for the goal>
- Next or decision needed: <next action or unblock; if the user must
  choose, give options, your recommendation, and the consequence of waiting>
```

Use descriptive names for checks and decisions. Translate results into their
effect on the broader goal; label a proxy or partial result as such. If there
is no valid comparison, say what was observed and what remains unknown. Leave
prior entries intact and link corrections from the latest update. A returning
user should be able to read **Current status** to understand where things
stand without reading the whole log.

**Bad (conceptual):** “E12 cleared G2 at 1.4×, G3 pending.”

**Good (conceptual, evidence link omitted):**

- **Why it matters:** Large reports should be ready in under 45 seconds at
  peak load.
- **Result:** On peak-load replay, large reports finished in 42 seconds,
  versus 58 seconds for the current worker.
- **What changes:** The candidate meets the speed target for large reports.
  We still need to verify that exports finish when users disconnect.
- **Next or decision needed:** Rerun the export with an interrupted connection.

## Use chat for links and decisions

At agreed checkpoints and at close, link to the current summary. If the user
needs to act, put the exact question or blocking action next to the link;
keep the supporting results and explanation in the summary. Record a pause
and its resume point if the user asked you to stop at a checkpoint. Otherwise
keep the summary current as work proceeds.

When the user requests conversation-only work, use the same current-status
and update format in chat at agreed checkpoints instead of creating a file.
