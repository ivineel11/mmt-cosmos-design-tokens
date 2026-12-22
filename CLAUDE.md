# CLAUDE.md

MakeMyTrip Cosmos design tokens: one Tokens Studio JSON source compiled by Style Dictionary into web, iOS and Android code. Start with the [workflow](README.md#end-to-end-workflow) and [design decisions](docs/design-decisions.md) before adding or renaming tokens.

## Commands

```bash
npm run setup                           # Node 26, install all three projects
npm run dev                             # docs site and Storybook together
npm run check                           # strict lint, linter tests, Code Connect and site unit tests
npm run docs:tokens                     # refresh inventory sections and mappings
npm run build:tokens                    # regenerate dist/ from tokens/tokens.json
npm run lint                            # every repo rule: tokens, dist, docs, skills, js, docs-site
npm run test:lint                       # the linter's own tests
node scripts/describe-primitives.mjs    # recompute primitive colour descriptions (contrast ratios)
npm run dev --prefix docs-site          # docs site; needs build:tokens to have run first
npm run storybook --prefix storybook    # Storybook on :6006; also needs build:tokens
npm run check:connect                   # check the Code Connect templates offline
cd storybook && npm run connect:icons   # regenerate the Icon templates from Icon/paths.ts
cd storybook && npm run connect:publish # upload every Code Connect template to Figma Dev Mode
```

Before every commit, run these from the repository root and review `git diff -- dist/`. CI runs both lint steps on every pull request, so lint must report zero warnings and no skipped checks.

```bash
npm run build:tokens
npm run lint -- --max-warnings 0 --fail-on-skip
npm run test:lint
```

Some changes need more checks:

- **Storybook:** run `npm run build-storybook` in `storybook/`.
- **Docs site or shared components:** run `npm run build`, `npm run test:unit` and the relevant `npm run test:concepts` suites in `docs-site/`. Review visual diffs with the [test guide](docs-site/README.md#pull-request-checks) before updating any screenshot. macOS and Linux have separate baselines.

`npm run lint -- --only tokens` checks a single category while iterating. It does not replace the full run, and the linter tests catch things the lint does not, such as a test pinned to a token count. The build resolves every reference and runs the opacity validator.

## Layout

- `tokens/tokens.json`: the only source of truth. Three sets: `primitives` → `semantic` → `component`, plus one `brands/{id}` set per extra brand (see [brands](docs/design-decisions.md#14-brands-makemytrip-mybiz-and-goibibo)).
- `tokens/retired.json`: semantic tokens retired because no component used them, kept out of the build. Check it before adding a semantic token, and restore a matching role with its brand overrides and paired text and icon states rather than redesign it (see [retired tokens](docs/token-inventory.md#retired-tokens)).
- `tokens/renamed.json`: old → new colour names from the last major version, by group (`color` for semantic roles, then one per component). The build turns it into one deprecated-names file per platform. Add to it whenever a released colour is renamed.
- `build-tokens.mjs`: Style Dictionary config and custom `mmt/*` transforms.
- `dist/`: generated output, committed. Never edit it by hand.
- `components/*.md`: component specs, written by hand alongside the Figma build. The `create-component-md` skill can regenerate one from a designer's Figma Desktop export, using the pinned CLI version (see [uSpec](docs/uspec.md)). Never hand-edit the vendored uSpec skills and references.
- `proposals/`: design rationale for token changes. `docs-site/`: a Next.js reference site with its own README.
- `storybook/`: foundations, token tables and the React components. Components use generated CSS variables only, preferring component tokens, never raw hex or px. The docs site imports these components too.

## Rules that matter

- **Tiers only reference the tier below.** Semantic tokens alias primitives, and component tokens alias semantic tokens. No raw hex outside `primitives`. There are two exceptions:
  - Typography composites read their family from `typeface.default` and their weight from `weight.*`, so a brand can change its font.
  - Some existing component dimensions, such as `button.min-width`, point at a primitive that has no semantic alias. Point new component tokens at semantic roles. If you add a semantic alias for one of those primitives, move the component references to it in the same change.
- **Every semantic and component token needs a `description`** that states intent and boundary (which neighbouring token to use instead) and not the value. Descriptions sync to Figma, so **don't use apostrophes** in them, because Figma HTML-escapes them.
- Opacity is a decimal from 0 to 1 in JSON (Figma holds the percentage). Every `opacityScale` step needs an `opacity.*` mirror, and the build throws otherwise.
- Keep `$metadata.tokenSetOrder` as `["primitives", "semantic", ...brand sets, "component"]`.
- A brand set (`brands/mybiz`, `brands/goibibo`) only overrides the value of existing semantic colour, font family or font weight tokens, aliasing a primitive, with no description. New tokens go in `semantic` first. Each brand has a `$themes` entry, the default brand (MakeMyTrip) first. Contrast is linted per brand.
- **Never push variables to Figma through Tokens Studio.** The brands are extended collections in Figma, and the plugin would recreate them as modes.
- Shadows (`semantic.shadow.*`) are one or two drop-shadow layers of `x`, `y`, `blur` and `color` only, aliasing `shadowOffset.*`, `shadowBlur.*` and `color.alpha.*` primitives. No spread and no inner shadows: SwiftUI and Compose cannot draw them.
- When an icon sits beside text at the padded edge of a control, split the side padding: `padding-x-*` on the control and `content-padding-x` (4px) around the text, so the icon sits 4px closer to the edge (see [optical side padding](docs/design-decisions.md#17-optical-side-padding)).
- Icons beside a bold or heavy label are Material Symbols Rounded weight 500 (`Icon 500 / *`, `<Icon weight={500}>`): Button, Segmented control, a selected Chip and the Chip / Vertical label icon. Everywhere else they are weight 300 (`Icon / *`). Add new glyphs in both weights (see [icon weight](docs/design-decisions.md#18-icon-weight)).
- Name semantic tokens by role (`text-caution`), not by value (`text-yellow-700`).
- Semantic colours read role → intent → emphasis → inverse → state (`control-danger-subtlest-hover`). A component colour never aliases another state: a pressed fill does not point at a `-hover` token (see [states](docs/design-decisions.md#states)).
- After changing a primitive colour, re-run `describe-primitives.mjs` before building so the quoted contrast ratios stay correct.
- When a token's name, value or count changes, update the [inventory](docs/token-inventory.md) and run `npm run docs:tokens` to regenerate the [mappings](docs/token-mappings.md) in the same commit, along with any affected component spec. Each new component token group needs a spec in `components/` and an inventory row. A renamed component or semantic token also needs the Storybook component CSS that uses it updated, and `storybook/css-var` catches any that are missed.

## Storybook and the docs site

- Read the matching spec in `components/` before changing a component, and follow the [component rules](storybook/README.md#component-rules) for props, stories and MDX.
- When token naming changes in `build-tokens.mjs`, update `docs-site/scripts/generate-tokens.mjs` to match. Its output (`docs-site/data/tokens.json`, `docs-site/data/cosmos/` and `docs-site/app/tokens.css`) stays out of Git.
- Follow the [component guide](docs-site/README.md#component-guide) to add a playground and [Adding a section](docs-site/README.md#adding-a-section) for the token reference. Style the site with Cosmos variables and respect reduced motion. `docs-site/CLAUDE.md` has the rest of the site rules.

## New components in Figma

- Lay out every new component page the way the Button page is: the Docs card, then one showcase frame per set with a Grid Legend, then an examples frame. The [Figma guide](docs/figma.md) has the exact measurements. Run through that checklist before reporting a component as done.
- Put placeholder copy in variants and realistic copy only in the examples frame.
- Grid Legend labels are meant to be SF Mono Medium. Scripts cannot load it, so write them in JetBrains Mono Medium and tell the designer to switch the font.
- Bind every Grid Legend label to the `color/text-tertiary` variable, never a raw hex. Keep the row labels (the vertical legend) at least 80px apart, measured from the bottom of one label to the top of the next, and centre each row of variants on its label. Check both with a script before reporting a page as done.

## Figma Code Connect

- Every Storybook component and every `Icon / *` glyph has a Code Connect template (`*.figma.ts`, next to the component) that shows its React snippet in Figma Dev Mode. `storybook/README.md` → "Figma Code Connect" explains how Figma properties map to props.
- Keep the templates in step with the components. When a change adds, renames or removes a component prop, changes a prop default, or adds a Figma property or variant, update the matching `.figma.ts` in the same PR. A new component gets its template in the PR that adds it. Check them by running `npx figma connect parse` in `storybook/`, or `npm run check:connect` from the root.
- When glyphs are added to `storybook/src/components/Icon/paths.ts`, run `npm run connect:icons` and commit the generated templates.
- Publishing is manual and runs from `main`. After a PR that touches a template, the icon set or a component prop merges, remind the designer to republish with `cd storybook && npm run connect:publish`, running `npm run connect:icons` first if glyphs were added. The token lives in the gitignored `storybook/.env`. Put the reminder in the reply that reports the change and in its Figma follow-up list.

## Working with the designer

The person driving Claude here is a designer, not an engineer.

- Editing `tokens/tokens.json` directly is fine. Changes don't have to start in Figma.
- Explain changes in design terms: token names, old → new values, and contrast ratios by brand for any affected colour pair. Leave out build internals unless asked.
- End every token change with a short **Figma follow-up** list of the variables to add, rename, rebind or delete so the file matches the JSON. Say "None" when nothing needs doing.
- If a request would break a rule in this file, say so and propose the closest compliant option before editing.

## Branches and commits

- Branch off `main` with `feat/<topic>` for new tokens or components, `fix/<topic>` for corrections (values, contrast, descriptions) and `docs/<topic>` for README, specs or the docs site. Use a short kebab-case topic, for example `feat/toast-component-tokens`.
- Keep one change per branch and merge it through a PR.
- Commit `tokens/tokens.json` and the regenerated `dist/` together. Commit subjects are imperative sentences in sentence case that describe the outcome, for example "Add canvas-secondary and pair canvases with containers by suffix".
