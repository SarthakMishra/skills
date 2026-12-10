# Make each experiment manually reproducible

## Organize code around the check

Reuse the project's layout and runner when they support an individual rerun.
Give each check one named entry point in the inquiry record. Put new shared
runner code, fixtures, and analysis in a versioned bench. Keep the check's
treatment, scripts, and configuration under its ID or link to the exact
candidate snapshot that contains them. Use readable names and document how
the check uses the shared runner. Keep repeated runs' outputs separate.

Use this layout when the project has no equivalent. Add only the parts the
inquiry needs.

```text
.replot/<inquiry-id>/
  inquiry.md
  SUMMARY.md
  bench/                       # Shared runner, reusable fixtures and analysis
  checks/
    e01-compare-export-workers/
      reproduce.md             # Entry point for this check
      <check-specific code and configuration>
  runtime/runs/
    <run-id>/                  # Scratch and raw output before archival
```

Keep one copy of common code. When shared code changes, preserve the exact
revision used by each result. Save experiment changes as retrievable snapshots
or patches if they exist only in a temporary work area. Keep large or restricted
artifacts in the project's approved storage and record how an authorized reader
can retrieve them. Follow [storage and link rules](project-lifecycle.md#checkpoint-and-audit);
preserve scorer and held-out access restrictions.

## Write and exercise the reproduction entry

For each code-backed check with a result, link a single recipe from the check
log. It should be usable by a reader who has not seen the session.

1. **Start state:** exact shared, candidate, and baseline revisions or
   retrievable snapshots; working directory; prerequisites; required versions,
   access, and resources. Describe authorized setup without including secrets.
2. **Run steps:** exact setup, execution, and analysis commands for this check
   alone. Specify configs, input versions or fixtures, seed or sampling
   procedure, and required environment settings. Include the baseline commands
   if needed for the comparison. Record what actually ran and link to the
   original protocol and any deviations. Label a smoke run separately.
3. **Readout:** where outputs land, the original result and raw evidence links,
   and what indicates a successful rerun. Give expected tolerances or the
   original decision rule when exact values can vary.

Check the recipe from a clean or isolated starting state within the agreed
limits. Prefer the full check when it fits; otherwise exercise the smallest
meaningful path and state which steps or workloads remain unverified. If the
code, inputs, or setup cannot be retrieved, record the blocker rather than
claiming someone can rerun it. For a source-only check, give exact source
locators and the observation or analysis steps instead of creating code.

Done when another researcher can find the check-specific and shared code,
run that check independently, and tell whether the output supports the same
conclusion. If a required part is missing, record what would restore it.

**Bad (conceptual):** Cite a result from an uncommitted experiment and clean
up its work area after saving just the chart.

**Good (conceptual):** Link the saved candidate and bench snapshots and an
exact single-check recipe. Keep the original raw output, verify the recipe
against a clean checkout, and identify any workload too costly to rerun.
