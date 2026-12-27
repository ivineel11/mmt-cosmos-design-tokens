# MakeMyTrip Cosmos Design Tokens

Cosmos defines the colours, typography, spacing, motion and component styles shared by **MakeMyTrip**, **myBiz** and **Goibibo**. One [token file](tokens/tokens.json) supplies web, SwiftUI and Jetpack Compose apps.

**Designers and design leads** can [open Cosmos in Figma](https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/Cosmos), [try the components](https://mmt-cosmos.vercel.app/cosmos#Components) and [compare tokens across brands](https://mmt-cosmos.vercel.app/cosmos#TokenExplorer). Open [Storybook](https://ivineel11.github.io/mmt-cosmos-design-tokens/) for React props, interaction comparisons and the full variant galleries.

[Quick start](#quick-start) · [Workflow](#end-to-end-workflow) · [Usage examples](#usage-examples) · [Token inventory](docs/token-inventory.md) · [Documentation](#documentation)

## Quick start

### Use Cosmos in an app

1. Pick a [published release](https://github.com/ivineel11/mmt-cosmos-design-tokens/releases) and read its migration notes.
2. Download the platform ZIP and `SHA256SUMS.txt` from the same release. [Verify the checksum and replace the generated folder](RELEASING.md#upgrade-an-app), including the helpers.
3. [Load the fonts](docs/design-decisions.md#5-one-typeface-per-brand-lato-rubik-for-goibibo) for the brands you support. Try the [examples](#usage-examples) and check the affected screens for each brand.

### Work on Cosmos

Use Git and Node.js 26. From the repository root, install the three projects and start both development servers.

```sh
npm run setup
npm run dev
```

| Local tool | What to use it for |
| --- | --- |
| [Cosmos guide](http://localhost:3000/cosmos) | Explore foundations and try components. |
| [Token Explorer](http://localhost:3000/cosmos#TokenExplorer) | Follow aliases, compare brands and copy platform identifiers. |
| [Storybook](http://localhost:6006) | Inspect variants, interaction states and component props. |

Restart `npm run dev` after editing tokens. It rebuilds the platform files and prepares the shared documentation data. Stop both servers with Ctrl+C.

For a platform build alone, run `npm ci` followed by `npm run build:tokens`. See [Contributing](CONTRIBUTING.md) for individual servers, environment checks and browser setup.

## End-to-end workflow

Edit [`tokens/tokens.json`](tokens/tokens.json) directly in [Tokens Studio](https://tokens.studio/) format. A Figma export is optional. The [build script](build-tokens.mjs) uses [Style Dictionary](https://styledictionary.com/) to resolve each brand.

```mermaid
flowchart TD
  A["tokens/tokens.json"] -->|npm run build:tokens| B["Resolve each brand"]
  B --> C["dist/web · CSS and TypeScript"]
  B --> D["dist/ios · SwiftUI"]
  B --> E["dist/android · Jetpack Compose"]
  A --> F["Shared documentation generator"]
  C -->|tokens.css| F
  F --> G["Cosmos guide and Token Explorer"]
  F --> H["Storybook"]
```

### 1. Choose the role

Check the [design decisions](docs/design-decisions.md), [inventory](docs/token-inventory.md) and existing consumers. For a component, start with its [spec](components/).

Before adding a semantic role, check [retired tokens](#retired-tokens).

### 2. Edit the source and its consumers

Follow the [token architecture](#token-architecture). Give every semantic and component token a [description](docs/architecture.md#token-descriptions) explaining when to use it and when to choose the closest alternative. Avoid apostrophes because Figma escapes them.

Update affected inventory rows, component specs and CSS references together. For naming changes, keep the [documentation generator](docs-site/scripts/generate-tokens.mjs) in sync with the build.

### 3. Build and verify

If you changed primitive colours, run `node scripts/describe-primitives.mjs` first to refresh the contrast ratios. Then run these commands from the root.

```sh
npm run docs:tokens
npm run build:tokens
git diff -- docs/ dist/
npm run tokens:report
npm run check
```

Review the [mappings](docs/token-mappings.md) and generated files for each platform. The [token safety report](#token-safety) shows which aliases, components and brands changed. Use `npm run tokens:diff` for the raw JSON changes.

### 4. Check the result in context

- **Component changes** — Run `npm run test:components` to build Storybook and [compare screenshots across all three brands](CONTRIBUTING.md#component-screenshots).
- **Site or shared component changes** — After [setting up browsers](CONTRIBUTING.md#before-opening-a-pull-request), stop the development servers and run `npm run check:all`. It includes component comparisons, the static site build and the [website tests](docs-site/README.md#pull-request-checks).
- **New components or changes to props, defaults or Figma variants** — Update the [Code Connect templates](storybook/README.md#figma-code-connect) and affected [Figma contracts](scripts/figma/components.json). For new glyphs, run `npm run connect:icons --prefix storybook`. Validate with `npm run check:connect`.

### 5. Review and ship

Commit the source, updated documentation and regenerated `dist/` files together. In the [pull request](.github/pull_request_template.md), include old and new values, contrast ratios by affected brand, migration steps and any Figma follow-up.

Check [Lint](.github/workflows/lint.yml), [Storybook](.github/workflows/storybook.yml) and [Cosmos](.github/workflows/cosmos.yml) on every PR. Review [Token safety](#token-safety) when it runs.

After merge, Storybook deploys from `main` to GitHub Pages. The designer [publishes changed Code Connect templates](storybook/README.md#figma-code-connect) manually from `main`. Apps receive updated tokens through a separate [release](#token-releases).

## Token architecture

The system has three tiers. Brand sets override selected semantic values before component aliases resolve. Preserve this order in `$metadata.tokenSetOrder`.

| Token set | Purpose | Primary Button example |
| --- | --- | --- |
| `primitives` | Store raw colours, font families, sizes and other values. | `color.azure.700` holds `#0088FF`. |
| `semantic` | Name the role and alias a primitive. | `color.control-brand` points to `{color.azure.700}`. |
| `brands/mybiz`, `brands/goibibo` | Override existing semantic colours, font families or weights with primitive aliases. Descriptions are inherited. | myBiz points the same role to `{color.pomegranate.400}`. |
| `component` | Bind a component property and state to a semantic role. | `button.bg-primary-default` points to `{color.control-brand}`. |

### Brands

MakeMyTrip comes first in `$themes`. Each additional theme enables its own override set alongside the three base sets. The build generates runtime switches for values that differ across brands.

| Brand | Primary fill | Typeface | Regular / bold / heavy |
| --- | --- | --- | --- |
| MakeMyTrip | `azure.700` | Lato | 400 / 700 / 800 |
| myBiz | `pomegranate.400` | Lato | 400 / 700 / 800 |
| Goibibo | `thunderbird.600` | Rubik | 400 / 600 / 700 |

To change the primary fill for myBiz alone, edit its semantic override. Every control that uses that role follows automatically. See [brand decisions](docs/design-decisions.md#14-brands-makemytrip-mybiz-and-goibibo) and [runtime switching](docs/platform-usage.md#brands).

## Token inventory

Use the [inventory](docs/token-inventory.md) to look up a role, its intended use and the corresponding component spec. The [Token Explorer](http://localhost:3000/cosmos#TokenExplorer) shows every reference and platform name when the local site is running.

### Primitive → Semantic mappings

The [mapping tables](docs/token-mappings.md) show which primitives supply each semantic role. For example, [spacing](docs/token-mappings.md#space-mappings) maps `space.md` to `spacing.16`. A layout uses `var(--space-md)` so it follows the role if the scale changes.

### Retired tokens

Unused roles and their brand overrides live in [retired.json](tokens/retired.json), outside the build. To bring a matching role back, follow the [restoration checklist](docs/token-inventory.md#retired-tokens). Restore its paired text and icon states together and check contrast in all three brands.

## Platform outputs

The build writes the following tracked files. Make changes in the source or [build pipeline](docs/architecture.md#build-pipeline-internals) and regenerate them.

| Platform | Generated files |
| --- | --- |
| [Web](dist/web/) | `tokens.css`, `tokens.ts`, `brands.ts`, `deprecated.css`, `deprecated.ts` |
| [iOS](dist/ios/) | `CosmosTokens.swift`, `CosmosBrand.swift`, `LineHeight.swift`, `Motion.swift`, `Typography.swift`, `CosmosDeprecated.swift` |
| [Android](dist/android/) | `CosmosTokens.kt`, `CosmosBrand.kt`, `CosmosMotion.kt`, `CosmosTypography.kt`, `CosmosDeprecated.kt` |

The deprecated files keep the previous semantic colour names working while an app moves to the new ones (see [Old colour names](docs/platform-usage.md#old-colour-names)).

## Usage examples

These examples assume the generated files are under `dist/`. Use semantic roles in product code and component tokens inside shared components.

### Web (CSS)

Import the CSS once. Set `data-brand="mybiz"` or `data-brand="goibibo"` on a container to switch its subtree.

```css
@import "./dist/web/tokens.css";

.primary-action {
  background: var(--color-control-brand);
  color: var(--color-text-on-brand);
  border-radius: var(--radius-sm);
}
```

### Web (JavaScript / TypeScript)

The TypeScript default export preserves nested groups. The brand export uses flat keys for values that vary by brand.

```ts
import tokens from "./dist/web/tokens.ts";
import { brands } from "./dist/web/brands.ts";

const text = tokens.color["text-primary"];
const fill = brands.mybiz.tokens.colorControlBrand;
```

### iOS (SwiftUI)

Read brand-dependent values from the SwiftUI environment.

```swift
struct BookingAction: View {
  @Environment(\.cosmosBrand) private var brand

  var body: some View {
    Text("Book")
      .foregroundStyle(CosmosTokens.colorTextOnBrand)
      .padding(CosmosTokens.spaceMd)
      .background(brand.colorControlBrand)
  }
}
```

### Android (Compose)

Use `LocalCosmosBrand` for the current brand. The generated package is `com.makemytrip.cosmos.tokens`.

```kotlin
Text(
    text = "Book",
    color = CosmosTokens.colorTextOnBrand,
    modifier = Modifier.background(LocalCosmosBrand.current.colorControlBrand)
)
```

See [platform usage](docs/platform-usage.md) for SwiftUI line height, opacity, shadows, motion, brand selection and Android constructor migration.

## Major design decisions

The [design guide](docs/design-decisions.md) explains the reasoning behind these rules and records exceptions for individual components.

### Core design principles

- Choose roles by intent. Use [surfaces](docs/design-decisions.md#surface-or-control) for containers and control tokens for controls, marks and interactive rows.
- Pair text and icons with the corresponding background role. Review contrast in every affected brand.
- Use complete typography styles. Composites read `typeface.default` and `weight.*` so brands can switch fonts.
- Use `space.*` for layout. When you introduce a semantic alias for a dimension, migrate components that referenced the primitive directly.
- Store [opacity](docs/design-decisions.md#11-opacity-tokens) as a decimal from 0 to 1. A value of `0.32` corresponds to 32 in Figma. Use solid neutral roles for disabled controls.
- Pair a duration with an easing curve or use a spring. Include a [reduced-motion alternative](docs/design-decisions.md#16-motion-tokens).

### Azure contrast exception

Cosmos applies a documented 3:1 floor to certain azure and brand pairings. Some combinations fall below WCAG AA for normal text. Check the [scope, restrictions and known exceptions](docs/design-decisions.md#15-azure-contrast-exception-31-following-apple) before choosing a pairing.

## Contributing and verification

`npm run check` runs environment checks, strict lint, linter tests, token and release tests, offline Code Connect checks and site unit tests. Warnings and skipped lint rules fail the check. See [Contributing](CONTRIBUTING.md) for focused runs and troubleshooting.

### Website tests

The [Cosmos workflow](.github/workflows/cosmos.yml) checks navigation, component behaviour, visual changes and accessibility on every PR. Use the [test guide](docs-site/README.md#pull-request-checks) to rerun a single check, inspect traces or review a screenshot difference.

### Figma drift

Keep shared semantic roles in the MakeMyTrip parent collection and overrides in the myBiz and Goibibo extensions. **Never push variables through Tokens Studio.** The plugin would recreate the extensions as modes.

Every PR checks Code Connect offline. The separate [read-only audit](CONTRIBUTING.md#figma-drift) compares the live Figma file with Cosmos weekly or on demand. Review sampled bindings and check other variants manually.

## Token safety

For changes to tokens, platform files, scripts or documentation covered by [Token safety](.github/workflows/token-safety.yml), open the workflow summary. Review the **token-report** artifact for affected components, resolved values, contrast and possible breaking changes.

A rename appears as a removal and an addition. Document the replacement and migration steps in the PR. See [reviewing token changes](CONTRIBUTING.md#reviewing-token-changes) for local reports and [native consumer checks](CONTRIBUTING.md#native-consumer-checks) for SwiftUI and Compose validation.

## Token releases

One version covers web, iOS and Android. Pin the same [published version](https://github.com/ivineel11/mmt-cosmos-design-tokens/releases) across apps. The [changelog](CHANGELOG.md) can include prepared releases.

Maintainers use `npm run release:plan` and `npm run release:preview` with committed changes and up-to-date tags. Follow the [release guide](RELEASING.md) to prepare a release PR, verify the bundles and publish manually from `main`.

## Documentation

| I want to… | Start here |
| --- | --- |
| Choose a role or understand an exception | [Design decisions](docs/design-decisions.md) |
| Find a token, component spec or retired role | [Token inventory](docs/token-inventory.md) · [Component specs](components/) |
| Trace a role to its primitive | [Semantic mappings](docs/token-mappings.md) |
| Understand transforms and generated files | [Architecture](docs/architecture.md) |
| Implement a token or switch brands | [Platform usage](docs/platform-usage.md) |
| Create a component page in Figma | [Figma layout and verification](docs/figma.md) |
| Extract a component specification | [uSpec guide](docs/uspec.md) |
| Change a component or its documentation | [Storybook](storybook/README.md) · [Cosmos guide](docs-site/README.md) |
| Run checks or review a change | [Contributing](CONTRIBUTING.md) · [Agent instructions](AGENTS.md) |
| Upgrade an app, publish or roll back | [Releases](RELEASING.md) · [Changelog](CHANGELOG.md) |
