# Button state layers

**Under test in Storybook and Figma.** Open [Button → Under test → State layers](http://localhost:6006/?path=/story/components-button--state-layers) with Storybook running. Hover or hold a live button next to the fixed samples. Try Primary and Tertiary in each brand before switching to Inverse. The [shared Button](../components/button.md), token exports and main Figma library still use the current palette.

The [experimental branch](https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/branch/8KqtmyPgo21V6WG9BXFnIP/Cosmos-Design-Tokens--Experimental-?node-id=3666-57) shows all three brands side by side. The 96 Hover and Pressed variants use two Figma-only variables, **button/state-layer-opacity-hover** and **button/state-layer-opacity-pressed**. The latter references **opacity/14** so other components keep the standard 10% press. In Figma, the extra label, icon and stroke paints use two identical variable-bound gradient stops to preserve independent paint opacity. If you change the layer percentages, match those paint opacities on light, default-intent Secondary, Tertiary and Text.

The comparison removes the shared web Button’s downward half-pixel shift on Small labels across all rows. This keeps the 16px line box centred within the 32px button. Medium and Large keep their usual alignment.

**Adjust the pilot.** Hover starts at 8% and press at 14%. Each slider runs from 0% to 100% in one-point steps. The swatches, live button and ratios respond as you drag. Reset restores the starting percentages. The two reference rows stay fixed. To compare with the first pilot, set press to 10%, the value of `opacity.state-layer-pressed`.

**Recommendation.** Keep the experiment on Button. Raising press from 10% to 14% improves white text on the MakeMyTrip Primary from 4.20:1 to 4.52:1. Stronger fills reduce contrast on destructive Tertiary. On white, 14% gives 4.53:1 and 15% gives 4.46:1. That makes 14% the highest whole percentage that clears the Cosmos minimum across the tested cases.

## What the linked kit actually does

The [Buttons page](https://www.figma.com/design/AORPFglQRWjRCgbnrkl5vi/Material-3-Design-Kit--Community-?node-id=55141-14168) has five ordinary button sets with 250 variants in total, spanning five sizes, two shapes and five states. All 50 hover variants and all 50 press variants use an **8%** fill. In every case the `State-layer` frame covers the clipped `Content` frame. The fill sits behind the glyph and label. Changing the opacity of the whole frame would fade the glyph and label too.

For example, compare the Small Round Filled button at [rest](https://www.figma.com/design/AORPFglQRWjRCgbnrkl5vi/?node-id=57994-2324), on [hover](https://www.figma.com/design/AORPFglQRWjRCgbnrkl5vi/?node-id=58651-12289), during [press](https://www.figma.com/design/AORPFglQRWjRCgbnrkl5vi/?node-id=58651-12529) and on [focus](https://www.figma.com/design/AORPFglQRWjRCgbnrkl5vi/?node-id=58651-12409).

- The 95 × 48 target contains a 95 × 40 painted button. Its `Schemes/Primary` base stays purple. Hover and press add `State Layers/On Primary/Opacity-08` under fully opaque white content.
- Press changes the radius from 100 to 8. Across all five sets the pressed radius depends on size. XSmall and Small use 8, Medium uses 12, Large and XLarge use 16. Both shapes converge on press.
- Focus uses 10%. Two XLarge Outlined variants put this fill on [Content](https://www.figma.com/design/AORPFglQRWjRCgbnrkl5vi/?node-id=58650-10472) instead of the inner frame. [Disabled](https://www.figma.com/design/AORPFglQRWjRCgbnrkl5vi/?node-id=58651-12649) uses separate on-surface styling.

## The Cosmos comparison

The [story](../storybook/src/components/Button/ButtonStateLayers.tsx) renders the real Button in three rows. All three keep the Cosmos dimensions, corners, keyboard focus ring and disabled tokens. This isolates colour from the kit's shape feedback and the runtime ripple.

| Treatment | Hover | Press | Colour source |
|---|---|---|---|
| Current palette | `button/*-hover` | `button/*-pressed` | Existing fill, foreground, outline and inverse tint roles |
| Material kit | 8% | 8% | Resting icon colour, or the resting label colour without an icon |
| Cosmos pilot | Adjustable from `opacity.state-layer-hover` (8%) | Adjustable from 14%, local to this experiment | Dark neutral on Primary, resting foreground elsewhere |

The [pilot CSS](../storybook/src/components/Button/ButtonStateLayers.module.css) paints a single layer over `button/bg-*-default` and below the stroke and content. Press replaces hover. On Inverse Tertiary the existing resting tint stays underneath. On transparent buttons the canvas shows through. The inverse icon and label have different colours, so removing the icon also changes the tint.

Primary uses `color.control-inverse` to darken the resting fill under white text. On light, non-destructive Secondary, Tertiary and Text, the same opacity also mixes the resting label and icon towards `color.text-primary` and `color.icon-primary`. The Secondary stroke mixes towards `color.border-inverse`. This additional foreground adjustment is specific to the pilot. It avoids the [known loss of contrast on tinted controls](button-label-state-tokens.md) without picking separate palette steps.

### Results by brand

Each cell shows the blended fill and label contrast for the default intent on white. Read **current → kit → pilot at 8% hover and 14% press**. Primary keeps the white label and the same fill on Inverse.

| Brand | `button/bg-primary-hover` | `button/bg-primary-pressed` |
|---|---|---|
| MakeMyTrip | #0868C5 5.53:1 → #1492FF 3.18:1 → #017EEB 4.04:1 | #0D589B 7.27:1 → #1492FF 3.18:1 → #0176DD 4.52:1 |
| myBiz | #FE2B11 3.77:1 → #FF583A 3.13:1 → #EB4427 3.89:1 | #EF1107 4.41:1 → #FF583A 3.13:1 → #DD4025 4.34:1 |
| Goibibo | #CC4102 4.85:1 → #F56614 3.09:1 → #E15301 3.86:1 | #A1340B 6.97:1 → #F56614 3.09:1 → #D34E01 4.32:1 |

Tertiary has the smallest margin because its resting fill is already tinted. Here are the label-to-fill ratios for `button/label-tertiary-*` against `button/bg-tertiary-*`.

| Brand | Hover | Press |
|---|---|---|
| MakeMyTrip | 4.77:1 → 3.01:1 → 3.47:1 | 5.60:1 → 3.01:1 → 3.61:1 |
| myBiz | 3.54:1 → **2.78:1** → 3.22:1 | 3.78:1 → **2.78:1** → 3.35:1 |
| Goibibo | 6.07:1 → **2.86:1** → 3.30:1 | 6.65:1 → **2.86:1** → 3.45:1 |

The review covered 192 cases per treatment, combining three brands, four hierarchies, two intents, two surfaces, icon on or off and two interactions. The backgrounds were `color.canvas` and `color.surface-inverse`. Photos, navy and other backgrounds need separate checks.

- The kit falls below the [Cosmos brand minimum](../docs/design-decisions.md#15-azure-contrast-exception-31-following-apple) in eight cases. At the starting percentages the pilot clears 3:1 for brand labels and icons, and 4.5:1 for destructive labels. Its lowest destructive label contrast is 4.53:1.
- The [WCAG AA minimum for normal text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) is 4.5:1. The current palette falls below it in 18 cases, the first pilot in 60 and the 14% press pilot in 56. The four improvements are MakeMyTrip Primary pressed on both surfaces, with and without an icon.
- Ratios use the [repository contrast calculation](../scripts/lib/color.mjs) and round down to two decimals. Renderers may differ by a channel step when compositing translucent fills.

## Material 3 reference

Keep the resting container. Paint **one translucent layer** above it and below the icon and label. Use the enabled icon colour, or the label colour when there is no icon. Change the opacity of that layer alone. A white foreground therefore lightens the fill on interaction. [Material 3 state layers](https://m3.material.io/foundations/interaction/states/state-layers)

The [Button spec](https://m3.material.io/components/buttons/specs) gives these roles for ordinary, non-toggle buttons. On transparent buttons the layer blends with the surface behind the button.

| Button | Resting fill | Icon, label and state layer |
|---|---|---|
| Filled | `primary` | `on-primary` |
| Tonal | `secondary-container` | `on-secondary-container` |
| Elevated | `surface-container-low` | `primary` |
| Outlined | Transparent, with an `outline-variant` stroke | `on-surface-variant` |
| Text | Transparent | `primary` |

**Hover and press can coincide, but their opacities do not add in the design model.** A static pressed example shows a single 10% layer. Material describes a fade on hover and a ripple on press. Keyboard focus has a visible ring, and a disabled button receives no interaction layer. [Applying states](https://m3.material.io/foundations/interaction/states/applying-states) · [State layer values](https://m3.material.io/foundations/interaction/states/state-layers)

### Platform differences

| Source | Hover | Press | Focus |
|---|---|---|---|
| [Material 3 guidance](https://m3.material.io/foundations/interaction/states/state-layers) | 8% | 10% | 10% layer token |
| [Compose Material 3 state tokens, v0.210](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/StateTokens.kt) | 8% | 10% | 10% layer token |
| [Material Web state tokens, v0.192](https://github.com/material-components/material-web/blob/main/tokens/versions/v0_192/_md-sys-state.scss) | 8% | 12% | 12% layer token, unused by [Filled Button](https://github.com/material-components/material-web/blob/main/tokens/_md-comp-filled-button.scss#L66-L73) |

**Material Web** clips the ripple to the button shape and paints the content above it. A mouse press can animate over a hover tint because the implementation tracks hover and press independently and paints them with separate pseudo-elements. The button renders a separate focus ring and disables the ripple for both disabled and soft-disabled buttons. [Button styles](https://github.com/material-components/material-web/blob/main/button/internal/_shared.scss) · [Button rendering](https://github.com/material-components/material-web/blob/main/button/internal/button.ts#L95-L110) · [Ripple styles](https://github.com/material-components/material-web/blob/main/ripple/internal/_ripple.scss#L42-L86) · [Ripple events](https://github.com/material-components/material-web/blob/main/ripple/internal/ripple.ts)

The [Web Filled Button](https://github.com/material-components/material-web/blob/main/tokens/versions/v0_192/_md-comp-filled-button.scss) uses `on-primary` for both layers. The [Web Outlined Button](https://github.com/material-components/material-web/blob/main/tokens/versions/v0_192/_md-comp-outlined-button.scss) differs from the current spec. Its label, icon and layers use `primary`, with the `outline` stroke unchanged on hover and press.

**Jetpack Compose** defaults to the local content colour. Its [Material 3 ripple](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Ripple.kt) animates a press from the touch point when bounded. It supports a fixed hover layer and either a focus layer or an inset focus ring.
