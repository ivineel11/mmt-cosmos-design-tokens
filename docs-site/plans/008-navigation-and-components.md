# 008 — Navigation and Components

Implemented on `codex/cosmos-motion` from `b986d54`. This pass uses Emil Kowalski’s animation and choreography guidance.

| Interaction | What to watch for |
| --- | --- |
| Dropdowns and disclosures | [Guide pickers and the mobile reference menu](../app/globals.css) open from the trigger in 200 ms and close in 100 ms. [Token groups](../app/cosmos/TokenGroup.tsx) expand in 200 ms and collapse in 150 ms. Search opens matching groups immediately. Native details use the browser’s built-in behavior where intrinsic size transitions are unavailable. |
| Tabs | [One underline](../app/cosmos/TabLine.tsx) follows the active guide, role, platform or tier in 200 ms. It measures the selected label after the weight change. Resizing or changing rows places the line directly under the new label. |
| Page loading | [Guide](../app/cosmos/Guide.tsx) starts fetching chapters on pointer entry or focus. Direct links to the five main chapters and the List and Graph views have matching headings before hydration. [Placeholders](../app/cosmos/LoadingChapter.tsx) appear after 150 ms on a slow load with motion enabled. |
| Grid and List | [Grid items](../app/cosmos/ComponentIndex.tsx) move into List in reading order. The first starts immediately. Delays taper off and stop growing at 72 ms. Each move lasts 250 ms, with [descriptions and dividers](../app/cosmos/components.css) appearing halfway through that item’s move. List to Grid, mid-flight reversals and single results use the original 300 ms timing with no stagger. |
| First grid visit | [Visible cards](../app/cosmos/ComponentIndex.tsx) rise 14 px, scale from 98.5% and fade in over 200 ms. Staggering adds at most 85 ms. Any press ends the entrance. Filtering, switching views and returning from a playground skip it. |

## Quick review

1. Load the Colours guide, then choose Components with a pointer. Throttle the chapter request to see the loading state. Check that the heading and first card stay aligned when content arrives.
2. Switch to List and back before the animation ends. Search for Phone input, open it, and follow All components while the playground is loading. The result should have focus and the query should remain.
3. In Token Explorer, choose Figma from Platform, then switch tiers. In Colours, open and close a token group. Repeat by keyboard and with reduced motion enabled. Selection, focus and the resulting content should be immediate.

The [guide tests](../tests/guide.spec.ts) exercise direct links without JavaScript. The [motion tests](../tests/motion.spec.ts) check first entry, individual item positions during a reversal, picker exit, tab alignment, keyboard input and reduced motion.

## Verification

The initial review passed all 186 Chrome checks in one run with retries and screenshot updates disabled. The production build, 19 site unit tests, 47 strict lint rules and 142 lint tests passed under Node.js 26. Regenerating tokens left `dist/` unchanged.

The five main headings and descriptions matched their loaded positions at widths of 390, 690 and 1280 px. A delayed Components request kept the first card in place at 1280 px. Returning before the Phone input playground loaded restored focus in the filtered list. Mobile checks used Chrome emulation. Other browser engines and physical phones remain untested.

The Grid/List checks cover the first four start times, the position of a waiting card, the total duration and the continuity of a reversal. Sampling both directions every 5 ms at 13 widths from 320 to 1670 px showed no visible name collisions, artwork crossing a neighbouring name or horizontal page overflow.
