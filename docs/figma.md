# Figma component pages

[Cosmos](../README.md) / [Documentation](../README.md#documentation)

Use [Button](../components/button.md) as the reference for every component page in the [Cosmos Figma file](https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/Cosmos). For components with two top-level sets such as Chip and Chip / Vertical, lay out a separate column for each set and align their first showcases. The [inventory](token-inventory.md) links each set to its spec.

## From a Figma binding to code

Look up the key in the [component inventory](token-inventory.md) or [Storybook token table](https://ivineel11.github.io/mmt-cosmos-design-tokens/?path=/docs/tokens-component--docs). Several sets can share a group. Input and PhoneInput both use `input/*`. The two Chip layouts use `chip/*`. Top app bar and Search bar have design variables in Figma but no exported token group or React component.

Figma needs separate bindings for paints that the web component combines at runtime. The [drift checker](../scripts/figma/variables.mjs) verifies these local aliases against their exact semantic targets and checks that they stay private. A local paint name is not a CSS custom property. For example, Figma uses a Button hover alias and the web Button reads `--opacity-state-layer-hover` directly.

| Interaction | Implementation |
|---|---|
| Hover | Apply `opacity.state-layer-hover` (8%) over the resting fill. |
| Press | Replace hover with `opacity.state-layer-pressed` (10%) on most controls. Button uses `button/state-layer-opacity-pressed` and both Chip layouts and Remove use `chip/state-layer-opacity-pressed` (14%). |
| Slider drag | Replace the press layer with `opacity.state-layer-dragged` (16%). The grow variant enlarges the thumb without a halo. |
| Keyboard focus | Use a separate ring. Where a tint is also present, use `opacity.state-layer-focus` (10%). Button and Chip keep their resting fill. |

List and Menu export their own layer aliases. See [web state layers](design-decisions.md#11-opacity-tokens) for nested controls and the [solid palette comparison](https://ivineel11.github.io/mmt-cosmos-design-tokens/?path=/story/components-button--state-layers) for clients that use state colours directly.

## Private optical insets

Badge, Chip, Vertical Chip, Tooltip, Segmented control, List, Menu and Input (including PhoneInput) use private Figma bindings under `optical-inset/` in MakeMyTrip. The Goibibo extension overrides them and myBiz inherits the defaults. These variables stay hidden from publishing and variable pickers. They are local layout adjustments with no exported token equivalents. Keep the public typography styles and component properties intact.

| Binding | MakeMyTrip and myBiz | Goibibo | Where to bind |
|---|---|---|---|
| `badge-top-sm` | `spacing/0` | `spacing/2` | Small Count and Text top padding. Keep `badge/padding-bottom-sm` bound below. |
| `tooltip-top` | `optical-inset/7` | `optical-inset/7-5` (7.5 px) | Plain Bubble top padding |
| `tooltip-bottom` | `optical-inset/9` | `optical-inset/8-5` (8.5 px) | Plain Bubble bottom padding |
| `tooltip-action-bottom` | `spacing/2` | `spacing/0` | Primary and Secondary control bottom padding |
| `segment-label-bottom-sm` | `spacing/2` | `optical-inset/1` | Small Label alignment frame bottom padding |
| `segment-label-bottom` | `optical-inset/1` | `optical-inset/1` | Medium Label alignment frame bottom padding |
| `input-supporting-top` | `optical-inset/7` | `optical-inset/7-5` | Input supporting text alignment frame top padding |
| `input-supporting-bottom` | `optical-inset/1` | `optical-inset/0-5` | Input supporting text alignment frame bottom padding |
| `list-row-y-comfortable` | `optical-inset/11-5` | `spacing/12` | Main vertical padding |
| `list-row-y-compact` | `optical-inset/7-5` | `optical-inset/7-5` | Main vertical padding |
| `list-text-bottom-comfortable` | `optical-inset/1` | `spacing/0` | Text bottom padding |
| `list-text-bottom-compact` | `optical-inset/1` | `optical-inset/1` | Text bottom padding |
| `list-gap-two-comfortable` | `spacing/2` | `optical-inset/1-5` | Text line gap |
| `list-gap-three-comfortable` | `spacing/2` | `optical-inset/1-75` | Text line gap |
| `list-stack-bottom-comfortable` | `optical-inset/1` | `optical-inset/0-5` | Text bottom padding |
| `list-gap-two-compact` | `optical-inset/1-5` | `optical-inset/2-5` | Text line gap |
| `list-gap-three-compact` | `optical-inset/1-75` | `optical-inset/2-25` | Text line gap |
| `list-stack-bottom-compact` | `optical-inset/1-5` | `optical-inset/0-5` | Text bottom padding |
| `list-meta-bottom-compact` | `spacing/2` | `spacing/0` | Meta alignment bottom |
| `list-header-top-comfortable` | `optical-inset/15` | `spacing/16` | Section header padding |
| `list-header-bottom-comfortable` | `optical-inset/9` | `spacing/8` | Section header padding |
| `list-header-top-compact` | `optical-inset/11` | `spacing/12` | Section header padding |
| `list-header-bottom-compact` | `optical-inset/5` | `spacing/4` | Section header padding |
| `list-trailing-y-comfortable` | `optical-inset/0-5` | `spacing/0` | Trailing vertical padding |
| `list-trailing-y-compact` | `optical-inset/0-5` | `optical-inset/0-5` | Trailing vertical padding |
| `menu-row-y-comfortable` | `optical-inset/11-5` | `spacing/12` | Comfortable row top and bottom |
| `menu-row-y-compact` | `optical-inset/7-5` | `optical-inset/7-5` | Compact row top and bottom |
| `menu-text-bottom-comfortable` | `optical-inset/1` | `spacing/0` | Comfortable Text stack bottom |
| `menu-text-bottom-compact` | `optical-inset/1` | `optical-inset/1` | Compact Text stack bottom |
| `menu-meta-bottom-compact` | `optical-inset/1` | `spacing/0` | Compact Meta alignment bottom |
| `menu-support-gap-comfortable` | `spacing/2` | `optical-inset/1-5` | Comfortable Text stack gap |
| `menu-support-bottom-comfortable` | `spacing/0` | `optical-inset/0-5` | Comfortable Supporting alignment bottom |
| `menu-support-gap-compact` | `optical-inset/1-5` | `spacing/2` | Compact Text stack gap |
| `menu-support-bottom-compact` | `optical-inset/0-5` | `spacing/0` | Compact Supporting alignment bottom |
| `chip-label-bottom-sm` | `spacing/2` | `optical-inset/1` | Small Chip and Vertical Chip label |
| `chip-text-bottom-md` | `optical-inset/1` | `optical-inset/1` | Medium labels and Large Chip secondary text |
| `chip-label-bottom-lg` | `spacing/2` | `spacing/0` | Large Chip label |
| `chip-secondary-bottom-sm` | `spacing/2` | `spacing/0` | Small and Medium secondary text in both layouts |
| `chip-removable-top-sm` | `spacing/0` | `optical-inset/0-5` | Small removable Chip label top padding and gap |
| `chip-removable-top` | `optical-inset/0-5` | `spacing/0` | Medium and Large removable Chip label top padding and gap |

Chip alignment frames keep the original line height and use centre alignment. Bottom padding lifts the text by half its value. Turn on both trailing icons and a fare to check brand switching. In a mixed row, turn on Match image height for icon instances only.

For removable Chips, keep Label alignment vertical and bind its top padding and item spacing to the same removable inset. The 0.5 px top padding lowers a single label by 0.25 px relative to the remove icon. Bind the zero-height, unpainted Two-line alignment layer below Label to Show secondary text. When the second line appears, the gap above that layer cancels the top padding and restores the standard lift.

List keeps the optical lift inside the text column. A taller trailing control retains the full vertical padding. For mixed rows, turn on Reserve image space on the narrower leading slots. Keep the zero-height sizing line unpainted. The [List state board](https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/Cosmos?node-id=3688-1590) shows all five states.

The private `List · interaction` collection carries the parent state across trailing instance swaps. Rest uses transparent stops. Hover activates the 8% label and icon paints. Pressed or focus activates only the 10% pair. Keep all four variables hidden. The row background reads opacity directly from its alias. When those opacities change, update the foreground gradient and ring percentages too.

Menu redistributes 1 px from symmetric row padding into the Text stack when a 0.5 px lift is needed. Preserve the 48 and 36 px minimums and keep the icons centred. Bind Show meta to both the Compact alignment frame and the text. The background rectangle binds its opacity to the Menu state token. Figma foreground fills and focus strokes use two identical variable-bound gradient stops. If the opacity changes, update the foreground paint percentage alongside the background variable.

In Input, the two insets total 8 px. Check a wrapped error with Show Country on and off. The icon keeps its own `input/supporting-padding-top` binding and the field height stays 56 px.

Every value aliases a primitive. Keep the optical primitives private too. The Medium Goibibo override stays explicit so future Lato edits cannot change Rubik. The [drift check](../scripts/figma/variables.mjs) verifies these exact exceptions. Test brand switching with a wrapped Tooltip, a rich footer with both actions, and both segment sizes with icons.

## 1. Page

- One page per component, named after it, such as `Snackbar`. Its sub-components, such as Snackbar / Control, live on the same page.
- From top to bottom, the page holds:
  1. the **Docs** card
  2. one **showcase** frame per component set, with the main set first and then its sub-components, 120 px apart
  3. the **examples** frame

## 2. Docs card

- A frame named `Docs`: 1100 px wide, white, radius 32, vertical auto layout, padding 32, gap 16. Its bottom edge sits 300 px above the first showcase.
- **Title:** the component name, in Lato Bold 40.
- **Description:** Lato Regular 16 in `color/text-tertiary`. Cover, in order:
  - the variant formula (for example "Hierarchy × State × Size × Intent × Surface") and the non-variant properties
  - which axes are design-only (State: Hover, Pressed and Focus exist for mocks; in code they are `:hover`, `:active` and `:focus-visible`)
  - that variants carry placeholder copy
  - the binding rule, with one exported key mapping (`button/bg-primary-default` in Figma maps to `--button-bg-primary-default` in code)
  - the spec path
- The quickest start is to clone the Button Docs card and replace its two texts.

## 3. Showcase frame

- A frame named with the plural of the set, such as `Buttons` or `Snackbars`. Fill #FAFAFA, radius 56, no auto layout, no clipping.
- **Component set:** placed 250 px in from the left and 140 px down from the top. The frame extends 126 px to the right of the set and 100 px below it.
- **Set styling:** white fill, radius 32, 80 px padding.
- **Spacing:** the grid should feel spacious, never compact. For an auto-grid set, set every column and row track to Hug, and let the set hug too. Use a column gap of about 160 and a row gap of 80; Button uses 189 and 80. When the row labels run to two or three lines, make every row track a fixed height equal to the tallest row label, and centre each variant in it. **Row labels are always at least 80 apart.** Measure from the bottom of one label to the top of the next, so tiny parts such as Chip / Remove get their rows spread out too. Each row of variants stays centred on its label; Chip and Chip / Vertical use 72 tracks for their three-line labels, and Snackbar / Control uses 48 tracks for its two-line labels. For a free-positioned set, give each row a pitch of at least the label height plus 80. Tiny parts use about 120 between columns.
- **Grid:** each column is one value of one axis. Each row is one combination of the remaining axes. Values run in the same order as the property dropdown. Every cell in a row is the same height, with its variant vertically centred.
- **Column axis:** State, when the component has one. Otherwise, use the axis that changes the look most. For Snackbar that is Intent.

## 4. Grid Legend

A frame named `Grid Legend`, the same position and size as the set, with no fill and locked. It holds one text label per column and per row:

| | Column labels | Row labels |
|---|---|---|
| Text | The variant value exactly as in the property (`Hover`) | One line per axis value (`Primary` / `Medium`), up to three lines. True / False axes use the adjective (`Selected` / `Unselected`) |
| Position | Centred on the column, top edge 60 px above the set | Right-aligned, right edge 92 px left of the set, centred on the row |
| Type | SF Mono Medium 14, `color/text-tertiary`, line height 20 | SF Mono Medium 14, `color/text-tertiary`, line height 24 |

The Figma scripting API cannot load SF Mono, so labels created by scripts come out in JetBrains Mono Medium at the same size, colour and line height. Afterwards, select the `Grid Legend` frames, unlock them and switch the font to SF Mono Medium.

## 5. Variants and examples

- Variants carry placeholder copy that names the slot: `Label`, `Title`, `Message`, `Action`. Expose each text as a TEXT component property.
- Realistic copy lives only in a separate examples frame, named `{Component} examples`, below the last showcase.
- Prefer `{component}/*` bindings for fills, strokes, radii, padding, gaps and sizes. Check private paint and optical bindings separately before publishing.

## Verify the page

Check by script that every pair of consecutive row labels has at least 80 px between their edges and each row is centred on its label. Compare the finished page with Button and review the [Figma drift report](../CONTRIBUTING.md#figma-drift). The report samples bindings, so check other variants manually.

**Never push variables through Tokens Studio.** Use [extended collections](design-decisions.md#14-brands-makemytrip-mybiz-and-goibibo) to preserve brand inheritance. Publish [Code Connect](../storybook/README.md#figma-code-connect) separately from `main` after merge.
