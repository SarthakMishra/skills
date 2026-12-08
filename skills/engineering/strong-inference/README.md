# Strong inference

Use `$strong-inference` in Codex or `/strong-inference` in Claude Code when
working toward a large, uncertain goal through small, decisive experiments. The
agent can also select it when asked to adopt an experimental workflow in a
repository, prove an architecture, compare competing designs, or de-risk a spec
or PRD step by step.

It pairs a top-down, risk-ordered gate tree (`GATES.md`) with bottom-up
pre-registered pass logs (`LOG.md` or `passes/P01-<slug>.md`), scheduled
altitude checks, and a frozen confirmatory decision (`DECISION.md`) so every
pass either advances a gate or cleanly kills a dead end without drifting into
side quests.

## When to choose it

Choose this skill when the main bottleneck is uncertainty rather than routine
execution:

- Proving or falsifying a proposed system architecture before full build-out.
- Deciding between competing technical designs (storage engines, caching
  strategies, concurrency models, migration paths, or vendor trade-offs).
- Turning a large PRD, RFC, or performance target into cheap, sequential
  de-risking passes with clear stop rules.
- Adopting a structured gate tree and pass log in a pre-existing repository that
  already has scattered benchmark scripts, notes, or prototype branches.
- Running multi-pass investigations where it is easy to get lost tuning proxies
  or chasing local mysteries.

Skip it for routine, well-understood feature work, formatting changes, or
isolated single-bug fixes whose cause is already clear.

## Package references

- [adoption](references/adoption.md): Choosing the investigation directory,
  backfilling prior work in a pre-existing repo, isolating exploratory code and
  run outputs, and registering the active investigation section in `AGENTS.md`.
- [gate tree](references/gate-tree.md): Scoring assumptions by kill risk and
  test cost, building and updating `GATES.md`, and maintaining the parking lot.
- [experiment log](references/experiment-log.md): Two-phase pass logging
  (`Part A` pre-registration before execution, `Parts B` and `C` afterward),
  file naming, the concise four-part pass report format, and handling blocked,
  invalidated, or inconclusive passes.
- [decisions and freeze](references/decisions-and-freeze.md): Re-orienting from
  `GATES.md`, matching single-pass vs. continuous cadence, altitude checks,
  stagnation detection and branch adaptation, hard stop boundaries, the
  confirmatory pre-freeze checklist, and closing with `DECISION.md`.

## Example requests

- "Adopt `strong-inference` in this repo for `PRD.md`. Inventory our existing
  benchmark notes in `docs/experiments/`, register the workflow in `AGENTS.md`,
  build `GATES.md`, and identify the first open gate."
- "Go ahead with the next pass on Gate 2 and report back once it completes."
- "Work through Gate 2 and Gate 3 within our agreed caps, pivoting or stopping
  cleanly if the evidence does not hold up, and write `DECISION.md` when the
  exit rule is resolved."
- "Run an altitude check after our last two latency passes: are we retiring Gate
  2 uncertainty or stuck in the weeds?"

## Check the result

Expect an auditable trail from top-level question to final verdict:

- One canonical investigation root with `GATES.md`, a concise `AGENTS.md`
  section keeping future sessions aligned, prior-work inventory when adopting
  into an existing repo, and isolated exploratory artifacts.
- A risk-ordered gate tree with checkable pass/fail rules and a parking lot for
  non-blocking curiosities.
- Sequential pass logs where Part A pre-registration was written before raw
  results and hypothesis dispositions were appended, paired with a concise
  four-part pass report (What we tested, What happened, What this tells us,
  Where we go next) after each run.
- Logged altitude checks that detect stagnation, switch or pivot failing
  directions within agreed caps, and promote immediately when a gate passes.
- A reproducible `DECISION.md` (`Continue`, `Pivot`, or `Stop` with a negative
  result) that closes `GATES.md` and `AGENTS.md` and accounts for actual spend
  and remaining limits.
