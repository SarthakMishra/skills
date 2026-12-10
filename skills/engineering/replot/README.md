# Replot

Use `replot` when the goal is clear enough to work toward but the best
route depends on evidence you do not yet have. It makes earlier decisions
revisitable: if a test disproves a premise or exposes a missing case, the agent
traces which work relied on it and revises the plan before moving on.

The agent can select this skill for matching requests, or you can invoke
`replot` directly in your harness.
On resume, point the agent to the inquiry record or the existing effort.

## Example requests

- “Determine whether changing our CI cache strategy can cut full runs below
  25 minutes reliably. Compare it with changing test distribution. Keep the
  current CI provider and recommend a route.”
- “Use Replot to get our peak-traffic report exports under the agreed
  timeout. Run local checks and implement the winning approach. Stop before
  anything that needs a production change.”
- “Resume the inquiry under `.replot/`. We found a legacy export route the first test
  missed. Revisit the decisions that depend on that test, run one check, and
  report back.”
- “Compare batching and streaming for report exports against the current
  worker. Share one benchmark and run independent prototypes in parallel
  within our existing model and compute limits.”

## What you get

An inquiry record with agreed success criteria, competing hypotheses and a
review for each round, reproducible checks, and a verdict against the original
goal. Repeated comparisons share a versioned test bench; parallel runs share
the same check claims and resource budget.

The [guard](references/workflow-control.md) requires Node.js 22.13 or later
and a writable inquiry directory. It rejects out-of-order transitions,
changed frozen records, and incomplete confirmation. A near miss or a stretch
goal is a decision for you; a new attempt keeps a link to the original one.

Each inquiry lives under `.replot/<inquiry-id>/`. Track the shareable research
record and keep the live ledger and receipts in ignored `runtime/`. The
[lifecycle receiver](references/project-lifecycle.md#wire-lifecycle-observations)
accepts a portable event format; configure native hooks separately when the
active harness supports them. The guard works with explicit recovery.
[Resource meters](references/resource-meters.md) gate paid work on current
usage, authorized shares, and independently enforced cutoffs.

Open the inquiry's `SUMMARY.md` to catch up. It reports each result against the goal, what
it changes, and any decision you need to make, at the level of detail you
need. Chat points to the summary at checkpoints and asks directly when your
input is needed.

The evolving decision map was inspired by Matt Pocock's
[Wayfinder](https://github.com/mattpocock/skills/tree/main/skills/engineering/wayfinder).
