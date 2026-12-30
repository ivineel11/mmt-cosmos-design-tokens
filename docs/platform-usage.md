# Platform usage

[Cosmos](../README.md) / [Documentation](../README.md#documentation)

Examples assume the files are installed under `dist/` and imports start at the project root. See [upgrading an app](../RELEASING.md#upgrade-an-app) and [font setup](design-decisions.md#5-one-typeface-per-brand-lato-rubik-for-goibibo).

[CSS](#web-css) · [TypeScript](#web-javascript--typescript) · [SwiftUI](#ios-swiftui) · [Compose](#android-compose) · [Opacity](#opacity) · [Shadow](#shadow) · [Motion](#motion) · [Brands](#brands)

## Web (CSS)

Set `data-brand` to `mmt`, `mybiz` or `goibibo` on the Cosmos container. For the default brand without a brand attribute, use `class="cosmos-typography"`. Both approaches disable standard and rare ligatures (`"liga" 0, "dlig" 0`) for text and form controls. Preserve these settings if a component overrides `font-feature-settings`.

```css
@import "./fonts/lato.css";
@import url("https://fonts.googleapis.com/css2?family=Rubik:wght@400;600;700&display=swap");
@import "./dist/web/tokens.css";

.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-md);
  color: var(--color-text-primary);
  font-size: var(--body-medium-regular-font-size);
  line-height: var(--body-medium-regular-line-height);
  font-family: var(--body-medium-regular-font-family);
  font-weight: var(--body-medium-regular-font-weight);
}

.button-brand {
  background: var(--color-control-brand);
  color: var(--color-text-on-brand);
  border-radius: var(--radius-sm);
}
```

## Web (JavaScript / TypeScript)

```ts
import tokens from "./dist/web/tokens.ts";

console.log(tokens.color["control-brand"]); // "#0088FF"
```

## iOS (SwiftUI)

Apply `cosmosTypography()` from `Typography.swift` to the resolved Lato or Rubik face in your font factory. Pass that font to SwiftUI or UIKit so common and rare ligatures stay off across all weights.

Color tokens are emitted as SwiftUI `Color` values — use them directly (no `Color(...)` wrapper). Numeric dimension tokens (font size, line height, radius, spacing) are emitted as `CGFloat`, so they drop straight into SwiftUI APIs without manual casting:

```swift
let size = CosmosTokens.bodyMediumRegularFontSize
let bodyFont = (UIFont(name: CosmosTokens.bodyMediumRegularFontFamily, size: size)
                ?? .systemFont(ofSize: size)).cosmosTypography()
Text("Hello")
  .font(Font(bodyFont))
  .foregroundColor(CosmosTokens.colorTextPrimary)

RoundedRectangle(cornerRadius: CosmosTokens.radiusMd)
  .fill(CosmosTokens.colorControlBrand)
```

### Line height

⚠️ **Do not pass a `*LineHeight` token to `.lineSpacing(_:)`.** Line-height tokens store the **total line-box height** (the same model Figma, CSS `line-height`, and Compose `lineHeight` use). SwiftUI's `.lineSpacing(_:)` is different — it only adds space *between* lines, so passing the token directly over-spaces text and makes iOS diverge from web/Android.

Use the generated `.lineHeight` modifier (`dist/ios/LineHeight.swift`) instead. It converts the total line height into the correct SwiftUI line spacing (`lineHeight − font.lineHeight`) and pads the top/bottom by half the leading so single lines and the first/last line match the web/Android box:

```swift
// Preferred: pass the exact UIFont you render with (most accurate metrics)
Text("Multi-line copy that wraps")
  .font(Font(bodyFont))
  .lineHeight(CosmosTokens.bodyMediumRegularLineHeight, for: bodyFont)

// Convenience: resolve a UIFont from token font family + size
// (falls back to the system font if the custom font isn't registered)
Text("Multi-line copy that wraps")
  .font(Font(bodyFont))
  .lineHeight(CosmosTokens.bodyMediumRegularLineHeight,
              fontName: CosmosTokens.bodyMediumRegularFontFamily,
              fontSize: CosmosTokens.bodyMediumRegularFontSize)
```

Why this exists: SwiftUI's `Font` doesn't expose line metrics, and `.lineSpacing` models *leading between lines* rather than a total line box. Web (`line-height`) and Android (Compose `lineHeight`) both interpret the token as a total box, so only iOS needs this conversion step to render identically.

## Android (Compose)

Use `CosmosTypography.fontFeatureSettings` from `CosmosTypography.kt` in your base Compose text styles for both fonts. If your theme already sets other features, retain them when adding the two ligature settings.

Color tokens are Compose `Color` values (gradient tokens would be `Brush` if any were defined — currently none):

```kotlin
Text(
  text = "Hello",
  style = LocalTextStyle.current.copy(fontFeatureSettings = CosmosTypography.fontFeatureSettings),
  fontSize = CosmosTokens.bodyMediumRegularFontSize,
  color = CosmosTokens.colorTextPrimary,
)

Box(
  modifier = Modifier.background(CosmosTokens.colorControlBrand),
)
```

---

## Opacity

Opacity tokens are always applied **to a colour token** — apart from the five shadow colours, the system ships no pre-blended alpha colours. A state layer and a scrim are both a separate element filled with a colour and rendered at an opacity, never `opacity` set on the thing itself.

```css
/* Scrim: a full-page wash behind a modal or bottom sheet. */
.modal-scrim {
  position: fixed;
  inset: 0;
  background: var(--color-surface-inverse);
  opacity: var(--opacity-scrim);
}

/* State layer: a pseudo-element behind the control, so focus never reflows the row. */
.radio__control { position: relative; }
.radio__control::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: var(--radio-state-layer-size-md);
  height: var(--radio-state-layer-size-md);
  translate: -50% -50%;
  border-radius: var(--radius-full);
  background: var(--radio-state-layer-unselected);
  opacity: var(--opacity-0);
  transition: opacity var(--duration-sm) var(--easing-state);
}
.radio__control:focus-visible::before { opacity: var(--radio-state-layer-opacity-focus); }

/* Where a separate layer isn't possible, blend rather than dimming the element. */
.inline-scrim {
  background: color-mix(
    in srgb,
    var(--color-surface-inverse) calc(var(--opacity-scrim) * 100%),
    transparent
  );
}

/* A ramp step, for one-off dimming no role token describes. */
.hero-image { opacity: var(--opacity-45); }
```

```swift
// Emitted as bare Double literals — exactly what .opacity(_:) takes, no cast needed.
Color.clear
  .background(CosmosTokens.colorSurfaceInverse)
  .opacity(CosmosTokens.opacityScrim)
  .ignoresSafeArea()

Circle()
  .fill(CosmosTokens.radioStateLayerUnselected)
  .frame(width: CosmosTokens.radioStateLayerSizeMd,
         height: CosmosTokens.radioStateLayerSizeMd)
  .opacity(CosmosTokens.radioStateLayerOpacityFocus)
```

```kotlin
// Emitted as Float literals (0.32f) — both Compose alpha APIs take Float, so there is
// no .toFloat() at the call site.
Box(
  Modifier
    .fillMaxSize()
    .background(CosmosTokens.colorSurfaceInverse.copy(alpha = CosmosTokens.opacityScrim)),
)

Box(
  Modifier
    .size(CosmosTokens.radioStateLayerSizeMd)
    .alpha(CosmosTokens.radioStateLayerOpacityFocus)
    .background(CosmosTokens.radioStateLayerUnselected, CircleShape),
)
```

## Shadow

On web a shadow is one custom property holding both layers. On iOS and Android each layer is four values, applied as two shadow modifiers, key layer first.

```css
.card { box-shadow: var(--shadow-card); }
.card:hover { box-shadow: var(--shadow-raised); }
.menu { box-shadow: var(--shadow-overlay); }
```

```swift
// SwiftUI measures shadow radius as half the CSS / Figma blur, so halve the blur.
RoundedRectangle(cornerRadius: CosmosTokens.radiusLg)
  .fill(CosmosTokens.colorSurfaceSecondary)
  .shadow(color: CosmosTokens.shadowCard1Color, radius: CosmosTokens.shadowCard1Blur / 2,
          x: CosmosTokens.shadowCard1OffsetX, y: CosmosTokens.shadowCard1OffsetY)
  .shadow(color: CosmosTokens.shadowCard2Color, radius: CosmosTokens.shadowCard2Blur / 2,
          x: CosmosTokens.shadowCard2OffsetX, y: CosmosTokens.shadowCard2OffsetY)
```

```kotlin
// Compose 1.9+ dropShadow takes the CSS blur as its radius directly.
val shape = RoundedCornerShape(CosmosTokens.radiusLg)
Box(
  Modifier
    .dropShadow(shape, Shadow(radius = CosmosTokens.shadowCard1Blur, color = CosmosTokens.shadowCard1Color,
      offset = DpOffset(CosmosTokens.shadowCard1OffsetX, CosmosTokens.shadowCard1OffsetY)))
    .dropShadow(shape, Shadow(radius = CosmosTokens.shadowCard2Blur, color = CosmosTokens.shadowCard2Color,
      offset = DpOffset(CosmosTokens.shadowCard2OffsetX, CosmosTokens.shadowCard2OffsetY)))
    .background(CosmosTokens.colorSurfaceSecondary, shape),
)
```

## Motion

A timed transition names one duration and one easing. A spring replaces both. Ship the reduced-motion variant with the animation.

```css
.menu {
  transition: opacity var(--duration-sm) var(--easing-standard),
              transform var(--duration-sm) var(--easing-standard);
}
.tab-indicator { transition: transform var(--duration-md) var(--easing-move); }
.switch-thumb { transition: transform var(--spring-snappy); } /* duration and curve in one */

@media (prefers-reduced-motion: reduce) {
  .menu { transition: opacity var(--duration-sm) var(--easing-linear); } /* keep the fade, drop the movement */
  .switch-thumb { transition: none; }
}
```

```swift
// A curve needs a duration in SwiftUI; a spring is a complete Animation.
@Environment(\.accessibilityReduceMotion) private var reduceMotion

Menu()
  .animation(CosmosTokens.easingStandard.animation(duration: CosmosTokens.durationSm), value: isOpen)
Thumb()
  .offset(x: isOn ? travel : 0)
  .animation(reduceMotion ? nil : CosmosTokens.springSnappy, value: isOn)
```

```kotlin
// Durations are Int milliseconds; a CosmosSpring becomes a spec for the type it animates.
val alpha by animateFloatAsState(
  if (open) 1f else 0f,
  tween(CosmosTokens.durationSm, easing = CosmosTokens.easingStandard),
)
val offset by animateDpAsState(if (on) travel else 0.dp, CosmosTokens.springSnappy.spec())
```

## Brands

The default brand needs no setup. To switch a part of the product to myBiz, set the brand at its root. Only the 278 brandable tokens move. Goibibo is `data-brand="goibibo"`, `.goibibo` and `CosmosBrand.Goibibo`. Everything else stays where it is.

For a secondary brand fill, use `var(--color-control-brand-secondary)` on web, `brand.colorControlBrandSecondary` on iOS or `LocalCosmosBrand.current.colorControlBrandSecondary` on Android. Pair it with `text-on-brand-secondary` and `icon-on-brand-secondary`. The fill currently matches the primary in all three brands and can change independently.

```html
<!-- Web: everything inside switches, including nested components. -->
<body data-brand="mybiz">…</body>
```

```ts
// Web, in JavaScript: brands.ts holds the brandable values per brand.
import { brands } from "./dist/web/brands.ts";
brands.mybiz.tokens.colorControlBrand; // "#FF4929"
```

```swift
// iOS: inject the brand once, read brandable tokens from the environment.
MyBizHome().environment(\.cosmosBrand, .myBiz)

struct PrimaryButton: View {
  @Environment(\.cosmosBrand) private var brand
  var body: some View {
    Text("Book").foregroundStyle(CosmosTokens.colorTextOnBrand)
      .background(brand.colorControlBrand)
  }
}
```

```kotlin
// Android: provide the brand once, read brandable tokens from LocalCosmosBrand.
CompositionLocalProvider(LocalCosmosBrand provides CosmosBrand.MyBiz) { MyBizHome() }

Box(Modifier.background(LocalCosmosBrand.current.colorControlBrand))
```

**Android migration.** Token reads such as `LocalCosmosBrand.current.colorControlBrand` and built-in instances such as `CosmosBrand.MyBiz` stay the same. The former flat data class exceeded the JVM method argument limit. If you construct, destructure or copy a custom brand, recompile against the grouped constructor. Pass each group as a named argument and prefer named properties to positional destructuring. For example, to override one colour, copy the colour group first.

The secondary palette adds 33 parameters to `CosmosBrand.ColorTokens`. If you construct that group directly, supply the secondary colours as well. Copying a built-in colour group preserves its secondary values when you change a primary colour.

```kotlin
val base = CosmosBrand.MyBiz
val custom = base.copy(
    color = base.color.copy(colorControlBrand = CosmosTokens.colorControlBrand)
)
```

`CosmosTokens` still carries the brandable tokens as MakeMyTrip constants, so existing code keeps compiling. Code that should follow the brand must read them from `brand` (iOS), `LocalCosmosBrand` (Android) or the CSS custom property (web), never from `CosmosTokens`.

## Old colour names

Colours were renamed in v1.0.0, for example `bg-fill-brand` to `control-brand`, and the `warning` intent of Badge and Snackbar to `danger`. [renamed.json](../tokens/renamed.json) lists the old and new names of 120 semantic colours and 21 Badge and Snackbar colours. Each platform has one extra file where the old names still work and return the new colour. New code should use the new names. Remove the file once your app no longer needs it.

| Platform | File | What to do |
|---|---|---|
| CSS | `deprecated.css` | Import it after `tokens.css`. The old variables follow `data-brand` too. |
| TypeScript | `deprecated.ts` | Read `deprecatedColor` in place of `tokens.color`, `deprecatedBadge` in place of `tokens.badge`, `deprecatedSnackbar` in place of `tokens.snackbar`, and `deprecatedBrandColor[id]` in place of `brands[id].tokens`. |
| iOS | `CosmosDeprecated.swift` | Add it to the target. Xcode warns on each old name and offers the new one. |
| Android | `CosmosDeprecated.kt` | Add it to the package and import `com.makemytrip.cosmos.tokens.*`. Android Studio warns on each old name and offers the new one. |

The old names are read-only. Code that builds a custom `CosmosBrand`, or calls `copy` on its colours, has to use the new names.
