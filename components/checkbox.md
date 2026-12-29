# Checkbox

<!-- Hand-authored. For a uSpec export, follow ../docs/uspec.md. -->

Use [Checkbox Material](https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/Cosmos?node-id=3250-290) for independent choices. A parent can show a dash when only some options are checked. Use [Radio](radio.md) for one choice in a group and [Switch](switch.md) for a setting that takes effect immediately.

## API

The 90 Figma variants combine three selections, five states, three sizes and two intents. The [React component](../storybook/src/components/Checkbox/Checkbox.tsx) accepts native checkbox attributes, including `name`, `value`, `required` and `onChange`.

| Property | Default | Behaviour |
|---|---|---|
| `checked` or `defaultChecked` | Unchecked | Use `checked` with `onChange` for controlled input. Use `defaultChecked` for an initial selection. |
| `indeterminate` | `false` | Sets the native mixed property. The dash takes visual precedence over the check. |
| `size` | `medium` | `small`, `medium` or `large` |
| `label`, `description` | Omitted | Figma shows both placeholder strings by default. Hiding Show Label hides the entire text block. Show Description affects only the second line. |
| `invalid` | `false` | Intent Error colours the glyph and description and sets `aria-invalid`. |
| `disabled` | `false` | Overrides invalid and prevents interaction. Hover, press and keyboard focus follow the browser. |
| `wrapper` | `label` | Use `span` when a List row already supplies the label. |

```tsx
<Checkbox label="Send fare alerts" />
<Checkbox label="Select all" checked={all} indeterminate={some && !all}
  onChange={event => selectAll(event.target.checked)} />
<Checkbox label="I accept the terms" invalid description="Accept the terms to continue." />
```

## Structure

[Checkbox and Radio share the same layout](../storybook/src/components/Choice.module.css). The root aligns the icon frame and text block at the top. Reserve half the difference between frame height and first line height above the text. A wrapped label or a description grows downwards. Omitting the text removes the gap.

| Measurement | Small | Medium | Large |
|---|---:|---:|---:|
| `control-size-*` icon frame | 20 | 24 | 32 |
| Visible box, approximately | 14.2 | 17 | 22.7 |
| `state-layer-size-*` halo and outer focus diameter | 28 | 32 | 40 |
| `gap-*` horizontal space after frame | 8 | 8 | 8 |
| Space above text | 2 | 2 | 4 |
| Label, regular size / line height | 12 / 16 | 14 / 20 | 16 / 24 |
| `gap-text` below label | 4 | 4 | 4 |
| Description, body regular size / line height | 12 / 16 | 12 / 16 | 14 / 20 |
| Height including one description line | 38 | 42 | 52 |

Use the [Material Symbols Rounded glyphs](../storybook/src/components/material-glyphs/) at weight 300, grade 0 and optical size 24. Preserve their view boxes. The opaque backplate is inset 4.25 units per side in the 24-unit source. It keeps the empty box, tick and dash legible on a tinted canvas.

| Selection | Symbol | Glyph colour | Backplate |
|---|---|---|---|
| Unchecked | `check_box_outline_blank` | `checkbox/border-unselected-default` | `checkbox/bg-unselected-default` |
| Checked | `check_box` | `checkbox/bg-selected-default` | `checkbox/icon-selected-default` |
| Indeterminate | `indeterminate_check_box` | Same as Checked | Same as Checked |

## State layers

Both components use their own token prefix. Place the circular state layer behind the backplate, centred on the frame. Use `state-layer-unselected`, `state-layer-selected` or `state-layer-error`. Mixed follows selected. For selected brand glyphs, apply `state-layer-glyph` over the base colour at the same opacity. The white backplate stays opaque.

| State | Layer | Focus |
|---|---|---|
| Default | None | None |
| Hover | 8% | None |
| Pressed | 10%, replacing hover | Retain the ring during keyboard activation |
| Focus | 10% | 2 px inset ring, 4 px outside the frame at its outer edge |
| Disabled | None | None |

Use the corresponding error or disabled tokens for the glyph and backplate. Keep the label neutral on error. Disabled text and controls use the disabled palette. The solid hover and pressed exports remain available for compatibility. The Material glyph defines the corners, stroke and inner mark, so do not apply the older radius, border width or separate tick dimensions.

## Contrast

Ratios compare the glyph against the halo on white. The last column compares the white tick, dash or radio interior against the selected glyph. The [state preview](../storybook/src/previews/state-layers/MaterialStateLayers.tsx) rounds down to two decimals.

| Selection | Default | Hover | Pressed or focused | Interior at rest / hover / press |
|---|---:|---:|---:|---:|
| MakeMyTrip | 3.52:1 | 3.67:1 | 3.73:1 | 3.52 / 4.04 / 4.20 |
| myBiz | 3.36:1 | 3.51:1 | 3.54:1 | 3.36 / 3.89 / 4.01 |
| Goibibo | 3.34:1 | 3.51:1 | 3.53:1 | 3.34 / 3.86 / 3.99 |
| Empty, all brands | 4.74:1 | 4.31:1 | 4.19:1 | 4.74 throughout |
| Error, all brands | 6.42:1 | 5.54:1 | 5.34:1 | 6.42 throughout |

The focus ring on white measures 3.52:1 for all brands and 6.42:1 on error. The disabled glyph is 2.58:1 on white and 2.05:1 on the disabled interior. Disabled controls are exempt from the active control contrast requirement.

## Optical alignment

The [shared alignment rules](../docs/design-decisions.md#19-cross-platform-optical-alignment) move only the label and description. Use Lato for MakeMyTrip and myBiz, Rubik for Goibibo. Reuse the site font metrics on touch screens.

For “Send fare alerts” and “Window seat”, the medium Figma ink centres relative to the icon centre were −0.10 px for Lato and −0.11 / +0.04 px for Rubik. Positive values are lower. With the shared corrections, the maximum difference from Figma across the three brands was 0.41 px on desktop Chromium at 1×, 0.16 px at 2×, and under 0.17 px on iOS 26.5 WKWebView and Android 16 WebView at 3×. The glyph frames stayed centred at all three sizes. These measurements cover web content in the mobile engines. Native clients should use the same frame and line heights in points or dp and verify their own text rendering.

For the medium “Label” sample, the measured ink offsets in CSS pixels changed as follows. Positive values sit below the icon centre.

| Brand font | Desktop Chromium 2× | iOS 3× | Android 3× |
|---|---:|---:|---:|
| Lato, MakeMyTrip and myBiz | −0.25 → −0.25 | −0.33 → 0 | −0.50 → −0.17 |
| Rubik, Goibibo | −0.75 → +0.25 | −0.17 → +0.17 | −0.50 → +0.17 |

A separate 3× touch simulation in desktop Chromium placed the two medium Goibibo examples up to 1.06 px above Figma. Neither mobile engine reproduced this shift. Keep the shared text corrections.

## Accessibility

A native checkbox and its label form one stop. Space or a click on the label changes the selection. Use `aria-label` for a bare control. The description joins any existing `aria-describedby` references. Set the mixed state on the DOM input and clear it when the parent selects all children. For iOS, expose a single element with its selected or mixed value. On Android, use a tri-state checkbox with a partially checked announcement.

Reserve space for a 48 × 48 hit target centred on the icon. In [List](list.md) the entire row is the label and the input stays within its row.
