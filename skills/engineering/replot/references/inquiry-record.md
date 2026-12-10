# Keep an inquiry record

## Start or resume

Use `inquiry.md` under `.replot/<inquiry-id>/` for the current technical
view and append-only rationale. Link existing documents or tracker entries
instead of recreating them. The [guard](workflow-control.md) owns
`runtime/control.json`. For conversation-only work, scope or review evidence
and return a compact checkpoint.

1. Read the goal document, project instructions, and prior decisions, runs,
   and prototypes that could change the plan. For each relevant item, link
   its source and mark it **applicable** (traceable and covers the current
   claim), **exploratory** (informs a check), or **unusable** (stale, invalid,
   or missing what would establish the claim). Record why. Keep prior work
   retrospective and preserve unknowns.
2. Use [recovery](project-lifecycle.md#resume-and-reconcile) to restore the
   current view before selecting new work. If a project already uses agent
   instructions to point to active investigations, keep one pointer to
   `.replot/` rather than writing per-inquiry instructions at the root.

**Bad (conceptual):** Adopt a prior benchmark's claim as a passed gate even
though its workload and revision are unknown.

**Good (conceptual):** Link the benchmark as exploratory, note the missing
conditions, and retest only the claim that matters to the next commitment.

## Current view

```markdown
## Objective

- Objective source and control record link:
- Audience: expressed familiarity with the topic and preferred level of detail:
- User summary link:
- Requested result (decision or delivery), hard constraints, and authorization:
- Project resource limits and balances, or link to the shared resource record:
- Working explanation, scope, and provisional proxies:

## Requirements

- R1: criterion; metric or rubric; required coverage; baseline; success bar.

## Decisions, assumptions, and gates

- A1: claim; where it must hold; status and evidence; what would change it.
- D1: question and options; depends on A1; status, rationale and evidence;
  trigger to reopen; downstream work that relies on this decision.
- G1: action controlled; prerequisite decision, assumption or gate IDs; bar
  including required cases; action if the bar is unmet; status and evidence.

## Next action

- Decision and check to run, or checkpoint or blocker:
- Test bench revision and shared claims link, when applicable:
- Checkpoint cadence:
- Less immediate questions and when they become actionable:
```

Use stable IDs so decisions and work can refer to each other. Write
assumption status as open, supported within stated conditions, or refuted.
Write decision status as open, decided, reopened, or retired. Write gate
status as held, cleared, or retired. Keep decisions and gates that the
current plan still relies on visible.

## Log a check

Append each check in two parts using a new ID. Save the first before
collecting new evidence. Link large raw artifacts from the record and keep
them in project-approved scratch or artifact storage. Keep private data out
of published records. Archive or clean up discarded prototypes you created,
keeping the code or snapshot needed to reproduce any result you cite.

```markdown
### E1: Check title

- Before: decision, requirement and any assumption or gate IDs; competing
  predictions if relevant; planned procedure, inputs and required coverage;
  candidate, baseline and bench revision when used; comparison and controls;
  outcome-to-action rule; requested resources and check limits.
- After, evidence: source locator and method, or link to the manual
  reproduction entry; raw observations or artifact link; deviations; actual
  resource use charged against the agreed limits.
- After, interpretation: result under the original rule and within actual
  coverage; plan changes and reasons; prototype or artifact cleanup if needed;
  remaining gap and next action.
```

Update the current view and total effort after each attempt, including invalid
or blocked checks that incurred cost. Mark unavailable measurements as
unknown. Append a revision when evidence or user direction changes the plan
outside a check.

At [closeout](closeout.md), link the outcome from the current view and
preserve the inquiry's history.
