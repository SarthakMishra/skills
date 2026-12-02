# Cleanup checklist

Use this during the audit and again when re-auditing changed areas. Each category
names debt to investigate and the direction of a verified fix. Apply the shared
evidence, implementation, and completion rules in `SKILL.md`; a checklist match
alone does not establish a defect. Categories without relevant code are
inapplicable, not invitations to add infrastructure.

## 1. Dead code and historical debt

- Remove unused functions, components, hooks, types, constants, exports, files,
  assets, parameters, and dependencies after tracing reachability through routes,
  scripts, dynamic imports, registrations, workspace consumers, and public APIs.
- Remove abandoned experiments, incomplete migrations, coexisting old/new
  implementations, obsolete feature flags, configuration options, compatibility
  layers, deprecated paths, and transitional fallbacks only when supported
  consumers and environments no longer need them.
- Remove unreachable branches, impossible conditions, commented-out code,
  temporary debugging utilities, stale mocks, and expired development workarounds.
  Resolve actionable TODOs, FIXMEs, and HACKs; preserve still-valid constraints
  rather than deleting their reminders.
- Check build, deployment, documentation, and asset references after removal.
  A missing static import does not prove a file or public export is unused.

## 2. Defensive bloat

- Remove redundant null checks, optional chaining, fallbacks, guards, repeated
  validation, and handling for impossible states after locating the invariant
  that makes them unnecessary and checking every entry path.
- Remove catch-and-rethrow boilerplate and success-shaped fallbacks that hide
  failures. Keep error translation, cleanup, and handling at the responsible
  boundary.
- Remove low-value scripts, duplicated verification, and overlapping tooling
  where the remaining mechanism demonstrably covers the same contract.
- Check effective compiler options and runtime entry points before relying on
  types. TypeScript declarations cannot establish the shape of untrusted data;
  retain meaningful security, data-integrity, and business-invariant checks.

Bad: remove request validation because the handler argument has an interface.
Good: validate the request once at ingress, then remove repeated internal
validation only along paths guaranteed to consume that validated value.

## 3. Type safety and correctness

- Replace unnecessary `any`, unchecked assertions/predicates, double casts,
  non-null assertions, `@ts-ignore`, and unjustified `@ts-expect-error` with fixes
  to the underlying contract. Inspect propagation into consumers, not just the
  local escape hatch. Keep justified negative type tests.
- Derive types from authoritative schemas and values; remove duplicate manually
  maintained definitions. Prefer inference when annotations add no contract.
- Model actual variants and optionality, using discriminated unions and
  exhaustive handling where they exclude real invalid states. Preserve useful
  generic relationships while simplifying speculative generics and conditional
  type machinery.
- Narrow `unknown` at external boundaries. Assertions and `satisfies` are not
  runtime validation. Check both invalid input and valid consumers after changes.

## 4. Over-abstraction and over-engineering

- Inline single-use helpers and pass-through components when they add no
  readability, isolation, or testability. Simplify factories, adapters, providers,
  managers, registries, service layers, and deep call chains without useful
  contracts.
- Replace speculative extension points, unnecessary configurability, and generic
  implementations with concrete code for demonstrated requirements. Prefer
  existing native/framework capabilities over equivalent custom infrastructure.
- Preserve domain concepts, trust boundaries, test seams, and independently
  changing responsibilities. Direct construction at a composition root is not
  inherently a coupling defect.

Bad: replace every service constructor with a repository interface.
Good: remove a pass-through factory with one fixed configuration while keeping
the adapter that isolates an external service's failure and data contracts.

## 5. Duplication and fragmentation

- Consolidate repeated business rules, schemas, types, scripts, queries,
  utilities, and UI composition when they have the same owner and reason to
  change. Move shared policy to its existing domain owner.
- Remove manual synchronization between independent representations of the same
  data, constants, or configuration. Establish an authoritative representation.
- Inspect both implementations and all consumers before merging. Coincidentally
  similar features or test setup can be cheaper and clearer to keep separate.
  Verify equivalent outputs and intentional differences at each affected caller.

## 6. Separation of concerns and module cohesion

- Separate unrelated business rules, validation, formatting, persistence,
  presentation, and infrastructure inside giant handlers/components/modules at
  meaningful responsibility boundaries, not arbitrary line counts.
- Colocate feature/domain behavior, keep implementation details private, and
  define intentional public interfaces. Reduce the unrelated files a typical
  feature change needs to touch.
- Resolve harmful cycles, feature-internal imports across ownership boundaries,
  hidden mutable singletons, import-time I/O, and infrastructure leaking into
  domain logic. Distinguish runtime dependencies from type-only edges.
- Verify initialization and affected workflows after changing dependency
  direction. Keep cohesive code together instead of scattering tiny functions
  across architectural layers.

## 7. Architecture and structural consistency

- Reconcile competing patterns from earlier development phases when they solve
  the same problem. Follow valid existing decisions and replace obsolete ones
  only with a demonstrated benefit.
- Remove layers without meaningful isolation; simplify boundaries, import paths,
  export surfaces, and directory nesting. Replace oversized generic `utils`,
  `helpers`, `common`, or `shared` dumping grounds with clear ownership.
- Inspect barrels for hidden dependencies, harmful cycles, bundling problems,
  or server/client boundary leaks. ES module exports and package export maps can
  define boundaries without a barrel.
- Verify supported public entry points after reorganizing. Consistency should
  reduce repeated decisions without forcing unrelated features into one shape.

## 8. State and data management

- Remove redundant or synchronized state that can be derived. Identify the owner
  and purpose of server, client, URL, persistent, and ephemeral UI state.
- Reduce unnecessary global stores, contexts, subscriptions, and state held too
  far from its users. Keep deliberate editable snapshots with explicit reset and
  reconciliation rules.
- Simplify transitions and contradictory state combinations; repair stale
  closures, stale caches, and inconsistent invalidation.
- Establish cancellation, ordering, and concurrency rules for async work where
  needed. Exercise overlapping operations, reversed completion order, reset, and
  disposal instead of assuming the happy path proves consistency.

## 9. Business logic and data integrity

- Verify domain assumptions, edge cases, and duplicated business rules against
  authoritative contracts. Correct defects deliberately and make the behavior
  change explicit.
- Check transactions and atomicity across multiple writes, race conditions,
  duplicate operations, partial updates, retry idempotency, and recovery.
- Exercise numerical precision, rounding, dates, time zones, and unit conversions
  relevant to the domain.
- Enforce critical invariants at appropriate boundaries, including database
  uniqueness/relational constraints where suitable. Review cascades and deletion
  behavior. Verify schema/data migrations against existing data and compatibility
  requirements in the project's test environment before treating them as complete.

## 10. Security and trust boundaries

- Trace authentication, server-side authorization, ownership, permissions, and
  tenant isolation through real entry points. Verify denied and allowed cases;
  UI restrictions do not enforce access control.
- Validate/sanitize untrusted input at its boundary and fix demonstrated
  injection, unsafe serialization, insecure file handling, and internal-data
  exposure using the established platform mechanisms.
- Remove hardcoded secrets and sensitive configuration without reproducing their
  values in output. An exposed credential requires revocation/rotation through the
  authorized mechanism; deleting the string alone does not resolve exposure.
  Treat missing access for remediation as a concrete blocker.
- Correct unsafe defaults, overly permissive APIs, sensitive logs/errors, and
  applicable dependency vulnerabilities. Verify affected runtime/version and
  choose the smallest effective supported fix. Security fixes are correctness
  work, while meaningful existing controls remain intact.

## 11. Error handling and resilience

- Distinguish expected domain failures from unexpected system failures and handle
  each at its owning boundary. Replace swallowed errors and misleading fallbacks
  with explicit failure and actionable, non-sensitive context.
- Check floating promises, duplicate writes, resource cleanup, partial-failure
  recovery, timeouts, and retries. Bound work that can hang or retry indefinitely;
  avoid retry storms and retain required idempotency.
- Exercise actual failure paths and cleanup after interruption. Use the project's
  existing conventions rather than introducing a general resilience framework
  for hypothetical failures.

## 12. Performance and resource efficiency

- Investigate repeated computation, transformations, serialization, allocations,
  network requests, and queries. Run independent I/O concurrently only when
  ordering, rate limits, and consistency permit it.
- Check N+1 queries, over-fetching, pagination, and access plans. Add indexes for
  demonstrated query patterns while accounting for writes and storage.
- Remove ineffective caching/memoization and investigate unbounded collections,
  leaked subscriptions/resources, excessive client JavaScript, duplicate bundles,
  heavy dependencies, and eager initialization.
- Measure meaningful changes against a comparable baseline when possible. Query
  counts, allocation/resource counts, bundle size, and interaction traces can
  settle specific concerns. Distinguish less work proven by source from measured
  latency; favor sensible defaults over negligible micro-optimizations.

## 13. Frontend and UI implementation

- Simplify component hierarchies, wrapper elements, prop forwarding, providers,
  and oversized prop interfaces where no behavior or semantic role is lost.
- Consolidate shared UI patterns and styling using established design-system
  primitives; keep straightforward feature-specific composition local.
- Prefer native HTML/CSS for behavior they already support. Remove unnecessary
  state, Effects, callbacks, memoization, and render-prevention machinery after
  checking real consumers and framework/compiler settings.
- Verify stable keys, lifecycle cleanup, semantic HTML, accessible names, keyboard
  navigation, focus, and loading/empty/error/disabled/success states. Preserve
  intended appearance and interactions; exercise affected UI in the browser.
  Use the React reference linked from `SKILL.md` when React is in scope.

## 14. Dependencies and tooling

- Trace actual direct/dev dependency usage, including config, scripts, plugins,
  peer contracts, and workspace boundaries. Remove unused or redundant packages
  and declare dependencies in the packages that actually consume them.
- Consolidate overlapping libraries or replace heavyweight helpers with native
  capabilities when the supported environments and behavior permit it.
- Remove obsolete polyfills and compatibility tooling only after checking the
  support matrix. Simplify package scripts, build steps, lint rules, and
  overlapping tools while preserving meaningful feedback.
- Preserve reproducible builds and useful version constraints. Update manifests
  and lockfiles with the project package manager; verify affected builds and
  package consumers. Avoid unrelated upgrades or replacement migrations.

## 15. Testing and verification

- Remove obsolete tests and duplicates only after checking the behaviors and
  failure modes they protect. Similar tests may cover distinct boundaries.
- Replace brittle implementation-detail assertions, trivial wrapper/static-value
  checks, excessive mocks, and tests of framework internals with observable
  behavior checks when coverage is needed.
- Preserve security, authorization, data-integrity, and critical-workflow
  coverage. Add focused regressions for meaningful discovered bugs; verify that
  the check detects the original failure where practical.
- Simplify test infrastructure and repair nondeterminism, isolation issues, and
  disproportionate runtime. Optimize shipping confidence, not coverage
  percentages or raw test counts. Never weaken a valid test to make a refactor pass.

## 16. Configuration and environment management

- Consolidate duplicated configuration; remove obsolete environment variables,
  flags, and options together with their consumers and deployment/local docs.
- Validate required variables at initialization boundaries. Make defaults,
  precedence, and environment-specific behavior explicit and predictable.
- Reconcile unnecessary development/test/production differences while preserving
  intentional isolation. Exercise relevant startup/build paths.
- Name meaningful domain/configuration values; leave trivial self-explanatory
  literals inline rather than creating constants without a purpose.

## 17. Naming and readability

- Replace misleading or obsolete terminology, vague suffixes, and unnecessary
  prefixes with domain-appropriate names; update related consumers consistently.
- Simplify nested control flow and complex expressions. Use early returns and
  intermediate names when they clarify intent; remove intermediates that add none.
- Keep functions and modules focused without line-count limits. Prefer code a
  new developer can trace over clever one-liners or style-only rewrites.

## 18. Comments and documentation

- Remove narrating, outdated, or misleading comments. Preserve explanations of
  why, non-obvious constraints, domain assumptions, and important trade-offs.
- Update affected public contracts, architecture docs, and non-obvious invariants
  with the implementation. Resolve stale links and examples after moves/removals.
- Remove redundant derived documentation when its source of truth is sufficient.
  Avoid creating documents that merely restate straightforward code.

## 19. Observability and debuggability

- Remove stray console output, temporary diagnostics, and noisy duplicate logs;
  use established structured logging and preserve useful operational context.
- Make important failures observable without leaking sensitive information.
  Keep an operation traceable from entry point to business logic and side effects.
- Check practical health checks, metrics, and monitoring hooks. Repair misleading
  signals and missing failure context rather than adding disproportionate
  observability infrastructure.

## 20. Developer experience and shipping velocity

- Reduce repetitive boilerplate, manual synchronization, and unnecessary steps
  in local development, builds, tests, deployment, and common feature changes.
- Consolidate conventions where repeated architectural decisions or scattered
  edits create a concrete maintenance burden.
- Keep compiler, formatter, linter, and test feedback useful and actionable.
  Exercise changed developer commands; fewer scripts or steps are useful only
  when ordinary workflows remain reproducible and understandable.
