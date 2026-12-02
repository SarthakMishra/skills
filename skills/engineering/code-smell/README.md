# Code smell

Use `$code-smell` in Codex or `/code-smell` in Claude Code for a TypeScript/React
cleanup, or for broader codebase simplification. The agent can also select it
for matching cleanup requests.

It audits the requested scope, verifies suspected issues, and implements fixes
at every priority, including P3. Findings become an internal worklist that drives
cohesive, checked changes. The deliverable is the cleaned-up codebase and a short
outcome summary.

The [cleanup checklist](references/cleanup-checklist.md) covers historical debt,
defensive bloat, types, abstractions, duplication, architecture, state, business
logic, security, resilience, performance, UI, dependencies, tests, configuration,
readability, documentation, observability, and developer workflows.

## Example requests

- “Clean up this codebase comprehensively. Verify suspected issues and fix all
  priorities, preserving intended behavior.”
- “Simplify `src/checkout`: remove duplicated policy and unnecessary abstractions,
  and fix error-handling and data-integrity problems.”
- “Clean up code smells introduced since `origin/main`, including affected callers.
  Verify each change.”
- “Fix our hooks and state ownership even if lint passes. Reproduce suspected
  races and check the resulting interactions.”

Choose a review workflow for a read-only audit. This skill edits code, tests,
manifests, lockfiles, configuration, and docs as needed within the requested scope.

## Tools and prerequisites

Provide repository write access and the project's normal build/test environment.
Existing project checks establish the baseline and verify changes. Optional scans
use pinned `npx` commands for Oxlint, Knip, React Doctor, and jscpd according to
missing coverage. They require Node.js 22.13+, npm, network access or cached
packages, and their project prerequisites. Scanners are not added as project
dependencies.

See [tool selection](references/tools.md) for commands and limitations.

## Check the result

Expect implemented fixes, removal of superseded code, and verification results
compared with the baseline. The final summary highlights meaningful changes,
intentional behavior corrections, and measurements when performance was measured.

Suspected issues are investigated rather than handed back as “needs verification.”
Completion means all applicable areas were reviewed and every candidate was
fixed and verified or refuted. A genuinely missing prerequisite is identified as
a blocker, with completed work distinguished from incomplete or unverified work.

## Source

Adapted from rysweet/amplihack's
[`code-smell-detector` skill](https://github.com/rysweet/amplihack/blob/84424457d588fce4e492abfebfd03432ec647a56/.claude/skills/code-smell-detector/SKILL.md).
The instructions are rewritten for implementation-first cleanup, independent
source inspection, optional analysis tools, and verification. The source package
at that revision supplied no separate license notice.
