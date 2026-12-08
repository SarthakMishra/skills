# Build and maintain the gate tree

Read this file when decomposing a goal into staged gates, creating `GATES.md`,
or updating gates after a pass succeeds, fails, or pivots.

## Construct the gate tree

Derive gates from the assumptions that could kill the goal, not from a calendar
or feature checklist:

1. **Extract critical assumptions.** Read the PRD, RFC, spec, or goal statement
   and list every claim that must hold for the effort to succeed (measurement
   integrity, core mechanism, resource ceilings, integration risk, or
   operational constraints).
2. **Score kill risk and test cost.** Rate each assumption:
   - **Kill risk:** `High` (invalidates the entire goal if false), `Medium`
     (forces a major redesign), or `Low` (tunable later).
   - **Test cost:** `Low`, `Medium`, or `High` across engineering effort, time,
     and spend.
3. **Map dependencies.** Mark which assumptions only matter after an earlier one
   holds. When two competing approaches must be compared before committing, give
   them parallel sibling gates (`G2a`, `G2b`) that feed one selection gate.
4. **Order by kill risk divided by test cost.** Group the assumptions into 3 to
   5 sequential gates so the cheapest, highest-risk assumptions run first.

### Standard gate ladder

Adapt gate names to the workload. Skip a stage only with an explicit recorded
reason in `GATES.md`:

| Gate | Stage                   | Core question answered                                                   |
| ---- | ----------------------- | ------------------------------------------------------------------------ |
| `G1` | Measurement validity    | Are the harness, inputs, and oracle deterministic and leak-free?         |
| `G2` | Core mechanism          | Does the approach beat the baseline at minimal scale on controlled work? |
| `G3` | Constraints and pilot   | Do cost, latency, memory, reliability, or ops fit the real budget?       |
| `G4` | Confirmatory evaluation | Under frozen settings and fresh inputs, does the exit rule pass?         |

Bad (conceptual): Gate 1 builds the full multi-region deployment; Gate 2 writes
integration tests; Gate 3 benchmarks whether the new storage layout is faster
than the existing engine. This fails by spending maximum build cost before
testing the primary kill risk.

Good (conceptual): `G1` verifies replay harness determinism and baseline p95;
`G2` tests the candidate storage layout on a single-node slice against a 20%
latency bar; `G3` runs a capped staging pilot for failover and memory; `G4` runs
the frozen multi-day replay comparison. This passes because each gate can
cheaply kill or de-risk the next.

## `GATES.md` template

Create `<investigation-root>/GATES.md` using this structure. Replace every
placeholder; keep one active gate unless parallel sibling gates are explicitly
authorized.

```markdown
# Gate tree: <goal title>

- **Basis:** `<path or URL to PRD, RFC, spec, or issue>`
- **Owner:** `<name or team>`
- **Status:** `Active` | `Completed (Continue)` | `Completed (Pivot)` | `Completed (Stop)`
- **Active gate:** `G1`
- **Hard cap:** `<budget, time, or compute ceiling>`
- **Spend / effort to date:** `<actual incurred amount>`
- **Last updated:** `<YYYY-MM-DD>`

## Pre-registered decision

- **Primary question:** `<one falsifiable question>`
- **Primary metric and baseline:** `<observable metric> vs. <exact baseline>`
- **Hard constraints:** `<cost, latency, memory, compatibility, or time limits>`
- **Exit rule:**
  - **Continue:** `<exact condition>`
  - **Pivot:** `<exact condition>`
  - **Stop (negative result):** `<exact condition>`

## Gate overview

Flow: `G1 -> G2 -> G3 -> G4`

| Gate | Name                    | Depends on | Kill risk | Cost cap | Pass criterion            | Fail / pivot action                | Status   | Evidence |
| ---- | ----------------------- | ---------- | --------- | -------- | ------------------------- | ---------------------------------- | -------- | -------- |
| `G1` | Measurement validity    | None       | High      | `<cap>`  | `<checkable pass bar>`    | Fix harness before any comparison  | `Active` | Pending  |
| `G2` | Core mechanism          | `G1`       | High      | `<cap>`  | `<checkable pass bar>`    | Pivot to `<alt>` or stop           | `Open`   | Pending  |
| `G3` | Constraints and pilot   | `G2`       | Medium    | `<cap>`  | `<checkable pass bar>`    | Shrink scope or reject deployment  | `Open`   | Pending  |
| `G4` | Confirmatory evaluation | `G3`       | High      | `<cap>`  | Meets pre-registered exit | Record negative result in DECISION | `Open`   | Pending  |

## Prior work inventory

Include this section only when adopting into a pre-existing repository; remove
if greenfield.

| Artifact / path | Question addressed | Classification | Gate impact |
| --------------- | ------------------ | -------------- | ----------- |
| `<path>`        | `<summary>`        | `Exploratory`  | `<impact>`  |

## Gate details

### G1: Measurement validity

- **Assumptions owned:** `<list of specific risks>`
- **Linked passes:** `<none yet, or links to passes/P01-...md>`
- **Promotion check:** `<exact observable evidence required to mark Passed>`

<Repeat for each gate.>

## Parking lot

Observations that do not block the active gate. Review only at gate transitions
or when a revisit condition triggers.

| ID   | Observation | Source pass | Why parked           | Revisit condition       |
| ---- | ----------- | ----------- | -------------------- | ----------------------- |
| `L1` | `<finding>` | `P01`       | Does not change `G2` | Only if `G3` misses SLA |

## Revision history

| Date           | Change                    | Reason                        |
| -------------- | ------------------------- | ----------------------------- |
| `<YYYY-MM-DD>` | Created initial gate tree | Pre-registered from `<basis>` |
```

## Maintain and pivot the gate tree

Keep `GATES.md` synchronized after every completed pass or altitude check:

- **Statuses:** use only `Open`, `Active`, `Passed`, `Failed`, `Superseded`, or
  `Parked`.
- **Gate passes:** set status to `Passed`, link the deciding pass ID in
  `Evidence`, update `Spend / effort to date`, and mark the next gate `Active`.
- **Gate fails:** set status to `Failed` and execute its pre-defined Fail/Pivot
  action. If pivoting, add a new branch gate (for example `G2b`) and update the
  `Flow` line rather than deleting the failed gate.
- **No silent threshold edits:** never lower a gate's pass criterion to rescue a
  borderline pass. If the criterion itself proved flawed (for example, an
  unrealistic synthetic metric), log the revision in `Revision history` with its
  justification and validate the revised criterion on a fresh pass.

Bad (conceptual): Lower Gate 2's speedup threshold from 20% to 8% after seeing a
10% result, overwriting the old criterion in place so the gate looks passed.
This fails by turning pre-registration into post-hoc rationalization.

Good (conceptual): Record Gate 2 as `Failed` at 10% vs. the 20% bar, note in
`Revision history` if cost analysis genuinely changes the business threshold,
and require a fresh confirmatory pass under the explicitly revised exit rule.
This passes because the original failure and the reason for revising remain
auditable.

## Completion condition

The gate tree is complete when `GATES.md` records all four pre-registered
decision items, maps every critical assumption to a numbered gate with a
checkable pass criterion and fail/pivot action, has exactly one `Active` gate
(or an explicitly approved parallel pair), and separates non-blocking items into
the parking lot.
