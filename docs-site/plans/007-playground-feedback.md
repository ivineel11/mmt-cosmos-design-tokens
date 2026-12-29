# 007 — Preserve live previews and confirm the current action

Reviewed at `b986d54` · Medium · Purpose and frequency · Playground, Motion Lab and reference

## Problem and evidence

The Button and Snackbar examples used `key={JSON.stringify(v)}`. Editing properties restarted live feedback. Dismissal removed the message immediately. Escape could close search and dismiss the message beneath it. In [Motion Lab](../app/cosmos/motion-lab/Inspector.tsx#L48), `setTimeout(() => setCopied(false), 1400)` let an earlier copy clear a newer one. The local reference retained its check when the copied value changed.

## Target and implementation

1. Keep [Button](../app/cosmos/examples.tsx#L86) mounted while editing. Tie its outcome to the current settings. Retain the explicit Reset action.
2. Use [presence](../../storybook/src/components/presence.ts) in the [Snackbar demo](../app/cosmos/examples.tsx#L262). Mark the outgoing message inert and use the product's 200 ms opacity exit, including under reduced motion. Keep Show again reachable when the dismissed control had focus. Preserve the shared component's focus policy and honour Escape already handled by a dialog.
3. Scope [copy confirmation](../lib/useCopyFeedback.ts) to a successful write of the current value. Replace the timer on a repeat. Keep a manual path when clipboard writes fail.
4. Use the Menu's corner origin for [replay](../app/cosmos/motion-lab/preview.css#L122). Keep panel copies inert and below the triggers in the reserved comparison lanes. Centre them in narrow lanes so neighbouring panels stay separate. Live menus still choose a side from available screen space.

## Verification

Edit the label while loading. Undo, replay and Tab through the Snackbar. Close search with Escape over the demo. Test a second copy after 950 ms and change easing. Scrub the Menu and open the actual control. See [motion tests](../tests/motion.spec.ts), [lab tests](../tests/motion-lab.spec.ts) and [Snackbar tests](../../storybook/visual/snackbar.spec.ts).
