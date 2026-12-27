# Cosmos Design Tokens — documentation site

A browsable reference for every token in `../tokens/tokens.json`.

```bash
npm ci --prefix ../storybook  # dependencies for the shared React components
npm install
npm run dev      # http://localhost:3000
npm run build    # static export in out/
```

`npm run build:tokens` in the repo root must have been run at least once so that `../dist/web/tokens.css` exists.

## Cosmos guide

The [Cosmos homepage](http://localhost:3000/cosmos) opens with the Immersive reel. Select Colours in the header or use Explore Cosmos and choose the Colours card to open the [Colours guide](http://localhost:3000/cosmos#Colours).

Browse semantic roles, filter text and background pairs, or select a row to inspect usage and copy CSS variables in a floating side panel. When the list is expanded, the role tabs and column headings stay below the site header. Phones keep the role and brand selectors visible. Both brand selectors update the role browser, primary button example and colour reference. Select a palette swatch to inspect the shared primitive, copy its hex value or open its token page from the floating panel. Contrast results use the generated WCAG AA checks for each brand, including where a Cosmos brand colour falls short for normal text.

The [Typography guide](http://localhost:3000/cosmos#Typography) opens with an interactive lowercase “a” from Lato Bold. Drag a point to bend the letter and release it to restore the original outline. Tap the letter or focus it and press Enter or Space to try a bend. Reduced motion shows the still drawing. Choose a role in Text styles to compare all three sizes in Type scale. Enter a sample, change the weight or show the baseline and line height. Select a row to inspect its style and copy the platform code.

The usage examples compare five common typography decisions. Turn on measurements to see size, line height and weight together. The brand selectors in Text styles and Typefaces & weights update the samples and token values together. MakeMyTrip and myBiz use Lato. Goibibo uses Rubik. Typography tokens groups the searchable reference by text styles, families, weights, sizes and line heights.

The [Tokens guide](http://localhost:3000/cosmos#Tokens) opens with the Front + Readable view of a continuous 42-second network. Solid lines trace token references. Dotted curves connect different properties of the same component. Reduced motion shows the complete Azure branch as a still drawing.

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

## Component guide

Open [All components](http://localhost:3000/cosmos#Components) for the live examples. The guide uses [Timeless Sans](https://timeless.co/type) for documentation, Geist Mono for token identifiers and Lato for MakeMyTrip product examples. The dev and production builds embed Timeless Sans in a generated stylesheet. They use the local `public/fonts/TimelessSansVF.woff2` when present or fetch the matching 1.094 webfont from the publisher and verify its SHA-256 checksum. Keep the font and generated stylesheet out of Git. The guide renders in the system sans until the stylesheet loads, including when the request fails. The [colour guide](http://localhost:3000/cosmos#Colours) supports pointer previews, touch selection and keyboard navigation across ramps. The phone picker uses the [flag-icons artwork](public/flag-icons-license.txt).

To add a playground, put its title and lead in `app/cosmos/directory.ts` and register the shared component under the same key in `app/cosmos/examples.tsx`. The key supplies the URL fragment and token prefix. Set `family` in the directory when the component shares another prefix. Each select defaults to its first option. Supply a note for every choice of the designated variant control. The copy action serializes only declared control values and omits text entered into the product example.

The live previews use the product colours. The contrast review found text pairs below 4.5:1 in Button, Menu, Segmented control and Tooltip (3.52:1) and Chip (3.30:1). Review these pairs with the component and brand owners before changing the shared tokens. Keep documentation text styles out of the examples so they show the shipped colours.

## Pull request checks

See the [website test overview](../CONTRIBUTING.md#website-tests) for setup and coverage. Run the commands below from `docs-site/`. The [Cosmos workflow](../.github/workflows/cosmos.yml) uses Node.js 26 and Playwright Chromium on Ubuntu 24.04. Local runs default to Chrome.

### Run a specific check

| Scope | Command |
| --- | --- |
| All Vitest tests | `npm run test:unit` |
| Contrast calculations only | `npm run test:unit -- unit/contrast.test.mjs` |
| All Playwright tests | `npm run test:concepts` |
| Functional tests only | `npm run test:concepts -- --grep-invert 'accessibility.spec.ts\|visual.spec.ts'` |
| One browser file | `npm run test:concepts -- explorer.spec.ts` |
| One test by title | `npm run test:concepts -- -g "Cosmos stays readable"` |
| Accessibility audits | `npm run test:concepts -- accessibility.spec.ts` |
| Screenshot comparisons | `npm run test:concepts -- visual.spec.ts --retries=0` |

Vitest regenerates the token data before running. Playwright starts Next.js at `http://127.0.0.1:3077` and reuses an existing server there locally. Stop any stale server before switching branches. To see the current test inventory, run `npm run tokens` followed by `npm run test:concepts -- --list`.

To reproduce a browser job on Ubuntu 24.04, install Chromium and its system dependencies, then select the shard that failed. Change `1/2` to `2/2` for Browser-2.

```bash
npx playwright install --with-deps chromium
CI=true npm run test:concepts -- --workers=2 --grep-invert 'accessibility.spec.ts|visual.spec.ts' --shard=1/2
```

### Debug a failure

- **Unit** — Read the expected and received values in the job log. Check the source tokens and selected brand before changing an expectation. The generated files in `data/` are overwritten on the next run.
- **Browser** — CI retries a failed functional test or Axe scan once. Open the trace from `test-results/` or the downloaded GitHub artifact with `npx playwright show-trace path/to/trace.zip`. For a local interactive run, append `--debug` to a focused Playwright command.
- **Accessibility** — The output lists the Axe rule ID, affected selectors and a suggested fix. Check the rendered element, correct the issue and rerun the audit. Automated scans cover the initial page states. Test keyboard navigation, focus order and screen reader announcements manually for changed interactions.
- **Visual** — Compare the expected, actual and diff images. The tests wait for Timeless Sans, request reduced motion and disable animations during capture. A difference affecting more than 0.1% of pixels fails the comparison. If a font check times out, check the [font setup](#component-guide) and the server log before replacing screenshots.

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

Only the root reference and the Goibibo typography specimen request Rubik 400/600/700 through `components/RubikFont.tsx`. The specimen falls back to the system sans when Google Fonts is offline.

## Shared with Storybook

`../storybook` runs this generator too and reads `data/tokens.json`. Besides the sections above, the data holds `all`: every token in all three sets, flat, with its description, resolved value, alias and platform names. Keep that field when changing the generator.
