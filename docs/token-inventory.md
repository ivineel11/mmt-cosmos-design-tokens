# Token Inventory

[Cosmos](../README.md) / [Documentation](../README.md#documentation)

See [mappings](token-mappings.md) for aliases. Edit the role descriptions and component rows here. Run `npm run docs:tokens` from the repository root to update the generated sections.

<!-- generated:totals -->

[Primitives](#primitive-tokens-320) · [Semantic roles](#semantic-tokens-418) · [Components](#component-tokens-1121) · [Retired tokens](#retired-tokens)

**Totals:** 320 primitive tokens · 418 semantic tokens (290 colors + 1 typeface + 4 weight + 36 typography + 10 radius + 3 stroke + 8 icon + 14 space + 29 opacity + 7 shadow + 8 duration + 5 easing + 3 spring) · 1121 component tokens (299 `button/*` + 65 `checkbox/*` + 57 `radio/*` + 82 `chip/*` + 117 `snackbar/*` + 42 `badge/*` + 45 `tab/*` + 62 `list/*` + 55 `switch/*` + 50 `segmented-control/*` + 47 `slider/*` + 68 `menu/*` + 72 `tooltip/*` + 60 `input/*`) · **1967 values on web** · **2051 on iOS and Android** · **0 gradients**

<!-- /generated:totals -->

Each typography style expands into four properties. Web keeps each shadow as one `box-shadow` value. Native builds also expand shadow layers into offsets, blur and colour. See [build internals](architecture.md#build-pipeline-internals).

## Primitive tokens (320)

### Color — 172 tokens (15 palettes, 166 steps, plus `alpha.transparent` and five shadow alphas)

Token path pattern: `color.{palette}.{step}`

<!-- generated:palettes -->

| Step | Neutral | Azure | Red | Pomegranate | Orange | Thunderbird | Amber | Yellow | Lime | Green | Blue | Indigo | Violet | Purple | Fuchsia |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `0` | #FFFFFF | — | — | — | — | — | — | — | — | — | — | — | — | — | — |
| `50` | #FAFAFA | #EDFAFF | #FEF2F2 | #FFF2ED | #FFF7ED | #FFF7EC | #FFFBEB | #FEFCE8 | #F7FEE7 | #F0FDF4 | #EFF6FF | #EEF2FF | #F5F3FF | #FAF5FF | #FDF4FF |
| `100` | #F5F5F5 | #D6F3FF | #FFE2E2 | #FFE0D4 | #FFEDD4 | #FFEDD3 | #FEF3C6 | #FEF9C2 | #ECFCCA | #DCFCE7 | #DBEAFE | #E0E7FF | #EDE9FE | #F3E8FF | #FAE8FF |
| `200` | #E5E5E5 | #B5EAFF | #FFC9C9 | #FFBCA8 | #FFD6A8 | #FFD7A5 | #FEE685 | #FFF085 | #D8F999 | #B9F8CF | #BEDBFF | #C6D2FF | #DDD6FF | #E9D4FF | #F6CFFF |
| `300` | #D4D4D4 | #83DFFF | #FFA2A2 | #FF8F71 | #FFB86A | #FFBB6D | #FFD230 | #FFDF20 | #BBF451 | #7BF1A8 | #8EC5FF | #A3B3FF | #C4B4FF | #DAB2FF | #F4A8FF |
| `400` | #A1A1A1 | #48BBFF | #FF6467 | #FF4929 | #FF8904 | #FF9332 | #FFB900 | #FDC700 | #9AE600 | #05DF72 | #51A2FF | #7C86FF | #A684FF | #C27AFF | #ED6AFF |
| `500` | #737373 | #1EB0FF | #FB2C36 | #FE2B11 | #FF6900 | #FF740A | #FE9A00 | #F0B100 | #7CCF00 | #00C950 | #2B7FFF | #615FFF | #8E51FF | #AD46FF | #E12AFB |
| `600` | #525252 | #0698FF | #E7000B | #EF1107 | #F54900 | #F45900 | #E17100 | #D08700 | #5EA500 | #00A63E | #155DFC | #4F39F6 | #7F22FE | #9810FA | #C800DE |
| `700` | #404040 | #0088FF | #C10007 | #C6080A | #CA3500 | #CC4102 | #BB4D00 | #A65F00 | #497D00 | #008236 | #1447E6 | #432DD7 | #7008E7 | #8200DB | #A800B7 |
| `800` | #262626 | #0868C5 | #9F0712 | #9D0F16 | #9F2D00 | #A1340B | #973C00 | #894B00 | #3C6300 | #016630 | #193CB8 | #372AAC | #5D0EC0 | #6E11B0 | #8A0194 |
| `900` | #171717 | #0D589B | #82181A | #7E1015 | #7E2A0C | #822D0C | #7B3306 | #733E0A | #35530E | #0D542B | #1C398E | #312C85 | #4D179A | #59168B | #721378 |
| `950` | #0A0A0A | #0E365D | #460809 | #44060B | #441306 | #461404 | #461901 | #432004 | #192E03 | #032E15 | #162456 | #1E1A4D | #2F0D68 | #3C0366 | #4B004F |

<!-- /generated:palettes -->

The `alpha` palette holds the only translucent colours. Apart from `transparent`, each step is neutral 950 at a fixed alpha, for shadow layers only:

| Token | Value | Alpha |
|-------|-------|-------|
| `color.alpha.transparent` | #FFFFFF00 | 0% |
| `color.alpha.neutral-950-4` | #0A0A0A0A | 4% |
| `color.alpha.neutral-950-6` | #0A0A0A0F | 6% |
| `color.alpha.neutral-950-8` | #0A0A0A14 | 8% |
| `color.alpha.neutral-950-12` | #0A0A0A1F | 12% |
| `color.alpha.neutral-950-16` | #0A0A0A29 | 16% |

### Font family — 2 tokens

| Token | Value |
|-------|-------|
| `fontFamily.lato` | Lato |
| `fontFamily.rubik` | Rubik |

Apps load [Lato and Rubik](design-decisions.md#5-one-typeface-per-brand-lato-rubik-for-goibibo) separately from the token files.

### Font weight — 4 tokens

| Token | Value | Notes |
|-------|-------|-------|
| `fontWeight.regular` | 400 | Lato and Rubik |
| `fontWeight.semibold` | 600 | Rubik only, Goibibo `weight.bold` |
| `fontWeight.bold` | 700 | Lato `weight.bold`, Rubik `weight.heavy` |
| `fontWeight.heavy` | 800 | Lato only, from Lato 2.0 (not on Google Fonts) |

### Font size — 18 tokens

| Token | Value |
|-------|-------|
| `fontSize.9` | 9px |
| `fontSize.10` | 10px |
| `fontSize.11` | 11px |
| `fontSize.12` | 12px |
| `fontSize.14` | 14px |
| `fontSize.16` | 16px |
| `fontSize.18` | 18px |
| `fontSize.20` | 20px |
| `fontSize.22` | 22px |
| `fontSize.24` | 24px |
| `fontSize.28` | 28px |
| `fontSize.32` | 32px |
| `fontSize.36` | 36px |
| `fontSize.40` | 40px |
| `fontSize.44` | 44px |
| `fontSize.52` | 52px |
| `fontSize.58` | 58px |
| `fontSize.64` | 64px |

> `fontSize.9` and `fontSize.10` are defined but not referenced by any semantic typography token.

### Line height — 19 tokens

| Token | Value |
|-------|-------|
| `lineHeight.12` | 12px |
| `lineHeight.16` | 16px |
| `lineHeight.18` | 18px |
| `lineHeight.20` | 20px |
| `lineHeight.22` | 22px |
| `lineHeight.24` | 24px |
| `lineHeight.26` | 26px |
| `lineHeight.28` | 28px |
| `lineHeight.30` | 30px |
| `lineHeight.32` | 32px |
| `lineHeight.36` | 36px |
| `lineHeight.40` | 40px |
| `lineHeight.44` | 44px |
| `lineHeight.52` | 52px |
| `lineHeight.56` | 56px |
| `lineHeight.64` | 64px |
| `lineHeight.72` | 72px |
| `lineHeight.80` | 80px |
| `lineHeight.92` | 92px |

### Spacing — 27 tokens

| Token | Value | Output name |
|-------|-------|-------------|
| `spacing.0` | 0px | `--spacing-0` / `spacing0` |
| `spacing.2` | 2px | `--spacing-2` / `spacing2` |
| `spacing.4` | 4px | `--spacing-4` / `spacing4` |
| `spacing.8` | 8px | `--spacing-8` / `spacing8` |
| `spacing.10` | 10px | `--spacing-10` / `spacing10` |
| `spacing.12` | 12px | `--spacing-12` / `spacing12` |
| `spacing.16` | 16px | `--spacing-16` / `spacing16` |
| `spacing.20` | 20px | `--spacing-20` / `spacing20` |
| `spacing.24` | 24px | `--spacing-24` / `spacing24` |
| `spacing.28` | 28px | `--spacing-28` / `spacing28` |
| `spacing.32` | 32px | `--spacing-32` / `spacing32` |
| `spacing.36` | 36px | `--spacing-36` / `spacing36` |
| `spacing.40` | 40px | `--spacing-40` / `spacing40` |
| `spacing.44` | 44px | `--spacing-44` / `spacing44` |
| `spacing.48` | 48px | `--spacing-48` / `spacing48` |
| `spacing.52` | 52px | `--spacing-52` / `spacing52` |
| `spacing.56` | 56px | `--spacing-56` / `spacing56` |
| `spacing.60` | 60px | `--spacing-60` / `spacing60` |
| `spacing.64` | 64px | `--spacing-64` / `spacing64` |
| `spacing.86` | 86px | `--spacing-86` / `spacing86` |
| `spacing.200` | 200px | `--spacing-200` / `spacing200` |
| `spacing.240` | 240px | `--spacing-240` / `spacing240` |
| `spacing.320` | 320px | `--spacing-320` / `spacing320` |
| `spacing.-2` | -2px | `--spacing-minus2` / `spacingMinus2` |
| `spacing.-4` | -4px | `--spacing-minus4` / `spacingMinus4` |
| `spacing.-8` | -8px | `--spacing-minus8` / `spacingMinus8` |
| `spacing.-12` | -12px | `--spacing-minus12` / `spacingMinus12` |

### Border radius — 10 tokens

| Token | Value |
|-------|-------|
| `borderRadius.0` | 0px |
| `borderRadius.2` | 2px |
| `borderRadius.4` | 4px |
| `borderRadius.8` | 8px |
| `borderRadius.12` | 12px |
| `borderRadius.16` | 16px |
| `borderRadius.24` | 24px |
| `borderRadius.32` | 32px |
| `borderRadius.40` | 40px |
| `borderRadius.999` | 999px (pill / full) |

### Icon size — 8 tokens

| Token | Value |
|-------|-------|
| `iconSize.12` | 12px |
| `iconSize.16` | 16px |
| `iconSize.20` | 20px |
| `iconSize.24` | 24px |
| `iconSize.32` | 32px |
| `iconSize.40` | 40px |
| `iconSize.48` | 48px |
| `iconSize.64` | 64px |

### Opacity scale — 24 tokens

Every 5% from 0 to 100, plus three off-grid steps carrying Material's state-layer and scrim values (`8`, `16`, `32`). Keys are percentages — the number the Figma variable holds — and values are the matching decimal, which is what CSS, SwiftUI and Compose take. Product code should use the `opacity.*` mirrors, not these.

| Token | Value | Figma |
|-------|-------|-------|
| `opacityScale.0` | 0 | 0% |
| `opacityScale.5` | 0.05 | 5% |
| `opacityScale.8` | 0.08 | 8% |
| `opacityScale.10` | 0.1 | 10% |
| `opacityScale.15` | 0.15 | 15% |
| `opacityScale.16` | 0.16 | 16% |
| `opacityScale.20` | 0.2 | 20% |
| `opacityScale.25` | 0.25 | 25% |
| `opacityScale.30` | 0.3 | 30% |
| `opacityScale.32` | 0.32 | 32% |
| `opacityScale.35` | 0.35 | 35% |
| `opacityScale.40` | 0.4 | 40% |
| `opacityScale.45` | 0.45 | 45% |
| `opacityScale.50` | 0.5 | 50% |
| `opacityScale.55` | 0.55 | 55% |
| `opacityScale.60` | 0.6 | 60% |
| `opacityScale.65` | 0.65 | 65% |
| `opacityScale.70` | 0.7 | 70% |
| `opacityScale.75` | 0.75 | 75% |
| `opacityScale.80` | 0.8 | 80% |
| `opacityScale.85` | 0.85 | 85% |
| `opacityScale.90` | 0.9 | 90% |
| `opacityScale.95` | 0.95 | 95% |
| `opacityScale.100` | 1 | 100% |

### Shadow offset — 8 tokens

The vertical (and, at `0`, horizontal) distance of a shadow layer. Consumed only through `shadow.*`. The negative steps cast a shadow upward, for `shadow.sticky-bottom`; like negative spacing they emit as `minus2` / `minus4`.

| Token | Value |
|-------|-------|
| `shadowOffset.0` | 0px |
| `shadowOffset.1` | 1px |
| `shadowOffset.2` | 2px |
| `shadowOffset.4` | 4px |
| `shadowOffset.8` | 8px |
| `shadowOffset.16` | 16px |
| `shadowOffset.-2` | -2px |
| `shadowOffset.-4` | -4px |

### Shadow blur — 8 tokens

The blur of a shadow layer, in the CSS and Figma sense. Consumed only through `shadow.*`.

| Token | Value |
|-------|-------|
| `shadowBlur.2` | 2px |
| `shadowBlur.4` | 4px |
| `shadowBlur.6` | 6px |
| `shadowBlur.8` | 8px |
| `shadowBlur.12` | 12px |
| `shadowBlur.16` | 16px |
| `shadowBlur.24` | 24px |
| `shadowBlur.48` | 48px |

### Duration scale — 9 tokens

Animation lengths in whole milliseconds. Consumed through `duration.*` and `spring.*`.

| Token | Value |
|-------|-------|
| `durationScale.0` | 0ms |
| `durationScale.100` | 100ms |
| `durationScale.150` | 150ms |
| `durationScale.200` | 200ms |
| `durationScale.250` | 250ms |
| `durationScale.300` | 300ms |
| `durationScale.400` | 400ms |
| `durationScale.500` | 500ms |
| `durationScale.800` | 800ms |

### Easing curve — 5 tokens

Cubic-bezier control points `[x1, y1, x2, y2]`, named by shape. Consumed through `easing.*`. There is no ease-in curve.

| Token | Value | Shape |
|-------|-------|-------|
| `easingCurve.linear` | 0, 0, 1, 1 | Constant speed |
| `easingCurve.ease` | 0.25, 0.1, 0.25, 1 | The CSS `ease` keyword |
| `easingCurve.out-strong` | 0.23, 1, 0.32, 1 | Fast start, long gentle settle |
| `easingCurve.in-out-strong` | 0.77, 0, 0.175, 1 | Slow at both ends, fast through the middle |
| `easingCurve.drawer` | 0.32, 0.72, 0, 1 | The iOS sheet curve |

### Bounce scale — 3 tokens

How far a spring overshoots, from 0 (none) towards 1. Keyed in hundredths, like `opacityScale`. Consumed through `spring.*`.

| Token | Value |
|-------|-------|
| `bounceScale.0` | 0 |
| `bounceScale.10` | 0.1 |
| `bounceScale.25` | 0.25 |

---

## Semantic tokens (418)

### Color — 290 tokens

The tables below cover the named roles. See [expressive colours](token-mappings.md#expressive-color-mappings) for the `exp-*` aliases.

#### Background — canvas and surface (12)

| Token | Role |
|-------|------|
| `color.bg` | White page background (canvas) |
| `color.bg-secondary` | Grey page background (canvas) |
| `color.bg-surface` | Grey container on `bg` |
| `color.bg-surface-disabled` | Disabled section or card — controls use `bg-fill-disabled-subtle` |
| `color.bg-surface-disabled-subtle` | Lighter disabled surface — a whole unavailable section or card |
| `color.bg-surface-secondary` | White container on `bg-secondary` |
| `color.bg-surface-brand` | Brand-tinted container — selected rows, callouts |
| `color.bg-surface-info` | Info surface |
| `color.bg-surface-success` | Success surface |
| `color.bg-surface-caution` | Caution surface |
| `color.bg-surface-warning` | Warning surface — error banners |
| `color.bg-surface-inverse` | Inverted (dark) container — inverse snackbars, dark tooltips, overlays, scrims |

#### Background — fill (55)

| Token | Role |
|-------|------|
| `color.bg-fill` | Default fill |
| `color.bg-fill-hover` | Default fill, hovered — neutral controls such as chips, list rows and menu items |
| `color.bg-fill-pressed-subtle` | Default fill, pressed, light — the unselected chip |
| `color.bg-fill-pressed-strong` | Default fill, pressed, strong — the chip remove button, list rows and menu items, and presses that must read on either canvas |
| `color.bg-fill-disabled-strong` | Strong disabled fill |
| `color.bg-fill-disabled` | Middle disabled fill — the disabled thumb of the Outlined Switch backup |
| `color.bg-fill-disabled-subtle` | Subtle disabled fill — disabled Buttons, Checkbox, Radio and segmented thumb, Switch tracks, the inactive Slider track |
| `color.bg-fill-disabled-subtler` | Very light disabled fill — the body of a disabled input field |
| `color.bg-fill-disabled-subtlest` | Lightest disabled fill — the disabled Chip and the icon well of a disabled List row |
| `color.bg-fill-secondary` | Secondary fill |
| `color.bg-fill-secondary-hover` | Secondary fill, hovered |
| `color.bg-fill-secondary-pressed` | Secondary fill, pressed |
| `color.bg-fill-brand` | Brand button / emphasis fill |
| `color.bg-fill-brand-hover` | Brand fill, hovered |
| `color.bg-fill-brand-pressed` | Brand fill, pressed |
| `color.bg-fill-brand-subtlest` | Lightest brand fill — tertiary Button, selected Chip, tinted segmented thumb, brand Badge, brand List icon well |
| `color.bg-fill-brand-subtlest-hover` | Lightest brand fill, hovered — and the press of brand controls that start transparent |
| `color.bg-fill-brand-subtlest-pressed` | Lightest brand fill, pressed — secondary and tertiary Button, selected Chip |
| `color.bg-fill-brand-inverse` | Brand tint on dark backgrounds, always at an opacity token — inverse Button |
| `color.bg-fill-info-strong` | Strong info fill |
| `color.bg-fill-info-strong-hover` | Strong info fill, hovered |
| `color.bg-fill-info-strong-pressed` | Strong info fill, pressed |
| `color.bg-fill-info-subtle` | Subtle info fill |
| `color.bg-fill-info-subtlest` | Lightest info fill — the Info snackbar and Info tooltip actions at rest |
| `color.bg-fill-info-subtlest-hover` | Lightest info fill, hovered — Info snackbar and Info tooltip actions |
| `color.bg-fill-info-subtlest-pressed` | Lightest info fill, pressed — Info snackbar and Info tooltip actions |
| `color.bg-fill-success-strong` | Strong success fill |
| `color.bg-fill-success-strong-hover` | Strong success fill, hovered |
| `color.bg-fill-success-strong-pressed` | Strong success fill, pressed |
| `color.bg-fill-success-subtle` | Subtle success fill |
| `color.bg-fill-success-subtlest` | Lightest success fill — the success snackbar actions at rest |
| `color.bg-fill-success-subtlest-hover` | Lightest success fill, hovered — success snackbar actions |
| `color.bg-fill-success-subtlest-pressed` | Lightest success fill, pressed — success snackbar actions |
| `color.bg-fill-caution-strong` | Strong caution fill |
| `color.bg-fill-caution-strong-hover` | Strong caution fill, hovered |
| `color.bg-fill-caution-strong-pressed` | Strong caution fill, pressed |
| `color.bg-fill-caution-subtle` | Subtle caution fill |
| `color.bg-fill-caution-subtlest` | Lightest caution fill — the caution snackbar actions at rest |
| `color.bg-fill-caution-subtlest-hover` | Lightest caution fill, hovered — caution snackbar actions |
| `color.bg-fill-caution-subtlest-pressed` | Lightest caution fill, pressed — caution snackbar actions |
| `color.bg-fill-warning-strong` | Strong warning fill |
| `color.bg-fill-warning-strong-hover` | Strong warning fill, hovered |
| `color.bg-fill-warning-strong-pressed` | Strong warning fill, pressed |
| `color.bg-fill-warning-subtle` | Subtle warning fill |
| `color.bg-fill-warning-subtlest` | Lightest error fill — destructive tertiary Button, the body of an input field in the error state |
| `color.bg-fill-warning-subtlest-hover` | Lightest error fill, hovered — destructive Buttons, error Checkbox and Radio |
| `color.bg-fill-warning-subtlest-pressed` | Lightest error fill, pressed — destructive secondary and tertiary Button |
| `color.bg-fill-warning-inverse` | Destructive tint on dark backgrounds, always at an opacity token — inverse Button |
| `color.bg-fill-inverse` | Inverted (dark) fill — badges, the slider value label, dark controls |
| `color.bg-fill-inverse-hover` | Inverted fill, hovered |
| `color.bg-fill-inverse-pressed` | Inverted fill, pressed |
| `color.bg-fill-inverse-disabled` | Disabled control fill on dark backgrounds — inverse Button |
| `color.bg-fill-neutral-strong` | Solid grey fill — the off Switch track |
| `color.bg-fill-neutral-strong-hover` | Solid grey fill, hovered |
| `color.bg-fill-neutral-strong-pressed` | Solid grey fill, pressed |

#### Text (46)

| Token | Role |
|-------|------|
| `color.text-primary` | Primary body text |
| `color.text-secondary` | Secondary text |
| `color.text-tertiary` | Tertiary / hint text |
| `color.text-placeholder` | Placeholder text in an empty input |
| `color.text-disabled` | Disabled text |
| `color.text-inverse` | Text on dark backgrounds |
| `color.text-inverse-secondary` | Supporting text on dark backgrounds |
| `color.text-inverse-disabled` | Disabled inverse text |
| `color.text-link` | Hyperlink text |
| `color.text-link-hover` | Hyperlink text, hovered |
| `color.text-link-pressed` | Hyperlink text, pressed |
| `color.text-link-inverse` | Hyperlink text on dark backgrounds |
| `color.text-brand` | Brand-colored text |
| `color.text-brand-hover` | Brand text, hovered |
| `color.text-brand-pressed` | Brand text, pressed |
| `color.text-brand-on-bg-fill` | Text on brand fill |
| `color.text-brand-on-bg-fill-subtlest-hover` | Text on a hovered tinted brand control |
| `color.text-brand-on-bg-fill-subtlest-pressed` | Text on a pressed tinted brand control |
| `color.text-brand-inverse` | Brand text on dark backgrounds — inverse Button labels |
| `color.text-brand-inverse-hover` | Brand text on dark backgrounds, hovered |
| `color.text-brand-inverse-pressed` | Brand text on dark backgrounds, pressed |
| `color.text-info` | Info status text |
| `color.text-info-on-bg-fill-strong` | Text on strong info fill |
| `color.text-info-on-bg-fill-subtle` | Text on subtle info fill |
| `color.text-info-on-bg-fill-subtlest-hover` | Text on a hovered tinted info control |
| `color.text-info-on-bg-fill-subtlest-pressed` | Text on a pressed tinted info control |
| `color.text-success` | Success status text |
| `color.text-success-on-bg-fill-strong` | Text on strong success fill |
| `color.text-success-on-bg-fill-subtle` | Text on subtle success fill |
| `color.text-success-on-bg-fill-subtlest-hover` | Text on a hovered tinted success control |
| `color.text-success-on-bg-fill-subtlest-pressed` | Text on a pressed tinted success control |
| `color.text-caution` | Caution status text |
| `color.text-caution-on-bg-fill-strong` | Text on strong caution fill |
| `color.text-caution-on-bg-fill-subtle` | Text on subtle caution fill |
| `color.text-caution-on-bg-fill-subtlest-hover` | Text on a hovered tinted caution control |
| `color.text-caution-on-bg-fill-subtlest-pressed` | Text on a pressed tinted caution control |
| `color.text-warning` | Warning status text |
| `color.text-warning-hover` | Warning text, hovered |
| `color.text-warning-pressed` | Warning text, pressed |
| `color.text-warning-on-bg-fill-strong` | Text on strong warning fill |
| `color.text-warning-on-bg-fill-subtle` | Text on subtle warning fill |
| `color.text-warning-on-bg-fill-subtlest-hover` | Text on a hovered tinted destructive control |
| `color.text-warning-on-bg-fill-subtlest-pressed` | Text on a pressed tinted destructive control |
| `color.text-warning-inverse` | Destructive text on dark backgrounds — inverse Button labels |
| `color.text-warning-inverse-hover` | Destructive text on dark backgrounds, hovered |
| `color.text-warning-inverse-pressed` | Destructive text on dark backgrounds, pressed |

#### Border (27)

| Token | Role |
|-------|------|
| `color.border` | Default border |
| `color.border-hover` | Default border, hovered — input outlines |
| `color.border-secondary` | Secondary border |
| `color.border-strong` | High-contrast neutral border |
| `color.border-disabled-strong` | Strong disabled border |
| `color.border-disabled-subtle` | Subtle disabled border — disabled chip and outlined switch |
| `color.border-disabled-subtlest` | Lightest disabled border — the disabled input field, merging into its body |
| `color.border-focus` | Focus ring |
| `color.border-brand` | Brand border |
| `color.border-brand-hover` | Brand border, hovered |
| `color.border-brand-pressed` | Brand border, pressed |
| `color.border-info` | Info border |
| `color.border-success` | Success border |
| `color.border-success-strong` | Strong success border — validated input outline |
| `color.border-caution` | Caution border |
| `color.border-warning` | Warning border |
| `color.border-warning-strong` | Strong warning border — destructive outline |
| `color.border-warning-strong-hover` | Strong warning border, hovered |
| `color.border-warning-strong-pressed` | Strong warning border, pressed |
| `color.border-brand-inverse` | Brand outline on dark backgrounds — inverse Button outline and focus ring |
| `color.border-brand-inverse-hover` | Brand outline on dark backgrounds, hovered |
| `color.border-brand-inverse-pressed` | Brand outline on dark backgrounds, pressed |
| `color.border-warning-inverse` | Destructive outline on dark backgrounds |
| `color.border-warning-inverse-hover` | Destructive outline on dark backgrounds, hovered |
| `color.border-warning-inverse-pressed` | Destructive outline on dark backgrounds, pressed |
| `color.border-inverse` | Divider or outline on dark backgrounds |
| `color.border-inverse-disabled` | Disabled control outline on dark backgrounds |

#### Icon (39)

| Token | Role |
|-------|------|
| `color.icon` | Default icon |
| `color.icon-disabled` | Disabled icon |
| `color.icon-on-bg-fill-disabled-strong` | Icon on the strong disabled fill — disabled Checkbox tick |
| `color.icon-inverse` | Icon on dark backgrounds |
| `color.icon-inverse-secondary` | Supporting icon on dark backgrounds |
| `color.icon-inverse-disabled` | Disabled icon on dark backgrounds |
| `color.icon-info-inverse` | Info status icon on dark backgrounds — inverse Snackbar |
| `color.icon-success-inverse` | Success status icon on dark backgrounds — inverse Snackbar |
| `color.icon-caution-inverse` | Caution status icon on dark backgrounds — inverse Snackbar |
| `color.icon-warning-inverse` | Warning or error status icon on dark backgrounds — inverse Snackbar |
| `color.icon-warning-inverse-hover` | Destructive icon on dark backgrounds, hovered |
| `color.icon-warning-inverse-pressed` | Destructive icon on dark backgrounds, pressed |
| `color.icon-secondary` | Secondary icon |
| `color.icon-tertiary` | Tertiary icon |
| `color.icon-brand` | Brand icon |
| `color.icon-brand-hover` | Brand icon, hovered |
| `color.icon-brand-pressed` | Brand icon, pressed |
| `color.icon-brand-on-bg-fill` | Icon on brand fill |
| `color.icon-brand-on-bg-fill-subtlest-hover` | Icon in a hovered tinted brand control |
| `color.icon-brand-on-bg-fill-subtlest-pressed` | Icon in a pressed tinted brand control |
| `color.icon-brand-inverse` | Brand icon on dark backgrounds — inverse Button glyphs |
| `color.icon-brand-inverse-hover` | Brand icon on dark backgrounds, hovered |
| `color.icon-brand-inverse-pressed` | Brand icon on dark backgrounds, pressed |
| `color.icon-success` | Success icon |
| `color.icon-success-on-bg-fill-strong` | Icon on strong success fill |
| `color.icon-success-on-bg-fill-subtle` | Icon on subtle success fill |
| `color.icon-caution` | Caution icon |
| `color.icon-caution-on-bg-fill-strong` | Icon on strong caution fill |
| `color.icon-caution-on-bg-fill-subtle` | Icon on subtle caution fill |
| `color.icon-warning` | Warning icon |
| `color.icon-warning-hover` | Warning icon, hovered |
| `color.icon-warning-pressed` | Warning icon, pressed |
| `color.icon-warning-on-bg-fill-strong` | Icon on strong warning fill |
| `color.icon-warning-on-bg-fill-subtlest-hover` | Icon in a hovered tinted destructive control |
| `color.icon-warning-on-bg-fill-subtlest-pressed` | Icon in a pressed tinted destructive control |
| `color.icon-warning-on-bg-fill-subtle` | Icon on subtle warning fill |
| `color.icon-info` | Info icon |
| `color.icon-info-on-bg-fill-strong` | Icon on strong info fill |
| `color.icon-info-on-bg-fill-subtle` | Icon on subtle info fill |

#### Utility (1)

| Token | Role |
|-------|------|
| `color.transparent` | Explicit no-fill (fully transparent) |

### Typography — 36 composite tokens

Flat shape `{group}.{size}.{weight}` · family from `typeface.default` and weight from `weight.*`, so each brand sets its own · no letter spacing.

<!-- generated:typography -->

| Category | Size | Font size | Line height | Weight variants |
| --- | --- | --- | --- | --- |
| headline | large | 32px | 40px | heavy |
| headline | medium | 28px | 36px | heavy |
| headline | small | 24px | 32px | heavy |
| title | large | 22px | 30px | regular, bold, heavy |
| title | medium | 18px | 24px | regular, bold, heavy |
| title | small | 14px | 20px | regular, bold, heavy |
| paragraph | large | 16px | 26px | regular, bold |
| paragraph | medium | 14px | 22px | regular, bold |
| paragraph | small | 12px | 18px | regular, bold |
| body | large | 16px | 24px | regular, bold, heavy |
| body | medium | 14px | 20px | regular, bold, heavy |
| body | small | 12px | 16px | regular, bold, heavy |
| label | large | 16px | 24px | regular, bold, heavy |
| label | medium | 14px | 20px | regular, bold, heavy |
| label | small | 12px | 16px | regular, bold, heavy |

<!-- /generated:typography -->

### Typeface — 1 token

| Token | Role |
|-------|------|
| `typeface.default` | Family of every text style; the token a brand overrides to change its font |

### Weight — 4 tokens

| Token | Role |
|-------|------|
| `weight.regular` | Weight of the regular text styles |
| `weight.bold` | Emphasis in running text and other controls |
| `weight.heavy` | Promotional emphasis |
| `weight.button-label` | Button labels in every hierarchy and size, Lato Heavy (800) for MakeMyTrip and myBiz and Rubik SemiBold (600) for Goibibo |

### Radius — 10 tokens

| Token | Meaning |
|-------|---------|
| `radius.none` | No rounding |
| `radius.xs` | Extra small |
| `radius.sm` | Small |
| `radius.md` | Medium |
| `radius.lg` | Large |
| `radius.xl` | Extra large |
| `radius.2xl` | 2× extra large |
| `radius.3xl` | 3× extra large |
| `radius.4xl` | 4× extra large |
| `radius.full` | Pill / circle |

### Stroke — 3 tokens

Border and outline thickness, named by role. Components bind these, never the `borderWidth.*` primitives.

| Token | Meaning |
|-------|---------|
| `stroke.default` | 1px — inputs, cards, chips, the Checkbox box, outlined buttons |
| `stroke.strong` | 2px — a control drawn as its outline, such as the Radio circle |
| `stroke.focus` | 2px — every keyboard focus ring |

### Icon — 8 tokens

| Token | Meaning |
|-------|---------|
| `icon.2xs` | 12px |
| `icon.xs` | 16px |
| `icon.sm` | 20px |
| `icon.md` | 24px |
| `icon.lg` | 32px |
| `icon.xl` | 40px |
| `icon.2xl` | 48px |
| `icon.3xl` | 64px |

### Space — 14 tokens

T-shirt aliases for layout spacing. Prefer these over primitive `spacing.*` in product code.

| Token | Meaning |
|-------|---------|
| `space.none` | No space |
| `space.3xs` | 2px |
| `space.2xs` | 4px |
| `space.xs` | 8px |
| `space.sm` | 12px |
| `space.md` | 16px |
| `space.lg` | 20px |
| `space.xl` | 24px |
| `space.2xl` | 28px |
| `space.3xl` | 32px |
| `space.4xl` | 36px |
| `space.5xl` | 40px |
| `space.6xl` | 48px |
| `space.7xl` | 64px |

### Opacity — 29 tokens

Five role tokens naming what is being dimmed, plus a mirror of every ramp step so product code never has to reach into `opacityScale.*`.

| Token | Primitive | Meaning |
|-------|-----------|---------|
| `opacity.state-layer-hover` | `opacityScale.8` | Tint over a control under the pointer |
| `opacity.state-layer-focus` | `opacityScale.10` | Tint over a control holding keyboard focus |
| `opacity.state-layer-pressed` | `opacityScale.10` | Tint over a control being pressed |
| `opacity.state-layer-dragged` | `opacityScale.16` | Tint over a control being dragged |
| `opacity.scrim` | `opacityScale.32` | Wash behind a modal, drawer or bottom sheet |
| `opacity.0` … `opacity.100` | `opacityScale.0` … `opacityScale.100` | The 24 ramp steps, one-to-one |

### Shadow — 7 tokens

Composite two-layer shadows: one per height, plus two softer alternatives to card. See [shadow tokens](design-decisions.md#12-shadow-tokens) for the layer values and why there are two.

| Token | Use for |
|-------|---------|
| `shadow.card` | Cards and tiles resting on the page |
| `shadow.card-subtle` | A lighter card, where a border would feel heavy |
| `shadow.card-soft` | A diffuse card for feature and promotional content |
| `shadow.raised` | Hovered or dragged cards, sticky headers, floating buttons |
| `shadow.sticky-bottom` | Bars pinned to the bottom of the screen: sticky footers, bottom navigation (casts upward) |
| `shadow.overlay` | Menus, dropdowns, popovers, tooltips, toasts |
| `shadow.modal` | Dialogs and bottom sheets, over the scrim |

### Duration — 8 tokens

T-shirt sized by the size of what moves. An exit uses one size down from its entrance. See [motion tokens](design-decisions.md#16-motion-tokens).

| Token | Use for |
|-------|---------|
| `duration.none` | No animation; the reduced-motion swap for movement |
| `duration.xs` | Press feedback, colour and state-layer fades |
| `duration.sm` | Switch and slider thumbs, tooltips, menus opening |
| `duration.md` | Tab indicators, dropdowns and popovers, snackbars and menus leaving |
| `duration.lg` | Snackbars, toasts and small dialogs entering, expanding sections |
| `duration.xl` | Sheets, dialogs, a segmented control thumb; the ceiling for routine UI |
| `duration.2xl` | Full-screen web transitions only |
| `duration.loop` | One cycle of a spinner or other looping indicator |

### Easing — 5 tokens

| Token | Use for |
|-------|---------|
| `easing.standard` | The default: anything entering, leaving or responding to a tap |
| `easing.move` | Something already on screen moving or resizing: a tab indicator, a segmented thumb |
| `easing.sheet` | Sheets, drawers and full-height panels sliding in from an edge |
| `easing.state` | Colour, fill and opacity changes where nothing moves |
| `easing.linear` | Spinners, progress, and the fade that replaces movement under reduced motion |

### Spring — 3 tokens

Composite `{ duration, bounce }` springs, for motion that follows a gesture or can be interrupted.

| Token | Use for |
|-------|---------|
| `spring.snappy` | Small controls following the finger: switch and slider thumbs |
| `spring.smooth` | Sheets, panels and cards settling after a drag, with no overshoot |
| `spring.bouncy` | Rare moments only: a drag-to-dismiss release, a success confirmation |

## Component tokens (1121)

Component tokens are aliases onto the semantic tier, one key per property × variant × state. They exist so a Figma component can bind every visual property to a named variable and a code component can consume the identical key. Each group mirrors a Figma component set 1:1 and lives in the `component` variable collection.

| Group | Tokens | Figma component set | Spec |
|-------|--------|---------------------|------|
| `button/*` | 299 | Button (`58:202`, 240 variants: Hierarchy x State x Size x Intent x Surface, with the Inverse surface for dark sections) | [`components/button.md`](../components/button.md) |
| `checkbox/*` | 65 | Checkbox (`427:62`, 90 variants) | [`components/checkbox.md`](../components/checkbox.md) |
| `radio/*` | 57 | Radio (`442:415`, 60 variants) | [`components/radio.md`](../components/radio.md) |
| `chip/*` | 82 | Chip (`559:2943`, 60 variants) and Chip / Vertical (`592:327`, 60 variants) | [`components/chip.md`](../components/chip.md), [`components/chip-vertical.md`](../components/chip-vertical.md) |
| `snackbar/*` | 117 | Snackbar (`637:3233`, 20 variants) and Snackbar / Control (`636:3088`, 48 variants) | [`components/snackbar.md`](../components/snackbar.md) |
| `badge/*` | 42 | Badge (`683:2823`, 60 variants) | [`components/badge.md`](../components/badge.md) |
| `tab/*` | 45 | Tab / Primary (`694:2811`, 10 variants) and Tab / Secondary (`697:59`, 10 variants) | [`components/tab.md`](../components/tab.md) |
| `list/*` | 62 | List (`797:4533`, 2 variants, with a More rows slot), List / Item (`710:474`, 30 variants), List / Leading (`709:119`, 28 variants), List / Trailing (`709:2983`, 24 variants) and List / Section header (`710:479`, 2 variants) | [`components/list.md`](../components/list.md) |
| `switch/*` | 55 | Switch (`731:172`, 40 variants); .Switch / Outlined (`732:191`, 40 variants) is a hidden, unpublished backup and its `outlined-*` tokens are not for product use | [`components/switch.md`](../components/switch.md) |
| `segmented-control/*` | 50 | Segmented control (`765:186`, 48 variants) and Segmented control / Segment (`764:131`, 96 variants). Three thumb styles (`neutral-*`, `brand-*`, `tinted-*`) and two shapes (Rounded, `pill-radius`) are under test; the losing options will be deleted | [`components/segmented-control.md`](../components/segmented-control.md) |
| `slider/*` | 47 | Slider (`811:1622`, 48 variants), Slider / Thumb (`809:83`, 12 variants) and Slider / Tooltip (`870:538`, 2 variants), with the internal .Slider / Position spacer (`821:664`, 42 variants) exposed as the thumb position pickers. A Pressed grow state (the thumb enlarges instead of showing a halo) is under test beside Pressed | [`components/slider.md`](../components/slider.md) |
| `menu/*` | 68 | Menu / Item (`781:231`, 22 variants), Menu / Section header (`781:3971`, 2 variants), Menu / Divider (`781:3972`, 2 variants), and the panels Menu / Comfortable (`781:3973`) and Menu / Compact (`781:4046`), with exposed rows and a More items slot | [`components/menu.md`](../components/menu.md) |
| `tooltip/*` | 72 | Tooltip (`881:362`, 96 variants: Type x Surface x Side x Caret, with Dark, Light and the Info surface under test) and Tooltip / Control (`876:95`, 36 variants) for the primary and secondary text actions and the close button | [`components/tooltip.md`](../components/tooltip.md) |
| `input/*` | 60 | Input (`1011:900`, 26 variants: Value x State x Intent, with Pressed, Typing and Read-only states), with a label inside the field, optional prefix, leading and trailing icons, a Clear button while typing, and an Error intent; Show Country nests Input / Country (`1026:410`, 2 variants) for a phone number field | [`components/input.md`](../components/input.md) |

Naming follows `{group}/{property}-{variant}-{intent}-{state}`, with `intent` omitted for the default ramp. Button adds a surface after the variant for its Inverse surface (`{property}-{hierarchy}-inverse-{intent}-{state}`):

| Token | Alias | Resolves to |
|-------|-------|-------------|
| `button/bg-primary-default` | `{color.bg-fill-brand}` | `#0088FF` |
| `button/bg-primary-destructive-hover` | `{color.bg-fill-warning-strong-hover}` | `#E7000B` |
| `button/label-secondary-inverse-hover` | `{color.text-brand-inverse-hover}` | `#B5EAFF` |
| `checkbox/bg-selected-default` | `{color.bg-fill-brand}` | `#0088FF` |
| `checkbox/border-unselected-default` | `{color.border-strong}` | `#737373` |
| `checkbox/control-size-md` | `{space.lg}` | `20px` |
| `radio/dot-selected-default` | `{color.text-brand}` | `#0088FF` |
| `radio/radius` | `{radius.full}` | `999px` |
| `snackbar/icon-inverse-success` | `{color.icon-success-inverse}` | `#05DF72` |
| `badge/bg-strong-warning` | `{color.bg-fill-warning-strong}` | `#C10007` |
| `tab/label-selected-pressed` | `{color.text-brand-pressed}` | `#0868C5` |
| `list/item-bg-pressed` | `{color.bg-fill-pressed-strong}` | `#E5E5E5` |
| `switch/track-off-default` | `{color.bg-fill-neutral-strong}` | `#D4D4D4` |
| `segmented-control/brand-thumb-default` | `{color.bg-fill-brand}` | `#0088FF` |
| `slider/tick-inactive` | `{color.bg-fill-neutral-strong-pressed}` | `#737373` |
| `menu/item-bg-destructive-hover` | `{color.bg-fill-warning-subtlest-hover}` | `#FFE2E2` |

Add a component group only when a component has enough variant × state combinations that the mapping is worth enumerating. For anything simpler, use semantic tokens directly.

## Retired tokens

A semantic token that no component uses is retired, not deleted. It moves to [`tokens/retired.json`](../tokens/retired.json), which keeps it exactly as it was: value, description and brand overrides. The build, the linter and Figma never read that file, so a retired token is not in `dist/` and cannot be picked by mistake. **Before adding a semantic token, check this list.** Restoring a retired token is quicker than designing a new one.

**Headline Regular and Bold.** Cosmos uses Heavy for all three headline sizes to match Figma. Replace `headline.{large,medium,small}.regular` and `headline.{large,medium,small}.bold` with `headline.{large,medium,small}.heavy` at the same size. The size and line height stay the same. The weight becomes 800 for MakeMyTrip and myBiz and 700 for Goibibo.

**Retired on 2026-11-23: surface hover and pressed states.** Rows inside a container hover and press on `bg-fill-*` (see [Surface or fill](design-decisions.md#surface-or-fill)), so these states were left for a card or section that is tappable as a whole, and no component has one yet. The rest steps stay, including `bg-surface-disabled`, `bg-surface-disabled-subtle` and `bg-surface-brand`.

| Retired tokens | MakeMyTrip | myBiz | Goibibo | Was for |
|---|---|---|---|---|
| `bg-surface-hover`, `bg-surface-pressed` | `neutral.200`, `neutral.300` | same | same | A grey card on the white page, tappable as a whole |
| `bg-surface-secondary-hover`, `bg-surface-secondary-pressed` | `neutral.50`, `neutral.100` | same | same | A white card on the grey page, tappable as a whole |
| `bg-surface-brand-hover`, `bg-surface-brand-pressed-subtle`, `bg-surface-brand-pressed-strong` | `azure.100`, `azure.100`, `azure.200` | `pomegranate` 100, 100, 200 | `thunderbird` 100, 100, 200 | A brand-tinted card, tappable as a whole |
| `bg-surface-info-hover`, `bg-surface-success-hover`, `bg-surface-caution-hover`, `bg-surface-warning-hover` | 100 step of `azure`, `green`, `yellow`, `red` | same | same | A tappable status banner, hovered |
| `bg-surface-info-pressed`, `bg-surface-success-pressed`, `bg-surface-caution-pressed`, `bg-surface-warning-pressed` | 200 step of `azure`, `green`, `yellow`, `red` | same | same | A tappable status banner, pressed |
| `text-brand-on-bg-surface-hover`, `icon-brand-on-bg-surface-hover` | `azure.800` | `pomegranate.600` | `thunderbird.800` | Label and icon on the hovered brand card |
| `text-brand-on-bg-surface-pressed`, `icon-brand-on-bg-surface-pressed` | `azure.900` | `pomegranate.700` | `thunderbird.900` | Label and icon on the pressed brand card |
| `text-info-on-bg-surface-hover`, `text-success-on-bg-surface-hover`, `text-caution-on-bg-surface-hover`, `text-warning-on-bg-surface-hover`, `icon-warning-on-bg-surface-hover` | 800 step of `azure`, `green`, `yellow`, `red`, `red` | same | same | Label and icon on a hovered status banner |
| `text-info-on-bg-surface-pressed`, `text-success-on-bg-surface-pressed`, `text-caution-on-bg-surface-pressed`, `text-warning-on-bg-surface-pressed`, `icon-warning-on-bg-surface-pressed` | 900 step of `azure`, `green`, `yellow`, `red`, `red` | same | same | Label and icon on a pressed status banner |

**To bring a token back:**

1. Move its entry from `tokens/retired.json` into the same set in `tokens/tokens.json`, and its brand entries into `brands/mybiz` and `brands/goibibo`. Restore a state together with its text and icon pairs, so the contrast lint can check them.
2. Restore the inventory rows and run `npm run docs:tokens` to refresh the totals and mappings. If it is a status state, give the matching `bg-fill-*-subtlest` and `text-*-on-bg-fill-subtlest` descriptions their pointer back, for example "For a tappable info banner use bg-surface-info-hover."
3. Run `npm run build:tokens`, review `npm run tokens:report` and run `npm run check`.
4. In Figma, show the variable in publishing again and give it back its scopes.
