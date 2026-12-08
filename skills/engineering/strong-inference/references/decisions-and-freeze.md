# Self-orientation, altitude checks, and confirmatory freeze

Read this file to re-orient between passes, detect stagnation and adapt stalled
directions, verify whether the goal is achieved, freeze a confirmatory
comparison, or write the final decision record.

## Self-orientation and cadence

Long multi-pass investigations fail when each new pass reacts only to the
previous log instead of the top-level goal. Anchor every pass to `GATES.md`.

### Re-orient before every pass

Before pre-registering a new pass, re-read `GATES.md` and check five facts:

1. **Primary question and exit rule:** does the proposed pass still serve the
   top-level verdict?
2. **Active gate and pass criterion:** what exact observable gap remains to
   clear or fail this gate?
3. **Recent trajectory:** what did the last two passes actually prove or refute?
4. **Remaining cap:** how much budget, time, or run allowance remains against
   the gate cap and top-level hard cap?
5. **Parking lot:** is the proposed pass secretly chasing a parked side detail?

### Match the requested cadence

Adapt the pace of checkpoints to what the user requested:

- **Single-pass checkpoint:** when the user asks to run the next pass and
  report back, complete one pass, update `GATES.md`, run an altitude check if a
  trigger fired, deliver the four-part pass report, and wait for feedback.
- **Continuous progression:** when the user authorizes advancing a gate or
  driving toward the milestone decision without per-pass check-ins, loop
  through `re-orient -> pre-register -> execute -> log -> altitude check ->
  promote or pivot` until reaching a terminal verdict (`Continue`, `Pivot`, or
  `Stop`) or a hard stop boundary. Keep every pass and altitude check logged in
  full so the user can inspect or redirect at any time.

### Hard stop boundaries

Continue adapting and advancing within pre-agreed scope and caps. Pause for
human input only when hitting a genuine boundary:

1. Any of the four top-level decision items (primary question, metric/baseline,
   hard constraints, exit rule) is undefined or ambiguous at initialization.
2. The next pass would exceed an agreed gate cap or top-level hard cap.
3. The next action requires an unapproved paid, destructive, or
   production-mutating operation.
4. Required access, credentials, environment, or data is missing (`Blocked`).
5. Pivoting requires changing the top-level goal, exit rule, or external scope.

## Altitude checks

Local experiments easily spawn clever follow-up mysteries that consume time
without moving the top-level goal. Run an altitude check automatically whenever
any of these triggers fires:

- Two consecutive passes on the same gate complete without advancing it.
- Any hypothesis branch is refuted.
- A pass uncovers an unexpected side anomaly that tempts a sub-investigation.
- Spend or effort crosses half of the active gate's cap without directional
  movement toward its pass criterion.
- Before requesting additional time, compute, or spend beyond a cap.

### Run the three ordered questions

Answer these questions in order and record the verdict:

1. **Value of information:** if the proposed next sub-question were answered
   right now, would it change the chosen design or the active gate decision?
   - If **no**, add the question to the parking lot in `GATES.md` and do not run
     a pass on it.
2. **Gate movement:** did the last two passes retire the active gate's core
   uncertainty, or only explain a local quirk or tweak an already-weak
   direction?
   - If **no**, treat the current branch as stalled and apply the adaptation
     ladder below.
3. **Sufficiency:** does existing evidence already satisfy the active gate's
   pass criterion?
   - If **yes**, promote immediately to the next gate. Do not polish a smaller
     proxy past its promotion bar.

### Detect stagnation and adapt

Treat a direction as stagnant when any of these signals appears:

- Two consecutive passes repeat minor tweaks on the same mechanism without
  moving the primary metric closer to the gate bar.
- Observed gains stay inside measurement noise or smaller than the variance
  that would flip the gate decision.
- New sub-passes keep explaining why a toy fixture behaves oddly instead of
  testing the gate's core assumption.

When a branch is refuted or stagnant, work down this ordered adaptation ladder
within the agreed cap instead of spinning:

1. **Repair measurement first:** if noise, leakage, or a harness defect caused
   the ambiguity, fix only the measurement defect and run one clean pass.
2. **Switch hypothesis branch:** if measurement is sound, retire the failing
   branch, clean up its throwaway code, and test the next genuinely distinct
   hypothesis on the active gate.
3. **Execute the gate's fail or pivot rule:** if all viable branches on the
   active gate fail, or four passes on one exploratory gate still yield no
   decisive promotion, mark the gate `Failed` and execute its pre-defined
   `Fail / pivot action`:
   - Open the planned alternative branch gate (for example `G2b`) if it fits
     within the remaining top-level cap and scope.
   - Otherwise execute a clean negative `Stop` and write `DECISION.md`
     documenting why the direction failed within the cap.
4. **Pause only at a hard boundary:** if the only remaining path requires
   redefining the top-level exit rule, expanding scope, or raising the hard
   cap, pause and present concrete options with evidence from completed passes.

### Altitude check log block

Append this compact block to the latest pass log or `GATES.md` whenever a check
runs:

```markdown
### Altitude check (<YYYY-MM-DD>, after P<n> on G<k>)

- **Trigger:** `<2 passes without gate change | refuted branch | side anomaly | half-cap check | cap escalation>`
- **Value of information:** `<decision that changes, or "None -> parked as L<m>">`
- **Gate movement:** `<uncertainty retired in last 2 passes, or "Stagnant: <signal>">`
- **Sufficiency:** `<pass criterion met? Yes -> promote to G<k+1> | No -> remaining gap>`
- **Adaptation / Decision:** `<Run P<n+1> on new branch | Repair harness | Park & promote | Fail G<k> & open G<k>b | Stop (negative result) | Pause at hard boundary>`
```

Bad (conceptual): After two parameter tweaks fail to improve throughput on Gate
2, run four more micro-tweaks on the same mechanism hoping the metric crosses
the threshold. This fails stagnation detection and burns the cap on a dead
branch.

Good (conceptual): After `P02` and `P03` show zero movement beyond noise on the
batching mechanism, the altitude check marks that branch stagnant, reverts the
prototype, and switches `P04` to the competing indexing hypothesis (or fails
`G2` and triggers `G2b` / `Stop` if no competing branch remains). This passes
because dead directions are cut early based on observable evidence.

Bad (conceptual): Gate 2 already passes its 20% throughput bar by 38% on a
single node, but work continues for three more passes to explain a 2% variance
in the synthetic request generator. This fails value-of-information and
sufficiency and delays Gate 3.

Good (conceptual): Run an altitude check after `P03`, verify the 2% generator
variance cannot flip the 38% margin, park it as `L2`, and promote `G2 -> Passed`
and `G3 -> Active`. This passes because the decision is invariant to the side
quirk.

## Confirmatory freeze

Keep exploratory passes (early gates) strictly separated from the final
confirmatory gate. Exploratory work may iterate rapidly, discard failed code,
and tune a candidate; confirmatory work tests one frozen candidate against one
frozen baseline under fixed rules.

### Pre-freeze checklist

Confirm every item in `GATES.md` and the confirmatory pass log before launching:

1. **Pinned code:** candidate and baseline revisions are pinned to exact commits
   or immutable tags, with a clean worktree (no uncommitted edits).
2. **Frozen config and harness:** configuration files, evaluation harness,
   metrics script, and reporting commands are committed and unchanged for the
   run.
3. **Fresh or held-out inputs:** evaluation inputs are fresh or held out from
   exploratory tuning wherever overfitting, caching, or tuning bias could skew
   the comparison.
4. **Fixed run count and budget:** exact repetitions, sample sizes, and
   projected spend or time are locked beforehand and verified against the hard
   cap in `GATES.md`.
5. **Unchanged exit rule:** the pre-registered continue, pivot, and stop rule in
   `GATES.md` matches the confirmatory evaluation rule word for word.

### During confirmatory execution

- Do not adjust parameters, thresholds, code, or sample counts after viewing
  partial results.
- If an unmistakable harness defect or infrastructure crash invalidates the
  comparison, mark the pass `Invalidated`, log the exact fault, repair only the
  defect, and rerun (using fresh inputs if the aborted run exposed held-out
  data).

## Verify goal achievement and close

Stop iterating and close the milestone as soon as any terminal condition holds:

- **Goal achieved (`Continue`):** every prerequisite gate passed, the frozen
  confirmatory pass completed cleanly, and its observed primary metric meets
  the pre-registered `Continue` condition within all hard constraints.
- **Clean negative result (`Stop`):** either a critical gate failed with no
  viable in-scope pivot inside the remaining cap, or the frozen confirmatory
  pass failed to meet the `Continue` condition. A reproducible negative result
  completes the milestone; do not keep iterating to force a positive outcome.
- **Bounded pivot (`Pivot`):** confirmatory or gate evidence meets the
  pre-registered `Pivot` condition and identifies a distinct follow-on target.

When closing:

1. Write `<investigation-root>/DECISION.md` (or a final `## Decision` section
   in `GATES.md` for a 1 to 3 pass investigation).
2. Update `GATES.md` status to `Completed (Continue)`, `Completed (Pivot)`, or
   `Completed (Stop)` and record final spend.
3. Update the investigation section in `AGENTS.md` (or `CLAUDE.md`) to mark the
   investigation `Closed` and link to `DECISION.md`.

### Final decision record

````markdown
# Decision record: <goal title>

- **Verdict:** `Continue` | `Pivot` | `Stop (reproducible negative result)`
- **Date:** `<YYYY-MM-DD>`
- **Basis:** `<link to PRD, RFC, spec, or issue>`
- **Gate tree:** `<link to GATES.md>`
- **Frozen revisions:** candidate `<SHA>`, baseline `<SHA>`
- **Total spend / effort:** `<actual total> / <hard cap>`

## Verdict against pre-registered exit rule

- **Exit rule (from `GATES.md`):** `<exact quoted rule>`
- **Confirmatory outcome:** `<observed primary metric vs. baseline, including spread across repeats>`
- **Determination:** `<clear 2 to 3 sentence mapping from evidence to verdict>`

## Gate summary

| Gate | Name    | Final status | Deciding pass | Spend / effort | Key finding |
| ---- | ------- | ------------ | ------------- | -------------- | ----------- |
| `G1` | `<...>` | `Passed`     | `P01`         | `<amount>`     | `<summary>` |

## Reproduction

- **Environment:** `<OS, runtime versions, hardware/service requirements>`
- **Inputs:** `<fixture paths, generator command, or dataset revision>`
- **Commands:**
  ```sh
  <exact commands to reproduce baseline, candidate, and summary report>
  ```

## Parking lot and known limits

- **Parked items:** `<list of L<n> items from GATES.md and whether any remain relevant>`
- **Unverified assumptions / limits:** `<checks that could not run, scope excluded, or failure modes not tested>`

## Separate follow-up

Include only when promising-but-inconclusive results justify a new milestone.
Close this milestone with its actual outcome first; state the proposed question,
fresh inputs, and newly requested budget separately.
````

Bad (conceptual): Confirmatory results miss the target by 3%, so the author
tweaks one retry parameter, re-runs on the same held-out replay set until the
metric crosses the threshold, and declares `Continue`. This fails by leaking
exploratory tuning into the confirmatory set.

Good (conceptual): Record `Stop` or `Inconclusive` for the original milestone
with exact numbers and spend, close `DECISION.md` honestly, and propose a
separate follow-up confirmation on fresh inputs with explicit approval if the
new retry idea is worth testing. This passes because the original milestone
remains scientifically intact.

## Completion condition

The confirmatory and closure stage is complete when all pre-freeze checklist
items were verified before execution (for confirmatory runs), `DECISION.md`
maps raw outcomes directly to the pre-registered exit rule, reproduction
commands and total spend are recorded, `GATES.md` and `AGENTS.md` reflect the
closed verdict, and no unverified claim is reported as confirmed.
