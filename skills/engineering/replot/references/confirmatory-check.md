# Run a frozen confirmatory check

Use this check when a measured comparison or causal claim determines the outcome
or unlocks a commitment. Exploratory runs can choose what to confirm and reveal
where to test it. Count them only for the claims and conditions they support.

## Freeze before seeing the results

Record these details in the check's Before entry. Use immutable revisions or
reproducible snapshots; committing is optional.

1. **What is being compared:** pin the candidate, baseline, harness, environment,
   commands, config, and analysis. Include how you will verify that the
   measurement is working and that conditions are comparable.
2. **Evidence coverage:** specify representative cases, inputs or sampling
   procedure, and relevant exclusions. Use fresh or held-out inputs if
   exploring, selecting the candidate, or tuning the rule could bias the
   comparison. Keep those inputs out of tuning.
3. **Decision rule and limits:** pin metrics, success and failure conditions,
   what counts as inconclusive, repetitions or observation window, and the
   effort cap. Base these on the active criteria, known noise, and stakes.
   State which gate or claim the evidence can settle.

Done when someone else could reproduce the comparison and apply its rule
without choosing settings after seeing the result. Keep the gate held if the
required comparison or coverage is unavailable.

## Run, interpret, and re-orient

Run the frozen procedure and record the results without making mid-run tuning
or threshold changes. Apply the original rule. If a defect breaks comparability,
mark the check invalid, record what broke, and fix the defect before running
under a new ID. Replace exposed inputs if seeing them could bias the retry.

A valid miss stays a miss for that candidate and coverage. Reopen the decision
if the result warrants it. Run another confirmation only to assess a recorded
change to the candidate or to address a specific gap in the evidence. Freeze
the new comparison before collecting evidence and keep the prior result.
Evidence that supports the claim clears only the gate whose bar it meets.

Done when the record preserves the frozen procedure, raw result, interpretation
and limitations, and the corresponding change to decisions or gates.

**Bad (conceptual):** Tune a report worker using a replay set, rerun it on the
same set until it beats a latency target, and promote it to rollout.

**Good (conceptual):** Pin the tuned worker and current worker. Record the
latency target, required export routes, planned repeats, and how to handle
noise. Compare the two on a representative replay set reserved for confirmation.
If the new worker misses the bar on the legacy route, keep rollout held and
use that result to decide what needs to change.

## Protect the score

Treat the candidate and the agents building or being evaluated by it as outside
the scoring boundary. State the allowed inputs, tools, external sources and
precomputation, and which work must happen inside the measured boundary.
Apply the same rules and resource limits to the baseline and every candidate.
If solving unseen tasks is part of the claim, use fresh or private cases
whose answers are unavailable through the permitted tools and data.

1. **Separate tuning and scoring.** Give workers development cases
   and the task contract. Keep held-out cases, labels, solutions, scorer
   controls and results outside their workspace, context, and granted
   access. Deliver evaluation inputs through the normal interface at run
   time; keep answer keys and reusable scoring artifacts on the evaluator side.
   Treat reserved cases revealed before the candidate is frozen as development
   cases for that candidate.
2. **Score outside the candidate.** Have an authorized evaluator run pinned
   scoring and record raw observations separately from candidate output.
   Give the candidate access only to the inputs and outputs it needs. Check
   that scoring rejects a known wrong or incomplete result and accepts a
   known good one. Include cases that distinguish the intended behavior from
   optimizing a proxy, skipping required work, or specializing to fixtures.
3. **Audit before accepting.** Review output correctness, run evidence,
   and relevant changes or access records. Look into suspiciously high
   scores and any unexpected omissions. Mark affected results invalid when
   the protocol was breached. Keep them exploratory if scorer
   independence, access segregation, or required work cannot be verified.
   Fix the setup and confirm with fresh cases before clearing an affected
   gate.

**Bad (conceptual):** Give each worker the evaluation folder and accept its
reported latency when the benchmark never checks that every export finished.

**Good (conceptual):** Let workers tune on separate cases. Use evaluator-owned
fixtures and scoring to time delivery of complete, correct exports and review
the results before promoting a candidate.
