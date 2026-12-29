# Animation plans — Cosmos docs site

## Site-wide interruption review

Reviewed the working tree on `codex/cosmos-motion` at `b986d54` using Emil Kowalski’s animation, choreography and interruption guidance. The first pass below covers the new Components behaviour. The next three cover issues found while interrupting interactions across the site.

| Review order | Area | Depends on | Status |
| --- | --- | --- | --- |
| [008 · Navigation and Components](./008-navigation-and-components.md) | Individual movement, wave timing and page loading | 005 | Implemented |
| [009 · Focus and interruptions](./009-interruptions.md) | Picker exits, search, filtered groups and graph connections | 004, 006, 008 | Implemented |
| [010 · Playback](./010-playback.md) | Reel, Motion Lab, prototypes and concept pages | 004 | Implemented |
| [011 · Gestures and feedback](./011-gestures-and-feedback.md) | Grabbing a moving control and copying twice | 007 | Implemented |

### What was exercised

| Surface | Chrome checks |
| --- | --- |
| Guide and navigation | Visited all 19 local page paths and followed the 31 guide links and 29 Next links. Exercised the desktop rail, drawer, search, theme controls, chapter links, section jumps and browser history. With JavaScript held back, the Components link worked and its heading stayed at x = 77, y = 116 through startup at 1,280 px. |
| Components | Opened all 16 components from both layouts and checked the selected layout and focused card on return. Exercised the 64 section jumps, 43 variant buttons, available selectors and toggles, text input, resets, link copying and the first 35 token disclosures in each playground. |
| Grid and List | Sampled both directions every 5 ms at 13 widths from 320 to 1,670 px. No title collisions, title overlaps with another visible illustration or horizontal overflow appeared. The wave starts with Badge, then Button at 26 ms, Checkbox at 37 ms and Chip at 45 ms. The last movement finishes at 322 ms. |
| Foundations and reference | Exercised 172 palette buttons, 30 graph groups, the graph tools, the 17 local reference anchors and 260 distinct token link destinations from the initial inventory. The two Live samples links use a standalone heading and expanded token. The other 258 use Explorer details. |
| Copy actions | Invoked all 1,883 Explorer table copy buttons across three tiers and 622 local reference copies using an isolated clipboard. The Explorer probe checked that each write was nonempty. The test suite separately checks representative values, formats and denied writes. |
| Covers, lab and studies | Tried all 12 reel chapters, seven comparison directions, four Motion Lab component types, prototype controls, three concepts and the concept review toolbar. Tested keyboard, pointer, touch emulation, playback, reduced motion and changing input during an exit. |

Repeated data controls were exercised in batches. The inventory covers interaction types and local destinations. It excludes external destinations and the full cross product of every brand, viewport and control value.

### Verification

The first runs exposed a dropdown that could keep blocking input and a startup click that arrived before Search was ready. After both fixes, all 194 site checks passed in one Chrome run with retries and snapshot updates disabled. The 58 Storybook controls and Snackbar checks passed. Node.js 26.15.1 also passed both production builds, Storybook type checking, 19 site unit tests, 47 strict lint rules and 142 lint tests with no skips. Regenerating tokens left `dist/` unchanged.

The phone and touch checks used Chrome emulation. A physical phone is still useful for judging drag resistance, frame pacing and fast reversals. Other browser engines were outside this run.

### Deliberate omissions

Filtering, keyboard navigation, colour readouts and direct manipulation stay immediate. Reversals follow the current position without restarting the Grid to List delays. The travel scenes and prototype studies retain their authored timing. Avoid a second entrance on chapter return or a site-wide page fade.

## Navigation and Components

[008 · Navigation and Components](./008-navigation-and-components.md) covers dropdowns, tab indicators, loading, the Grid/List transition and the first grid entrance. It extends the switch work in 005. Start with a fresh visit to Components to see the entrance, then open a component and return to check focus.

## Second site-wide review

Reviewed the current guide and its earlier motion changes on `codex/cosmos-motion`, based on `origin/main` at `b986d54`. The review used Emil Kowalski’s `emil-improve-animations`, `emil-find-animation-opportunities` and `emil-animate` skills. It prioritised lost focus, repeated actions and the new Components and Tokens flows. These plans record the changes in the working tree in recommended review order.

| Plan | Priority | Reason | Status |
| --- | --- | --- | --- |
| [004 · Search and focus](./004-shortcuts-and-focus.md) | High | Keep shortcuts immediate and make the destination visible in all 16 playgrounds. | Implemented |
| [005 · Views and token names](./005-views-and-token-names.md) | Medium | Move only the selection or the changing suffix. | Implemented |
| [006 · Graph camera](./006-graph-camera.md) | Medium | Keep the grid and minimap aligned and avoid a second graph reveal. | Implemented |
| [007 · Playground feedback](./007-playground-feedback.md) | Medium | Keep live previews running and tie confirmations to the right action. | Implemented |

Review 004 first because 005 and 006 use its keyboard marker. Review 007 independently. Both earlier deferrals, graph framing and the Snackbar exit, are included. No token values, component props or screenshot baselines changed.

The [original coverage table](./003-cosmos-motion-audit.md#coverage-and-deliberate-omissions) records the first pass. The repeat review kept search, filtering, direct manipulation, brand comparisons and token values immediate. It preserved the glass grid’s pointer lighting, reel and study timings, explicit playback choices and the Motion Lab comparison controls.

### Verification at the second review

All 183 Chrome site checks passed in one run with retries and snapshot updates disabled. The suite includes keyboard use, touch, reduced motion, light and dark modes, screenshots and the three brands. The archived direction picker check now waits for its canvas to mount before clicking. It also passed four consecutive runs.

The production site and Storybook built under Node.js 26.15.1. All 19 site unit tests, 11 Storybook Snackbar checks in Chrome, 47 strict lint rules and 142 lint tests passed. The token build left `dist/` unchanged. Mobile checks used Chrome emulation. Physical devices and other browser engines remain untested.

## First site-wide review

[003 · Cosmos motion audit](./003-cosmos-motion-audit.md) covers the guide, shared components, Token Explorer, covers, reference and previews. The first changes were carried over to the branch based on `b986d54`. The audit includes browser measurements and checks to repeat.

## Earlier sidebar review

Focused improve-animations pass for the **sidebar expand/collapse** interaction (`docs-site/components/Sidebar.tsx`).

Reviewed at `5045d84`.

### Plans

| # | Title | Severity | Category | Status |
| --- | --- | --- | --- | --- |
| 001 | [Drive sidebar collapse with transform, keep a layout spacer for recenter](./001-sidebar-transform-first-collapse.md) | HIGH | Performance | DONE |
| 002 | [Tighten sidebar panel timing and sync enter/exit choreography](./002-sidebar-collapse-timing-choreography.md) | MEDIUM | Easing & duration | DONE |

### Recommended order

1. **001** — Restructure so visual motion is transform/opacity while a spacer still animates width for main-content recenter.
2. **002** — Retune `--motion-duration-*` and opacity/transform delays so enter feels snappy and exit does not leave a hollow gutter.

### Dependencies

- **002 depends on 001 preferred, not required.** 002 documents fallback application on the pre-001 width + inner-layer markup if 001 has not landed.
- Neither plan adds dependencies or changes MobileNav.

### Out of scope for the sidebar review

- Full-repo motion audit
- Changing Material-ish ease *curves* (`--motion-ease-standard` / `--motion-ease-exit` shapes)
- Implementing the fixes (executor / `improve-animations execute <plan>`)
