# Cosmos motion audit

First reviewed at `5484576`, then updated and tested against `main` at `b986d54` (PR #190). The before measurements below come from the first review. The results reflect the updated site. The main guide at `/cosmos` has priority. A reader should be able to find a token, follow its references, copy a value and return to the same place without waiting for a transition.

The review used Emil Kowalski’s `emil-improve-animations`, `emil-find-animation-opportunities` and `emil-animate` skills. It covered the route and component source, followed by Chrome checks of representative flows. The ranking weighs lost control or focus first, then frequency and how many surfaces share a pattern.

## Changes in priority order

| Priority | What happened | What changed |
| --- | --- | --- |
| High · Reduced motion | A global override compressed every animation to 0.01 ms, even infinite loops. | [Global styles](../app/globals.css) let each example supply its reduced state. The loading indicator uses its quiet 2.4 s cycle. The visual playbook starts still. Explicit Play restores the train to 28 s and clouds to 21 s. |
| High · Keyboard navigation | On the Tokens page, focus moved to Best practices while the section was still 5,173 px below the viewport top. The segmented selection trailed the arrow key by a 420 ms spring. | [Section jumps](../app/cosmos/coverHelpers.ts) now reveal keyboard focus immediately, measured at 89 px from the top in a 1280 × 850 viewport. [Tabs](../../components/tab.md) and [Segmented control](../../components/segmented-control.md) track keyboard selection immediately. Pointer interaction keeps the indicator motion. |
| High · Playback | A paused [home reel](../app/cosmos/reel/reel.css) made the current timeline segment look complete. | Keep the existing 44 px [Tokens guide](../app/cosmos/TokensGuide.tsx) control. Readers can pause the 42 s network and resume from that frame. Reduced motion shows the Azure branch as a still. Pausing the home reel preserves the actual progress. The twelve scenes keep their original pacing. |
| High · Copy feedback | A failed clipboard write expanded a 40 px copy button to 176 px tall on a phone. Successful feedback could persist after the value changed. | [Token copy](../app/cosmos/Specimens.tsx) offers selected text in a dialog on failure and clears success when the value changes. [Copy link](../app/cosmos/Playground.tsx) reserves its label width. The button stayed 82 px wide on success at 390 px. The [Button inspector](../app/cosmos/ButtonInspector.tsx) still selects the visible React code on failure. |
| Medium · Navigation | Cover drawers slid in, mobile token list menus appeared instantly and hidden reference controls could still take focus. | [Guide navigation](../app/cosmos/Guide.tsx) uses a single drawer pattern. A hidden menu is inert. Resizing to the permanent rail restores the article. The [original reference](../components/Sidebar.tsx) moves focus to the visible toggle. |
| Medium · Token details | A mobile detail appeared abruptly. In graph view each reference could replay an inner entrance while the camera also moved. | The [sheet](../app/cosmos/TokenExplorer.tsx) moves once. Its contents change in place. Closing releases native focus immediately and keeps the inert sheet painted through exit. The desktop graph retains its camera movement. |
| Lower · Repeated details | Chapter titles could replay while the reader navigated. The lab diagram moved on each change. Grabbing the concept globe could drop its idle offset. | [Headings](../app/cosmos/editorial.css) use a 200 ms transition that can stop when the input changes. [Lab samples](../app/cosmos/covers.css) change with a short fade. The [globe](../app/concepts/Globe.tsx) holds its idle angle during a drag. |

## Where motion helps

These additions use existing Cosmos variables. Keyboard activation and reduced motion skip the new movement. There is no delay before a control responds.

| Interaction | Motion and reason |
| --- | --- |
| Open the guide menu or inspect a token on mobile | Slide in from the right by one panel width over `--duration-xl` (300 ms) with `--easing-sheet`. Return in `--duration-lg` (250 ms) with `--easing-standard`. The direction explains where the list went. Reverse a second tap from the current position. The detail backdrop fades in over 200 ms and ends with the 250 ms exit so it cannot cut off the sheet. |
| Press a utility button and copy a value | Scale around the centre to 0.97 over `--duration-xs` (100 ms). On successful write, the check appears at 0.9 scale and settles over `--duration-sm` (150 ms) with standard easing. Opacity changes over 100 ms with `--easing-state`. Press confirms input. The check confirms the result. |
| Change chapters or open a picker | For pointer navigation, the heading settles by 0.5 rem over `--duration-md` (200 ms) while fading in over 150 ms. The picker uses the same times, scaling from 0.98 around the origin measured by Radix. |

## Coverage and deliberate omissions

| Area reviewed | Decision |
| --- | --- |
| Introduction, navigation, search, component index and chapter links | Keep the search shortcut, filtering, result highlights and focus changes immediate. Moving every row would make it harder to scan while typing. |
| Colours, Typography, Spacing, Shape and Motion | Preserve the colour fan and interactive letter. Keep direct manipulation coupled to the pointer. Give static examples and repeated measurements a stable position. |
| MakeMyTrip, myBiz, Goibibo, primitive, semantic and component lists | Keep brand values, role names, platform code and swatches in sync. A colour crossfade would show intermediate values readers could mistake for actual tokens. |
| Tokens guide, Explorer table, graph, suggestions and references | Keep search, keyboard highlights, drag and reference replacement direct. Preserve the existing graph camera. Avoid moving the same detail twice. |
| [Components grid](../app/cosmos/ComponentArt.tsx) and list | Keep the glass cards and their existing pointer tilt. The stationary card supplies the pointer coordinates. Reflections and tilt are limited to a fine hover pointer with motion enabled. Filtering and returning to a card preserve the existing focus behaviour. |
| [Motion Lab](../app/cosmos/motion-lab/page.tsx), Inter and Geist previews | Preserve the lab’s adjustable timings, drag and replay. The device preference takes priority. The two typeface studies use the same navigation and playback controls as the guide. |
| [All 16 playgrounds](../app/cosmos/directory.ts) | Review shared controls, press feedback, loading, reset, copy and selection. Keep the live product components responsible for their own interaction states. Avoid an entrance on every prop change. |
| Immersive, Split, Altitude, Departures, Tags, Typography, Lab and Compare | Preserve the handwriting, flight path, travel scenes and playback controls. Keep samples usable with motion disabled. No new autoplay or blanket page transition. |
| [Tokens studies](../app/cosmos/tokens-prototype/page.tsx) and [Typography studies](../app/cosmos/typography-prototype/page.tsx) | Preserve the study timings and switching controls so variants remain comparable. |
| Local `/`, `/concepts`, World in motion, Objects of travel and Visual playbook | Retain the reference sidebar’s layout spacer and each concept’s playback choice. [Production redirects](../vercel.json) the root to the guide. |

## Verification

Run `npm run test:concepts -- motion.spec.ts` from `docs-site` for the [interaction regressions](../tests/motion.spec.ts). The [full site checks](../README.md#pull-request-checks) also cover accessibility and visual comparisons. Screenshots alone cannot establish timing, interruption or focus order.

1. At desktop width, press Enter on Best practices in Tokens. Check the target is focused below the header immediately. Use the keyboard to select tabs and segments, then repeat by clicking.
2. At 390 × 844, tap the menu rapidly while it is moving. Open a token, follow a reference, close and reopen during exit. Check focus, the current row and the page width. Chrome touch emulation retained focus after a reopen about 85 ms into exit and returned to the originating row on close.
3. Copy a token and switch platform. Repeat with clipboard access denied. Confirm the row stays put, the manual value is selected and Escape returns focus.
4. Pause the Tokens illustration and resume with Enter. Change motion preference while it plays. Check the playback control disappears with the still. Confirm the concept landscape stays still until Play. Repeat menu and sheet checks with reduced motion.

The full Chrome run on `b986d54` with the motion changes passed all 178 tests, including eight new motion checks. One keyboard test timed out during an earlier development refresh. The keyboard and drawer checks passed twice more in isolation. A touch check covered rapid reversal, focus return and resizing from the drawer to the desktop rail. Site and Storybook builds, 19 site unit tests, strict lint and 142 lint tests passed under Node.js 26. The component suite exercised MakeMyTrip, myBiz and Goibibo.

Measurements came from local Chrome with desktop and emulated phone viewports. Physical phone performance and other browser engines remain unmeasured. No screenshot baselines or token definitions changed.

## Deferred in the first review

Both items were addressed in the second pass. See [006 · Graph camera](./006-graph-camera.md) and [007 · Playground feedback](./007-playground-feedback.md).

- The [graph grid and minimap](../app/cosmos/GraphCanvas.tsx) adopt the destination while the main graph can travel for 200 ms. Profile a large graph on a phone before adding per-frame work to these secondary cues.
- The [Snackbar demo](../app/cosmos/examples.tsx) replaces a dismissed example with its result and Show again. The production queue owns its exit animation. Keep the demo simple unless it needs to teach queue behaviour.
