# React cleanup

Read this when inspecting or changing React components, hooks, or their framework
boundaries. Use the installed React version, JSX runtime, framework, and compiler
settings to decide which patterns apply. Verify each candidate, implement the
smallest supported fix, and exercise the affected interaction.

## State and Effects

- Find duplicated server/cache state, mirrored props, derived values stored in
  state, contradictory boolean flags, and state owned too far above its users.
  Trace the update that can leave copies inconsistent. Derive values during
  render, use the existing cache, or represent valid states explicitly.
  A deliberate editable snapshot can differ from its source; inspect reset and
  reconciliation rules before changing it.
- Trace Effects to the external system they synchronize. Inspect missing or
  unstable dependencies, stale closures, subscription/timer cleanup, and request
  races during prop changes or unmount. Derive computed values, move user actions
  to event handlers, and keep external synchronization in a focused Effect with
  cleanup. Retain valid Effect-based fetching within the existing data-loading
  architecture; prevent stale responses from committing after a change or unmount.
- Check render purity, mutation of props/state, conditional hook calls, and
  nested component definitions that reset child state. Account for React's
  version-specific APIs: React 19's `use` can be called conditionally, unlike
  ordinary hooks. A callback name beginning with `use` alone proves nothing.

Conceptual React 18+ example, TSX with Hooks inside a component; imports, props,
and JSX omitted. Assume `items` and `query` already determine the displayed list:

```tsx
// Bad: a second state value lags its source until the Effect runs.
const [visible, setVisible] = useState(items);
useEffect(() => {
  setVisible(items.filter((item) => item.name.includes(query)));
}, [items, query]);

// Good: one source of truth for this render.
const visible = items.filter((item) => item.name.includes(query));
```

Accept the change when changing `items` or `query` immediately determines
the rendered list without synchronizing a second state value. If profiling
shows the filtering is costly, assess memoization separately. See React's
[Effect guidance](https://react.dev/learn/you-might-not-need-an-effect) for cases
where synchronization is still necessary.

## Identity and rendering

- Trace keys through reorder, insertion, filtering, and editing. An index key
  is a finding when it can attach local state to a different item; static lists
  do not establish that failure. Use stable domain identity where needed and
  exercise reordering while an item has local state.
- Inspect context values, broad store subscriptions, and expensive repeated work
  along a real interaction. Follow props to memoized consumers before treating
  identity churn as a problem. Use traces or profiling for claims about observed
  slowness; source alone can establish repeated work, not its measured latency.
- Review `memo`, `useMemo`, and `useCallback` against their actual consumers,
  dependency stability, and compiler configuration. Their presence or absence
  alone is not a smell. Remove ineffective caching or narrow state ownership
  where that resolves the measured problem; preserve identities that consumers
  rely on for subscriptions or other meaningful contracts.

Bad: memoize every inline callback because a scanner calls it slow.
Good: reproduce a subscription reconnecting on unrelated renders, fix dependency
ownership, and verify that unrelated renders no longer reconnect while genuine
dependency changes still do.

## Composition and boundaries

- Inspect components and hooks with unrelated data loading, business policy,
  interaction state, and rendering responsibilities. Trace boolean prop modes
  to invalid combinations. Use focused composition or explicit variants;
  keep cohesive JSX together even when it is long.
- When the framework supports server/client boundaries, trace client entry
  imports, server-only dependencies, browser APIs used during server rendering,
  and values crossing the boundary. Verify the framework version and contract
  before moving code. Keep server work with its owner and make the client boundary
  as focused as the interaction allows.
- Trace async controls through pending, failure, retry, and cancellation paths.
  Check duplicate submissions and inaccessible custom controls, missing labels,
  focus loss, and keyboard behavior. Native controls or existing accessible
  components are the default replacements for ad hoc interaction handlers.

Bad: replace a clickable `div` with a `button` but discard its accessible name or
the submission behavior its form needs.
Good: use the existing button component with its label, keyboard behavior,
and explicit form role preserved; verify the interaction in its containing form.

## Verify the changed behavior

Exercise applicable paths: prop changes and resets; A/B requests completing in
reverse order; unmount/cleanup; reorder/insertion; duplicate submission; failure
and retry. Use existing focused tests for deterministic state/async checks and
the browser for keyboard, focus, accessible names, and intended appearance.
Check relevant loading, empty, error, disabled, and success states.

Finish with verified fixes or evidence refuting each candidate, then recheck
lint, types, and affected framework builds. Source inspection alone does not
verify rendered or accessible behavior. If the browser or runtime is genuinely
unavailable, use the blocker rule in `SKILL.md`; keep the affected verification
unfinished rather than converting it to a suggestion.
