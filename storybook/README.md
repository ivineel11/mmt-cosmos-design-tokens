# Cosmos Storybook

[Live Storybook](https://ivineel11.github.io/mmt-cosmos-design-tokens/) hosts the React API, variant galleries and interactive comparisons on GitHub Pages. The [Cosmos guide on Vercel](https://mmt-cosmos.vercel.app/cosmos#Components) uses the same React components and generated tokens.

```bash
(cd .. && npm run build:tokens)   # the stories read ../dist/web/tokens.css
npm ci
npm run storybook                 # http://localhost:6006
npm run build-storybook           # static build in storybook-static/
```

## How data gets here

- The Brand toolbar controls the entire Docs page. Menu, Tooltip and Snackbar use embedded previews for their own viewport. Each preview reads the page brand on load and follows later changes. When adding an embedded preview, check it after scrolling into view and switch brands while it remains open.
- At phone widths the Docs page keeps 16 px side margins. Wide matrices and controls scroll inside their own sections. A single 320 px field fits a 390 px viewport and shrinks on smaller screens.
- **Styling:** `.storybook/preview.tsx` imports `../dist/web/tokens.css`, so every page and component is drawn with the generated tokens.
- **Token data:** `npm run tokens` (run automatically before `storybook` and `build-storybook`) runs `../docs-site/scripts/generate-tokens.mjs`. The doc blocks read its output, `../docs-site/data/tokens.json`, through `src/blocks/data.ts`.
- The manager and preview share [Lato 2.015](../docs-site/public/fonts/lato.css) with the docs site. Storybook serves the stylesheet, WOFF2 files and licence under `./fonts/` so they work under the GitHub Pages subdirectory too. Visual tests use these same files. The Goibibo preview and visual tests use the [same Rubik stylesheet](../docs-site/app/rubik.css) as the docs site. Vite bundles the pinned Fontsource files with the preview. The browser loads the Latin Extended subset for ₹. Storybook serves the [Rubik licence](../docs-site/public/fonts/rubik-OFL.txt) under `./fonts/`.
- The existing Heavy subset covers Latin-1 labels. The browser requests the full Lato Heavy file for extended characters such as ₹ and →. [Font tests](visual/fonts.spec.ts) check the actual glyph provider in Chromium and verify the extra request only happens when needed.
- On high-density touch screens the [shared stylesheet](../docs-site/public/fonts/lato.css) sets Lato's ascent, descent and line gap to 92%, 18% and 10%. This keeps the 120% total while correcting the high Android WebView baseline. Desktop and browsers without metric overrides retain their native metrics. Check the font metrics before adjusting individual labels.

## Structure

| Path | Purpose |
|------|---------|
| `.storybook/theme.ts` | The shared Lato theme for the Storybook UI and docs pages |
| `src/styles/base.css` | Base text styles and the docs page spacing, set with Cosmos type and space tokens |
| `src/Introduction.mdx` | Landing page |
| `src/foundations/*.mdx` | Colour, typography, spacing, radius, stroke, iconography, elevation, opacity, inverse surface and motion |
| `src/tokens/*.mdx` | Searchable tables for the primitive, semantic and component tiers |
| `src/blocks/` | Doc blocks (palettes, colour roles, type scale, scales, shadows, token tables) |
| `src/previews/state-layers/` | Shared comparison boards, controls and colour calculations for state layer stories. Keep runtime styles with the components. |
| `src/components/storybook-helpers.tsx` | `Matrix` (labelled variant grid) and `InverseSection` for stories |
| `src/components/<Name>/` | `<Name>.tsx`, `<Name>.module.css`, `<Name>.stories.tsx` and `<Name>.mdx` per component |

## Icons

`src/components/Icon/paths.ts` holds the glyph paths exported from the Figma **Icons** page (`Icon / *`, 24 × 24, one filled path each). `<Icon>` draws them in `currentColor`, so each component colours its glyphs with its own icon tokens. Re-export a glyph from Figma rather than editing a path by hand, and include only glyphs with both weights. The library currently ships 38 pairs.

Every glyph comes in two weights of Material Symbols Rounded. `Icon / *` is weight 300, the default. `Icon 500 / *` is weight 500, for a glyph beside a bold or heavy label: `<Icon name="plus" weight={500} />`. Button, Chip, Chip / Vertical and Segmented control set it for you. Add a new glyph in both weights. See [icon weight](../docs/design-decisions.md#18-icon-weight) for when to use each.

## Visual regression

For cross-brand visual tests, see [Component screenshots](../CONTRIBUTING.md#component-screenshots).

## Figma Code Connect

See [Figma drift](../CONTRIBUTING.md#figma-drift) for the offline template checks and read-only library audit.

Code Connect shows the React snippet for a selected component in Figma Dev Mode. Each `.figma.ts` template uses `figma.code`. The shared `figma.config.json` sets the React label and TSX language. Every Storybook component is connected, including both weights of every glyph in `Icon/paths.ts`.

Run `npm run connect:check` to parse the templates and run the [snippet tests](scripts/code-connect.test.mjs) offline. The tests exercise the generated bundles with sample Figma properties and nested instances.

How the templates map Figma to code:

- **Defaults are left out.** A snippet only shows the props that differ from the component defaults, so a plain Primary Button is just `<Button label="Book now" />`.
- **State is design-only except Disabled.** Hover, Pressed, Focus and Open are browser states, so only `State=Disabled` reaches code (`disabled` or `isDisabled`). Slider maps both `Pressed grow` and `Dragged grow` to `pressStyle="grow"`. Pointer movement determines when a press becomes a drag.
- **Selection becomes the starting value.** Checked, Selected and On become `defaultChecked` or `defaultSelected`, so the snippet renders the same picture without wiring state.
- **Slider values come from the display text.** For placeholder text, the template uses the exposed thumb positions. Discrete tracks have four equal intervals.
- **Overflow counts use a sample value.** A badge showing `99+` maps to `count={100}`, the lowest count that displays that label.
- **Icons come from the icon templates.** Each `Icon / *` and `Icon 500 / *` template reports its code name, which the templates for Button, Chip, Tabs, Menu, List and the rest read from swapped or nested icons.
- **Parts report to their parent.** A tab, a segment, a list row, a menu row and the list leading and trailing parts each have their own template. Selected alone, they show the entry they become (an item object, or a `leading` or `trailing` prop). Inside a Segmented control, List or Menu panel, the parent builds its snippet from them, including rows added to the More rows or More items slot.
- **Placeholders are marked as such.** Things Figma cannot know, such as an image source, a radio group name, a click handler or an `aria-label` for a control with no visible label, appear as obvious placeholders (`"/path/to/image.jpg"`, `"group-name"`, `() => {}`, `"Describe the setting"`).

| File | Connects |
|------|----------|
| `src/components/<Name>/<Name>.figma.ts` | Badge, Button, Checkbox, Chip, Chip / Vertical, Input (which shows `PhoneInput` when Show Country is on), Radio, Slider, Snackbar, Switch and Tooltip |
| `src/components/Tabs/Tab*.figma.ts` | Tab / Primary and Tab / Secondary, as entries in the `items` of `<Tabs>` |
| `src/components/SegmentedControl/*.figma.ts` | Segmented control and its Segment |
| `src/components/List/List.figma.ts`, `List/code-connect/*.figma.ts` | List, List / Item, List / Leading, List / Trailing and List / Section header |
| `src/components/Menu/Menu*.figma.ts`, `Menu/code-connect/*.figma.ts` | Menu / Comfortable and Menu / Compact, and Menu / Item, Section header and Divider |
| `src/components/Icon/code-connect/*.figma.ts` | Each `Icon / *` and `Icon 500 / *` component that `paths.ts` can draw. Generated by `npm run connect:icons` |
| `src/code-connect/helpers.ts` | Shared helpers the templates import: attribute formatting, literals and icon lookups |

Internal parts that only appear inside another component (Chip / Image, Chip / Remove, Snackbar / Control, Tooltip / Control, Slider / Thumb, Input / Country and the `Flag / *` components) are not connected; their parent's template covers them. After adding glyphs to `paths.ts`, add their Figma node IDs to [the icon generator](scripts/generate-icon-code-connect.mjs), run `npm run connect:icons` and commit the generated templates. CI runs `npm run connect:check` from this directory to catch missing mappings, stale files and parse errors without publishing. Publish manually from `main` after merge.

```bash
export FIGMA_ACCESS_TOKEN=...   # personal access token with Code Connect write scope, or put it in .env
npm run connect:publish         # uploads every template to Figma
npx figma connect parse         # checks the templates offline, no token needed
```

The snippets import from `@mmt/cosmos`, which is a placeholder until the components ship as a package.

## Component rules

- Follow the [cross-platform optical alignment decision](../docs/design-decisions.md#19-cross-platform-optical-alignment) for every new or changed component. Establish a baseline for new components and compare affected states before and after edits. Check all three brands before extending the shared offsets below.
- Each Figma variant axis is a prop with the same values, and Figma boolean properties are boolean props.
- Every visual value is a `var(--…)` from `dist/web/tokens.css`, using the component tier where one exists. `storybook/component-raw-value` rejects hex colours and px, rem or em lengths in component and preview CSS.
- On desktop, for fixed-height **Lato** labels, shift 12 px text down by half a pixel (`calc(var(--space-3xs) / 4)`) and 14 px text up (`/ -4`). Leave 16 px text in place. Compare the glyph bounds with Figma (`absoluteRenderBounds` on the text node).
- **Chip and Vertical Chip** centre 12 px text on desktop without a shift. Medium labels follow the Segmented control correction. Large labels move up 1 px only for Lato. The 14 px supporting text on Large moves 0.5 px up for Lato and down for Rubik. Test label and secondary text independently of their icons.
- **List** uses [measured offsets](../components/list.md#optical-alignment) for titles, supporting lines and meta. Keep mixed groups aligned without widening uniform lists.
- **Menu** adjusts the label, supporting line and meta independently. Its [measured offsets](../components/menu.md#optical-alignment) account for different Lato and Rubik metrics. Keep the icon and hit area centred. Check both densities with short commands and descenders.
- **Text rendering** follows the docs site’s antialiasing setting for Button labels, List text, Menu headers, Segmented control labels, Slider and Tooltip on supported browsers. For segments, centre the whole-pixel text frame and align its contents to the start. Compare both typefaces at native resolution before extending the treatment.
- **Optical alignment** follows the [nearest brand](src/components/label-alignment.css). Checkbox and Radio labels and descriptions, Button, Slider and rich Tooltip headings and messages share 12 px and 14 px corrections. Snackbar uses the same 14 px correction for its title, message and action. On desktop the floating Input and PhoneInput labels move 0.5 px down for Lato and stay in place for Rubik. See [field offsets](../components/input.md#optical-alignment-on-the-web) for high-density touch screens. Plain Tooltip labels and rich actions stay centred vertically on desktop. Small segments lift Rubik by 0.5 px. Medium segments apply an additional 0.5 px translation up for Lato and down for Rubik. On high-density touch screens the shared offset is 1 px down for 12 px Lato and zero for 14 px Lato. Medium Rubik segments omit the extra translation. Keep icons and controls fixed. Check text with and without descenders at 1×, 2× and 3×.
- **Touch WebKit baselines** vary even when iOS versions report the same user agent. On high-density touch WebKit, a [one-time check](src/components/label-alignment.ts) compares the baseline of two system-font lines that differ in height by 1 px. Import `../label-alignment` in components that need this check, including standalone stories. If the baseline moves by half a pixel, lift the following text by 0.5 px relative to its touch position.
  - Both fonts at 12 px in Checkbox, Radio, Button, Slider, Badge, Tooltip, Chip, Vertical Chip and Segmented control. Include 12 px secondary text and actions.
  - Lato at 14 px in Checkbox, Radio, Button, Slider, Badge, Chip, Vertical Chip, Tabs, Tooltip and Snackbar. Keep the Large Chip secondary line independent.
  - Rubik at 16 px in Checkbox, Radio, Button and Chip.
  - Field labels and supporting text in both fonts, plus Rubik prefixes, placeholders and dial codes. The native Rubik value keeps the same lift in both WebKit modes.
  - List and Menu section headers transfer 0.5 px of top padding to the bottom when leading splits. Lato supporting lines in both rows also lift another 0.5 px. On a 3× grid the translated Rubik row title and Lato List meta value move up two physical pixels when leading splits.
  - Keep the full line height for wrapped messages and enlarged text. Keep icons, focus rings and hit areas in place. See [Badge](../components/badge.md), [Chip](../components/chip.md) and [Tooltip](../components/tooltip.md) for the starting offsets.
- **3× touch Chromium** uses the corrections below for the measured Android WebView grid. See [touch alignment](#touch-alignment). Other densities keep the offsets above.
- Stories: one per variant axis, a kitchen-sink matrix that mirrors the Figma showcase frame with placeholder copy, and an examples story with realistic copy. Options under test get their own story marked "Under test".
- The MDX page summarises `../components/<name>.md` (Overview, API and screen-reader behaviour) and links to it.

### Touch alignment

The 3× Android WebView comparison used Lato 2.015 and Rubik. One device pixel is ⅓ CSS px. These are the final offsets in CSS px from each unshifted line box, including any translation. Positive values move down. They apply to coarse pointers at 3× in Chromium and preserve line boxes, controls, icons and rings.

| Text | MakeMyTrip and myBiz | Goibibo |
|---|---:|---:|
| Medium Button, Medium Slider header, Snackbar and rich Tooltip title | 0 | +⅓ |
| Large Button | +⅓ | −⅓ |
| Small Chip, Small Vertical Chip and plain Tooltip | 0 | −½ |
| Medium Chip and Medium Vertical Chip | −⅔ | −½ |
| Large Chip | −⅔ | −⅓ |
| Tab label | −⅙ | +⅓ |
| Small Badge, relative to the content area | +½ | +½ |
| Medium Badge, relative to the content area | +½ | +⅔ |
| List title | −⅙ | −½ |
| List supporting and third lines | −⅓ | −⅓ |
| List meta | 0 | +⅓ |
| Menu label | −⅙ | −⅓ |
| Menu header, relative to its token padding | +1 | 0 |

On high-density touch browsers without `calc-size()`, Button observes only its unwrapped label and reserves the spare fraction outside the measured box. List rounds the meta track separately from its chevron. End-aligned Slider values and Rubik Snackbar actions move by their own rounding remainder, preserving the layout width. Check words, fares and airport codes before and after switching fonts.
