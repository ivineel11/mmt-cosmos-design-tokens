# Architecture

[Cosmos](../README.md) / [Documentation](../README.md#documentation)

The build resolves `primitives` → `semantic` → `component` separately for each brand. [The brand resolver](../scripts/lib/brands.mjs) applies the selected brand overrides to the semantic values before resolving component aliases. The build compares the results and generates runtime switches only for values that differ across brands. The native outputs use the `CosmosTokens` namespace and the Android package is `com.makemytrip.cosmos.tokens`.

## Token descriptions

Every semantic token, component token and primitive colour carries a `description` alongside its `value` and `type`.

```json
{
  "control-brand": {
    "value": "{color.azure.700}",
    "type": "color",
    "description": "Solid brand fill for the highest-emphasis action — primary button default. Pair the label with text-on-brand. For a tinted brand control use control-brand-subtlest, and for a tinted brand container use surface-brand."
  }
}
```

The description helps a reader choose between similar roles. In this example, it distinguishes a solid button from a tinted control and a tinted container.

For a component, name the part and the state. Include any behaviour that a reader could miss from the name alone.

- The [Checkbox](../components/checkbox.md) minimum touch target stays fixed as the control changes size. Its label keeps its normal colour in the error state.
- The [Button](../components/button.md) icon slots bind to semantic `color.icon-*` roles. A primary button keeps its white label on hover and press.

A numeric step like `spacing.16` needs no description. The [primitive description script](../scripts/describe-primitives.mjs) documents the following cases.

- **Colour ramps** list the contrast of `text-primary` and `text-inverse` against each swatch and flag where neither passes AA for normal text. Alpha colours describe their intended use.
- **The steps the name under-specifies** — `spacing.10`, `spacing.86`, `spacing.200`, `spacing.240` and `spacing.320` and their few consumers (Radio dot, Button minimum width, Menu width range, Tooltip maximum widths), the negative steps and their `minusN` build rename, the `borderRadius.999` pill sentinel, the font weight ramp.
- **Unused primitives** are flagged as raw scale values.

After editing a primitive colour, refresh the ratios with `node scripts/describe-primitives.mjs` and commit the result.

Keep the Description field on the corresponding Figma variable in sync with the JSON.

Where a token and the Figma component disagree, the description says so rather than papering over it — `button/gap-sm` is applied at every size despite its suffix, `button/min-height-md` and `-sm` sit below the WCAG 2.5.8 target, and `radio/state-layer-opacity-focus` is an accepted 1.4.11 deviation. Each points at the component spec in `components/` that records the anomaly.

The `mmt/description/comment` transform writes descriptions above custom properties in `dist/web/tokens.css`. The [other platform outputs](#adding-descriptions-to-other-platforms) omit descriptions.

```css
  /** Default text colour — body copy, headings, and any content carrying the main message. */
  --color-text-primary: #0A0A0A;
```

Composite typography tokens expand into four custom properties that all inherit one description, so the comment is emitted once, above the first of the four. Shadows are not expanded on web, so each carries its own comment.

### Adding descriptions to other platforms

- **Android** — add `"mmt/description/comment"` to the `android` transform list. Style Dictionary's Compose template already renders `token.comment` as KDoc.
- **iOS** — needs more than a transform: the stock `ios-swift/enum.swift` template emits no comments, so it would take a custom format.
- **`tokens.ts`** — built with `minify: true`, which reduces each token to its bare value. Carrying descriptions means either dropping `minify` (changing the shape consumers import) or emitting a separate metadata file.

## Build pipeline internals

`build-tokens.mjs` configures Style Dictionary with the following processing stages:

| Stage | Name | What it does |
|-------|------|--------------|
| Preprocessor | `mmt/validate-opacity` | Rejects an opacity value outside 0–1, a literal opacity outside the primitive tier, and any drift between the `opacityScale` ramp and its semantic mirrors. Runs **before** `tokens-studio`, the only point at which the three tiers are still distinguishable. The rules live in `scripts/lib/opacity.mjs`, shared with the linter's `tokens/opacity` rule |
| Preprocessor | `tokens-studio` | Hoists the `primitives`, `semantic`, and `component` sets to the dictionary root so cross-set references like `{fontSize.16}` and `{color.control-brand}` resolve |
| Preprocessor | `mmt/rename-negative` | Renames keys like `spacing.-12` → `spacing.minus12` (and `shadowOffset.-4`) to avoid collisions after camelCase/kebab-case conversion, and rewrites `{…-4}` references to match |
| Preprocessor | `mmt/resolve-gradient-colors` | Inlines `{color.azure.700}` references inside `linear-gradient(...)` strings before platform transforms run |
| Preprocessor | `mmt/comment-anchor` | Marks the first property of an expanded composite to carry its description |
| Expand | `typesMap: true` | Splits typography into family, weight, size and line height. Native builds also split each shadow layer into offsets, blur and colour. Web keeps a single `box-shadow` value. |
| Transform | `mmt/fontWeight/number` | Normalizes font weight values to numbers for platform outputs |
| Transform | `mmt/dimension/unitless` (iOS) | Strips `px` suffix for CGFloat-compatible numbers |
| Transform | `mmt/dimension/compose` (Android) | Converts `px` → `sp` for text metrics, `dp` for layout |
| Transform | `mmt/opacity/ios` (iOS) | Gives integral opacities one decimal place, so `0` and `1` land as `Double` rather than `Int` and typecheck at `.opacity(_:)` |
| Transform | `mmt/opacity/compose` (Android) | Opacity → Compose `Float` literal (`0.32f`), which is what `Modifier.alpha()` and `Color.copy(alpha =)` take |
| Transform | `mmt/duration/ios`, `mmt/duration/compose`, `mmt/duration/js` | Durations: `150ms` → `TimeInterval(0.15)` on iOS, `150` (whole ms) on Android and in `tokens.ts`. CSS keeps `150ms` |
| Transform | `cubicBezier/css`, `mmt/cubicBezier/ios`, `mmt/cubicBezier/compose` | Curves: `[0.23, 1, 0.32, 1]` → `cubic-bezier(…)` on web, `CosmosEasing(x1:y1:x2:y2:)` on iOS, `CubicBezierEasing(…)` on Android |
| Transform | `mmt/spring/css`, `mmt/spring/js`, `mmt/spring/ios`, `mmt/spring/compose` | Springs: `{ duration, bounce }` → a `<settle time> linear(…)` curve on web, a `{ type: "spring", stiffness, damping, mass }` object in `tokens.ts`, `Animation.spring(response:dampingFraction:)` on iOS and `CosmosSpring(dampingRatio, stiffness)` on Android (see [Motion tokens](design-decisions.md#16-motion-tokens)) |
| Transform | `mmt/number/ios`, `mmt/number/compose` | Plain numbers (the bounce scale) → `Double(…)` and `…f` |
| Transform | `mmt/string/quote` (iOS/Android) | Wraps font family strings as native string literals |
| Transform | `mmt/color/ios` (iOS) | Hex colors → `Color(red:green:blue:)` (or sRGB + opacity for `#RRGGBBAA`) |
| Transform | `mmt/color/ios-gradient` (iOS) | CSS `linear-gradient(...)` → SwiftUI `LinearGradient(gradient:startPoint:endPoint:)` |
| Transform | `mmt/color/android` (Android) | Hex colors → Compose `Color(0xAARRGGBB)` |
| Format | `mmt/ios-line-height-modifier` | Generates the SwiftUI [line height modifier](platform-usage.md#line-height) for total line-box heights. |
| Transform | `mmt/color/android-gradient` (Android) | CSS `linear-gradient(...)` → Compose `Brush.linearGradient(...)` |

**Platform outputs:**

| Platform key | Transforms | Format | Output |
|--------------|------------|--------|--------|
| `web-css` | kebab-case names and `[data-brand]` overrides | `mmt/css/variables-brands` | `dist/web/tokens.css` |
| `web-js` | nested token paths and camelCase brand keys | `javascript/esm`, `mmt/js/brands` | `dist/web/tokens.ts`, `brands.ts` |
| `ios` | unitless dimensions, `Double` opacities, `TimeInterval` durations, quoted strings, native `Color` / `LinearGradient` / `Animation` | `ios-swift/enum.swift` | `dist/ios/CosmosTokens.swift`, `CosmosBrand.swift`, `LineHeight.swift`, `Motion.swift`, `Typography.swift` |
| `android` | compose units, `Float` opacities, `Int` ms durations, quoted strings, native `Color` / `Brush` / `CubicBezierEasing` | `compose/object` | `dist/android/CosmosTokens.kt`, `CosmosBrand.kt`, `CosmosMotion.kt`, `CosmosTypography.kt` |

### Native color transforms (iOS & Android)

Web outputs keep token colors as hex strings (or CSS `linear-gradient(...)` if a gradient token is present). iOS and Android get **compile-ready native types** so engineers do not wrap hex values manually.

| Input (resolved token value) | iOS output | Android output |
|------------------------------|------------|----------------|
| `#0088FF` | `Color(red: 0, green: 0.533333, blue: 1)` | `Color(0xFF0088FF)` |
| `#RRGGBBAA` (8-digit hex) | `Color(.sRGB, red: …, green: …, blue: …, opacity: …)` | `Color(0xAARRGGBB)` |
| `linear-gradient(90deg, #FFD230 0%, …)` | `LinearGradient(gradient: Gradient(stops: […]), startPoint: …, endPoint: …)` | `Brush.linearGradient(0f to Color(…), …, start = Offset(…), end = Offset(…))` |

**Affected tokens** include all 1202 color tokens (172 primitive, 294 semantic roles and 736 component tokens). The primitives include 166 palette steps, `alpha.transparent` and five shadow alphas. All colours are solid. Gradient transforms stay wired for future use.
