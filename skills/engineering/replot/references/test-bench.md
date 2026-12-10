# Measure the goal and establish the test bench

## Measure the goal

Read the spec, prior measurements, and operating constraints before asking
questions. If the objective or success bar is still vague, interview the
decision owner. Use the `grilling` skill when available. Otherwise ask the
unresolved choices in dependency order, propose a measurable answer for
each, and wait for agreement. Use an already approved requirement as
authority when its measure and coverage are clear. Keep candidate experiments
blocked while material criteria are unsettled.

1. Give each material requirement an ID. For a quantitative requirement, record
   the metric definition and unit, the population or workload, the time window
   or aggregation, the baseline, and the target. Specify what counts in rates
   or where a duration starts and ends. Record what variation would leave the
   result inconclusive when noise could flip the decision. Use an observable
   rubric for requirements that cannot be meaningfully quantified.
2. Derive the bar from the task, a governing constraint, or an existing
   agreement. If a missing target would change the choice, agree on it before
   comparing candidates. Keep hard requirements separate from preferences
   used to rank eligible options. Record the trade-off rule before results.
3. Link each check to the requirement and decision it informs. If it measures a
   proxy, record what goal outcome it predicts, what it omits, and how the real
   outcome will be checked. Keep the goal open when only its proxy has passed.

Done when a reader can tell what outcome would meet each requirement, which
cases the measurement covers, and which gap the next check would close.

**Bad (conceptual):** Call an export faster because its creation request
returns immediately, even if users still wait as long to download the file.

**Good (conceptual):** Measure p95 time from request to a readable, correct
download at the agreed peak load, by supported export size. Compare it with the
current worker and the agreed latency target. Treat request time as a separate
diagnostic, and check completeness and errors before judging speed.

## Establish the bench

Reuse the project's benchmark or test runner if it can exercise the required
path. A reusable command or protocol and a versioned specification in the
inquiry record are enough. Point to the bench's source, run each candidate in
its own work area, and use separate run outputs so parallel attempts cannot
overwrite each other's evidence.

1. **Pin one comparison setup.** Record the bench revision and baseline
   snapshot, commands, workloads, inputs or seeds, measurement and scoring
   rules, and relevant environment and resource limits. Pin each candidate
   snapshot in its run record. Exercise the intended entry point and use the
   same setup apart from the factors being tested.
2. **Check the baseline first.** Verify expected outputs and run the baseline.
   Check noise or drift if it could change the decision. Reuse an existing
   baseline only while its revision, workload, conditions, and results still
   apply. If order or resource contention can move the result, use matched
   baseline and candidate runs or isolate or serialize measurement.
3. **Keep results comparable.** Record each run's ID, revisions, conditions,
   raw results, and deviations. Compare candidates with each other and the
   pinned baseline using the same metric definitions and required cases.
   Report spread or an inconclusive result when the differences cannot
   support a ranking. Preserve earlier results under their original revisions.
4. **Version meaningful changes.** If the baseline, workloads, scoring, or
   conditions change in a way that affects the comparison, record the reason
   as a new bench revision. Rerun the baseline and the candidates being
   compared under it before ranking them together. If the old bench gave a
   misleading answer, reopen decisions that relied on it.

Done when the baseline passed the bench's validity checks, candidates can
run under comparable conditions, and results can be traced to their versioned
setup. If a shared setup or valid baseline is unavailable, label results
standalone observations until the comparison can be made.

**Bad (conceptual):** Rank two candidates by timings collected under different
workloads while one was competing with another job for the GPU.

**Good (conceptual):** Record a shared bench revision and test the baseline,
candidate A, and candidate B on the same cases. Give each timed run the same
resource conditions. Hold the ranking if you cannot explain an environment
difference that could reverse it.

## Scope a baseline-only probe

If existing evidence cannot establish a sensible target, ask for a bounded
baseline-only measurement. Agree on the current system snapshot, measured
outcome, required conditions, and cap. Create a separate `baseline-only`
inquiry with a pass/fail requirement for a usable baseline and link it to
the pending goal. Use setup and confirmation on the baseline itself. No
candidate is eligible in this mode.

Use the resulting measurements to propose the main inquiry's target to the
decision owner. The baseline verdict establishes the measurement only. It
cannot approve the target or carry over the probe's resource authority.
