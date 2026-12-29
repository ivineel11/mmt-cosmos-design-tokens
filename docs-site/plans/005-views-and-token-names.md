# 005 — Keep comparison controls stationary

Reviewed at `b986d54` · Medium · Cohesion, hierarchy and spatial consistency · Components, Explorer and Tokens

## Problem and evidence

The [Components switch](../app/cosmos/ComponentIndex.tsx#L82) and [Explorer switch](../app/cosmos/TokenExplorer.tsx#L315) painted `aria-pressed:bg-site-canvas` or its CSS equivalent on separate buttons. Their widths depended on the selected weight. The Explorer header also changed its padding. Pressing Space could scale the Grid and List buttons.

In the [token example](../app/cosmos/TokensGuide.tsx#L242), `if (role !== fill) parts.push(...)` removed an entire column in Default. On a 1280 px screen, the beginning of the name moved from x = 161 to 196 and the sample moved 35 px the other way.

## Target and implementation

1. Use one [two-column switch](../app/cosmos/guide.css#L137). Reserve semibold label width. Use the existing 500 and 600 label weights. Translate the selection one column plus the gap over 200 ms with `--easing-move`. A second tap reverses from the visible position. Headers and results update directly.
2. Use the existing 100 ms, 0.97 centre press for view, code and utility buttons. Rotate disclosure arrows in place over 150 ms. Keep the glass artwork, pointer lighting and filter response unchanged.
3. [Reserve the suffix](../app/cosmos/tokens-guide.css#L269) in Default. Reveal the returning state from 4 px to its left over 150 ms with standard easing and fade over 100 ms. The accessible name, role and actual colour update immediately. Keep keyboard and reduced-motion changes instant.

## Verification

Check [view emphasis](../tests/component-guide.spec.ts#L172), reverse the switch halfway through a change and use Enter. Try every example state. In Chrome, the prefix stayed at x = 159, 51 and 39 at widths of 1280, 390 and 320 px respectively. Default still has exactly three code fragments. Dark-mode checks at 1280 and 320 px measured zero position or size change on both view switches, including the icon-free Explorer buttons.
