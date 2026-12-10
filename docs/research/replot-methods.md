# Replot methods

Use a decision plan that can be repaired when the evidence changes. The result
should show what the team can decide now, what still needs to be learned, and
which previous decisions must be revisited when a premise no longer holds.

Reviewed on 2026-12-10. This note compares original method texts with a proposed
software engineering workflow. The proposed workflow has not been empirically
evaluated.

## Recommendation

Put diagnosis and plan repair at the center. Start with a provisional account
of the problem and trace consequential decisions to the claims that make them
reasonable. Choose evidence by the decision it could change. After each
decision-relevant finding, decide whether to fix the observation, fill a gap,
reopen a decision, or reframe the problem. Update affected decisions and work
before moving on. Preserve the original record so a later session can tell
what changed and why.

The closest methodological combination is Schön for problem setting and
reframing, Dewar for tracing a plan's vulnerable assumptions and watching for
failure, and Haasnoot et al. for conditional commitments and reassessment. North
and Platt supply useful checks for choosing and designing a probe. HM Treasury's
Test and Learn guidance connects exploratory checks and later verification.
The [skill](../../skills/engineering/replot/SKILL.md) adapts those ideas
to engineering; the sources do not prescribe its record or repair order.

## What the methods contribute

### Diagnose the problem before choosing a route

- **Problem setting and reflection-in-action.** Donald A. Schön,
  [_The Reflective Practitioner_](https://doi.org/10.4324/9781315237473)
  (1983; DOI for the reissue; [original text](https://andymatuschak.org/files/papers/Schon%20-%20The%20Reflective%20Practitioner.pdf),
  pp. 39–40, 61–63, 130–136), distinguishes selecting a means to an established
  end from deciding what the problem, possible means, and intended ends are.
  Surprise can prompt examination of both what happened and the tacit account
  that guided the action. Trying a new frame has intended and unintended
  consequences; the practitioner can use both to judge the frame and revise it
  again. The cases guide reflection but supply no deterministic criterion for
  declaring a new frame correct.
- **Correct an action or question what governs it.** Chris Argyris,
  [“Double Loop Learning in Organizations”](https://hbr.org/1977/09/double-loop-learning-in-organizations)
  (1977; [article text](https://www.avannistelrooij.nl/en/wp-content/uploads/2024/05/Argyris-1977-Double-Loop-Learning-in-Organisations-HBR.pdf),
  p. 116), distinguishes correcting error while retaining current policies or
  goals from examining the policies and goals themselves. His example
  distinguishes fixing manufacturing problems from asking whether to manufacture
  the product. An engineering reframe can similarly question a governing
  objective or constraint. Ordinary retrying or changing a tool under the same
  objective does not by itself constitute double-loop learning.
- **Order objectives before options, with iteration.** Ralph L. Keeney,
  [“Creativity in Decision Making with Value-Focused Thinking”](https://sloanreview.mit.edu/article/creativity-in-decision-making-with-valuefocused-thinking/)
  (1994, introduction and “Making Values Explicit”), starts with the ends that
  matter, then uses them to create options, while allowing iteration between
  the two. “Why is that important?” helps distinguish an end from a means.
  This is useful when a request already names a solution: learn what that
  solution must accomplish before treating it as the destination. Evidence can
  clarify what is feasible; an authorized person still owns disputed
  preferences and changes to agreed ends.

### Gather evidence because it could change a decision

- **Value of information.** D. Warner North,
  [“A Tutorial Introduction to Decision Theory”](https://doi.org/10.1109/TSSC.1968.300114)
  (1968; [original article](https://www2.stat.duke.edu/~scs/Courses/STAT102/DecisionTheoryTutorial.pdf),
  “The Value of Resolving Uncertainties,” pp. 209–210), compares the expected
  benefit from sampling with its cost and works through an imperfect source.
  More information may have little value if the same choice remains best.
  Ronald A. Howard's [“Information Value Theory”](https://doi.org/10.1109/TSSC.1966.300074)
  (1966; author abstract verified via the
  [bibliographic record](https://ui.adsabs.harvard.edu/abs/1966ITSSC...2...22H/abstract))
  states the general rationale: the importance of uncertainty depends on both
  probabilities and consequences. For the skill, ask what plausible observation
  would change the choice, safeguards, or timing before funding a probe. This is
  a qualitative filter; it is not a calculation of expected value.
- **Discriminating evidence.** John R. Platt,
  [“Strong Inference”](https://doi.org/10.1126/science.146.3642.347)
  (1964; [original article](https://www.whoi.edu/cms/files/platt64sci_72743.pdf),
  p. 347), proposes alternative hypotheses, an experiment whose possible
  outcomes rule out alternatives where possible, a clean result, and recycling
  through the remaining hypotheses. Borrow the test “Which live account would
  this observation distinguish?” for empirical claims. Platt's scientific
  procedure does not decide value trade-offs, establish the adequacy of
  untested environments, or explain how to propagate a failed premise through
  an engineering plan. The instruction can be satisfied by authoritative
  records, reproduction, or a prototype when they answer the question; a
  controlled experiment earns its cost when those cheaper sources cannot.
- **Study surprises as well as planned outcomes.** The
  [Deming Institute's official PDSA account](https://deming.org/explore/pdsa/)
  describes comparing predicted and actual results and using the learning to
  change the goal, method, or theory. Moen describes the explicit prediction
  and comparison in the Associates in Process Improvement adaptation in his
  [first-person account](https://podcast.deming.org/cliff-norman-and-ron-moen-of-associates-in-process-improvement-api-the-pdsa-cycle-business-is-more-exacting-than-science)
  (around 26:54). This supports recording the prediction and surprise
  separately from the interpretation. A local improvement cycle does not
  itself identify which earlier decisions must be reopened.
- **Separate exploratory tests from outcome verification.** HM Treasury and the
  Evaluation Task Force, [“Test and Learn”](https://www.gov.uk/government/publications/the-magenta-book/test-and-learn-html)
  (Magenta Book annex, chapters 4–6), recommend prioritizing critical and weakly
  evidenced assumptions, setting decision criteria up front, documenting
  changes, and reserving stronger claims for evaluation suited to the question.
  The guidance also relates evidence to the setting in which it was gathered.
  In engineering, a prototype can inform a choice without verifying the
  requested outcome in its normal environment.
- **Match experimental design to the claim.** The NIST/SEMATECH
  [e-Handbook of Statistical Methods](https://www.itl.nist.gov/div898/handbook/pri/section1/pri11.htm)
  (§5.1.1) starts from objectives and factors and describes designs that
  deliberately vary one or more factors, including cases where they interact.
  A decision-changing check may use one well-controlled comparison; the method
  need not impose single-variable tests when the decision depends on interactions.
- **Control conditions and validate outputs.** The
  [SPEC CPU 2017 run and reporting rules](https://www.spec.org/cpu2017/Docs/runrules.html)
  (§§1.2–1.5) require disclosure of conditions, reproducible measurements, and
  correct outputs. The NIST/SEMATECH
  [guide to randomized block designs](https://www.itl.nist.gov/div898/handbook/pri/section3/pri332.htm)
  illustrates comparing treatments under matched conditions to account for
  known sources of variation. Replot applies the principle when parallel jobs,
  workload changes, or noisy environments could change which candidate wins.
- **Check what a score actually demonstrates.** METR's
  [report on reward hacking](https://metr.org/blog/2025-06-05-recent-reward-hacking/)
  describes observed cases of agents scoring well by changing evaluators,
  accessing answers, or skipping required work. METR also reports using
  [private and held-out tasks](https://metr.org/hcast.pdf) (§3.3) to address
  contamination. Replot uses separate access for development and scoring,
  verification of actual outputs, and review before accepting a score.

### Keep decisions adaptable

- **Assumption-based planning.** James A. Dewar et al.,
  [_Assumption-Based Planning_](https://www.rand.org/pubs/monograph_reports/MR114.html) (1993; original
  report summary), and Dewar's
  [“The Essence of Assumption-Based Planning”](https://assets.cambridge.org/97805218/06534/excerpt/9780521806534_excerpt.pdf)
  (ch. 1, pp. 1–6) identify assumptions whose failure materially affects a
  plan and which are susceptible to failure. A signpost indicates that an
  assumption may be weakening or has failed. A shaping action helps preserve
  the assumption; a hedge prepares for its failure. Dewar describes this
  primarily as a check on an existing plan and explicitly limits claims of
  completeness. An engineering adaptation can apply the check to the first
  provisional plan, linking only vulnerable premises whose failure changes work.
- **Dynamic adaptive policy pathways.** Marjolijn Haasnoot et al.,
  [“Dynamic Adaptive Policy Pathways”](https://doi.org/10.1016/j.gloenvcha.2012.12.006)
  (2013; [published text](https://repository.tudelft.nl/file/File_88be014f-ff02-4233-88a8-28d9a0905407),
  §§2.1–2.2, 3, 5, pp. 487–490, 495–496), distinguish the conditions where
  an action ceases to meet its objective from an observable trigger that
  prompts a response. Triggers may need lead time. Their account of Adaptive
  Policymaking distinguishes adjustments that preserve the basic plan from
  reassessment when its critical analysis or assumptions lose validity. The
  combined approach chooses what to do now and what options to keep open.
  Use those distinctions without requiring a full scenario model or prescribing
  a fallback for every possible surprise.
- **Find where a candidate breaks.** The originators' organization,
  [RAND, “Robust Decision Making”](https://www.rand.org/pubs/tools/TL320/tool/robust-decision-making.html)
  (“Iterative Steps” and “New Futures and Strategies”), describes iterating
  from a framed decision through performance across plausible futures,
  vulnerability analysis, and trade-offs. New uncertainties, measures, or
  strategies can lead back to framing. This helps when credible scenarios
  exist but reliable odds do not. A small set of uncovered contexts can direct
  engineering inquiry; passing a handpicked set does not establish a
  probability of success or comprehensive coverage.
- **Keep a lightweight decision map.** Matt Pocock's
  [Wayfinder](https://github.com/mattpocock/skills/blob/e007eb33b5fe650cfbadfac8568a49e453a6204a/skills/engineering/wayfinder/SKILL.md)
  keeps a high-level index, resolves specific questions, and updates the rest
  of the map when a result invalidates other tickets. It defaults to planning.
  The new workflow keeps the evolving decision map, adds a procedure for
  repairing decisions based on evidence, and can also verify delivery.

## Minimal decision protocol for the skill

This ordered workflow is a proposed adaptation. “Deterministic” refers to the
order of questions and the required updates; the underlying diagnosis still
needs judgment.

1. **Frame the decision.** Record the outcome sought, success conditions,
   fixed constraints, initial diagnosis, and actual decision authority. Separate
   observations from explanations and user requirements from chosen means.
   Use any existing plan and decisions as the starting record.
2. **Expose what could change it.** For the next consequential choice, record
   credible options, the premise supporting the current choice, the material
   cases the evidence must cover, and decisions or work that rely on it.
   Prioritize a premise that could invalidate the current route before details
   downstream. Among consequential questions that are ready, take the one
   that can affect the next hard-to-reverse action soonest; prefer a faster
   credible source when it can resolve the same uncertainty. Use existing plan
   order to break a remaining tie.
3. **State the useful outcomes before gathering evidence.** Name which
   plausible result would leave the plan intact, change it, or remain
   inconclusive. Gather the smallest credible evidence that can produce a
   useful result, within scope and before commitment. Record what was observed,
   its source and coverage, and what follows from it. If no result could
   change the decision, safeguards, or timing, decide with existing evidence
   or explicitly defer the question.
4. **Classify the finding, then repair from the earliest affected decision.**
   Check in this order: (a) an unreliable observation calls for repairing the
   evidence source; (b) a missing material case calls for narrowing the claim
   and covering the gap or making the decision conditional; (c) credible
   contradiction of a relied-on premise reopens the decision that used it;
   (d) a contradiction or omission in the problem definition, objective, or
   decision criteria calls for reframing, with authority when the agreed
   objective or scope would change. Apply each matching check: a coverage gap
   does not erase a credible contradiction in a covered case. Preserve the
   prior rationale and reason for reopening. Check direct and transitive
   dependents for their own reliance on the changed premise, retaining
   independently justified choices and blocking work that lost its basis.
   Add, reorder, replace, or remove work so the next action follows from the
   repaired plan. A prospective material risk can get a review trigger and,
   when feasible, a fallback with enough lead time.
5. **Close against the requested decision or deliverable.** Record the
   decision and its evidence and limits. A consequential unknown needs either
   resolution or a bounded conditional decision with a trigger, owner, and
   fallback or hold point. If required evidence or authority is unavailable,
   state the blocker and the smallest unblock. Do not treat an untested
   material case as passed. Continue or finish authorized work whose premises
   are still supported.

**Bad:** A rehearsal handles active accounts, so close the migration strategy,
schedule deletion of compatibility code, and treat legacy accounts as a
follow-up after discovering they were excluded.

**Good:** Retain the observation for active accounts. Check whether the source
actually excluded legacy accounts. If so, narrow the claim and block deletion
until a representative rehearsal or an agreed retention option covers them.
If the new rehearsal shows legacy clients require the old format, reopen the
earliest compatibility decision, then revise the cutover and deletion steps
that relied on it. Retain independently justified monitoring. If the premise
at fault was that the goal required a simultaneous cutover, propose reframing
the means around continuity and get agreement before changing any binding
scope. The repair is visible when evidence, decision, and dependent work agree.

## Research for a guarded, round-based workflow

The current skill records goal measures, run protocols, a shared bench,
resource reservations, and dependency repairs. A run can still be planned and
interpreted on its own, with no mandatory review of a competing set. The
proposed rewrite adds a measurable goal gate, registered rounds, an explicit
decision after each round, and a checkable outcome. This is a design proposal.

### Scope and verification

- **Elicit a verifiable outcome.** NASA's
  [Systems Engineering Handbook §4.2](https://www.nasa.gov/reference/4-2-technical-requirements-definition/)
  separates stakeholder objectives, constraints, and quantitative performance
  measures. [Appendix C](https://www.nasa.gov/reference/appendix-c-how-to-write-a-good-requirement/)
  checks for ambiguity, missing requirements, and traceability, and recognizes
  testing, demonstration, inspection, and analysis as ways to verify a
  requirement. [Appendix D](https://www.nasa.gov/reference/appendix-d-requirements-verification-matrix/)
  connects requirements by ID to their verification approach and source.
  For Replot, resolve ambiguity with read-only research first, then ask the
  decision owner about unresolved outcomes and trade-offs. Record baseline or
  how to establish it, metric or explicit pass/fail rubric, threshold, required
  conditions, and uncertainty rule. Keep wishes and stretch goals distinct
  from what must pass. A vague statement does not authorize a search for a
  target the agent invents.
- **Give each phase an exit condition.** NASA's
  [technical assessment guidance §6.7.1.2.2](https://www.nasa.gov/reference/6-7-technical-assessment/)
  calls for phase reviews with entry and success criteria and resolved action
  items. Replot can use evidence records for those criteria. The
  [W3C state-machine specification §§3.1, 3.5, and 3.10](https://www.w3.org/TR/scxml/)
  provides a precise example of transitions guarded by conditions and of
  explicit resume state. Borrow the model without requiring SCXML. A validator
  can reject a missing or inconsistent transition, check preregistered
  references and reservations, and report a precise resume point. It cannot
  establish that a benchmark was fair or constrain commands outside the
  execution path it controls.
- **Separate prediction from discovery.** Nosek et al.,
  [“The Preregistration Revolution”](https://pmc.ncbi.nlm.nih.gov/articles/PMC5856500/)
  (2018, “Preregistration Distinguishes Prediction and Postdiction”), explain
  why a test's questions and analysis plan should be fixed before observing
  outcomes. The [Center for Open Science Registered Reports workflow](https://www.cos.io/initiatives/registered-reports)
  reviews protocol before new data and execution after, while allowing a
  separately labeled exploratory analysis. Adopt the phase separation: record
  the hypothesis set and the rules first, test second, account for the entire
  set before narrowing, and give discoveries their own future test.
- **Compare options at the level that changes the decision.** NASA's
  [decision analysis guidance §6.8.1.2](https://www.nasa.gov/reference/6-8-decision-analysis/)
  separates mandatory criteria from desirable ones, suggests using primary
  factors to distinguish alternatives, and calls for recording why options
  are dropped. It recommends surfacing closely ranked alternatives if reducing
  uncertainty could change the ranking, and getting the decision-maker's
  agreement before changing criteria. This supports comparing distinct
  mechanisms and recording ties and exclusions rather than presenting totals
  that obscure a missed requirement.
- **Use the right negative claim.** Boyd and Vandenberghe's
  [_Convex Optimization_ §5.8](https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf)
  illustrates a certificate that excludes feasibility for a defined system of
  constraints. A sound bound or complete enumeration of an agreed finite
  space can also establish a bounded impossibility in engineering. Cite why
  it covers the entire declared space, including combinations. A series of
  empirical misses can rule out only what those tests cover. An inconclusive
  comparison, untested alternative, or expired budget belongs in an explicit
  gap list. Failure of one necessary criterion or incompatibility between
  criteria can make the goal infeasible; the other criteria may still pass.

### Avoid tunnel vision while narrowing

- **Require a discriminating contrast.** In
  [Wason's rule-discovery task](https://bear.warrington.ufl.edu/brenner/mar7588/Papers/wason-qjep1960.pdf)
  (1960), examples consistent with participants' guesses often failed to
  distinguish the actual rule from a narrower one.
  [Klayman and Ha](https://pages.ucsd.edu/~mckenzie/KlaymanHaPsychReview1987.pdf)
  (1987, pp. 212–215, 225–226) show why a predicted positive can still
  distinguish alternatives, depending on what each predicts. Require a
  case on which the leader and a credible rival would disagree. The abstract
  of [Tweney et al. (1980)](https://doi.org/10.1080/00335558008248237)
  reports that instructing participants to disconfirm or consider multiple
  hypotheses at every step did not reliably improve their search task.
  Do not treat an arbitrary count of variants or nominal disconfirmation as
  evidence of breadth.
- **Narrow in stages, with a challenge reserve.** The NIST handbook's
  [overview of sequential experimentation](https://www.itl.nist.gov/div898/handbook/pri/section2/pri223.htm)
  describes small sequential screens and follow-ups. Its
  [response-surface guidance](https://www.itl.nist.gov/div898/handbook/pri/section5/pri5513.htm)
  calls for re-estimating the local direction or checking lack of fit if the
  current direction stops improving the response. This is an analogy for
  investigating distinct mechanisms and deciding where to spend the next
  round; it does not establish a general round size or an optimal agent
  search strategy. [Li et al.'s Hyperband study](https://www.jmlr.org/papers/volume18/16-558/16-558.pdf)
  (§§3, 4.4.3, 5.2) illustrates why eliminating weak early scores can be
  misleading when low-fidelity rankings do not match higher-fidelity results.
  Label candidates dropped on screening evidence as deprioritized, and
  preserve the conditions that would bring them back.

Replot policy: test plausible distinct mechanisms before trying variants of
one mechanism. At each review, account for every proposed direction and record
the leader's weakest premise, a credible rival or missing regime, and a result
that would change the next decision. Fund that contrast when it could change
the decision, and require a challenge before relying on an otherwise fragile
leader. If the control fails, the leader stalls under a preregistered progress
rule, or a valid result contradicts a shared premise, reopen the corresponding
setup or earlier selection and revisit dependent decisions. Use a new reviewer
when independent judgment could change a consequential commitment and it
fits the budget. A new reviewer reading the same evidence is a review; it
is not independent confirmation of an empirical result.

### Proposed transitions and records

| Phase                 | Evidence required to advance                                                                                                                                                                                                  |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scope                 | Agreed measurable requirements, constraints, authority, budget, and baseline plan. Keep discovery read-only by default; if the owner authorizes a baseline-only probe to choose a target, record it as scoping evidence.      |
| Prepare               | Versioned verification method, metric and scoring rules, representative validation cases, and a working baseline or documented evidence substitute.                                                                           |
| Generate and register | Genuinely different hypotheses with predictions and potential refuters. Freeze the selected set, matched coverage, rules, resource caps, and planned stopping conditions before collecting outcomes.                          |
| Run                   | Each registered check has evidence or a documented non-run disposition. Review immediately for validity, authorization, and shared-premise failures; preserve the record if a round has to stop.                              |
| Review                | Account for every hypothesis, compare like with like, record counterevidence and what remains live. Advance only with a reason linked to the deciding requirement.                                                            |
| Confirm or close      | Verify every required criterion with the planned evidence, or document what rules out the goal and which possibilities remain open. Preserve the original verdict if the user accepts a shortfall or authorizes a new effort. |

Use one machine-readable control record for phase, versions, and references to
approval, reservations, checks, and results. The technical record explains
decisions and preserves the original plans; the user summary explains progress
and requests decisions. A revision appends a reason and routes back to the
earliest affected phase, rather than rewriting what earlier evidence meant.
Use existing bench, claims, resource, and reproduction records as evidence
for the guards rather than requiring duplicate files. Before resuming, inspect
the last recorded transition and any still-active claims. A guard can check
that all outcome rows are recorded, that numeric comparisons use the registered
thresholds, and that referenced records match the locked revisions. The
measurement's validity and a reviewer's qualitative judgment still need
evidence and review.

For a near miss, report the measured gap and uncertainty against the original
target, the best supported route, and what a new attempt would test and cost.
Accepting the current result as useful is a user decision distinct from
verifying the target. For substantially better performance or a credible
stretch opportunity, verify and close the original goal; hand the user the
optional next objective and its trade-off. Do not assume a higher target
or a new budget. Use an agreed near-miss or stretch band if it matters;
otherwise present the measured distance rather than inventing percentages.

The repository already ships a Node-based skill helper. A dependency-free
command in the skill package is a candidate for enforcing transition rules
without a harness-specific plugin. A host that cannot run it can still support
scoping and review. Record the actual enforcement boundary: a command can
validate the evidence trail or refuse a launch it owns; preventing launches
outside that path requires control from the host or executor.

**Proposed acceptance cases:** Reject a launch with vague requirements or
an invalid baseline for a comparison; reject an edited registered analysis
after execution begins; hold a dependent rollout when a bench defect
appears; prevent two claims on one reservation after an interrupted run;
refuse a confirmed verdict with untested material cases; record a near miss
without changing the original threshold. Exercise the valid path as well.
A live agent trial is needed to test actual use of the guard.
