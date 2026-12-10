# Meter agent usage and external resources

## Set the allocation

Treat the coordinating agent, delegated agents, and tools that make model
calls as consumers. Identify the user's actual account and plan, the
observable usage fields, the applicable windows and limits, and the source
of each. Ask for the maximum share or amount the inquiry can use if it
has not been authorized. Allocate for planning, synthesis, retries, and
confirmation as well as execution.

- **API billing:** set an integer money cap and, where useful, separate token
  caps. Price reservations using the current model rates and the permitted
  input, output, and retry bounds. Collect actual provider-reported usage
  and billed cost, including applicable cache and reasoning charges.
  Count coordinator usage too. Use a bounded gateway or execution limits
  where available; a ledger does not intercept ordinary model calls.
- **Subscription:** use the provider's visible unit, such as requests,
  credits, or conservatively measured percentage points. Record each
  applicable window separately, including its identity, reset time, and
  remaining allowance. A share can mean part of **total quota** or part of
  **remaining quota at the start**. Confirm which. Lock the opening
  denominator, round the slice down, and also respect current headroom.
  Charge non-attributable account depletion conservatively. For several
  overlapping windows, reserve against each applicable window. A reset
  does not grant more authority: link a newly authorized inquiry to use
  a new window.
- **Unavailable quota:** do not convert a subscription to a made-up token
  or dollar amount. If the provider exposes a usable dashboard reading,
  record it as a bounded manual snapshot with its real observation time.
  If the necessary unit, denominator, window, or remaining amount cannot
  be verified, say so. Ask whether the owner wants a separately authorized
  bounded proxy, such as no delegation and a small number of main-session
  checks. Report a proxy as a proxy, not as a verified quota percentage.

**Example:** With 40 of 100 units left, 25% **of total** gives an allocation
of 25 units and 25% **of remaining** gives 10. Neither allocation increases
as the work continues, and neither overrides a limiting second window.

## Build the meters and shutdown path

Before using paid compute, shared external capacity, or a metered agent
allocation, write and exercise the provider-specific collector or use a
verified existing one. Keep reproducible collector and launcher code under
the inquiry's `meters/`, without credentials. Read current provider docs
for how to discover usage, identify attempts, and verify the safeguards.
Use live read-only calls for calibration when authorized. Point the guard
at normalized snapshots; it does not call a provider itself.

1. **Measure truth from the executor.** Reconcile inventory, billing, and
   usage against the canonical inquiry, including coordinator overhead,
   failed attempts, stopped resources with ongoing charges, and previously
   discovered orphan resources. Give resources a stable attempt key at
   submission. Use audited account or project attribution and conservative
   bounds for unposted usage. Treat partial reads and unexplained resources
   as an incomplete or unresolved snapshot.
2. **Enforce a deadline outside the agent session.** Require a provider-side
   expiry or an independent, tested watchdog with permission and enough
   time to stop owned resources. Record the enforced deadline with the
   dispatch receipt. Include worst-case startup, execution, shutdown lag,
   retries, and residual storage in the reservation. For a hard project cap,
   reserve worst-case exposure with headroom; if the provider cannot bound
   that exposure within the approved budget, leave launches blocked.
3. **Keep collecting while the controller is absent.** Run the collector
   and cleanup checks independently of the agent, under the owner's
   approval. Reconcile before admission, after dispatch and termination,
   on interruption or resume, and until final charges settle. Find unknown
   jobs by the attempt key and inventory; alert on missing receipts,
   overdue jobs, or limits at risk. Stop only verified owned resources
   under the approved policy. Keep unknown jobs and costs reserved; a
   delayed bill or a missing callback is not zero usage.

Done when a test demonstrates that a failed collector blocks admission,
an overlong or orphaned test job is caught and stopped independently, and a
fresh snapshot accounts for both ongoing and terminated work. If a live
test would consume unapproved resources, exercise a fixture and leave
paid execution blocked until the provider safeguard is verified.

**Runpod example:** Record the $200 as `20000` USD cents and budget
verification, billing lag, and storage before allocating experiments.
Use the documented [Pod lifecycle controls](https://docs.runpod.io/pods/pod-lifecycle)
to set and verify `stopAt` when creating or starting an eligible Pod.
A stop ends compute charges but can leave volume charges; confirm the
approved cleanup policy and preserve needed data first. Locked Pods and
Instant Cluster Pods cannot rely on this stop timer. Reconcile actual
[billing and storage charges](https://docs.runpod.io/accounts-billing/billing)
and keep a separate inventory watch for overdue or unclaimed Pods. An
account's hourly rate limit is not the inquiry's $200 lifetime cap.

## Publish snapshots to the guard

Add a `meter` to each affected goal resource:

- `type`: `usage` for a budget, `quota` for a subscription budget, or
  `capacity` for a capacity resource.
- `source`: a stable collector or provider identifier. `maxAgeSeconds`:
  a justified freshness limit based on reporting delay and the risk of
  launching with old readings. Mark paid agent resources `role: "agent"`.
  Set `agent: true` on a check that dispatches a metered agent and reserve
  all its applicable agent budgets.
- Set `external: true` **inside** `meter` for billable jobs that can keep
  running without the agent. `start` requires a `deadline` in this case,
  and `dispatch` requires the actual `jobId`, `cutoffAt` no later than that
  deadline, and `enforcement` evidence. Attach the receipt immediately.
  No further admission is allowed while the receipt is missing or an
  unended attempt is past its deadline.
- A quota may have `share: {"of":"total","basisPoints":2500}` or use
  `"of":"remaining"`. A share supplies a dynamic `limit`; if `limit` is also
  set it tightens the cap. Without a share, give the resource a fixed limit.

Use a new snapshot file under `runtime/meters/` for each observation.
Submit it with `node <skill-dir>/scripts/replot.mjs <inquiry-dir> meter <snapshot.json>`.
Snapshots may arrive while paused or after technical closeout. Record
`resource` (resource ID), `source`, `observedAt` (UTC or offset timestamp of
the oldest observation needed by the sample), `complete` (boolean), and
`unresolved` (owned or suspected resource IDs that are still unexplained).
An external resource also needs `enforcement: {verified, evidence}`.

| Type       | Additional snapshot fields                                                                                                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `usage`    | `used` is cumulative confirmed usage attributable to this inquiry, including coordinator overhead. Optional `liability` is a conservative bound on unposted overhead **outside** attempt reservations. |
| `quota`    | `window: {id, remaining, resetAt, total?}`. Use the same window ID and reset through the inquiry.                                                                                                      |
| `capacity` | `occupied` is capacity used **outside** the inquiry's reservations; the guard adds the inquiry's outstanding reservations.                                                                             |

For `usage` and `quota`, include `applied`: an array of
`{attempt, included, settled}`. `included` is only the part **already in
the meter total**. `settled` means the executor has no ongoing liability
and its final charge is represented in the reading. Use zero attributed
units for a quota when individual charges are unavailable; settle only
when the refreshed account reading is known to cover the complete
terminated attempt. Keep earlier applied rows and cumulative charges in
each sample. If unsure, leave the reservation held.

An `applied` row may also include `pending`, a conservative bound on that
attempt's unposted charge that is outside `included`. It can grow past the
original reservation and drops as those charges are posted. A settled row
has no pending charge. If collection fails, publish an incomplete snapshot
using the last safe values, or stop the admission workflow if you cannot
publish. A collector failure is not permission to launch from an earlier
still-fresh snapshot.

`status` and `recover` expose usage, outstanding reservations, remaining
allowance, and blockers. Admission uses the current meter and reserves
only the part of each outstanding cap not already counted in that meter,
or a larger pending liability if reported.
It blocks stale or incomplete meters, expired windows, unverified external
cutoffs, and unresolved resources. The script validates supplied records;
it does not guarantee provider billing accuracy, run collectors, or stop
remote jobs. External enforcement must work when Replot is offline.
