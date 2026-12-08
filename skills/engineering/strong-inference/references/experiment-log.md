# Experiment log and pass format

Read this file before starting a crucial experiment pass, recording raw results,
or handling a blocked, invalidated, or inconclusive run.

## File layout and pass numbering

Match the log layout to the investigation size or existing repository structure:

- **1 to 3 passes:** append each pass as a `## P01: <title>` section in
  `<investigation-root>/LOG.md`.
- **4+ passes (or repos that already use one file per experiment):** create one
  file per pass at `<investigation-root>/passes/P01-<short-slug>.md` and link it
  from `GATES.md`.
- **Sequential IDs:** use zero-padded IDs (`P01`, `P02`, ...). Never reuse an
  ID, even when a pass is `Blocked` or `Invalidated`.

## Enforce two-phase logging

Write every pass log in two distinct phases to prevent hindsight bias:

1. **Before running (Part A):** write the metadata header and Part A
   (pre-registration) in full, including competing hypotheses, the isolated
   variable, fixed controls, exact planned procedure, pre-committed decision
   rule, and cap.
2. **After running (Parts B and C):** append Part B (exact commands, raw
   observations, deviations) and Part C (hypothesis disposition, applied rule,
   gate update, cleanup, next action).

Never silently edit Part A after observing results. If execution required a
deviation (such as fixing a command flag or shrinking an input size), record the
deviation under Part B and judge whether it weakens or invalidates the pass.

## Pass log template

Use this template for each pass file (`passes/P01-<slug>.md`) or section in
`LOG.md`. Keep raw evidence verbatim before interpretation.

````markdown
# P01: <short descriptive title>

- **Date:** `<YYYY-MM-DD>`
- **Gate:** `G<k>` (`<gate name>`)
- **Mode:** `Exploratory` | `Confirmatory`
- **Status:** `Planned` | `Running` | `Completed` | `Blocked` | `Invalidated`
- **Code revision:** `<git SHA or tag, plus dirty/branch note if exploratory>`
- **Spend / effort:** `<actual time, compute, or cost; "Pending" until run>`

## Part A: Pre-registration

- **Sub-question:** `<one question this pass resolves for the active gate>`
- **Competing hypotheses:**
  - `H1`: `<concrete explanation or option A -> predicts observable outcome X>`
  - `H2`: `<concrete explanation or option B -> predicts observable outcome Y>`
- **Isolated variable:** `<the single causal factor varied between conditions>`
- **Fixed controls:** `<inputs, fixtures, harness, hardware/env, baseline held constant>`
- **Planned procedure:** `<exact command or steps to run>`
- **Pre-committed decision rule:**
  - If `<observable outcome X>`: refute `H2`, support `H1`, and `<next action>`.
  - If `<observable outcome Y>`: refute `H1`, support `H2`, and `<next action>`.
  - If `<neither / within noise>`: mark `Inconclusive` and `<measurement fix or escalation>`.
- **Resource cap:** `<max runtime, runs, or spend>`

## Part B: Execution and raw evidence

- **Commands executed:**

  ```sh
  <exact reproducible command(s)>
  ```

- **Inputs and configs:** `<exact paths, versions, seeds, or fixture IDs>`
- **Raw observations:**
  ```text
  <verbatim metrics, summary table, or key log lines>
  ```
- **Deviations from Part A:** `None` | `<exact change and why>`

## Part C: Disposition and next action

| Hypothesis | Predicted outcome | Observed outcome | Disposition                                          |
| ---------- | ----------------- | ---------------- | ---------------------------------------------------- |
| `H1`       | `<X>`             | `<actual>`       | `Supported` / `Refuted` / `Inconclusive` / `Blocked` |
| `H2`       | `<Y>`             | `<actual>`       | `Supported` / `Refuted` / `Inconclusive` / `Blocked` |

- **Applied decision rule:** `<which Part A branch triggered>`
- **Gate update:** `<no change, G<k> -> Passed, G<k> -> Failed, etc.>`
- **Cleanup and isolation:** `<throwaway code reverted/deleted, outputs kept out of git>`
- **Parking lot additions:** `None` | `<IDs added to GATES.md>`
- **Next action:** `<next pass ID/topic, altitude check, gate promotion, or stop>`
````

## Handle special pass outcomes

Do not force a noisy or broken run into `Supported` or `Refuted`:

- **`Blocked`:** required access, environment, data, or tooling is unavailable.
  Record the exact obstacle, attempted alternatives, and smallest unblock
  needed. Never guess the outcome.
- **`Invalidated`:** a harness bug, input leak, crashed worker, or unintended
  control drift broke comparability. Mark status `Invalidated`, log the defect
  in Part B, fix only the defect, and run a new pass ID (`P<n+1>`).
- **`Inconclusive`:** observed difference fell inside measurement noise or both
  hypotheses predicted overlapping results. Do not rationalize a winner; tighten
  the test design or run an altitude check to change angle.
- **Negative result:** a clean refutation of the favored option is a `Completed`
  pass, not a failure of process. Record it plainly and apply the gate's fail or
  pivot rule.

## Bad and good pass design

Bad (conceptual): Swap the serialization format, double the worker pool, and
enable gzip compression in one pass. Latency drops 30%, so Part C concludes the
new serializer caused the gain. This fails because three confounded changes
cannot isolate which variable moved the metric.

Good (conceptual): Keep worker pool size and compression fixed in Part A; run
current serializer (`H1`) and candidate serializer (`H2`) on the identical replay
fixture with a pre-committed 15% p95 threshold. Raw output shows 4% difference,
so Part C marks `H2` `Refuted`, reverts the candidate branch, and moves to the
next bottleneck. This passes because one isolated change yields a clean
exclusion.

Bad (conceptual): Run an exploratory script first, notice an unexpected cache
hit spike, and write Part A afterward claiming the pass was designed to test
cache hits. This fails by disguising post-hoc observation as pre-registered
confirmation.

Good (conceptual): Log the original pass with its original question and
disposition, put the unexpected cache hit spike in the parking lot (`L3`), and
open a fresh pass (`P04`) only if an altitude check shows `L3` affects the
active gate. This passes because discovery and testing remain cleanly separated.

## Pass report format

After completing, blocking, or invalidating a pass, report back to the user in
this concise four-part format instead of dumping raw logs into chat:

```markdown
**`P<nn>` on `G<k>` (`<gate name>`)** · `<Status>` · `<path to pass log>`

- **What we tested:** `<isolated variable and competing hypotheses H1 vs. H2>`
- **What happened:** `<key observed metrics vs. baseline or threshold, plus any deviation>`
- **What this tells us:** `<hypothesis disposition and what it proves or rules out for the goal>`
- **Where we go next:** `<next pass, altitude check, gate promotion, pivot, or stop; note parked IDs or spend/approval only when relevant>`
```

Keep each bullet to one to three sentences. Put full commands, tables, and raw
output in the pass log file and link it in the header. For a `Blocked` or
`Invalidated` pass, name the exact obstacle or defect in **What happened** and
the smallest unblock or fix in **Where we go next**.

Bad (conceptual): Paste 80 lines of benchmark output and narrate every file edit
before mentioning at the bottom that the test did not beat the baseline. This
fails by burying the decision signal in raw detail that belongs in the pass log.

Good (conceptual):

```markdown
**`P02` on `G2` (Core mechanism)** · `Completed` · `docs/experiments/passes/P02-serializer-swap.md`

- **What we tested:** Current JSON serializer (`H1`) vs. binary serializer (`H2`) on the fixed replay fixture, holding worker count and compression constant (15% p95 pass bar).
- **What happened:** Candidate p95 dropped 4% (48 ms vs. 50 ms baseline), missing the 15% bar with no deviations.
- **What this tells us:** `H2` is refuted; serialization is not the dominant latency bottleneck on `G2`.
- **Where we go next:** Candidate branch reverted. Next pass (`P03`) tests batch-size queuing on `G2`, followed by an altitude check.
```

This passes because every beat is scannable, ties directly to `GATES.md` and
the logged pass, and states the exact next move.

## Completion condition

A pass is complete when Part A was recorded before execution, Part B contains
reproducible commands and verbatim raw observations, Part C assigns an explicit
disposition to every hypothesis and records cleanup status, `GATES.md` reflects
the resulting spend and gate state, and the user receives the four-part pass
report.
