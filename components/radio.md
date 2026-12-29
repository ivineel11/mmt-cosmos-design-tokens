# Radio

<!-- Hand-authored. For a uSpec export, follow ../docs/uspec.md. -->

Use [Radio Material](https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/Cosmos?node-id=3255-206) to choose one option in a named group. Choosing a sibling clears the previous selection. Activating the selected option keeps it selected. Use [Checkbox](checkbox.md) for independent choices.

## API

The 60 Figma variants combine two selections, five states, three sizes and two intents. The [React component](../storybook/src/components/Radio/Radio.tsx) accepts native radio attributes, including `required` and `onChange`.

| Property | Default | Behaviour |
|---|---|---|
| `name` | Required | Use one name per group. |
| `value` | Native default | Give each option its own submitted value. |
| `checked` or `defaultChecked` | Unselected | Control selection from the group or give one option the initial selection. |
| `size` | `medium` | `small`, `medium` or `large` |
| `label`, `description` | Omitted | Figma shows both placeholder strings by default. Show Label toggles the entire text block. Show Description toggles only the second line. |
| `invalid` | `false` | Set on each option when the group has an error. Recolours the glyph and description and sets `aria-invalid`. |
| `disabled` | `false` | Overrides invalid and prevents interaction. Hover, press and focus follow the browser. |
| `wrapper` | `label` | Use `span` when a List row already supplies the label. |

```tsx
<fieldset>
  <legend>Seat preference</legend>
  <Radio name="seat" value="window" label="Window seat" defaultChecked />
  <Radio name="seat" value="aisle" label="Aisle seat" description="Easy access" />
</fieldset>
```

## Structure

Use the [same frame, text insets, label and description styles as Checkbox](checkbox.md#structure). The [original glyphs](../storybook/src/components/material-glyphs/) are Material Symbols Rounded at weight 300, grade 0 and optical size 24. Preserve the 24-unit view box. Inset the circular backplate by 3.25 units on each side.

| Measurement | Small | Medium | Large |
|---|---:|---:|---:|
| `radio/control-size-*` frame | 20 | 24 | 32 |
| Visible ring diameter, approximately | 15.8 | 19 | 25.3 |
| Visible dot diameter | 7.5 | 9 | 12 |
| `radio/state-layer-size-*` halo and outer focus diameter | 28 | 32 | 40 |
| Frame to text gap | 8 | 8 | 8 |
| Space above text | 2 | 2 | 4 |

The `radio_button_unchecked` glyph uses `radio/border-unselected-default`. In `radio_button_checked`, the ring uses `radio/border-selected-default` and the dot uses `radio/dot-selected-default`. The same mask supplies both shapes. The older dot size and border width exports remain for compatibility. Applying them over the SVG would change the proportions.

## State layers

Follow the [shared opacity and focus rules](checkbox.md#state-layers) with the `radio` prefix. The `radio/bg-default` backplate stays opaque in both selections. Darken the selected brand ring and dot together. Use the error tokens for the ring, dot, description and focus outline when invalid. Disabled overrides the error colours and uses `radio/bg-disabled`.

## Contrast

[Measured ratios by brand](checkbox.md#contrast) apply to both controls. The ring and dot share a colour across all three brands. The white centre keeps the dot distinct even when a halo is visible. The keyboard indicator combines a 10% halo with a separate 2 px outline.

## Optical alignment

Align the centre of the first label line with the glyph frame. Keep the frame fixed when text wraps or the description is visible. See the [cross-platform measurements](checkbox.md#optical-alignment) for the shared layout.

## Accessibility

Use a fieldset and legend for the group. Tab enters at the current selection. Arrow keys move the selection, and Tab leaves the group. Supply an accessible name for every bare radio. Associate a shared error message with the group and keep individual descriptions on the relevant options.

On iOS expose the selected option and group label to VoiceOver. On Android use a selectable group with a radio role for each option. Keep the dot as a visible selection cue. Allow 48 × 48 for the hit target, or use the entire [List](list.md) row.
