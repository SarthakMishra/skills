---
name: strong-inference
description: Drive large uncertain goals to a verified decision using staged gates and small crucial experiments. Use when adopting an experimental workflow in a new or existing repo, proving an architecture, choosing between competing approaches, de-risking a spec or PRD, logging hypothesis-driven passes, or running a confirmatory decision without drifting into side quests. Skip routine low-uncertainty implementation, formatting changes, and isolated single-bug fixes where the cause is already clear.
---

# Strong inference

Inspect the goal document, repository layout, and existing evidence first. Then
drive the work through a risk-ordered gate tree using pre-registered crucial
experiments until the top-level question reaches a confirmed `Continue`,
`Pivot`, or `Stop` decision. Success is a reproducible decision record backed by
logged experimental outcomes, including a clean negative result, rather than a
speculative build or an open-ended chain of side investigations.

Choose the entry branch from the current state:

- **Adopt or initialize an investigation** (greenfield goal or pre-existing repo
  with scattered prior work): start at step 1 and read
  [adoption](references/adoption.md) and [gate tree](references/gate-tree.md).
- **Run or continue passes** (a `GATES.md` already exists): re-orient from
  `GATES.md`, follow the requested cadence in
  [self-orientation and cadence](references/decisions-and-freeze.md#self-orientation-and-cadence),
  and execute step 3 using [experiment log](references/experiment-log.md).
- **Check drift, pivot, or close the milestone:** run step 4 or step 5 using
  [decisions and freeze](references/decisions-and-freeze.md).

## Operating rules

- Re-read `GATES.md` before every pass to stay anchored to the primary question,
  exit rule, active gate, recent trajectory, and remaining cap.
- Match the user's requested cadence: stop after one pass when asked for a
  pass-by-pass checkpoint; otherwise advance through passes, altitude checks,
  pivots, and gate promotions within agreed caps until reaching a terminal
  verdict or a hard stop boundary.
- Pause for human input at hard boundaries: undefined top-level exit rules,
  exceeding an agreed budget/time/resource cap, unapproved paid or destructive
  external operations, missing prerequisites (`Blocked`), or scope-changing
  pivots.
- Separate proposals, executed runs, and confirmed conclusions. Write
  hypotheses and decision rules before running each pass, and never silently
  revise them after seeing results.
- Keep one source of truth in the investigation directory, and keep exploratory
  prototypes and large run artifacts isolated from production paths until a
  passing gate authorizes integration.

## 1. Adopt the layout, register `AGENTS.md`, and lock the decision

Read the PRD, RFC, spec, issue, or problem statement alongside prior logs,
benchmarks, ADRs, and repository instructions. Read
[adoption](references/adoption.md) before creating any directories or files.

1. Reuse an existing experiments directory or `GATES.md` if present; otherwise
   choose one canonical `<investigation-root>` using the placement table in
   [adoption](references/adoption.md#place-the-investigation-files).
2. In a pre-existing repository, inventory prior scripts, notes, and runs and
   classify each honestly (`Verified`, `Exploratory`, `Unreproducible`,
   `Superseded`, or `Invalidated`) without fabricating missing controls.
3. Extract or agree on four pre-registered top-level items before designing any
   experiment:
   - **Primary question:** one falsifiable question the effort must answer.
   - **Primary metric and baseline:** the observable measurement and comparison
     anchor.
   - **Hard constraints:** cost, latency, memory, time, compatibility, or scope
     ceilings.
   - **Exit rule:** exact conditions for `Continue`, `Pivot`, and `Stop`
     (including a completed negative result).
4. Unless the user requested conversation-only notes with no file edits, add
   the concise `## Active investigation` section to `AGENTS.md` (or the repo's
   existing agent instruction file) using
   [register the workflow in AGENTS.md](references/adoption.md#register-the-workflow-in-agentsmd)
   so every future turn follows these conventions automatically.

If any of the four decision items is missing or ambiguous, propose crisp
defaults and confirm them with the user before spending significant effort.

Done means the canonical location, prior-work inventory (when applicable),
artifact isolation rule, `AGENTS.md` registration, and all four top-level
decision items are settled.

## 2. Build the risk-ordered gate tree

Read [gate tree](references/gate-tree.md) for the assumption-scoring procedure,
standard gate ladder, branching rules, and the canonical `GATES.md` template.

1. Extract every critical assumption from the basis document and score each by
   kill risk (`High`, `Medium`, `Low`) and test cost (`Low`, `Medium`, `High`).
2. Group assumptions into 3 to 5 sequential gates ordered by kill risk divided
   by test cost, so cheap assumptions that can invalidate the goal run first.
3. Write `<investigation-root>/GATES.md` with checkable pass criteria, fail or
   pivot actions, a parking lot for non-blocking findings, and a revision log.
4. Mark exactly one gate `Active` (or an explicitly approved parallel sibling
   pair when comparing two competing designs).

Done means `GATES.md` maps every critical assumption to a numbered gate with
checkable pass/fail rules and an unambiguous active gate.

## 3. Run and log a crucial experiment pass

Work only on the active gate. Re-read `GATES.md` first using
[re-orient before every pass](references/decisions-and-freeze.md#re-orient-before-every-pass),
then read [experiment log](references/experiment-log.md) for file naming,
two-phase immutability, and the pass log template.

1. **Pre-register first (Part A):** create the next sequential pass entry
   (`LOG.md` for 1 to 3 passes, or `passes/P<nn>-<slug>.md` for 4+ passes)
   stating competing hypotheses, the one isolated variable, fixed controls,
   planned procedure, pre-committed decision rule, and resource cap.
2. **Execute and capture verbatim evidence (Part B):** run the controlled pass
   and log exact commands, code revision, input/config paths, raw observations,
   and any deviations from Part A.
3. **Apply disposition and clean up (Part C):** mark each hypothesis
   `Supported`, `Refuted`, `Inconclusive`, or `Blocked` using Part A's rule,
   update `GATES.md` status and spend, add non-blocking mysteries to the parking
   lot, and revert or isolate refuted throwaway code.
4. **Report concisely:** return the four-part
   [pass report format](references/experiment-log.md#pass-report-format) (What
   we tested, What happened, What this tells us, Where we go next) linked to
   the pass log. When running in continuous progression, log every pass in full
   and continue to step 4 or the next pass until a checkpoint, hard boundary,
   or terminal verdict is reached.

If required controls or tooling are unavailable, mark the pass `Blocked`, state
the exact obstacle and smallest unblock, and pause without guessing the result.

Done means Parts A, B, and C are logged in order, cleanup status is recorded,
`GATES.md` reflects the updated gate and spend state, and the pass report is
delivered at the requested checkpoint.

## 4. Run altitude checks and adapt stalled directions

Read [altitude checks](references/decisions-and-freeze.md#altitude-checks)
whenever two consecutive passes finish on the same gate without advancing it,
any hypothesis branch is refuted, a pass uncovers a side mystery, spend crosses
half of the active gate's cap without directional progress, or work approaches
a cap.

1. Answer the three ordered checks (Value of information, Gate movement,
   Sufficiency) and log the Altitude Check block.
2. Park findings that do not change the active gate decision; promote
   immediately once the pass criterion is met.
3. When a direction is refuted or stagnant, apply the ordered
   [adaptation ladder](references/decisions-and-freeze.md#detect-stagnation-and-adapt)
   within agreed caps: repair broken measurement first, switch to the next
   distinct hypothesis branch, or mark the gate `Failed` and execute its
   pre-defined `Fail / pivot action` (open a planned branch gate or close with
   a clean negative `Stop`). Pause only when adaptation hits a hard stop
   boundary.

Done means the altitude check block is logged and the next move is explicitly
set to a targeted pass on a live branch, gate promotion, pivot, clean stop, or
a hard-boundary pause.

## 5. Freeze, verify goal achievement, and close

Read [confirmatory freeze](references/decisions-and-freeze.md#confirmatory-freeze)
and [verify goal achievement and close](references/decisions-and-freeze.md#verify-goal-achievement-and-close)
before executing the final gate or closing the milestone.

1. For confirmatory runs, complete every item in the pre-freeze checklist: pin
   candidate and baseline revisions with a clean worktree, freeze configs and
   analysis commands, verify fresh or held-out evaluation inputs, lock run
   count and remaining budget, and confirm the pre-registered exit rule is
   unchanged.
2. Execute the confirmatory comparison once without mid-run tuning. If a clear
   harness or infrastructure fault invalidates the run, log it as `Invalidated`,
   fix only the defect, and rerun on fresh inputs where leakage could occur.
3. Ascertain whether the pre-registered terminal condition holds (`Continue`,
   `Pivot`, or `Stop` with a reproducible negative result) and stop iterating
   once it does.
4. Write `<investigation-root>/DECISION.md` (or a final decision section in
   `GATES.md` for short investigations) mapping evidence directly to the exit
   rule, with exact reproduction steps, total spend, parking lot items, and
   unverified limits.
5. Update `GATES.md` to its terminal status and update the `AGENTS.md`
   investigation section to `Closed` with a link to `DECISION.md`. If
   promising-but-inconclusive results motivate more work, close this milestone
   first and propose a separate follow-up plan under a new budget.

Done means `DECISION.md` reproduces the verdict from logged evidence, accounts
for total spend and remaining limits, updates `GATES.md` and `AGENTS.md` to
closed, and claims nothing beyond verified runs.

## Reference map

- [adoption](references/adoption.md): read when setting up a new investigation,
  adopting into a pre-existing repo, backfilling prior experiments, isolating
  exploratory artifacts, or registering the `AGENTS.md` section.
- [gate tree](references/gate-tree.md): read when scoring assumptions by kill
  risk and test cost, writing `GATES.md`, branching, or updating gate statuses.
- [experiment log](references/experiment-log.md): read when choosing `LOG.md`
  vs. `passes/P<nn>-<slug>.md`, writing two-phase pass logs, formatting the
  four-part pass report, or handling `Blocked`, `Invalidated`, and
  `Inconclusive` runs.
- [decisions and freeze](references/decisions-and-freeze.md): read for
  self-orientation, cadence, hard stop boundaries, altitude checks, stagnation
  adaptation, the confirmatory pre-freeze checklist, and `DECISION.md`.
