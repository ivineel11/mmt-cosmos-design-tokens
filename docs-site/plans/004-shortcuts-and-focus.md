# 004 — Keep shortcuts and their destinations in sync

Reviewed at `b986d54` · High · Accessibility · Guide, concepts, shared search and playgrounds

## Problem and evidence

The [Guide shortcut](../app/cosmos/Guide.tsx#L305) listened on the window. The input marker lived on the guide through `onKeyDownCapture`. On a fresh load, Chrome ran a 180 ms transform for Ctrl+K before focus entered the guide. [Concept search](../app/concepts/Home.tsx#L265) had the same entrance and a 200 ms colour transition on every result. A native modal could also leave search open underneath it.

At 390 × 844, [Show code](../app/cosmos/ButtonInspector.tsx#L29) changed the preview from sticky to static. The trigger jumped from y = 75 to −413. The [variant handler](../app/cosmos/Playground.tsx#L278) scrolled back to the playground and left keyboard focus at y = 1,436.

## Target and implementation

1. Capture keyboard and pointer input on the window with [useInputMethod](../lib/useInputMethod.ts). Keep the existing `data-input` convention and the pointer entrance defined in [command.css](../components/ui/command.css#L51). Skip the shortcut while a native modal owns focus.
2. Exclude command results from concept link transitions. Arrow keys should only highlight the current result.
3. Before paint, bring the code panel below the header if its trigger moved above it. When activating a variant from the keyboard causes a jump, put focus on the shared Playground heading. Keep normal scrolling and pointer selection unchanged.

## Verification

In [motion.spec.ts](../tests/motion.spec.ts), open the palette before a pointer interaction, step through results and try the shortcut from a manual copy dialog. On a phone, scroll through Button properties before opening code. Chrome kept the trigger at y = 75 and focused the heading at y = 85 on variant activation. The result and focus should arrive together, even with reduced motion.
