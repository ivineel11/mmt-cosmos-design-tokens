# Cosmos Design Tokens — documentation site

A browsable reference for every token in `../tokens/tokens.json`.

```bash
npm ci --prefix ../storybook  # dependencies for the shared React components
npm install
npm run dev      # http://localhost:3000
npm run build    # static export in out/
```

`npm run build:tokens` in the repo root must have been run at least once so that `../dist/web/tokens.css` exists.

## Motion Lab

Open [Cosmos Motion Lab](http://localhost:3000/cosmos/motion-lab) after starting the docs site. The lab uses the shared Button, Switch, Segmented Control and Menu. The experimental styles and DialKit inspector are local to this route.

1. Try the instant reference and Version A. Choose **Add version** to duplicate A, then select a version above its preview to edit its name, timing or curve. Switch brands to compare the same settings.
2. Play a cycle, pause and scrub the graph. Early and late reversals use 30% and 70% of the longest entry time so every version receives the same input together. Playback speed only affects replay. The Menu replay uses a noninteractive copy of the panel to keep focus on the timeline.
3. Try **Drag & release** on Segmented control. Only the landing can bounce. Reduced motion keeps the thumb under the pointer and settles instantly. The device setting takes priority.
4. **Save preset** keeps a named comparison in this browser. **Export** downloads the current comparison as versioned JSON. **Import** opens it as a draft on another device. Neither action edits shared tokens.

Run `npm run test:unit` and `npm run test:concepts -- motion-lab.spec.ts` from this directory.

## Cosmos guide

The [Cosmos homepage](http://localhost:3000/cosmos) opens with the Immersive reel. Select Colours in the header or use Explore Cosmos and choose the Colours card to open the [Colours guide](http://localhost:3000/cosmos#Colours).

Browse semantic roles, filter text and background pairs, or select a row to inspect usage and copy CSS variables in a floating side panel. When the list is expanded, the role tabs and column headings stay below the site header. Phones keep the role and brand selectors visible. Both brand selectors update the role browser, primary button example and colour reference. Select a palette swatch to inspect the shared primitive, copy its hex value or open its token page from the floating panel. Contrast results use the generated WCAG AA checks for each brand, including where a Cosmos brand colour falls short for normal text.

The [Typography guide](http://localhost:3000/cosmos#Typography) opens with an interactive lowercase “a” from Lato Bold. Drag a point to bend the letter and release it to restore the original outline. Tap the letter or focus it and press Enter or Space to try a bend. Reduced motion shows the still drawing. Choose a role in Text styles to compare all three sizes in Type scale. Enter a sample, change the weight or show the baseline and line height. Select a row to inspect its style and copy the platform code.

The usage examples compare five common typography decisions. Turn on measurements to see size, line height and weight together. The brand selectors in Text styles and Typefaces & weights update the samples and token values together. MakeMyTrip and myBiz use Lato. Goibibo uses Rubik. Typography tokens groups the searchable reference by text styles, families, weights, sizes and line heights.

The [Tokens guide](http://localhost:3000/cosmos#Tokens) opens with the Front + Readable view of a continuous 42-second network. Solid lines trace token references. Dotted curves connect different properties of the same component. Pause the animation to inspect a label, then press Play to continue from the same frame. Reduced motion shows the complete Azure branch as a still drawing.

Follow a button fill through the three tiers. Switch brands to compare the fill with a checkbox focus ring, then compare the solid state tokens with the layers used by the live web Button. The Figma and code example shows how to space two fields with `space.md`. The platform picker shares its selection with the [Token Explorer](http://localhost:3000/cosmos#TokenExplorer), where you can filter the full list, open a token and follow its references.

### Cover previews

In development, [compare the Tokens camera studies](http://localhost:3000/cosmos/tokens-prototype). The default [Dolly + focus](http://localhost:3000/cosmos/tokens-prototype?variant=E) uses the same animation as the Tokens page. Switch from Front to [Perspective](http://localhost:3000/cosmos/tokens-prototype?variant=E&view=perspective) at any point to see the same shot from an angle. Active names stay sharp as earlier branches soften.

Tracking shot, Dolly zoom, Rack focus and Orbit show five separate maps in a 35-second loop. The light grey rings measure 24px at the focal plane.

Switch between Readable and Dramatic to compare camera distance and depth of field at the same point in playback. Pause and replay are in the bottom bar. Choose the camera there or use the left and right arrows. Changing cameras preserves the explorer filter and platform. See the [motion timeline](app/cosmos/tokens-prototype/CAMERA.md) for the individual cues.

The [first six studies](http://localhost:3000/cosmos/tokens-prototype?round=1), [abstract studies](http://localhost:3000/cosmos/tokens-prototype?round=2), [circles and spheres](http://localhost:3000/cosmos/tokens-prototype?round=3) and [three ring layouts](http://localhost:3000/cosmos/tokens-prototype?round=4) are available separately.

[Compare all seven directions](http://localhost:3000/cosmos/compare) with the controls at the bottom of the page. Switch between Home and Colours, then choose Open to view a standalone preview.

### Homepage reels

[Split screen](http://localhost:3000/cosmos/split) projects the specimens at a fixed angle beside the Cosmos introduction. Fine outline layers give the specimens depth. Phones use a shallower angle. [Immersive](http://localhost:3000/cosmos/immersive) keeps the drawings face-on and opens with the title drawn across the full stage. Both share the main Colours guide.

Immersive opens with 6.7 seconds of typography. Cosmos appears in Lato Regular one letter at a time, following the [writing direction of each stroke](app/cosmos/reel/handwriting.ts). The two curves of each “o” sweep counterclockwise together. The “m” starts with a downstroke, followed by two arches. White letters with black outlines hold briefly, then the whole word fills black. Dark mode reverses the colours.

[Watch the Immersive weight study](../design/cosmos-immersive-typography.mp4). Cosmos and Delhi → Goa move from 400 to 700 to 800 with the sliding highlight. Each transition takes 520 ms. The [font generator](scripts/build-reel-font.py) combines just these letters from the local Lato Regular, Bold and Heavy files into a [variable subset](public/fonts/cosmos-reel.woff2) named Cosmos Reel under the [SIL Open Font License](public/fonts/cosmos-reel-OFL.txt). It also writes the [regular glyph outlines](app/cosmos/reel/outlines.json) shared by the handwriting and the closing icon animation. Regenerate both files together when the source letters change.

Split screen opens with a six-second study of Aa. Both layouts reveal Delhi → Goa and slide the highlight through three Lato weights. Cosmos colour swatches, a button, a segmented control, tabs, chips and a snackbar each follow for three seconds. Only the palette uses colour.

The last five scenes turn on a price alert, set a ₹2,000–₹8,000 fare range, type Goa into the destination field, move through the airport menu and draw ten Cosmos icons. The icons dissolve into dots that retrace the Cosmos heading in Split screen and form the opening letter outlines in Immersive. A full loop takes about 37 seconds.

The specimens and token captions are display-only. Pause holds the scene, Play resumes it and Replay starts over. Select any of the twelve timeline segments to jump to that scene. With reduced motion enabled, the timeline switches between still examples.

Earlier previews show [the five closing scenes](../design/cosmos-finale.mp4), [the original typography openings](../design/cosmos-typography.mp4) and [all twelve scenes side by side](../design/cosmos-reels.png). The scenes and playback logic live in [app/cosmos/reel](app/cosmos/reel). The drawing runtime loads on demand from [vendor/transitions](vendor/transitions/LICENSE.txt).

### Other covers

- [Altitude](http://localhost:3000/cosmos/altitude) pairs two generated mountain scenes with curated sets of Cosmos primitives. Switch between daylight and dusk on the [Colours page](http://localhost:3000/cosmos/altitude#Colours) to change the swatches.
- [Departures](http://localhost:3000/cosmos/departures) uses a split-flap board. Hover or focus a letter to reveal a chapter icon or a [colour value](http://localhost:3000/cosmos/departures#Colours).
- [Travel tags](http://localhost:3000/cosmos/tags) turns stamps and tickets into chapter links. Select a [luggage tag](http://localhost:3000/cosmos/tags#Colours) to open its palette.

[See these three directions side by side](../design/cosmos-directions.png).

The [typographic homepage](http://localhost:3000/cosmos/typography) draws a flight path through the title and shares the main Colours guide.

The [interactive homepage](http://localhost:3000/cosmos/lab) shows the shared Button, Switch and Chip with links to their sizing tokens. Its [Colours page](http://localhost:3000/cosmos/lab#Colours) lets you select a swatch, copy the hex value and jump to the palette. The sample controls affect only the preview.

All seven directions share the guide and support reduced motion. [Compare the typography and live sample covers](../design/cosmos-covers.png).

The Colour tokens reference groups primitives by palette, semantic colours by role and component colours by component name. Select a token to open its details in a floating panel on the right. You can follow its reference or copy the code for your selected platform. The tier tabs stay pinned with search and the platform picker while scrolling. Switching tabs keeps both settings and shows the match count for each tier. Expressive colours have their own semantic subgroup. Phone input includes the country-specific input colours. Search opens matching subgroups, and long subgroups have their own Show more button.

## Website theme and product previews

[The website theme](app/site-theme.css) maps Cosmos primitives to the documentation palette and defines the guide’s typography, spacing and motion. It loads after the generated product CSS in [globals.css](app/globals.css). Tailwind’s `@theme inline` lets utilities read the local theme, including a light or dark selection inside a page.

Use Tailwind utilities in the markup for website layout, type, colours and interaction states. For example, `bg-site-canvas`, `text-site-primary`, `border-site-border` and `gap-site-md` follow the local website theme. The standalone sizes such as `text-site-sm` inherit line height and weight. Use `text-site-body` for the complete body style. The `site-mobile:` and `site-small:` variants include the existing 48rem and 23rem breakpoints.

Use `@apply` for styles shared across Radix slots, nested elements or exact container queries. Separately imported route stylesheets reference Tailwind and [site-theme.css](app/site-theme.css) with `@reference` so they can use the same utilities without emitting the theme again. Keep custom CSS for artwork, graph geometry, animation timelines, accessibility fallbacks and product specimens. Keep the reduced-motion rules alongside the effects they control.

Each playground sets `data-brand` on the product preview. Use the shared Storybook component there. Its generated tokens control the product typeface, weights, colours, dimensions and interaction states. Keep the inspector, navigation and code examples in the website theme. Brand changes also update the token table and references. **Copy link** includes the selected brand and changed settings. **Reset** restores MakeMyTrip and the original settings.

### Website typefaces

On Apple devices the guide requests SF Pro and SF Mono through the local system font stacks in [site-theme.css](app/site-theme.css). Keep Apple font files out of the build. Other devices use Inter for documentation and Geist Mono for token names and code. The browser loads fonts on demand. Inter includes variable weight and optical sizing. See the [Inter](public/fonts/inter-OFL.txt) and [Geist](public/fonts/geist-OFL.txt) licences.

Compare the [device default](http://localhost:3000/cosmos#Typography), [Inter](http://localhost:3000/cosmos/inter#Typography) and [Geist Sans](http://localhost:3000/cosmos/geist#Typography) on the same device. Both preview routes use Geist Mono throughout the guide and preserve the selected pair as you navigate. The product specimens and opening Lato animation keep their own fonts.

## Component guide

Open [All components](http://localhost:3000/cosmos#Components) for the live examples. The [colour guide](http://localhost:3000/cosmos#Colours) supports pointer previews, touch selection and keyboard navigation across ramps. The phone picker uses the [flag-icons artwork](public/flag-icons-license.txt).

The site controls live in `components/ui/`. Use the shadcn Navigation Menu for the header and drawer, Dropdown Menu for section jumps, GuideSelect for single choices, SearchInput for inline filters and Command for search results. Keep the playground demos on the shared product components. Menus inherit the selected theme and respect reduced motion.

The grid and list share an alphabetical index. The URL keeps the search term and view. To add a playground, put its title and lead in `app/cosmos/directory.ts` and register the shared component under the same key in `app/cosmos/examples.tsx`. The key supplies the URL fragment and token prefix. Set `family` in the directory when the component shares another prefix. Each select defaults to its first option. Supply a note for every choice of the designated variant control.

For the grid, centre the raised frosted glass illustration and its soft shadow on a transparent 640 × 360 canvas. Save it as `public/cosmos/components/<key>.webp` and choose a backdrop in `app/cosmos/ComponentArt.tsx`. Keep the face translucent so the dark CSS gradient shows through the glass in both site themes. Keep the glass brighter than the backdrop and the shadow darker so CSS can move them independently. As the pointer crosses the artwork, check that the light in the gradient follows the reflection on the glass and the shadow shifts in the opposite direction.

Every playground uses the [property inspector](app/cosmos/Inspector.tsx). Match property names, variants, toggles and default swaps to the current sets in [Cosmos on Figma](https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/Cosmos). Use the Material sets for Checkbox and Radio. Keep the travel examples as editable sample text. The [property tests](unit/playgroundProperties.test.mjs) record the Figma definitions checked against each playground. Refresh them after verifying a library change.

Use **Edit** to configure one List row, Menu item or segment at a time. Each instance keeps its own settings. [Visibility rules](app/cosmos/propertyControls.ts) hide controls for absent layers. [Playground state](app/cosmos/playgroundState.ts) handles combinations such as Typing with a populated Input. The country flag and dial code change together. For slots, separate extra row or item labels with commas. Add web behaviour such as validation and duration under **Example settings**.

Every component has [variant previews](app/cosmos/VariantSample.tsx), usage guidance and a link to Figma. Select a preview to apply that variant in the playground, follow a measurement to its token or choose **Show code** to copy the current React example. Previews are inert so the card is a single keyboard stop and sample menus cannot take focus.

Every detail page uses the [shared guide](app/cosmos/ComponentGuide.tsx). **Overview** keeps the playground and variants together. Switching tabs preserves edits, brand and token filters. Existing playground links open Overview. Keep the header’s [Figma link](app/cosmos/FigmaLink.tsx) in sync with the selected variant.

Follow [Button](app/cosmos/ButtonGuide.tsx) when adding [guide content](app/cosmos/UsageGuide.tsx). In [Guidelines](http://localhost:3000/cosmos#checkbox?tab=guidelines), show the parts of the control and pair examples that change one decision at a time. Use [inert previews](app/cosmos/GuideExample.tsx) and describe each decision in the caption. In [Accessibility](http://localhost:3000/cosmos#checkbox?tab=accessibility), cover keyboard navigation, touch and screen reader behaviour. Choose a foreground and background from the illustrated state. The contrast check resolves the selected brand’s tokens and compares normal text with 4.5:1 or meaningful graphics with 3:1.

Use the [snippet helpers](app/cosmos/playgroundCode.ts) to quote editable labels and nested item data. Return JSX for a simple example or a function with setup and a body when an example needs React state. Keep the brand wrapper inside the return value. Explain any app-specific callbacks or image paths in the code panel.

Use the same props for the live preview and the snippet, as in [Button settings](app/cosmos/buttonSettings.ts) and [playground settings](app/cosmos/playgroundSettings.ts). Keep simulated browser states out of the snippet. Copy link saves the brand and changed properties, including custom labels. The **Input text** property sets a shareable sample. Text typed into the live Input or Phone input stays out of both the snippet and link.

On each component page, **Tokens** opens with All selected. The [role tabs](app/cosmos/componentRoles.ts) show how many tokens match the current search. Use the arrow keys, Home or End to switch roles without clearing the filter or platform. Expand a row to inspect its reference or copy the platform code.

The live previews use the product colours. The contrast review found text pairs below 4.5:1 in Button, Menu, Segmented control and Tooltip (3.52:1) and Chip (3.30:1). Review these pairs with the component and brand owners before changing the shared tokens. Keep documentation text styles out of the examples so they show the shipped colours.

## Pull request checks

See the [website test overview](../CONTRIBUTING.md#website-tests) for setup and coverage. Run the commands below from `docs-site/`. The [Cosmos workflow](../.github/workflows/cosmos.yml) uses Node.js 26 and Playwright Chromium on Ubuntu 24.04. Local runs default to Chrome.

### Run a specific check

| Scope | Command |
| --- | --- |
| All Vitest tests | `npm run test:unit` |
| Contrast calculations only | `npm run test:unit -- unit/contrast.test.mjs` |
| Docs site Playwright tests | `npm run test:concepts` |
| Baggage pilot on the local test fixture | `npm run test:baggage` |
| Functional tests only | `npm run test:concepts -- --grep-invert 'accessibility.spec.ts\|visual.spec.ts'` |
| One browser file | `npm run test:concepts -- explorer.spec.ts` |
| One test by title | `npm run test:concepts -- -g "Cosmos stays readable"` |
| Accessibility audits | `npm run test:concepts -- accessibility.spec.ts` |
| Screenshot comparisons | `npm run test:concepts -- visual.spec.ts --retries=0` |

Vitest regenerates the token data before running. Playwright starts Next.js at `http://127.0.0.1:3077` and reuses an existing server there locally. Stop any stale server before switching branches. To see the current test inventory, run `npm run tokens` followed by `npm run test:concepts -- --list`.

The [baggage test](pilot/baggage.spec.ts) runs on bundled Chromium. Run `npx playwright install chromium` once if needed. CI runs it in Browser-1. The default target serves only the reference fixture in `pilot/app` on port 3078. The published site excludes these pages. For a disposable implementation run `BAGGAGE_TARGET=candidate npm run test:baggage`. Set `BAGGAGE_PORT` to use another local port.

The candidate needs `/cosmos/baggage-sample` and `/baggage-policy` in the disposable site's `app` directory. Import `saveBaggage` from `@/pilot/save-baggage` and pass the selected names. This local service fails once, then returns the submitted names. The test checks all four Asha and Sam combinations, the visible Total, a trip to the policy and back, repeat submissions, Retry and the saved receipt. It makes no booking or payment.

To reproduce a functional browser job on Ubuntu 24.04, select the failed shard. For example, use `2/8` for Browser-2. CI distributes individual tests across eight shards. If Chromium cannot launch, run `npx playwright install-deps chromium`. The visual and accessibility jobs always install system dependencies for consistent fonts.

```bash
npx playwright install --only-shell chromium
CI=true npm run test:concepts -- --workers=2 --fully-parallel \
  --grep-invert 'accessibility.spec.ts|visual.spec.ts' --shard=1/8
```

### Debug a failure

- **Unit** — Read the expected and received values in the job log. Check the source tokens and selected brand before changing an expectation. The generated files in `data/` are overwritten on the next run.
- **Browser** — CI retries a failed functional test or Axe scan once. Open the trace from `test-results/` or the downloaded GitHub artifact with `npx playwright show-trace path/to/trace.zip`. For a local interactive run, append `--debug` to a focused Playwright command.
- **Accessibility** — The output lists the Axe rule ID, affected selectors and a suggested fix. Check the rendered element, correct the issue and rerun the audit. Automated scans cover the initial page states. Test keyboard navigation, focus order and screen reader announcements manually for changed interactions.
- **Visual** — Compare the expected, actual and diff images. The tests wait for fonts to settle, request reduced motion and disable animations during capture. A difference affecting more than 0.1% of pixels fails the comparison. Run `npm run test:concepts -- typefaces.spec.ts` to verify the [rendered typefaces](#website-typefaces) before replacing screenshots.

### Update screenshots after an intentional change

The [baseline directory](tests/visual.spec.ts-snapshots/) contains separate macOS Chrome (`-darwin.png`) and Ubuntu Chromium (`-linux.png`) images. Each platform has eight comparisons. CI runs without visual retries and fails on missing baselines.

1. Review each change at the affected viewport and theme. Confirm the correct font loaded and the page finished rendering.
2. Regenerate only the affected images on the matching platform. For example, use the following commands for the dark mobile Typography page. Run each command on its indicated OS.

   ```bash
   # macOS with Chrome
   npm run test:concepts -- visual.spec.ts -g "mobile dark.*Typography" --update-snapshots

   # Ubuntu 24.04 with Playwright Chromium
   CI=true npm run test:concepts -- visual.spec.ts -g "mobile dark.*Typography" --update-snapshots
   ```

3. If Linux is unavailable locally, review the actual PNG in the `cosmos-Visual` artifact and copy it over the corresponding `-linux.png` baseline. Keep the baseline filename. Leave diff images and traces out of Git.
4. Rerun the visual check without `--update-snapshots`, review the Git diff and commit the intended images with the UI change. Confirm the Linux comparison passes on the PR.

## How data gets here

`scripts/generate-tokens.mjs` runs automatically before `dev` and `build`. It:

1. Merges the `primitives` and `semantic` token sets and resolves every `{reference}` to a concrete value, keeping the reference itself so the docs can show `control-brand → azure.700`.
2. Derives the CSS, JS, Swift, and Kotlin name for each token using the same rules as `build-tokens.mjs`, then validates them against `../dist/web/tokens.css`. Drift prints a warning rather than failing the build.
3. Computes WCAG contrast for every `text-*` token against the surface it is designed for (`text-on-info` is measured against `control-info`, plain `text-*` against `canvas`).
4. Writes `data/tokens.json` and copies `../dist/web/tokens.css` to `app/tokens.css`.
5. Writes smaller files to `data/cosmos/` so the homepage, Colours and Typography can load just the data they need. Search and the token explorer use `app/cosmos/catalog.ts` to combine the token files in source order.

Git ignores these generated files. Edit the token source or the generator to update them.

## Structure

| Path | Purpose |
|------|---------|
| `scripts/generate-tokens.mjs` | Token resolution, naming, contrast, validation |
| `lib/types.ts` | Shape of the generated data |
| `lib/filter.ts` | Search filtering and which sections still have matches |
| `lib/nav.ts` | Sidebar structure and section ids |
| `components/DocsApp.tsx` | Page composition, search and platform state |
| `components/sections/` | Palettes, semantic colors, contrast, typography, scale tables |

## Adding a section

Add the data in `scripts/generate-tokens.mjs`, extend `TokenData` in `lib/types.ts`, handle it in `filterData` and `populatedSections`, add an entry to `NAV`, and render it in `DocsApp`. The section id in `NAV` must match the `id` passed to `<Section>` so the sidebar can track and dim it.

## Fonts

The site and Storybook share [Lato 2.015](public/fonts/lato.css) for MakeMyTrip and myBiz. Regular, Regular Italic, Bold and Black come from the [Lato 2 web package](https://www.latofonts.com/download/) under the [SIL Open Font License](public/fonts/lato-OFL.txt). Heavy retains the existing 800 subset. For characters outside that subset, including ₹ and →, the browser can load the original Lato 2.015 Heavy file on demand. The two Unicode ranges are disjoint so ordinary Latin labels still request only the smaller file. The stylesheet registers the same family name that the generated tokens use. Browsers fetch faces on demand.

Lato has two sets of vertical metrics. Android WebView selects the one with a higher baseline. On touch screens at 2× and above, the shared CSS uses 92% ascent, 18% descent and 10% line gap across all five faces. Both sets add up to 120%. Desktop uses the font defaults. Review 12, 14 and 16 px text on both mobile engines when updating the font or its metrics.

After replacing a Lato source, run `uv run --with 'fonttools[woff]==4.65.0' docs-site/scripts/build-reel-font.py` from the repository root. Review the reel, the Bold ribbon and the letter’s control points in [latoCurve.ts](app/cosmos/latoCurve.ts) alongside the screenshots.

[Rubik](app/rubik.css) uses the variable font files pinned in Storybook under the [SIL Open Font License](public/fonts/rubik-OFL.txt). The browser requests each subset on demand. Keep the family name `Rubik` from the product tokens and the Fontsource Unicode ranges when updating the files. The rupee sign uses Latin Extended.

## Shared with Storybook

Storybook and the site share [the token catalog](app/cosmos/catalog.ts). Its imports use relative paths so both bundlers can resolve them. The generator also writes `data/cosmos/storybook.json` for the palette and typography specimens. Keep `all` in `data/tokens.json` so the [catalog tests](unit/explorer.test.mjs) can check every token and platform snippet against the full reference.
