# Adopt strong inference in a repository

Read this file when starting an investigation in a new or pre-existing
repository, or when bringing scattered prior experiments under a gate tree.
Preserve existing project conventions and prior evidence instead of replacing
them.

## Inspect before creating files

Check the repository before choosing paths or creating templates:

1. Read existing requirements: `PRD.md`, `SPEC.md`, RFCs, design docs, or open
   issues.
2. Search for existing experiment folders, benchmark suites, decision logs, or
   ADRs (`docs/experiments/`, `experiments/`, `benchmarks/`, `docs/adr/`).
3. Inspect `AGENTS.md` or `CLAUDE.md`, `.gitignore`, and current Git status for
   untracked scripts, scratch notes, or run artifacts.
4. Confirm whether the work is a single short session (1 to 3 passes) or a
   multi-session investigation that needs committed logs.

## Place the investigation files

Reuse an existing directory when the repository already owns one. Create a new
directory only when none exists.

| Repository state                        | Canonical location                                                         |
| --------------------------------------- | -------------------------------------------------------------------------- |
| Existing `docs/experiments/` or similar | `<existing-dir>/<slug>/` (or the directory root for a single-goal repo)    |
| Existing `docs/` without experiments    | `docs/experiments/<slug>/` (or `docs/experiments/` for a single-goal repo) |
| No `docs/` directory, durable work      | `experiments/<slug>/`                                                      |
| Short session or user asks for no files | Conversation notes only; do not write files unless requested               |

Use this layout inside `<investigation-root>/`:

```text
<investigation-root>/
├── GATES.md             # Pre-registered decision, gate tree, parking lot
├── passes/              # One file per pass for multi-pass work (4+ passes)
│   ├── P01-<slug>.md
│   └── P02-<slug>.md
└── DECISION.md          # Frozen confirmatory verdict and reproduction steps
```

For a 1 to 3 pass investigation, keep passes in one `LOG.md` beside `GATES.md`
instead of creating `passes/`. Promote to `passes/P01-<slug>.md` when a fourth
pass starts, or from pass 1 if the repository already stores one file per
experiment.

## Backfill prior work in a pre-existing repo

Pre-existing repositories often contain ad-hoc scripts, benchmark tables, issue
comments, or branch prototypes created before this workflow was adopted. Audit
them before designing new passes so you neither repeat valid work nor rely on
unverified claims.

Build a prior-work inventory in `GATES.md` (or a short `prior-work.md` note when
more than ten artifacts exist):

| Artifact / path           | Question addressed          | Classification | Gate impact                            |
| ------------------------- | --------------------------- | -------------- | -------------------------------------- |
| `scripts/bench-cache.sh`  | Single-node lookup latency  | `Exploratory`  | Informs Gate 2; rerun with fixed seed  |
| `notes/old-load-test.txt` | Peak throughput on v1 build | `Superseded`   | None; replaced by current write path   |
| `docs/bench-baseline.md`  | Current p95 baseline        | `Verified`     | Supplies baseline for Gate 1 and later |

Classify every prior artifact honestly:

- **`Verified`:** code revision, inputs, config, and raw outputs exist and still
  apply to the current system.
- **`Exploratory`:** provides useful signal, but lacked a pre-committed rule,
  varied multiple factors, or was tuned iteratively. Cannot satisfy a
  confirmatory gate.
- **`Unreproducible`:** missing revision, inputs, command, or raw output. Rerun
  under a formal pass before using it to clear a gate.
- **`Superseded`:** replaced by newer architecture or code changes.
- **`Invalidated`:** known measurement defect, leakage, or broken control.

Never fabricate missing baselines, timestamps, or pre-registrations for older
work. Mark any retroactively summarized experiment `Backfilled (retrospective)`
so historical exploration stays distinct from pre-registered passes.

Bad (conceptual): Delete old benchmark notes, create a second `research/` folder
next to `docs/experiments/`, and re-run five experiments from scratch without
checking what is already known. This fails by duplicating locations and wasting
effort while erasing prior evidence.

Good (conceptual): Reuse `docs/experiments/`, inventory the three existing
benchmark scripts with honest classifications (`Verified`, `Exploratory`,
`Unreproducible`), link them in `GATES.md`, and start pass `P01` on the first
genuinely open gate. This passes because one canonical location preserves prior
evidence without inflating its certainty.

## Isolate exploratory code and artifacts

Keep exploratory passes from contaminating production code or bloating Git:

1. Commit small, text-based artifacts: `GATES.md`, pass logs, reproduction
   scripts, and lightweight configs.
2. Keep large run outputs, raw dumps, caches, and temporary datasets out of Git
   using `.gitignore` or an ignored scratch directory (such as `runs/` or
   `.scratch/`). Reference them by path and checksum or config instead.
3. Isolate throwaway experimental code behind dedicated prototype modules,
   feature flags, or disposable branches until a passing gate authorizes
   integration into production paths.
4. Delete or archive refuted throwaway prototypes at the end of the pass that
   refutes them, and record that cleanup in the pass log.

## Register the workflow in `AGENTS.md`

When initializing this workflow inside a repository, add an investigation
section to the repository's agent instruction file so every future turn or
session follows the same conventions without needing reminders. Skip this step
only when the user explicitly requests conversation-only notes with no file
changes.

1. Check which instruction files exist at the repository root (`AGENTS.md`,
   `CLAUDE.md`, or both). Update an existing investigation section in place
   rather than adding a duplicate. If the repo maintains both files, keep both
   aligned (or point `CLAUDE.md` to `AGENTS.md` if that is the repo's pattern).
   If neither exists, create `AGENTS.md`.
2. Preserve all existing instructions in the file. Keep the added section short
   and pointer-based; do not copy templates or reference rules into `AGENTS.md`.
3. Add this section, filling in the real paths:

```markdown
## Active investigation: <goal title>

Follow the `strong-inference` skill for work on `<goal title>`.

- **Source of truth:** `<investigation-root>/GATES.md` owns the primary
  question, exit rule, active gate, hard cap, and parking lot. Pass records live
  in `<investigation-root>/<LOG.md or passes/>`.
- **Before every pass:** re-read `GATES.md` to verify the active gate, remaining
  cap, and last two passes. Pre-register Part A before running anything.
- **Keep exploration isolated:** keep throwaway code off production paths and
  large run outputs out of Git; clean up refuted prototypes.
- **Prevent drift:** run an altitude check after two passes on the same gate,
  after any refuted branch, or when a side mystery appears. Park findings that
  do not change the active gate decision.
- **Pass updates:** report completed, blocked, or invalidated passes in the
  four-part format (`What we tested`, `What happened`, `What this tells us`,
  `Where we go next`) linked to the pass log.
- **Stop cleanly:** pause before exceeding the hard cap or running unapproved
  paid/destructive actions; close the milestone in
  `<investigation-root>/DECISION.md` once the exit rule is resolved (including
  a clean negative result).
```

4. When the milestone closes with `DECISION.md`, update this section to mark the
   investigation `Closed` with a link to `DECISION.md` (or replace it when a new
   investigation starts) so stale active-gate pointers do not linger.

Bad (conceptual): Initialize `docs/experiments/GATES.md` without mentioning it
in `AGENTS.md`, or paste the entire `GATES.md` and pass template into
`AGENTS.md`. The first causes later sessions to ignore the gate tree; the second
bloats every turn with duplicated rules that go stale.

Good (conceptual): Add a concise `## Active investigation` section to
`AGENTS.md` pointing to `docs/experiments/GATES.md` and `strong-inference`, and
update it to `Closed` with a link to `DECISION.md` when the milestone ends. This
passes because every session loads the exact conventions with minimal context
cost.

## Completion condition

Adoption is complete when:

1. One canonical `<investigation-root>` is chosen without competing directories.
2. All relevant prior work in a pre-existing repo is inventoried and honestly
   classified.
3. Exploratory code and large run outputs have an explicit isolation rule.
4. `AGENTS.md` (or the repository's existing agent instruction file) contains an
   accurate, non-duplicative section pointing to `<investigation-root>/GATES.md`
   and `strong-inference`, unless the user requested no file edits.
