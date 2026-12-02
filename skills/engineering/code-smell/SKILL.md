---
name: code-smell
description: Clean up codebases by verifying and fixing technical debt across all priorities. Use for comprehensive cleanup or scoped simplification of code, contracts, state, dependencies, and tooling, with TypeScript/React-specific checks. Skip read-only reviews, formatting-only requests, and new feature development.
compatibility: Repository write access, a shell with rg, and the project's build and test prerequisites. Optional npx scans require Node.js 22.13+, npm, package access, and the tool-specific prerequisites in references/tools.md.
---

# Code smell

Read the repository instructions, package manifests, and source layout first.
Then audit, verify, and implement cleanup until every confirmed issue in scope,
from P0 through P3, is fixed and checked. Success is a codebase that is materially
easier to understand, operate, and evolve while preserving or improving
correctness, security, and performance.

Findings are an internal implementation worklist, not the deliverable. Continue
from investigation into implementation without an audit-approval checkpoint.
Keep the worklist in task context; create a persistent spec only when requested
or required by repository conventions. Finish with a concise outcome summary.

## Working principles

- Prefer explicit, practical code and native language/framework capabilities.
  Every retained layer, dependency, abstraction, test, and option needs a concrete
  purpose. Fewer lines alone do not prove lower complexity.
- Preserve intended behavior, public contracts, data compatibility, accessibility,
  and visual/interaction behavior. For a verified defect, record the intended
  correction and exercise it; structural cleanup alone does not justify a product
  behavior change.
- Keep meaningful domain boundaries and independently changing responsibilities.
  Prefer colocation, clear ownership, and locality of change over speculative
  architecture, rigid uniformity, or premature DRY.
- Validate untrusted data at trust boundaries and rely on established invariants
  internally. Preserve security, data-integrity, and critical business safeguards.
- Protect existing user work. Limit edits to the agreed scope and necessary
  consumers; use the owning package manager for dependency and lockfile changes.

## 1. Establish scope and baseline

1. Resolve the requested repository, directories, files, or diff. Default to the
   supplied codebase, excluding installed/vendor code, generated code, and build output.
   Include tests, assets, configuration, dependencies, scripts, CI, and docs.
   For a diff, verify the base and include affected callers; distinguish
   introduced from existing debt and respect any introduced-only restriction.
2. Read domain and architecture docs, local conventions, workspace manifests,
   public exports, compiler/lint settings, supported environments, and installed
   framework versions. Record the revision and existing worktree changes.
   Map critical workflows, data ownership, and external consumers before editing.
3. Inventory paths and entry points. Track each area's applicable checklist
   categories, source inspection, checks, and remaining coverage. Work through
   large scopes in batches; a sample or clean scanner is not a completed audit.
4. Read [tool selection](references/tools.md) before running checks. Establish a
   baseline with relevant type checks, lint, builds, and tests, including required
   repository checks. Record commands, scope, and results. Identify pre-existing
   failures; fix those within cleanup scope and keep unrelated failures distinct.

Proceed when scope, contracts, coverage plan, and baseline results are explicit.
If a prerequisite is missing, investigate available alternatives and continue
independent work; apply the blocker rule in step 3 to anything still unavailable.

## 2. Audit every applicable area

Use the [cleanup checklist](references/cleanup-checklist.md) to cover all twenty
areas. Apply each category relevant to the target; record why others do not apply.
For React components, hooks, or framework boundaries, also read
[React cleanup](references/react-cleanup.md) for implementation and verification
details.

Trace normal and failure paths from entry points through domain/state logic to
external boundaries. Read full implementations, neighboring patterns, consumers,
and tests. Inspect source even when every tool reports zero issues. Add targeted
scans from the tool reference only where they fill a coverage gap; trace their
alerts back to actual code and configuration.

Keep one internal work item per root cause, combining duplicate alerts and all
affected occurrences. Each item needs locations, a triggering condition or
concrete maintenance cost, evidence, priority, the smallest intended change,
acceptance checks, and status. Use `Investigating`, `Confirmed`, `Implemented`,
`Verified`, `Refuted`, or `Blocked`. Keep source-traced, exercised, and measured
evidence distinct.

This step is complete when every in-scope area has been inspected against its
applicable categories and every candidate has an owning work item. The loop may
run per area so verified fixes can proceed while the remaining audit continues.

## 3. Resolve uncertainty and order the work

For each candidate, trace contracts and consumers, inspect intentional exceptions,
and run the smallest check that can settle the question. Reproduce suspected
failures, exercise boundary cases, inspect supported discovery/export mechanisms
for removals, and measure suspected performance costs when necessary. Consult
version-matched primary documentation when framework behavior is uncertain.
For maintainability, name a concrete change burden; a metric, style preference,
or scanner alert alone is insufficient.

**Needs verification is work to execute, not a final disposition.** Confirm and
implement supported issues; refute unsupported candidates with evidence. Missing
evidence does not authorize a speculative fix or a recommendation-only handoff.

Bad: leave an async race as “needs verification; test overlapping requests.”
Good: complete A and B in reverse order, confirm stale A overwrites B, implement
the appropriate ordering/cleanup rule, and rerun the scenario.

Assign priority from demonstrated impact:

| Priority | Meaning                                                                                                                     |
| -------- | --------------------------------------------------------------------------------------------------------------------------- |
| P0       | Critical security, authorization, data corruption, or serious correctness failure.                                          |
| P1       | Significant architectural debt, fragile critical workflows, substantial performance problems, or recurring sources of bugs. |
| P2       | Unnecessary complexity, duplicated policy, inconsistent patterns, or other concrete maintainability costs.                  |
| P3       | Bounded naming, readability, obsolete-comment, or minor cleanup issues with identifiable value.                             |

Priority determines order, not inclusion. Fix every confirmed P0, P1, P2, and P3;
there is no top-N cutoff or low-priority follow-up bucket. Order work by severity
and dependencies, then group related changes into independently verifiable
batches. Each batch's work items are its internal implementation spec.

If a work item is genuinely blocked by missing access,
credentials, an unavailable environment, or an unresolved product contract,
record the exact obstacle, attempted alternatives, and required input. Ask for
the smallest unblock and continue independent work. A blocked item remains
unfinished; low priority, effort, or an optional scanner failure is not a reason
to defer otherwise executable work.

Proceed with each batch when its issues, intended behavior, and acceptance
checks are established. Keep investigating other candidates until each is
confirmed, refuted, or blocked by a named prerequisite.

## 4. Implement and verify each batch

1. Fix the owning cause and every affected occurrence in scope. Update consumers,
   types, schemas, configuration, dependency declarations/lockfiles, tests, and
   documentation together where the change requires them. Remove the superseded
   implementation and its newly unused scaffolding.
2. Preserve cohesive code and useful seams. Inline or consolidate only after
   reading the full contract; a single consumer can still justify an external
   boundary or test seam. Avoid unrelated upgrades, new architectural paradigms,
   speculative abstractions, and stylistic rewrites.
3. Exercise the batch's acceptance checks and relevant existing checks. Add
   targeted regression tests for meaningful bugs, especially security,
   authorization, data integrity, and critical workflows. Favor observable
   behavior over implementation-mirroring tests; simple reversible cleanup can
   use existing checks and source/consumer verification.
4. Fix failures at their cause rather than disabling checks, weakening valid
   tests, or hiding errors. Record actual results and before/after measurements
   for performance claims. An implemented patch is not yet a verified fix.
5. Re-audit touched areas and related occurrences for old implementations,
   obsolete imports/exports, stale docs, missing cleanup, and new complexity.
   Feed newly discovered in-scope issues back into the worklist.

Bad: remove a null guard because a cast says the value is present.
Good: verify boundary validation and all callers establish the invariant, remove
only the redundant internal guard, and exercise invalid input at the boundary.

A batch is complete when its acceptance checks pass and its work items are
`Verified`. Continue with the remaining batches and audit areas.

## 5. Final verification and handoff

Run final checks across the affected codebase, including required repository
checks and relevant integration/build workflows. Compare failures with the
baseline and account for unavailable checks. Review the full diff for unintended
behavior or contract changes, accidental edits to user work, dependency churn,
and scope creep. After a new fix, rerun the checks it affects.

Reconcile the worklist and coverage: completion requires every applicable area
reviewed, every candidate `Verified` or `Refuted`, and required verification
passed. If a genuine blocker remains, state that the cleanup is incomplete,
identify the exact outstanding work/check and unblock, and distinguish implemented
but unverified changes from finished fixes. Never claim correctness, security,
or performance beyond the evidence collected.

Return a concise outcome summary covering meaningful fixes and simplifications,
removed code/dependencies/tooling, security and data-integrity corrections,
performance measurements where available, verification results, and deliberate
behavior or contract changes. Include genuine blockers, remaining verification
limits, and out-of-scope debt only when present. Keep the internal finding list
internal; remaining in-scope executable work belongs in the implementation loop.
