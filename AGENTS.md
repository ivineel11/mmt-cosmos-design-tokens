# MakeMyTrip Cosmos

[tokens/tokens.json](tokens/tokens.json) is the source of truth for design tokens. You can edit it directly without a Figma export. Regenerate the tracked web, iOS and Android files in `dist/` from this source and the [build script](build-tokens.mjs).

## Changing tokens

1. Check the relevant [design decisions](docs/design-decisions.md) and existing consumers. Before adding a semantic role, check [retired tokens](docs/token-inventory.md#retired-tokens). Restore a matching role with its brand overrides and paired text and icon states.
2. Keep raw values in primitives. Semantic tokens alias primitives and use role names such as `text-caution`. Typography composites use `typeface.default` and `weight.*` so brands can switch fonts.
3. Point new component tokens at semantic roles. Some existing dimensions reference primitives directly. If you introduce a semantic alias for one of those primitives, migrate the affected component references too.
4. Give each semantic and component token a description explaining when to use it and when to use its closest alternative. Avoid apostrophes because Figma escapes them.
5. Update affected [inventory rows and counts](docs/token-inventory.md), component specs and CSS consumers together. Run `npm run docs:tokens` to refresh the generated inventory sections and [mappings](docs/token-mappings.md). After editing primitive colours, run `node scripts/describe-primitives.mjs` before building.
6. Run the [verification checks](#verification) and review `git diff -- dist/`. Include regenerated outputs with the source change in the same commit.

For [brand changes](docs/design-decisions.md#14-brands-makemytrip-mybiz-and-goibibo), keep brand sets between `semantic` and `component` in `$metadata.tokenSetOrder`. Override only existing semantic colours, font families or weights with primitive aliases. Descriptions are inherited. **Never push variables to Figma via Tokens Studio.** Cosmos uses extended collections that the plugin would recreate as modes.

## Components and Figma

- Apply [cross-platform optical alignment](docs/design-decisions.md#19-cross-platform-optical-alignment) to every new component and every change to an existing component. Keep geometry and tokens consistent across platforms, reuse shared corrections by font, size and rendering behaviour, and require measured improvement across representative examples before adding a platform-specific adjustment. Report checks for all three brands and any coverage gaps.
- Start with the matching spec in [components/](components/). Each new component token group needs a spec and an inventory row. For [uSpec extraction](docs/uspec.md), use a designer’s Figma Desktop export and the pinned CLI. Keep vendored skills and references intact.
- Follow the [Storybook component rules](storybook/README.md#component-rules) for props, stories and MDX. Style components with generated CSS variables, preferring component tokens. The docs site imports these components too.
- When an icon sits beside text at the padded edge of a control, split the side padding into `padding-x-*` on the control and `content-padding-x` around the text. See [optical side padding](docs/design-decisions.md#17-optical-side-padding).
- Icons beside a bold or heavy label are Material Symbols Rounded weight 500 (`Icon 500 / *`, `<Icon weight={500}>`): Button, Segmented control, a selected Chip and the Chip / Vertical label icon. Everywhere else they are weight 300 (`Icon / *`). Add new glyphs in both weights (see [icon weight](docs/design-decisions.md#18-icon-weight)).
- For new components or changes to props, defaults or Figma variants, update the [Code Connect templates](storybook/README.md#figma-code-connect) in the same PR. In `storybook/`, run `npm run connect:icons` for glyph additions, then validate template changes with `npx figma connect parse`. Remind the designer to publish manually from `main` after merge.
- For [Figma component pages](docs/figma.md), use Button as the reference. Verify by script that row labels have at least 80 px between their edges and each row is centred on its label.

## Documentation site

- For token naming changes, keep [the shared generator](docs-site/scripts/generate-tokens.mjs) in sync with the root build. It writes `docs-site/data/tokens.json`, `docs-site/data/cosmos/` and `docs-site/app/tokens.css`. These stay out of Git.
- Follow the [component guide](docs-site/README.md#component-guide) for playgrounds and [Adding a section](docs-site/README.md#adding-a-section) for the token reference. Use Cosmos variables for styling and respect reduced motion.

## Verification

Use Node.js 26 to match CI. On a fresh checkout, run `npm run setup` to install all three projects. [Root commands](CONTRIBUTING.md) include `npm run check` for strict lint, linter tests, Code Connect and site unit tests.

Run these checks from the repository root before committing. Confirm lint reports zero warnings and no skipped checks.

```sh
npm run build:tokens
npm run lint -- --max-warnings 0 --fail-on-skip
npm run test:lint
```

- For Storybook changes, run `npm run build-storybook` in `storybook/`.
- For site or shared component changes, run `npm run build`, `npm run test:unit` and relevant `npm run test:concepts` suites in `docs-site/`. Follow the [test guide](docs-site/README.md#pull-request-checks) to review visual diffs before updating platform-specific screenshots.

## Reporting token changes

Explain the design impact with token names, old → new values and contrast ratios for affected colour pairs by brand. End with **Figma follow-up** listing variables to add, rename, rebind or retire, or write “None” if everything matches.
