# Semantic color names

**Status:** implemented on the `feat/semantic-color-names` branch and in the Figma branch. Not merged yet.

One naming system for Cosmos colors, combining the Codex proposal and the Claude review. It renames 120 of the 290 semantic colors and adds three. The only visible change is a darker outline on a pressed input in the error state.

## The rule

Start with what the color belongs to.

- **`canvas`** is the page.
- **`surface`** holds content: a card, sheet, menu panel or banner.
- **`control`** is something people interact with, or a small mark such as a badge.
- **`text`**, **`icon`** and **`border`** work as they did before.

Then add only what is needed, in this order: intent, emphasis, inverse, state. For example, `control-danger-subtlest-hover`.

## Solid is the plain name

`control-danger` is the solid red button. `control-danger-subtle` is the pale badge, and `control-danger-subtlest` is the lightest tint.

Neutral pressed and disabled colors work a little differently: the plain name is the step used most, and strength comes after the state, as in `control-disabled-subtle`.

## Text follows its background

`text-on-danger` sits on `control-danger`. `text-on-brand-subtlest-hover` sits on `control-brand-subtlest-hover`. Every `on-` name has a matching control.

## A state in the name matches the state in use

A color name can mention hover, pressed or disabled only when the component is in that state. Otherwise, use a name without a state.

Sixteen component colors broke this before the change. Most start from white or transparent, so they reach each tint one step later than a tertiary button does:

| Button | Rest | Hover | Pressed |
|---|---|---|---|
| Tertiary | `azure.50` | `azure.100` | `azure.200` |
| Text | transparent | `azure.50` | `azure.100` |

Both use `azure.100`, but its only name says hover. Three new names and some existing ones fix all sixteen. See [borrowed states](#borrowed-states).

## Examples

| Design | Background | Text |
|---|---|---|
| Card on the grey page | `surface-secondary` | `text-primary` |
| Primary button | `control-brand` | `text-on-brand` |
| Destructive button | `control-danger` | `text-on-danger` |
| Pale error badge | `control-danger-subtle` | `text-on-danger-subtle` |
| Error banner | `surface-danger` | `text-danger` |
| Disabled button | `control-disabled` | `text-disabled` |

## What came from each review

**Both:** `danger` for red, `caution` for yellow, shorter `on-` names, and separate text and icon colors.

**Codex:** `canvas` for the page, `surface` without the `bg-` prefix, and `icon-primary`.

**Claude:** `control` instead of `background`, because background also describes the page. Our existing emphasis words instead of high and low. Three new roles instead of the 18 suggested ones, because names without a state cover the rest.

## How the change was made

1. **The outlined Switch backup stays for now.** It is the only thing using `control-disabled-strong`. If it is removed later, drop that step and rename `control-disabled-strongest` to `control-disabled-strong`.
2. **Everything was renamed together, row by row:** the tokens, their descriptions, the brand overrides, the component references, the retired roles, Storybook, the docs site, the specs and the guides.
3. **The checks that read names were updated.** The contrast lint compares the same 867 text and background pairs as before, with the same results.
4. **The old names keep working** on web, iOS and Android through one deprecated file per platform, listed in `tokens/renamed.json`.
5. **The borrowed states were fixed after the rename.** The three new roles are in, the sixteen component colors moved, and the lint rule `tokens/borrowed-state` stops it happening again.

## Figma follow-up

The Figma branch has the same names, values and bindings. Merge it and publish the library when the code change merges. Do not push from Tokens Studio.

## Known exception

**Borders keep `strong`.** `border-danger` is the pale outline and `border-danger-strong` is the full red. Making the plain name solid would change what `border-success` already means.

## Borrowed states

### New roles

| New role | MakeMyTrip | myBiz | Goibibo | Description |
|---|---|---|---|---|
| `control-brand-subtle` | `azure.100` | `pomegranate.100` | `thunderbird.100` | Pale brand control, one step deeper than control-brand-subtlest. Use it for the press of brand controls that start white or transparent, such as checkbox, radio and text button. For the hover of a control that already starts tinted, use control-brand-subtlest-hover. |
| `control-brand-subtle-hover` | `azure.200` | `pomegranate.200` | `thunderbird.200` | Hover state for control-brand-subtle, such as the remove button on a hovered selected chip. For the press of a tinted control, use control-brand-subtlest-pressed. |
| `surface-inverse-secondary` | `neutral.800` | same | same | Area set inside a dark container, such as the image placeholder in a dark tooltip. For the container itself, use surface-inverse. For the press of a dark control, use control-inverse-pressed. |

### Component colors that move

Fifteen keep the same color in all three brands. The last one changes from `#E7000B` to `#9F0712`, which matches Checkbox and Radio and raises its contrast on the pale red field from 3.91:1 to 6.85:1.

| Component color | After the rename alone | After this fix |
|---|---|---|
| `button/bg-text-pressed` | `control-brand-subtlest-hover` | `control-brand-subtle` |
| `checkbox/bg-unselected-pressed` | `control-brand-subtlest-hover` | `control-brand-subtle` |
| `radio/bg-pressed` | `control-brand-subtlest-hover` | `control-brand-subtle` |
| `slider/halo-pressed` | `control-brand-subtlest-hover` | `control-brand-subtle` |
| `snackbar/bg-control-tinted-neutral-pressed` | `control-brand-subtlest-hover` | `control-brand-subtle` |
| `tooltip/control-bg-light-pressed` | `control-brand-subtlest-hover` | `control-brand-subtle` |
| `button/bg-text-destructive-pressed` | `control-danger-subtlest-hover` | `control-danger-subtle` |
| `checkbox/bg-unselected-error-pressed` | `control-danger-subtlest-hover` | `control-danger-subtle` |
| `radio/bg-error-pressed` | `control-danger-subtlest-hover` | `control-danger-subtle` |
| `menu/item-bg-focus` | `control-hover` | `control-secondary` |
| `menu/item-bg-open` | `control-hover` | `control-secondary` |
| `chip/remove-bg-unselected-hover` | `control-pressed` | `control-secondary-hover` |
| `chip/remove-bg-selected-hover` | `control-brand-subtlest-pressed` | `control-brand-subtle-hover` |
| `slider/tick-inactive` | `control-neutral-pressed` | `icon-tertiary` |
| `tooltip/media-bg-dark` | `control-inverse-pressed` | `surface-inverse-secondary` |
| `input/border-error-pressed` | `border-danger-strong-hover` | `border-danger-strong-pressed` |

## Full mapping

Values are the MakeMyTrip aliases. Brand overrides move to the new name unchanged. Component uses count direct references in the component tokens before the change.

### Canvas and surfaces (12)

| Old name | New name | Value | Component uses |
|---|---|---|---|
| `bg` | `canvas` | `neutral.0` | 0 |
| `bg-secondary` | `canvas-secondary` | `neutral.100` | 0 |
| `bg-surface` | `surface` | `neutral.100` | 1 |
| `bg-surface-disabled` | `surface-disabled` | `neutral.200` | 0 |
| `bg-surface-disabled-subtle` | `surface-disabled-subtle` | `neutral.50` | 0 |
| `bg-surface-secondary` | `surface-secondary` | `neutral.0` | 5 |
| `bg-surface-brand` | `surface-brand` | `azure.50` | 0 |
| `bg-surface-info` | `surface-info` | `azure.50` | 2 |
| `bg-surface-success` | `surface-success` | `green.50` | 1 |
| `bg-surface-caution` | `surface-caution` | `yellow.50` | 1 |
| `bg-surface-warning` | `surface-danger` | `red.50` | 1 |
| `bg-surface-inverse` | `surface-inverse` | `neutral.950` | 6 |

### Neutral and inverse controls (19)

| Old name | New name | Value | Component uses |
|---|---|---|---|
| `bg-fill` | `control` | `neutral.0` | 13 |
| `bg-fill-hover` | `control-hover` | `neutral.100` | 9 |
| `bg-fill-pressed-subtle` | `control-pressed-subtle` | `neutral.100` | 2 |
| `bg-fill-pressed-strong` | `control-pressed` | `neutral.200` | 9 |
| `bg-fill-disabled-strong` | `control-disabled-strongest` | `neutral.400` | 6 |
| `bg-fill-disabled` | `control-disabled-strong` | `neutral.300` | 1 |
| `bg-fill-disabled-subtle` | `control-disabled` | `neutral.200` | 13 |
| `bg-fill-disabled-subtler` | `control-disabled-subtle` | `neutral.100` | 1 |
| `bg-fill-disabled-subtlest` | `control-disabled-subtlest` | `neutral.50` | 3 |
| `bg-fill-secondary` | `control-secondary` | `neutral.100` | 3 |
| `bg-fill-secondary-hover` | `control-secondary-hover` | `neutral.200` | 0 |
| `bg-fill-secondary-pressed` | `control-secondary-pressed` | `neutral.300` | 0 |
| `bg-fill-inverse` | `control-inverse` | `neutral.950` | 4 |
| `bg-fill-inverse-hover` | `control-inverse-hover` | `neutral.900` | 2 |
| `bg-fill-inverse-pressed` | `control-inverse-pressed` | `neutral.800` | 3 |
| `bg-fill-inverse-disabled` | `control-inverse-disabled` | `neutral.800` | 4 |
| `bg-fill-neutral-strong` | `control-neutral` | `neutral.300` | 3 |
| `bg-fill-neutral-strong-hover` | `control-neutral-hover` | `neutral.400` | 2 |
| `bg-fill-neutral-strong-pressed` | `control-neutral-pressed` | `neutral.500` | 3 |

### Brand controls (7)

| Old name | New name | Value | Component uses |
|---|---|---|---|
| `bg-fill-brand` | `control-brand` | `azure.700` | 9 |
| `bg-fill-brand-hover` | `control-brand-hover` | `azure.800` | 4 |
| `bg-fill-brand-pressed` | `control-brand-pressed` | `azure.900` | 5 |
| `bg-fill-brand-subtlest` | `control-brand-subtlest` | `azure.50` | 11 |
| `bg-fill-brand-subtlest-hover` | `control-brand-subtlest-hover` | `azure.100` | 9 |
| `bg-fill-brand-subtlest-pressed` | `control-brand-subtlest-pressed` | `azure.200` | 6 |
| `bg-fill-brand-inverse` | `control-brand-inverse` | `azure.400` | 7 |

### Status controls (29)

| Old name | New name | Value | Component uses |
|---|---|---|---|
| `bg-fill-info-strong` | `control-info` | `azure.700` | 2 |
| `bg-fill-info-strong-hover` | `control-info-hover` | `azure.800` | 0 |
| `bg-fill-info-strong-pressed` | `control-info-pressed` | `azure.900` | 0 |
| `bg-fill-info-subtle` | `control-info-subtle` | `azure.100` | 1 |
| `bg-fill-info-subtlest` | `control-info-subtlest` | `azure.50` | 1 |
| `bg-fill-info-subtlest-hover` | `control-info-subtlest-hover` | `azure.100` | 2 |
| `bg-fill-info-subtlest-pressed` | `control-info-subtlest-pressed` | `azure.200` | 2 |
| `bg-fill-success-strong` | `control-success` | `green.700` | 2 |
| `bg-fill-success-strong-hover` | `control-success-hover` | `green.800` | 0 |
| `bg-fill-success-strong-pressed` | `control-success-pressed` | `green.900` | 0 |
| `bg-fill-success-subtle` | `control-success-subtle` | `green.100` | 1 |
| `bg-fill-success-subtlest` | `control-success-subtlest` | `green.50` | 1 |
| `bg-fill-success-subtlest-hover` | `control-success-subtlest-hover` | `green.100` | 1 |
| `bg-fill-success-subtlest-pressed` | `control-success-subtlest-pressed` | `green.200` | 1 |
| `bg-fill-caution-strong` | `control-caution` | `yellow.700` | 2 |
| `bg-fill-caution-strong-hover` | `control-caution-hover` | `yellow.800` | 0 |
| `bg-fill-caution-strong-pressed` | `control-caution-pressed` | `yellow.900` | 0 |
| `bg-fill-caution-subtle` | `control-caution-subtle` | `yellow.100` | 1 |
| `bg-fill-caution-subtlest` | `control-caution-subtlest` | `yellow.50` | 1 |
| `bg-fill-caution-subtlest-hover` | `control-caution-subtlest-hover` | `yellow.100` | 1 |
| `bg-fill-caution-subtlest-pressed` | `control-caution-subtlest-pressed` | `yellow.200` | 1 |
| `bg-fill-warning-strong` | `control-danger` | `red.700` | 5 |
| `bg-fill-warning-strong-hover` | `control-danger-hover` | `red.600` | 3 |
| `bg-fill-warning-strong-pressed` | `control-danger-pressed` | `red.800` | 3 |
| `bg-fill-warning-subtle` | `control-danger-subtle` | `red.100` | 2 |
| `bg-fill-warning-subtlest` | `control-danger-subtlest` | `red.50` | 6 |
| `bg-fill-warning-subtlest-hover` | `control-danger-subtlest-hover` | `red.100` | 7 |
| `bg-fill-warning-subtlest-pressed` | `control-danger-subtlest-pressed` | `red.200` | 4 |
| `bg-fill-warning-inverse` | `control-danger-inverse` | `red.400` | 7 |

### Text (25)

| Old name | New name | Value | Component uses |
|---|---|---|---|
| `text-brand-on-bg-fill` | `text-on-brand` | `neutral.0` | 8 |
| `text-brand-on-bg-fill-subtlest-hover` | `text-on-brand-subtlest-hover` | `azure.800` | 6 |
| `text-brand-on-bg-fill-subtlest-pressed` | `text-on-brand-subtlest-pressed` | `azure.900` | 7 |
| `text-info-on-bg-fill-strong` | `text-on-info` | `neutral.0` | 1 |
| `text-info-on-bg-fill-subtle` | `text-on-info-subtle` | `azure.800` | 1 |
| `text-info-on-bg-fill-subtlest-hover` | `text-on-info-subtlest-hover` | `azure.800` | 2 |
| `text-info-on-bg-fill-subtlest-pressed` | `text-on-info-subtlest-pressed` | `azure.900` | 2 |
| `text-success-on-bg-fill-strong` | `text-on-success` | `neutral.0` | 1 |
| `text-success-on-bg-fill-subtle` | `text-on-success-subtle` | `green.700` | 1 |
| `text-success-on-bg-fill-subtlest-hover` | `text-on-success-subtlest-hover` | `green.800` | 1 |
| `text-success-on-bg-fill-subtlest-pressed` | `text-on-success-subtlest-pressed` | `green.900` | 1 |
| `text-caution-on-bg-fill-strong` | `text-on-caution` | `neutral.0` | 1 |
| `text-caution-on-bg-fill-subtle` | `text-on-caution-subtle` | `yellow.800` | 1 |
| `text-caution-on-bg-fill-subtlest-hover` | `text-on-caution-subtlest-hover` | `yellow.800` | 1 |
| `text-caution-on-bg-fill-subtlest-pressed` | `text-on-caution-subtlest-pressed` | `yellow.900` | 1 |
| `text-warning` | `text-danger` | `red.700` | 11 |
| `text-warning-hover` | `text-danger-hover` | `red.600` | 1 |
| `text-warning-pressed` | `text-danger-pressed` | `red.800` | 1 |
| `text-warning-on-bg-fill-strong` | `text-on-danger` | `neutral.0` | 7 |
| `text-warning-on-bg-fill-subtle` | `text-on-danger-subtle` | `red.700` | 1 |
| `text-warning-on-bg-fill-subtlest-hover` | `text-on-danger-subtlest-hover` | `red.800` | 5 |
| `text-warning-on-bg-fill-subtlest-pressed` | `text-on-danger-subtlest-pressed` | `red.900` | 5 |
| `text-warning-inverse` | `text-danger-inverse` | `red.300` | 3 |
| `text-warning-inverse-hover` | `text-danger-inverse-hover` | `red.200` | 3 |
| `text-warning-inverse-pressed` | `text-danger-inverse-pressed` | `red.100` | 3 |

### Icons (21)

| Old name | New name | Value | Component uses |
|---|---|---|---|
| `icon` | `icon-primary` | `neutral.950` | 6 |
| `icon-on-bg-fill-disabled-strong` | `icon-on-disabled-strongest` | `neutral.0` | 2 |
| `icon-warning-inverse` | `icon-danger-inverse` | `red.400` | 4 |
| `icon-warning-inverse-hover` | `icon-danger-inverse-hover` | `red.300` | 3 |
| `icon-warning-inverse-pressed` | `icon-danger-inverse-pressed` | `red.200` | 3 |
| `icon-brand-on-bg-fill` | `icon-on-brand` | `neutral.0` | 11 |
| `icon-brand-on-bg-fill-subtlest-hover` | `icon-on-brand-subtlest-hover` | `azure.800` | 5 |
| `icon-brand-on-bg-fill-subtlest-pressed` | `icon-on-brand-subtlest-pressed` | `azure.900` | 6 |
| `icon-success-on-bg-fill-strong` | `icon-on-success` | `neutral.0` | 0 |
| `icon-success-on-bg-fill-subtle` | `icon-on-success-subtle` | `green.700` | 0 |
| `icon-caution-on-bg-fill-strong` | `icon-on-caution` | `neutral.0` | 0 |
| `icon-caution-on-bg-fill-subtle` | `icon-on-caution-subtle` | `yellow.800` | 0 |
| `icon-warning` | `icon-danger` | `red.700` | 6 |
| `icon-warning-hover` | `icon-danger-hover` | `red.600` | 0 |
| `icon-warning-pressed` | `icon-danger-pressed` | `red.800` | 0 |
| `icon-warning-on-bg-fill-strong` | `icon-on-danger` | `neutral.0` | 9 |
| `icon-warning-on-bg-fill-subtlest-hover` | `icon-on-danger-subtlest-hover` | `red.800` | 4 |
| `icon-warning-on-bg-fill-subtlest-pressed` | `icon-on-danger-subtlest-pressed` | `red.900` | 4 |
| `icon-warning-on-bg-fill-subtle` | `icon-on-danger-subtle` | `red.700` | 0 |
| `icon-info-on-bg-fill-strong` | `icon-on-info` | `neutral.0` | 0 |
| `icon-info-on-bg-fill-subtle` | `icon-on-info-subtle` | `azure.800` | 0 |

### Borders (7)

| Old name | New name | Value | Component uses |
|---|---|---|---|
| `border-warning` | `border-danger` | `red.300` | 1 |
| `border-warning-strong` | `border-danger-strong` | `red.700` | 10 |
| `border-warning-strong-hover` | `border-danger-strong-hover` | `red.600` | 6 |
| `border-warning-strong-pressed` | `border-danger-strong-pressed` | `red.800` | 4 |
| `border-warning-inverse` | `border-danger-inverse` | `red.400` | 2 |
| `border-warning-inverse-hover` | `border-danger-inverse-hover` | `red.300` | 1 |
| `border-warning-inverse-pressed` | `border-danger-inverse-pressed` | `red.200` | 1 |

### Names that stay the same (170)

- **Text (21):** `text-primary`, `text-secondary`, `text-tertiary`, `text-placeholder`, `text-disabled`, `text-inverse`, `text-inverse-secondary`, `text-inverse-disabled`, `text-link`, `text-link-hover`, `text-link-pressed`, `text-link-inverse`, `text-brand`, `text-brand-hover`, `text-brand-pressed`, `text-brand-inverse`, `text-brand-inverse-hover`, `text-brand-inverse-pressed`, `text-info`, `text-success`, `text-caution`
- **Icon (18):** `icon-disabled`, `icon-inverse`, `icon-inverse-secondary`, `icon-inverse-disabled`, `icon-info-inverse`, `icon-success-inverse`, `icon-caution-inverse`, `icon-secondary`, `icon-tertiary`, `icon-brand`, `icon-brand-hover`, `icon-brand-pressed`, `icon-brand-inverse`, `icon-brand-inverse-hover`, `icon-brand-inverse-pressed`, `icon-success`, `icon-caution`, `icon-info`
- **Border (20):** `border`, `border-hover`, `border-secondary`, `border-strong`, `border-disabled-strong`, `border-disabled-subtle`, `border-disabled-subtlest`, `border-focus`, `border-brand`, `border-brand-hover`, `border-brand-pressed`, `border-info`, `border-success`, `border-success-strong`, `border-caution`, `border-brand-inverse`, `border-brand-inverse-hover`, `border-brand-inverse-pressed`, `border-inverse`, `border-inverse-disabled`
- **Transparent (1):** `transparent`
- **Expressive (110):** every `exp-*` alias

### Retired roles (29)

These stay out of the build. Renaming them in `tokens/retired.json` means a restored role comes back with the new vocabulary.

| Old name | New name |
|---|---|
| `bg-surface-hover` | `surface-hover` |
| `bg-surface-pressed` | `surface-pressed` |
| `bg-surface-secondary-hover` | `surface-secondary-hover` |
| `bg-surface-secondary-pressed` | `surface-secondary-pressed` |
| `bg-surface-brand-hover` | `surface-brand-hover` |
| `bg-surface-brand-pressed-subtle` | `surface-brand-pressed-subtle` |
| `bg-surface-brand-pressed-strong` | `surface-brand-pressed-strong` |
| `bg-surface-info-hover` | `surface-info-hover` |
| `bg-surface-info-pressed` | `surface-info-pressed` |
| `bg-surface-success-hover` | `surface-success-hover` |
| `bg-surface-success-pressed` | `surface-success-pressed` |
| `bg-surface-caution-hover` | `surface-caution-hover` |
| `bg-surface-caution-pressed` | `surface-caution-pressed` |
| `bg-surface-warning-hover` | `surface-danger-hover` |
| `bg-surface-warning-pressed` | `surface-danger-pressed` |
| `text-brand-on-bg-surface-hover` | `text-on-surface-brand-hover` |
| `text-brand-on-bg-surface-pressed` | `text-on-surface-brand-pressed` |
| `text-info-on-bg-surface-hover` | `text-on-surface-info-hover` |
| `text-info-on-bg-surface-pressed` | `text-on-surface-info-pressed` |
| `text-success-on-bg-surface-hover` | `text-on-surface-success-hover` |
| `text-success-on-bg-surface-pressed` | `text-on-surface-success-pressed` |
| `text-caution-on-bg-surface-hover` | `text-on-surface-caution-hover` |
| `text-caution-on-bg-surface-pressed` | `text-on-surface-caution-pressed` |
| `text-warning-on-bg-surface-hover` | `text-on-surface-danger-hover` |
| `text-warning-on-bg-surface-pressed` | `text-on-surface-danger-pressed` |
| `icon-brand-on-bg-surface-hover` | `icon-on-surface-brand-hover` |
| `icon-brand-on-bg-surface-pressed` | `icon-on-surface-brand-pressed` |
| `icon-warning-on-bg-surface-hover` | `icon-on-surface-danger-hover` |
| `icon-warning-on-bg-surface-pressed` | `icon-on-surface-danger-pressed` |
