# Generate, test, and review hypothesis rounds

## Generate before testing

1. Read the goal, baseline, latest review, and evidence. Name the decision the
   next round can change. Map live assumptions and what depends on them in
   [the inquiry record](inquiry-record.md#current-view).
2. Group alternatives by the mechanism that could change the result.
   Different settings of the same lever are variants. Prefer one credible
   representative from each relevant family before another variant of the
   same family. Include the current baseline and consider a measurement
   artifact or rival explanation where either could change the decision.
   If only one mechanism is viable, record which other directions were
   excluded and why.
3. Give each hypothesis a prediction, observation that would count against
   it, and applicable conditions. Prefer a test on which the leader and a
   credible rival predict different outcomes. If their observable predictions
   coincide, retain both as unresolved.

Done when `generate` records the set before collecting the round's evidence.
Prior observations can suggest a hypothesis; they cannot independently
confirm the hypothesis they generated.

## Register before execution

Use [evidence methods](evidence-methods.md) to choose checks that can change
the decision. Record a check or a grounded exclusion for every generated
hypothesis. Record the requirements, pinned bench and inputs, predicted
outcomes and how they change the decision, variation limits, treatment of
ties and missing runs, and the rule for ranking eligible options. Keep hard
requirements separate from preferences used to break ties. Agree on what
would count as a plateau and what it would trigger before narrowing.

Keep the first round broad within the available budget. Retain capacity to
challenge a promising direction and confirm the final result. Apply
preregistered stop rules even if a batch is interrupted. New hypotheses or
changed procedures belong in a later registration; keep the original
results and any deviations.

**Bad (conceptual):** Try three cache sizes, observe a fast run, and decide
the cache mechanism wins without testing another cause or the baseline.

**Good (conceptual):** Compare a cache change, eliminating redundant work,
and the pinned baseline on matched cases. Register what would favor each
mechanism, what would leave them tied, and what would rule them out.

## Review and challenge

1. Check validity, coverage, and comparability before interpreting a score.
   Give every generated hypothesis a disposition: `supported` or `refuted`
   within scope, `deprioritized`, or `unresolved`. A broken run, untested
   alternative, or noisy tie cannot refute a hypothesis.
2. Apply the registered comparison across the whole round. Preserve
   alternatives whose different trade-offs or uncertain results could still
   change the choice. Narrow next-generation work toward mechanisms that
   made a defensible advance. Preserve each material exclusion and what
   evidence would bring it back.
3. Name the leader's weakest premise, a credible rival or omitted case, and
   an observation that would reverse the choice. Run or schedule the
   cheapest material challenge. If the check already ran, cite it; if no
   affordable challenge could change the outcome, explain why. Use an
   independent reviewer only if a second judgment could change a
   consequential commitment and the review fits the budget.
4. Route by what failed. A bad baseline, scorer, or proxy returns to
   `prepare`. A valid contradiction of the current direction, or a plateau
   under the registered rule, returns to `explore` with a different
   discriminator or mechanism, or to closeout if none can change the
   result. A changed user objective or constraint returns to `scope`
   for approval. Follow [dependency repair](reorientation.md#repair-the-dependency-chain).

Done when every registered check and hypothesis is accounted for, the
challenge is recorded, and the next action follows from the evidence.
