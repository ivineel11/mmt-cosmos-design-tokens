# Major Design Decisions

[Cosmos](../README.md) / [Documentation](../README.md#documentation)

Use this guide to choose roles and review changes. Jump to [colour roles](#3-semantic-color-taxonomy), [typography](#which-text-role), [brands](#14-brands-makemytrip-mybiz-and-goibibo), [contrast exceptions](#15-azure-contrast-exception-31-following-apple), [motion](#16-motion-tokens), [optical side padding](#17-optical-side-padding), [icon weight](#18-icon-weight) or [cross-platform optical alignment](#19-cross-platform-optical-alignment).

## 1. Three-tier token model (primitives → semantic → component)

| Layer | Purpose | Who uses it |
|-------|---------|-------------|
| **Primitives** | Raw design values — hex colors, pixel sizes, font stacks | Token authors, design system maintainers |
| **Semantic** | Role-based names that describe *intent* (`text-primary`, `control-brand`) | Product engineers, designers in Figma |
| **Component** | Per-component keys for every property × variant × state (`button/bg-primary-hover`, `checkbox/border-selected-error-pressed`, `radio/dot-selected-default`) | Design system components, and the Figma variable bindings behind them |

**Why:** Primitives can be updated globally (e.g. re-tint the brand palette) without touching component code. Semantic tokens give engineers stable, meaningful API names that survive palette changes. Shared component keys connect Figma bindings to code. Multiple component sets can use one group. Private optical insets stay in Figma, and [fixed dimensions](#7-semantic-spacing-via-space) can reference a primitive when the layout scale has no matching step.

A component tier is only worth the key count when a component has enough variant × state combinations to make the mapping non-obvious. Button (301 tokens), Checkbox (75 tokens), Radio (63 tokens) and Chip (86 tokens, shared by the horizontal and vertical sets) qualify; a one-off layout does not — use semantic tokens there.

## 2. Tokens Studio as the authoring format

- Each token uses the Tokens Studio fields `value` and `type`.
- `$metadata.tokenSetOrder` enforces build order.
- `$themes` defines [MakeMyTrip, myBiz and Goibibo](#14-brands-makemytrip-mybiz-and-goibibo). Controls on dark sections use an [Inverse surface](#13-inverse-surface-controls-on-dark-sections).

## 3. Semantic color taxonomy

Semantic colors are grouped by **role**, not by hue:

| Role prefix | Meaning |
|-------------|---------|
| `canvas`, `canvas-secondary` | Page-level background (the canvas) |
| `surface-*` | Containers behind content — sections, cards, sheets, menus, list groups, banners, tooltips, snackbars |
| `control-*` | The body of an element itself — controls (buttons, checkboxes, chips, switches, inputs), emphasis marks (badges, status dots, icon wells) and the hover and pressed state of a tappable row |
| `text-*` | Foreground text |
| `border-*` | Strokes and dividers |
| `icon-*` | Icon fill colors |

A name reads **role → intent → emphasis → inverse → state**, and a part is left out when it is the default: `control-danger-subtlest-hover`, `text-brand-inverse-pressed`, `control-brand`. The first word is the role a designer looks for, so the names carry no `bg` prefix.

| Suffix | Meaning |
|--------|---------|
| `brand`, `brand-secondary`, `info`, `success`, `caution`, `danger` | Semantic intent. `danger` is red (errors and destructive actions); `caution` is amber |
| `subtle` / `subtlest` / `strong` | Emphasis. The solid control step has no word (`control-info`); `subtle` and `subtlest` are its tints |
| `inverse` | For use on an inverted or dark background |
| `text-on-{control}`, `icon-on-{control}` | Contrast-safe text and icons on the control they name: `text-on-brand` sits on `control-brand`, `text-on-danger-subtlest-hover` on `control-danger-subtlest-hover` |
| `text-on-surface-{surface}` | The same for a tinted surface that deepens on interaction |
| `hover` / `pressed` | Interaction steps of the token they extend |

### States

**A component colour never borrows another state.** A solid pressed checkbox token may be the same colour as a hovered button today, but it takes `control-brand-subtle`, not `control-brand-subtlest-hover`. Otherwise, retuning the hover would quietly change the press. When a component needs a colour that only exists as another state, use a resting role with that colour, or add one. The lint rule `tokens/borrowed-state` checks this.

| Need | Use |
|---|---|
| Press of a brand control that starts white or transparent (solid Checkbox and Radio tokens, Text Button, Slider halo) | `control-brand-subtle` |
| The same for a destructive control | `control-danger-subtle` |
| A row that is open or focused, not hovered | `control-secondary` |
| Hover of a control inside an already tinted control (the remove button on a selected Chip) | `control-brand-subtle-hover` |
| An area inside a dark container | `surface-inverse-secondary` |

### Surface or control

`surface-*` and `control-*` often share a colour (`surface-brand` and `control-brand-subtlest` are both `azure.50`), so never choose between them by colour. Choose by **what the colour belongs to**:

- **Control:** the colour is the body of the element itself, the shape that *is* the control or the mark. Take away the colour and the element loses its shape.
- **Surface:** the colour is an area that holds other content. Take away the colour and the content is still there, just without a backdrop.

| Use `control-*` for | Use `surface-*` for |
|---|---|
| Buttons, including the tinted secondary, tertiary and text button states | Page sections, wells and grouped areas |
| Checkbox and radio boxes, switch tracks and thumbs | Cards, sheets, dialogs and popovers |
| Chips, segmented control tracks and thumbs | Menu panels and list groups |
| Slider tracks and halos | Banners, snackbars and tooltips |
| Input field bodies | A card or section that is tappable as a whole, on hover or press (those steps are [retired](token-inventory.md#retired-tokens) until a component needs them) |
| Badges, counters and status dots | Scrims and dark overlays (`surface-inverse`) |
| Icon wells, such as the leading circle of a list row | A disabled section or card (`surface-disabled`) |
| Skeleton blocks | |
| Rows inside a container on hover or press: list rows and menu items, destructive ones included | |

**Rows are controls.** A menu item or list row is transparent at rest, so its container shows through. The web component blends an interaction layer over the row. The solid palette assigns control tokens to these states, including `control-hover` and `control-pressed` for neutral rows, `control-danger-subtlest-hover` and `-pressed` for a destructive item. Surface hover and pressed steps are only for a card or section that is tappable as a whole. No component has one yet, so those steps and their text and icon pairs are [retired](token-inventory.md#retired-tokens) until one does. Rule of thumb: a surface keeps one colour behind its content; anything that is a control, a mark, or the state of a tappable row takes a control token.

**A control on a surface keeps its own token.** A button in a snackbar or a chip on a card takes `control-*`, whatever surface it sits on. The reverse holds for dark containers: an inverse snackbar and a dark tooltip are both `surface-inverse`, while a dark badge or the slider value label is `control-inverse`.

**Disabled follows the same split.** A disabled control uses `control-disabled-*`; a whole unavailable section or card uses `surface-disabled` or `surface-disabled-subtle`. The disabled chip and the disabled list icon well use the lightest step, `control-disabled-subtlest` (`neutral.50`), because `control-disabled-subtle` (`neutral.100`, the disabled input field) would vanish on the grey canvas.

**Pair the foreground with the same role.** Labels and icons on a control use `text-on-*` and `icon-on-*` (`text-on-brand-subtlest-hover` on a hovered tertiary button); on a surface at rest they use the plain role (`text-danger` on `surface-danger`, `text-brand` on `surface-brand`). A destructive menu item is a row, so its label is `text-on-danger-subtlest-hover`. Even when the two resolve to the same colour, the right pairing keeps the meaning clear in Figma and lets the two roles diverge later, for example in another brand.

### Canvas and container pairing

MakeMyTrip screens sit on one of two canvases: white or grey. The container on top of a canvas must be the *other* colour, and the token names encode that pairing. **Match the suffix:**

| Canvas (page) | Container on it | Result |
|---------------|-----------------|--------|
| `canvas` (white, `neutral.0`) | `surface` (grey, `neutral.100`) | Grey wells, grouped sections and list backgrounds on a white page |
| `canvas-secondary` (grey, `neutral.100`) | `surface-secondary` (white, `neutral.0`) | White cards, sheets and menus on a grey page |

The crossed pairs, `canvas` + `surface-secondary` and `canvas-secondary` + `surface`, resolve to the same colour twice and have no contrast. Use them only when the container carries its own `border` or elevation.

For nested content, keep alternating. A grey well inside a white card on a grey page is `surface` again.

`control-secondary` (segmented tracks, skeletons) is the same grey as `canvas-secondary`. On the grey canvas, give those elements a `border` or put them inside a `surface-secondary` container.

Interactive controls take their body colour from `control`, never from `canvas`. That way a checkbox or radio stays white whichever canvas it sits on.

Chips follow the same rule, and their border toggle is what adapts them to the canvas. A borderless chip is white on the grey `canvas-secondary` canvas. On white pages and cards, switch the border on. The solid palette’s chip hover and pressed fills (`control-hover`, `control-pressed-subtle`) are both the same grey as `canvas-secondary`, so a borderless chip hovered or pressed on the grey canvas loses its fill and only its label remains; use `control-pressed` where a press must read on either canvas. On grey, selected filters show a check or keep their leading artwork with a visible outline. In the solid palette, a selected Chip or Vertical Chip uses `border-on-brand-subtlest-hover` against its hover tint. The vertical chip keeps the same toggle for unselected chips, but a selected vertical chip always draws its border: it has no free slot for a check icon, so the border is what keeps selection from relying on the fill colour alone.

## 4. Color scale system

- **15 palettes:** neutral, azure, red, orange, amber, yellow, lime, green, blue, indigo, violet, purple, fuchsia, pomegranate, thunderbird
- **Brand ramps:** `azure` (MakeMyTrip), `pomegranate` (myBiz) and `thunderbird` (Goibibo). MakeMyTrip relies on the azure exception, and myBiz and Goibibo on the brand-role exception (section 15). `orange` is no longer a brand ramp but stays available
- **11–12 steps per palette:** `50`, `100`–`900`, `950`, plus `0` on neutral only
- **Neutral is special:** includes both `0` (white) and `50`–`950`; other palettes start at `50`
- **Brand primary (interactive):** semantic brand roles rest on `color.azure.700` = `#0088FF`, matched to the MakeMyTrip product primary. White on it reads at 3.52:1, accepted under the azure exception (section 15). The lighter `color.azure.600` = `#0698FF` carries the hover steps (`text-brand-hover`, `border-brand-hover`); `border-focus` sits on 700 and inline links on 800.

## 5. One typeface per brand (Lato, Rubik for Goibibo)

Each brand sets every typography role (headline, title, paragraph, body and label) in one typeface. MakeMyTrip and myBiz use **Lato**. Goibibo uses **Rubik**. There is no display scale and no letter-spacing tokens.

Disable **Ligatures** (`liga`) and **Rare ligatures** (`dlig`) in every shared and Button text style for both fonts. Keep contextual alternates and kerning unchanged. In Figma, edit the style under **Type details → Details → Letterforms**. In apps, apply the [platform typography settings](platform-usage.md) to the base text style.

| Brand | Font | regular | bold | heavy |
|-------|------|---------|------|-------|
| MakeMyTrip, myBiz | Lato | 400 | 700 | 800 (Heavy) |
| Goibibo | Rubik | 400 | 600 (SemiBold) | 700 (Bold) |

**Token releases do not include fonts.** For MakeMyTrip and myBiz, use [Lato 2.015](https://www.latofonts.com/download/) across weights to match the letterforms and spacing in Figma. Storybook and the docs site share [one stylesheet](../docs-site/public/fonts/lato.css). Copy it, its Lato WOFF2 files and the [licence](../docs-site/public/fonts/lato-OFL.txt) into your app’s `fonts/` folder. Load [Rubik](https://fonts.google.com/specimen/Rubik) for Goibibo.

```css
@import "./fonts/lato.css";
@import url("https://fonts.googleapis.com/css2?family=Rubik:wght@400;600;700&display=swap");
```

**Include the actual Heavy (800) face.** Without it, a browser can substitute Black (900) for Heavy and change the appearance of button labels. Bundle Heavy with Regular and Bold in the iOS and Android apps. Install the same Lato release on each machine that edits the styles in Figma.

Typography tokens are **composite** — each bundles `fontFamily`, `fontWeight`, `fontSize`, and `lineHeight` in a flat `{group}.{size}.{weight}` shape (e.g. `body.medium.regular`). The build pipeline expands them into individual output properties. Radius, icon, and space T-shirt sizes (`radius.md`, `icon.lg`, `space.md`, etc.) are unrelated and keep their existing names.

### Which text role

| Role | Use it for | Line height |
|---|---|---|
| `headline` | Page and screen titles, always in Heavy | 1.25–1.33× |
| `title` | Names of a contained piece of UI: cards, sheets, dialogs, list groups | 1.33–1.43× |
| `paragraph` | Text the user reads in full: hotel and property descriptions, reviews, FAQ answers, policies, terms and fare rules | 1.5–1.63× |
| `body` | Short copy inside a component: list rows, card details, snackbar and tooltip messages, input values, helper and error text | Same as label |
| `label` | Text that names a control: buttons, tabs, chips, menu items, badges | 1.33–1.5× |

**Paragraph or body.** Decide by where the text sits, not by how long it happens to be:

- **Inside a component, use body, even when it wraps.** Components size themselves from body metrics, such as a 48 List row or a 56 Input. A two-line snackbar or a wrapped list supporting line stays body.
- **On a reading surface, use paragraph.** This covers a page section, a sheet, or an expanded About this hotel area, where the text runs to three lines or more and the user reads it from start to finish.
- **When unsure, ask whether the text can be clamped.** Text that can be cut to one or two lines with an ellipsis is body. Text that must be read in full is paragraph.
- **Match the size to the surface.** `paragraph.medium` is the default. `paragraph.large` is for spacious reading screens such as guides and articles. `paragraph.small` is for terms, fare rules and other fine print.

Paragraph comes in regular and bold only. Bold marks a lead-in or a key fact inside a block. Promotional emphasis belongs in headline or title heavy, not in reading text.

**Space between paragraphs** comes from the spacing scale, not from the text style. Put `space.md` (16) between blocks of `paragraph.large` or `paragraph.medium`, and `space.sm` (12) between blocks of `paragraph.small`. iOS and Android text styles have no paragraph spacing, so a gap token keeps every platform the same.

## 6. T-shirt sizing for radius, icon, and space tokens

Semantic radius, icon, and space tokens use abstract size names (`xs`, `sm`, `md`, …) that map to primitive pixel values. This decouples component code from raw numbers. Durations follow the same scale (`duration.xs` … `duration.2xl`), where a larger size means a longer animation — see [Motion tokens](#16-motion-tokens).

Opacity is deliberately **not** t-shirt sized. There is no perceptual scale to size, so its semantic tier names the thing being dimmed (`opacity.scrim`, `opacity.state-layer-focus`) and mirrors the numeric ramp for everything else — see [Opacity tokens](#11-opacity-tokens).

## 7. Semantic spacing via `space.*`

Primitives keep the numeric scale (`spacing.0` … `spacing.64`, plus negatives). Product layout should prefer the semantic **`space.*`** aliases (`space.none` … `space.7xl`), which reference those primitives. The semantic root is `space` (not `spacing`) so flat outputs stay collision-free (`--space-md` vs `--spacing-16`). Negative spacing stays primitive-only for optical tweaks. The same clipped-root logic separates `opacityScale.*` from `opacity.*`, where it is forced rather than chosen — see [Opacity tokens](#11-opacity-tokens). Leftover mid-steps (`10`, `44`, `52`, `56`, `60`, `86`, `200`, `240`, `320`) remain primitive-only when no semantic step fits — `10` remains for the legacy `radio/dot-size-md` export. Material Radio takes its dot from the SVG, `86` exists for `button/min-width`, the one shared minimum that lets a stretched button keep its width when its size changes, `200` and `320` exist for `menu/min-width` and `menu/max-width`, the width range a menu panel hugs its rows within, and `240` exists for `tooltip/max-width`, where a Plain tooltip wraps; `320` also caps a Rich tooltip (`tooltip/rich-max-width`).

## 8. Gradient tokens (currently unused)

Cosmos ships 0 gradient tokens. The [native colour transforms](architecture.md#native-color-transforms-ios--android) support CSS gradient strings for future use.

## 9. Build pipeline customizations

The [build pipeline](architecture.md#build-pipeline-internals) preserves cross-set aliases, normalizes negative keys and converts dimensions, shadows, colours and motion into each platform’s native types.

## 10. Flat output namespace

The build drops the tier names from every platform output. CSS, Swift, Kotlin and `brands.ts` flatten each path into a single name. `tokens.ts` preserves the nested groups. Component tokens stay distinguishable because their group name leads the key (`checkbox-`, `button-`).

| Platform | Naming convention | Example (semantic) | Example (component) |
|----------|-------------------|--------------------|---------------------|
| CSS | kebab-case with CTI prefix | `--color-control-brand` | `--checkbox-bg-selected-hover` |
| `tokens.ts` | Nested keys | `tokens.color["control-brand"]` | `tokens.checkbox["bg-selected-hover"]` |
| `brands.ts` / Swift / Kotlin | camelCase | `colorControlBrand` | `buttonBgPrimaryDefault` |

Where a family spans both tiers, the primitive root carries the longer technical name and the semantic root the short one, so the two never collide in the flat namespace:

| Primitive | Semantic |
|-----------|----------|
| `--spacing-16` | `--space-md` |
| `--border-radius-8` | `--radius-md` |
| `--icon-size-24` | `--icon-md` |
| `--opacity-scale-45` | `--opacity-45`, `--opacity-scrim` |
| `--shadow-offset-4`, `--shadow-blur-12` | `--shadow-raised` |
| `--border-width-1` | `--stroke-default` |
| `--duration-scale-150` | `--duration-sm` |
| `--easing-curve-out-strong` | `--easing-standard` |
| `--duration-scale-300`, `--bounce-scale-10` | `--spring-snappy` |

## 11. Opacity tokens

For scrims and interaction layers, apply opacity **to a colour token**. The only 8-digit hexes are in the `color.alpha.*` palette: `transparent`, and the five shadow colours, which need their alpha inside the colour because a shadow layer takes a single colour (see Shadow tokens below). There is no `rgba()` anywhere. A scrim is `color.surface-inverse` rendered at `opacity.scrim`; Radio uses `radio/state-layer-opacity-focus` for its halo and `radio/focus-ring` for the opaque keyboard outline in Figma and on the web. Keeping the two separable is what lets a state layer take its control's own content colour.

**Primitives are keyed by percent and valued as decimals.** `opacityScale.32` = `0.32`. The key is the number Figma's opacity binding holds; the value is the number CSS, SwiftUI and Compose want. This is a deliberate exception to the "name is the value" rule that governs the other primitive scales, and it is what makes the Figma file and `tokens.json` verifiable against each other at a glance.

**The two tiers need different roots, and that is forced rather than chosen.** `excludeParentKeys` deep-merges same-named group roots, so a semantic `opacity.30` sharing a root with primitive `opacity.30` would silently collapse into one token instead of two. Hence `opacityScale.*` (primitive) and `opacity.*` (semantic), following `spacing`→`space` and `iconSize`→`icon`.

**Every ramp step is mirrored into the semantic tier**, because product code may only consume semantic tokens. `--opacity-*` is the consumer surface; `--opacity-scale-*` is authoring-only. `mmt/validate-opacity` fails the build if the two lists drift apart.

**`ts/opacity` is deliberately not registered.** That sd-transforms transform would coerce a Figma-exported `"10%"` into `0.1` and leave the build green while `tokens.json` — the file humans and LLMs read as the source of truth — quietly held two notations. Failing loudly is the point; do not "fix" this by adding it.

**Disabled controls use solid neutrals** such as `text-disabled`, `control-disabled-strongest` and `border-disabled-subtle`. This keeps disabled colours predictable over tinted surfaces. Disabled controls receive no interaction layer.

**Web state layers.** The interaction tokens are `opacity.state-layer-hover` (8%), `opacity.state-layer-pressed` (10%) and `opacity.state-layer-focus` (10%). Press replaces hover. Keyboard focus adds a 2 px ring to the focused target. The component determines which surfaces receive feedback.

- **Combined** applies feedback to both surfaces for List selection rows and actions inside Input and Phone Input.
- **Contextual** keeps the selected [chip](../components/chip.md#color) or open [menu row](../components/menu.md#color) at its resting fill while the Remove button or submenu item receives feedback.
- **Independent** applies feedback only to the targeted [tab](../components/tab.md#color). The underline follows selection, even when keyboard focus moves elsewhere.

Button and both Chip orientations use 8% hover. When pressed, `button.state-layer-opacity-pressed` and `chip.state-layer-opacity-pressed` resolve to `opacity.14` (14%). Remove uses the Chip value on its own circle. Keyboard focus alone keeps the resting fill and adds a 2 px ring.

Checkbox, Radio, Switch, actionable List rows, regular Menu items, all Tab layouts, Segmented control and Slider use the shared hover and press opacities on web. Slider drag replaces press with `opacity.state-layer-dragged` (16%). Disabled controls keep their solid fills. Snackbar and Tooltip actions layer the resting label or icon colour over the surface at 8% on hover and 10% on press. Focus alone shows the ring. The solid state colours remain available for clients that use them.

The layer starts from the resting colours each time. On a solid brand fill, darken the fill under white content. On a tinted surface, deepen the foreground where the tint would reduce contrast. Keep the solid state tokens for native consumers, Figma components that use them and the Storybook comparisons.

List uses the three `list/state-layer-opacity-*` aliases and separate label and icon tints. A keyboard user gets one 2 px ring on the actionable row or its control. Text-only groups stay flush. Mixed groups align their dividers and titles with the widest leading slot.

Menu uses the same layers in Figma and on the web. The three `menu/state-layer-opacity-*` aliases follow the shared interaction opacities. The foreground wash deepens secondary text and icons, destructive labels, checks and the keyboard ring. The 2 px ring stays inside the row and contrasts with both the panel and the tinted fill. See the [Menu state comparison](https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/Cosmos?node-id=3763-698).

Pressed contrast on the white canvas with the component’s own layer, measured against the rendered fill in the [web interaction tests](../storybook/visual/state-layer-interactions.spec.ts)

| Foreground | MakeMyTrip | myBiz | Goibibo |
|---|---:|---:|---:|
| Checked Menu item, checkmark | 3.40:1 | 3.24:1 | 3.23:1 |
| Selected tab, label | 3.73:1 | 3.54:1 | 3.53:1 |
| Primary Button, white label (14%) | 4.52:1 | 4.34:1 | 4.32:1 |
| Selected single-action chip, label (14%) | 3.61:1 | 3.35:1 | 3.45:1 |

## 12. Shadow tokens

Cosmos has one elevation scale, written as shadows. There is no separate `elevation` number: on web a shadow is what elevation looks like, and iOS and Android get the same layers so the three platforms match.

**Four heights, named by what sits there, plus two softer cards.**

| Token | For | Layers (y / blur / alpha) |
|-------|-----|---------------------------|
| `shadow.card` | Cards and tiles resting on the page | 1 / 2 / 8%, 2 / 6 / 6% |
| `shadow.card-subtle` | Alternative to card at about half the weight, where a border would feel heavy | 1 / 2 / 4%, 2 / 8 / 4% |
| `shadow.card-soft` | Alternative to card that is diffuse with almost no edge, for feature and promotional cards | 2 / 8 / 4%, 8 / 24 / 6% |
| `shadow.raised` | Hovered or dragged cards, sticky headers, floating buttons | 2 / 4 / 8%, 4 / 12 / 8% |
| `shadow.sticky-bottom` | Bars pinned to the bottom of the screen: sticky footers, bottom navigation | −2 / 4 / 8%, −4 / 12 / 8% |
| `shadow.overlay` | Menus, dropdowns, popovers, tooltips, toasts | 4 / 8 / 8%, 8 / 24 / 12% |
| `shadow.modal` | Dialogs and bottom sheets, always over the scrim | 8 / 16 / 12%, 16 / 48 / 16% |

**Two layers, no spread.** Each shadow is a tight *key* layer that defines the edge and a soft *ambient* layer that carries the height. Shopify Polaris, which this scale was studied against, stacks five to seven layers per step and uses spread; that cannot be carried to mobile, because SwiftUI's `.shadow` draws one layer with no spread and Compose's `Modifier.shadow` takes only an elevation. Two layers are the most that stay identical everywhere, and `tokens/shadow` rejects a third layer, a spread or an inner shadow.

**No ring.** Polaris draws the card edge with a 1px shadow layer. In Cosmos the edge stays a `border-*` token, so a shadow only ever means height.

**Primitives follow typography.** A shadow is a composite of primitives, the way a text style is. `shadowOffset.*` and `shadowBlur.*` are named after their pixel value, and the colours are `color.alpha.neutral-950-{percent}`: neutral 950 (the text colour, not pure black) with its alpha in the hex. They are keyed `{family}-{step}-{percent}` and `describe-primitives.mjs` checks each hex against its key.

**Light only.** Cosmos has no dark theme yet. When it does, the shadows will need their own dark values (a dark page needs far stronger shadows to read), which the role names already allow for.

**Upward shadow.** `shadow.sticky-bottom` is `raised` mirrored: the same blur and alpha, with negative `y` offsets so the shadow falls onto the content above a bar pinned to the bottom edge. It is the only consumer of the negative `shadowOffset.*` steps.

**Not included yet:** inset shadows for pressed wells.

## 13. Inverse surface (controls on dark sections)

Cosmos has one light theme, but products still place controls on dark sections: hero banners, offer cards on navy, dark tooltips and snackbars, and photos under a scrim. A light control fails there. Brand blue text (`#0088FF`) is 5.62:1 on `#0A0A0A` but only 3.50:1 on navy (`azure.950`), and a light grey disabled fill turns into a bright slab. Button therefore has an **Inverse** surface. Its `button/*-inverse-*` keys put the surface after the hierarchy, for example `button/label-secondary-inverse-destructive-hover`.

- **Inverse, not dark mode.** A dark theme would be a mode on the semantic collection, and the `button/*` keys would follow it unchanged. Inverse is a surface inside the light theme, named by role, so it stays valid when a dark theme arrives and inverted surfaces flip to light.
- **Solid palette on dark.**
  - Labels sit at step 300 (`text-brand-inverse` `#83DFFF`, `text-danger-inverse` `#FFA2A2`).
  - Icons and outlines sit one step deeper, at 400, like the existing inverse status icons.
  - Hover and pressed get lighter by one step each, mirroring light, where they get darker.
- **Translucent tints.** Hover, pressed and the Tertiary fill must work on near-black, on navy and on photos. They are a colour (`control-brand-inverse`, `control-danger-inverse`) rendered at a `button/bg-opacity-*` token (10, 15 or 20%). This is the same split as a scrim or Radio's state layer, never an alpha hex. Disabled stays solid (`control-inverse-disabled`).
- **Web interaction.** Primary darkens the resting fill beneath white content. The other hierarchies tint the surface with the resting foreground. On inverse Tertiary, the resting tint stays underneath. See [Button](../components/button.md#color) for the 8% hover and 14% press layers.
- **Primary in the solid palette.** The brand and destructive fills are shared with light, so Primary is the same button on every surface. Its hover and pressed fills get darker, and the pressed fill is only 2.72:1 against `#0A0A0A`. The white label reads at 3.52:1 at rest (the azure exception, section 15) and 5.53:1 or more on hover and press.
- **Contrast is linted on the dark canvas.** `tokens/contrast` checks an `-inverse` key against `surface-inverse`, blending a tint over it at its `bg-opacity-*` value first.

## 14. Brands (MakeMyTrip, myBiz and Goibibo)

Cosmos serves more than one brand. MakeMyTrip is the default brand. myBiz, the corporate travel brand inside the MakeMyTrip app, differs only in its brand colour: pomegranate instead of azure, with `pomegranate.400` as its primary. Goibibo differs in its brand colour, thunderbird with `thunderbird.600` as its primary, and in its typeface: Rubik instead of Lato, with its own weights.

**A brand is a list of value overrides on semantic tokens.** It cannot add, rename or describe a token. The default brand is the plain `primitives` → `semantic` → `component` chain. Another brand adds a `brands/{id}` set that sets new values for a few semantic tokens. Component tokens alias semantic tokens, so every component follows without a component token changing.

```
primitives (azure, pomegranate, thunderbird, …)  →  semantic  →  component
                                     ↑
                    brands/mybiz overrides 66 semantic colours
                    brands/goibibo overrides the same 66 colours, typeface.default, weight.bold, weight.heavy and weight.button-label
```

This is exactly what a **Figma extended collection** does. In Figma the semantic set is the collection named **MakeMyTrip**, the parent. Its **myBiz** and **Goibibo** extensions override the same values as their brand sets and inherit everything else, including new variables, descriptions and scopes. Switching a frame between brands is one click: **Appearance → variable mode → myBiz** or **Goibibo** (or back to MakeMyTrip). The Figma collection is named after the default brand, while the JSON set keeps the tier name `semantic`. The build never reads Figma names, so the two can differ. Do not push variables to Figma from Tokens Studio: it matches collections by name, so it would recreate a `semantic` collection, and it models brands as modes, not extensions.

**Secondary brand colour.** Each of the 35 active brand roles has a matching `brand-secondary` role. Choose it when a design calls for the second brand colour. Button hierarchy is independent of this choice. A Secondary Button still uses `text-brand`, `icon-brand` and `border-brand` at rest.

Each secondary role starts with the same primitive as its primary counterpart in the table below. For example, `control-brand-secondary` points directly to `azure.700` in MakeMyTrip, `pomegranate.400` in myBiz and `thunderbird.600` in Goibibo. The two families can change independently. When remapping a palette, check each state with its matching text and icon, including the inherited white `text-on-brand-secondary` and `icon-on-brand-secondary` on solid fills.

**Only brand roles change.** Info, links and the focus ring stay azure in every brand, and danger stays red, because they signal status and interactivity, not brand. `text-on-brand` and `icon-on-brand` stay white.

| Semantic token | MakeMyTrip | myBiz | Goibibo |
|---|---|---|---|
| `surface-brand`, `control-brand-subtlest` | `azure.50` | `pomegranate.50` | `thunderbird.50` |
| `control-brand-subtlest-hover`, `control-brand-subtle` | `azure.100` | `pomegranate.100` | `thunderbird.100` |
| `control-brand-subtlest-pressed`, `control-brand-subtle-hover` | `azure.200` | `pomegranate.200` | `thunderbird.200` |
| `control-brand-inverse` | `azure.400` | `pomegranate.300` | `thunderbird.400` |
| `control-brand` | `azure.700` | `pomegranate.400` | `thunderbird.600` |
| `control-brand-hover` | `azure.800` | `pomegranate.500` | `thunderbird.700` |
| `control-brand-pressed` | `azure.900` | `pomegranate.600` | `thunderbird.800` |
| `text-brand`, `border-brand`, `icon-brand` | `azure.700` | `pomegranate.400` | `thunderbird.600` |
| `text-brand-hover`, `border-brand-hover`, `icon-brand-hover` | `azure.600` | `pomegranate.500` | `thunderbird.700` |
| `text-brand-pressed`, `border-brand-pressed`, `icon-brand-pressed` | `azure.800` | `pomegranate.600` | `thunderbird.800` |
| `text-on-brand-subtlest-hover`, `border-on-brand-subtlest-hover`, `icon-on-brand-subtlest-hover` | `azure.800` | `pomegranate.600` | `thunderbird.800` |
| `text-on-brand-subtlest-pressed`, `icon-on-brand-subtlest-pressed` | `azure.900` | `pomegranate.700` | `thunderbird.900` |
| `text-brand-inverse`, `border-brand-inverse-hover`, `icon-brand-inverse-hover` | `azure.300` | `pomegranate.200` | `thunderbird.300` |
| `text-brand-inverse-hover`, `border-brand-inverse-pressed`, `icon-brand-inverse-pressed` | `azure.200` | `pomegranate.100` | `thunderbird.200` |
| `text-brand-inverse-pressed` | `azure.100` | `pomegranate.50` | `thunderbird.100` |
| `border-brand-inverse`, `icon-brand-inverse` | `azure.400` | `pomegranate.300` | `thunderbird.400` |

**Contrast.** myBiz sits three steps lighter than MakeMyTrip on its own ramp: its primary is `pomegranate.400` (`#FF4929`), and hover and pressed get darker (500, 600) because the step lighter than 400 is too faint. Goibibo sits one step lighter: its primary is `thunderbird.600` (`#F45900`), and hover and pressed get darker (700, 800) because `thunderbird.500` reads at only 2.70:1 on white. Surface tints and the inverse roles keep the MakeMyTrip steps in both brands, apart from the myBiz inverse roles. MakeMyTrip uses the azure exception, and myBiz and Goibibo the brand-role exception, all 3:1 (section 15):

| Pairing | MakeMyTrip (azure) | myBiz (pomegranate) | Goibibo (thunderbird) |
|---|---|---|---|
| White label on `control-brand` | 3.52:1 (700, azure exception) | 3.36:1 (400, brand-role exception) | 3.34:1 (600, brand-role exception) |
| `text-brand-hover` on white | 3.02:1 (600, non-text only) | 3.77:1 (500) | 4.85:1 (700) |
| `text-on-brand-subtlest-hover` on its tint | 4.77:1 (800 on 100) | 3.54:1 (600 on 100) | 6.07:1 (800 on 100) |
| `text-brand-inverse` on `#0A0A0A` | 13.16:1 (300) | 12.26:1 (200) | 11.86:1 (300) |
| Inverse Primary pressed fill on `#0A0A0A` (known gap) | 2.72:1 (900) | 4.48:1 (600) | 2.83:1 (800) |

**Typography per brand.** The 36 shared text styles share their sizes, line heights and roles across brands. Each style reads its family from `typeface.default` and its weight from `weight.regular`, `weight.bold` or `weight.heavy`, the only place a semantic token aliases another semantic token (see [typography mappings](token-mappings.md#typography-mappings)). In Figma, `typeface/default` selects the family. The string variables `weight/regular`, `weight/bold` and `weight/heavy` select the exact face by name. Button has three separate styles bound to `weight/button-label`. This selects Lato Heavy for MakeMyTrip and myBiz and Rubik SemiBold for Goibibo. Figma primitives under `fontWeight/` store face names such as Heavy. Platform builds use the corresponding numeric weights, such as 800.

| Semantic token | MakeMyTrip, myBiz | Goibibo |
|---|---|---|
| `typeface.default` | `fontFamily.lato` (Lato) | `fontFamily.rubik` (Rubik) |
| `weight.regular` | `fontWeight.regular` (400) | `fontWeight.regular` (400) |
| `weight.bold` | `fontWeight.bold` (700) | `fontWeight.semibold` (600) |
| `weight.heavy` | `fontWeight.heavy` (800) | `fontWeight.bold` (700) |
| `weight.button-label` | `fontWeight.heavy` (800) | `fontWeight.semibold` (600) |

Button uses `weight.button-label` with the existing label metrics. This keeps the stronger Lato weight specific to Button and preserves the Goibibo weight.

Rubik is wider than Lato and has a taller x-height, so the same size reads larger in Goibibo. The sizes stay shared on purpose. Apps load Rubik themselves, as they do Lato.

**Watch the danger red.** `pomegranate` is a red ramp, and myBiz keeps the shared `red` danger roles. So myBiz separates primary from destructive by lightness, not hue. The primary fill sits on `pomegranate.400` (`#FF4929`) and the destructive fill on `red.700` (`#C10007`). The interaction states come closer: the myBiz Primary pressed fill (`pomegranate.600`, `#EF1107`) looks almost the same as the destructive hover fill (`red.600`, `#E7000B`). Keep destructive actions in their own confirmation step. Goibibo (`#F45900`) is clearly orange.

**In code, every platform switches at runtime.** The build resolves every brand and compares it with the default. The 278 tokens that differ in any brand get a runtime switch: the 66 semantic and 148 component colours, `typeface.default`, `weight.bold`, `weight.heavy`, `weight.button-label`, and the family and weight of the text styles that read them (36 families and 24 weights). Every other token stays a plain constant. See [runtime brand examples](platform-usage.md#brands).

**Adding a brand.**
1. Add `brands/{id}` between `semantic` and `component` in the file and in `tokenSetOrder`. Each override is a `value` aliasing a primitive and a `type`, with no description.
2. Add a `$themes` entry with that `id` that enables the three base sets and the brand set.
3. Run `npm run build:tokens`. The outputs gain the brand on their own.
4. In Figma, extend the **MakeMyTrip** collection with the brand name and set the same overrides.

`tokens/brand` enforces the shape: an override must name an existing semantic colour, font family or font weight, alias a primitive and differ from the default value, and each brand set must belong to exactly one theme.

## 15. Azure contrast exception (3:1, following Apple)

The azure ramp was lightened on 2026-10-07 so that `color.azure.700` (`#0088FF`) matches the primary colour MakeMyTrip already ships. White text on it reads at **3.52:1**. That clears 3:1 but not the 4.5:1 WCAG 1.4.3 asks of normal text. Cosmos accepts this by design decision and follows Apple guidance instead, where system blue carries white labels at a similar ratio.

- **What the exception covers.** Any text pairing where one side is an azure step needs 3:1 instead of 4.5:1. That covers brand roles (the Primary, Secondary, Tertiary and Text Buttons, selected Tab and Chip labels, brand Badges, the Segmented control brand thumb) and info roles (info Badges, `control-info`, the Snackbar info action). Info stays azure in myBiz and Goibibo, so it falls under the exception there too. Every other ramp keeps 4.5:1, apart from the myBiz and Goibibo brand roles below.
- **Inline links are not covered.** Links sit in small running text, so `text-link` moved to `azure.800` (`#0868C5`, 5.53:1 on white), with hover on 900 and pressed on 950.
- **Focus moved to 700.** `border-focus` reads at 3.52:1 on white and 3.22:1 on `canvas-secondary`. On `azure.600` it would have been 3.02:1 and about 2.8:1.
- **Hover stays on 600.** `text-brand-hover`, `icon-brand-hover` and `border-brand-hover` stay on `azure.600` (`#0698FF`, 3.02:1 on white). The legacy solid Radio hover dot on its `azure.50` tint reads at **2.84:1**, below the 3:1 graphics minimum. The exception remains for that export. [Material Radio](../components/radio.md#contrast) uses a tinted glyph over an opaque backplate.
- **Graphics still need 3:1.** The exception is for text. Icons that fell below 3:1 on pressed fills were given darker pressed tokens instead: `chip/icon-selected-pressed` (also the remove glyph on its own hover and pressed circle) and `menu/check-pressed`.
- **Slider track edge accepted.** The active track is 2.37:1 against the inactive track. No darker grey passes, and `neutral.100` (3.22:1) disappears on `canvas-secondary`. The thumb marks the value.
- **The brand-role exception (myBiz and Goibibo).** On 2026-10-07 the myBiz primary moved to `pomegranate.400` (`#FF4929`) and the Goibibo primary to `thunderbird.600` (`#F45900`). White on them reads at **3.36:1** and **3.34:1**. The same 3:1 floor covers text pairings in these brands where either side resolves through a semantic `*-brand*` role: the brand Buttons, selected Tab and Chip labels, brand Badges and the tinted neutral Snackbar action. The lowest are 3.07:1 (`pomegranate.400` on its `pomegranate.50` tint) and 3.06:1 (`thunderbird.600` on `canvas-secondary`). It is scoped by role, not by ramp, so any status role that used `pomegranate` or `thunderbird` would keep 4.5:1.
- **How it is linted.** `tokens/contrast` applies the 3:1 floor to azure pairings and to brand-role pairings in the brands listed in `BRAND_ROLE_EXCEPTION_BRANDS` (myBiz and Goibibo), and lists the accepted Radio pairing in `ACCEPTED_BELOW_FLOOR`. A pairing that drops below these floors still fails.

## 16. Motion tokens

Motion is a foundation like colour and space: one set of durations, curves and springs that every component and every platform reuses. Before these tokens, eight Storybook components each hard-coded their own timing. The rationale is in `proposals/motion-tokens.md`, and the curves and durations follow Emil Kowalski's animation guidance (the `animate` skill).

**Three kinds of token.**

| Kind | Primitive | Semantic | Use it for |
|------|-----------|----------|------------|
| Duration | `durationScale.*` (ms) | `duration.none` … `duration.2xl`, `duration.loop` | How long a timed transition runs |
| Easing | `easingCurve.*` (cubic-bezier) | `easing.standard`, `move`, `sheet`, `state`, `linear` | How a timed transition accelerates |
| Spring | `durationScale.*` + `bounceScale.*` | `spring.snappy`, `smooth`, `bouncy` | Motion that follows a gesture or can be interrupted mid-flight |

A transition takes one duration and one easing. A spring replaces both.

**Durations grow with the size of what moves.** Press and colour feedback is `xs` (100ms), small controls and tooltips are `sm` (150ms), dropdowns and tab indicators `md` (200ms), snackbars `lg` (250ms) and sheets and dialogs `xl` (300ms). 300ms is the ceiling for routine UI. Above it, an interface starts to feel slow, so `2xl` (400ms) is only for full-screen web transitions. An exit uses one size down from its entrance, because people wait for an entrance but not for an exit. `duration.loop` (800ms) is one turn of a spinner, not a transition.

**Curves start fast.** `easing.standard` (`cubic-bezier(0.23, 1, 0.32, 1)`) is the default for anything entering, leaving or responding. It is stronger than the CSS `ease-out` keyword, so a change is visible from the first frame. `easing.move` eases in and out for something already on screen travelling to a new place. `easing.sheet` is the iOS drawer curve. `easing.state` is the CSS `ease` keyword, for colour changes where nothing moves. There is deliberately **no ease-in token**: a curve that starts slowly delays the moment the user is watching.

**Springs are a duration and a bounce, as in SwiftUI.** Each platform derives its own form from that pair, so the three match:

| Token | Duration · bounce | Damping ratio | Stiffness (mass 1) | CSS settle time |
|-------|-------------------|---------------|--------------------|-----------------|
| `spring.snappy` | 300ms · 0.1 | 0.9 | 438.65 | 420ms |
| `spring.smooth` | 400ms · 0 | 1 | 246.74 | 590ms |
| `spring.bouncy` | 500ms · 0.25 | 0.75 | 157.91 | 780ms |

Stiffness is (2π ÷ duration)² and the damping ratio is 1 − bounce. CSS has no spring, so the build samples each one into a `linear()` curve that runs until the spring is within 0.1% of rest. That settle time is longer than the spring duration, but the tail is too small to see. `linear()` needs Chrome 113, Safari 17.2 or Firefox 112. An older browser drops the transition and the change happens instantly.

**What each platform gets.**

| | Web CSS | Web JS (`tokens.ts`) | iOS | Android |
|---|---|---|---|---|
| Duration | `150ms` | `150` (ms) | `TimeInterval(0.15)` | `150` (ms, `Int`) |
| Easing | `cubic-bezier(…)` | `[x1, y1, x2, y2]` | `CosmosEasing` (`.animation(duration:)`) | `CubicBezierEasing(…)` |
| Spring | `420ms linear(…)` | `{ type: "spring", stiffness, damping, mass }` | `Animation.spring(response:dampingFraction:)` | `CosmosSpring` (`.spec()`) |

`CosmosEasing` (`dist/ios/Motion.swift`) and `CosmosSpring` (`dist/android/CosmosMotion.kt`) are small generated helpers. SwiftUI takes a curve only together with a duration, and Compose springs are generic over the value they animate, so a token cannot hold the finished animation on either platform. Both helpers compile on iOS 13 and every Compose version.

**Components read motion through their own tokens**, like every other property: `{part}-duration` and `{part}-easing`, or `{part}-spring`, aliasing the semantic tokens above.

| Component | Motion | Tokens → semantic |
|---|---|---|
| Switch | Thumb slides; track and glyph cross-fade with it | `switch/thumb-duration` → `duration.sm`, `thumb-easing` → `easing.standard`; `color-duration` → `duration.sm`, `color-easing` → `easing.state` |
| Tabs | Indicator slides and resizes to the selected tab | `tab/indicator-duration` → `duration.md`, `indicator-easing` → `easing.move` |
| Segmented control | Thumb slides to a segment; scales to 0.95 while pressed | `segmented-control/thumb-spring` → `spring.snappy`; `press-duration` → `duration.xs`, `press-easing` → `easing.standard` |
| Menu | Panel fades and scales in from 0.96; fades out on close | `menu/enter-duration` → `duration.sm`, `exit-duration` → `duration.xs`, `menu/easing` → `easing.standard` |
| Tooltip | Bubble fades and slides in; fades out on close | `tooltip/enter-duration` → `duration.sm`, `exit-duration` → `duration.xs`, `tooltip/easing` → `easing.standard` |
| Snackbar | Slides up and fades in; fades out before the next one enters | `snackbar/enter-duration` → `duration.lg`, `exit-duration` → `duration.md`, `snackbar/easing` → `easing.standard` |
| Slider | Grow press scales the thumb; the halo fades and scales | `slider/thumb-duration` → `duration.sm`, `halo-duration` → `duration.xs`, both easings → `easing.standard` |
| List | Row fill changes on hover and press (web) | `list/color-duration` → `duration.xs`, `color-easing` → `easing.state` |
| Button | Loading spinner turns | `button/spinner-duration` → `duration.loop`, `spinner-easing` → `easing.linear` |

Entrances on the web are CSS transitions started with `@starting-style`, not keyframes, so a menu reopened halfway through its entrance picks up from where it is instead of restarting. Exits fade without moving. The element stays mounted (and inert) until its fade ends: Menu and Snackbar through the shared `storybook/src/components/presence.ts`, which reads the timing from the element's own CSS, and Tooltip through a `display` transition on its `hidden` bubble.

**Native navigation keeps the platform transition.** A pushed screen, a system sheet or a tab switch on iOS and Android animates the way the OS does. The tokens cover the motion Cosmos components own.

**Reduced motion means gentler, not none.** When the user asks for reduced motion, drop movement (translate, scale, a spring) and keep the fade. Use `easing.linear` at the same duration, or `duration.none` when even a fade adds nothing. Every component ships its reduced-motion variant with its animation.

**Not every interaction animates.** An action repeated many times a day, such as a keyboard shortcut or a list navigated with arrow keys, gets no animation. Motion is for feedback, for showing where something came from, and for bridging a change that would otherwise jump.

**No animation library needed.** CSS transitions, `@starting-style` and the Web Animations API cover every current component, and the spring tokens work in plain CSS. A library such as Motion (motion.dev) is worth adding only for gesture-driven or layout animations CSS cannot do, such as drag-to-dismiss or shared-element transitions. `tokens.ts` already hands it each spring in the shape it takes.

**In Figma** the tokens are number and string variables in the primitives and MakeMyTrip collections. No Figma property can bind a duration or a curve, so they have no scopes: they are a reference in the Variables panel and Dev Mode, not something to apply to a layer. Brands share the same motion.

## 17. Optical side padding

**An icon sits 4px closer to the edge than text does.** Equal padding on both sides of a control looks uneven when one side ends in an icon, because a glyph has empty space inside its own box. Decided for [Chip](../components/chip.md#dimensions), [Button](../components/button.md#side-padding), [Input](../components/input.md#dimensions), [Snackbar](../components/snackbar.md#dimensions) and [Rich tooltip](../components/tooltip.md#dimensions) on 2026-12-22.

**The cause.** Empty space on each side of a glyph, in px, measured from the weight 300 icon paths. Weight 500 glyphs have 0.3 to 0.6px less at 20. Text has about 0 to 1px of its own.

| Glyph | 16 | 20 | 24 |
|---|---|---|---|
| Chevron right (right side) | 6.2 | 7.8 | 9.3 |
| Close | 3.8 | 4.7 | 5.7 |
| Plus, minus, bookmark | 3.7 | 4.6 | 5.5 |
| Check, person, bell | 3.0 | 3.8 | 4.5 |
| Search (left side), calendar, edit | 2.3 | 2.8 to 2.9 | 3.4 to 3.5 |
| Info, flight, spinner | 1.7 | 2.1 | 2.5 |

**Why 4px, for every icon and size.** It is the closest spacing step to the space inside the glyphs used most: plus, close and check. The chevron ends up slightly loose, and glyphs that nearly fill their box, such as info and the spinner, slightly tight. Both are closer to even than a value per icon is worth: people swap icons freely, and the padding must not change when they do.

### How it is built

The padding is split in two, so nothing has to know whether an icon is showing.

| Part | Token | Holds |
|---|---|---|
| Control | `{component}/padding-x-*` | The space every edge shares, 4px less than the text needs |
| Content, around the text | `{component}/content-padding-x` | The other 4px. Also separates the text from an icon beside it |
| Between the two | `{component}/gap-*` | Only what the text-to-icon gap needs beyond that 4px, often 0 |

| | Button, S / M / L | Chip, S / M / L | Input |
|---|---|---|---|
| Edge to text | 12 / 16 / 20 | 8 / 12 / 16 | 12 |
| Edge to icon | 8 / 12 / 16 | 4 / 8 / 12 | 8 |
| Text to icon | 4 / 4 / 4 | 4 / 4 / 8 | 12 |

- **Figma:** wrap the text in a `Content` auto layout frame and bind its left and right padding to `content-padding-x`. A boolean property can hide an icon but cannot change padding, so this avoids extra variants.
- **Web:** `padding-inline` on the label or content element.
- **SwiftUI and Compose:** horizontal padding on the `Text`, inside the padding of the row.
- **Images are content.** A photo, flag or avatar fills its box, so it goes inside `Content` and keeps the full padding.

### When to use it

Use it when all three are true:

1. An icon sits beside text at the padded edge of a control.
2. Its usual glyphs have about 4px or more of empty space.
3. Nothing above or below needs to line up with that edge.

| Component | Decision |
|---|---|
| Button, Chip, Input | Applied |
| Snackbar and Rich tooltip | Applied to the close button and text actions, whose own inner space adds to the empty space in the glyph. See below |
| Chip / Vertical trailing icon | Leave. Its rows are centred, so the shift would be about 2px |
| Menu, List | Leave. Icons share an edge with checks, shortcuts, badges and switches in other rows |
| Segmented control | Leave. Its content is centred, so the shift is only about 1px |
| Badge, Tab, Plain tooltip, Checkbox, Radio, Switch, Slider | Leave. No icon beside text at a padded edge |

**Buttons at the edge of a container** follow the same idea. A close button is wider than its glyph and a text action has its own padding, so both look further in than text at the same distance. The container keeps 8 at the edge and the content beside them adds the rest. Drawn distances to the edge, in px:

| | Text | Close glyph | Action label |
|---|---|---|---|
| Snackbar | 16 | 18.7 (was 22.7) | 16 (was 20) |
| Rich tooltip | 12 | 15.8 (was 19.8) | 16 (was 20) |

The tokens are `snackbar/padding-end-control` with `snackbar/content-padding-end`, and `tooltip/rich-padding-x` and `rich-padding-y` with `tooltip/rich-content-padding`.

### Rejected alternatives

- **Trim the glyph boxes.** Every icon would get a different width, so swapping one would resize the control and break icon columns.
- **Set the padding per icon.** More exact, but every new glyph would need a value on every platform.
- **Reduce the padding only when an icon shows.** It works in code, but Figma would need a variant for each icon combination.

### If you build your own control from these tokens

Text needs **both** paddings. Using `button/padding-x-*` or `chip/padding-x-*` alone puts the text 4px too close to the edge.

## 18. Icon weight

**An icon beside a label matches the thickness of its strokes, not its weight number.** Icons are Material Symbols Rounded, whose weights are not on the same scale as a text font: weight 500 matches Lato Heavy (800). Decided for [Button](../components/button.md#dimensions), [Segmented control](../components/segmented-control.md#dimensions), [Chip](../components/chip.md#dimensions) and [Chip / Vertical](../components/chip-vertical.md#dimensions) on 2026-12-22.

**The measurements.** Stroke thickness in px: the letter l for text, the plus bar for icons.

| Button size | Label: Lato Heavy | Label: Rubik SemiBold (Goibibo) | Icon 300 | Icon 400 | Icon 500 | Icon 600 |
|---|---|---|---|---|---|---|
| Large (16 text, 24 icon) | 2.21 | 2.38 | 1.50 | 2.00 | **2.30** | 2.65 |
| Medium (14 text, 20 icon) | 1.93 | 2.09 | 1.25 | 1.67 | **1.92** | 2.21 |
| Small (12 text, 16 icon) | 1.66 | 1.79 | 1.00 | 1.33 | **1.53** | 1.77 |

**Why 500.** It is within 5% of the MakeMyTrip and myBiz label at Large and Medium, and 8% thinner at Small. Goibibo labels are slightly thicker, so there it is 3 to 15% thinner. One weight for every brand and size keeps a single glyph set.

**Bold labels take 500 too.** Lato Bold (700) measures closest to weight 400, which Cosmos does not have. Of the two weights it does have, 500 is closer whenever the icon is no taller than the line of text beside it.

| Component | Label | Icon | Label stroke | Icon 300 | Icon 500 | Uses |
|---|---|---|---|---|---|---|
| Segmented control, Medium | 14 bold | 16 | 1.73 | 1.00 | 1.53 | **500** |
| Segmented control, Small | 12 bold | 16 | 1.48 | 1.00 | 1.53 | **500** |
| Chip selected, Large | 16 bold | 24 | 1.98 | 1.50 | 2.30 | **500** |
| Chip selected, Medium | 14 bold | 20 | 1.73 | 1.25 | 1.92 | **500** |
| Chip selected, Small | 12 bold | 16 | 1.48 | 1.00 | 1.53 | **500** |
| Chip / Vertical, icon after the label, Medium | 14 bold | 16 | 1.73 | 1.00 | 1.53 | **500** |
| Chip / Vertical, icon after the label, Small | 12 bold | 12 | 1.48 | 0.75 | 1.15 | **500** |
| Chip / Vertical leading icon, Medium | 14 bold | 24 | 1.73 | **1.50** | 2.30 | 300 |
| Tab / Primary | 14 bold | 24 | 1.73 | **1.50** | 2.30 | 300 |

An unselected chip has a regular label, so its icons stay at 300 and thicken with the label on selection. In Goibibo the bold label is Rubik SemiBold (1.79, 2.09 and 2.39 at 12, 14 and 16), so 500 is the closer weight there too.

| Where | Weight | Figma | React |
|---|---|---|---|
| Button, Segmented control | 500 | `Icon 500 / *` | Built in |
| Chip, selected | 500 | `Icon 500 / *` | Built in |
| Chip / Vertical, icon after the label | 500 | `Icon 500 / *` | Built in |
| Your own bold or heavy label, icon no taller than its line | 500 | `Icon 500 / *` | `<Icon weight={500} />` |
| Everything else | 300 | `Icon / *` | The default |

Weight 300 already matches Lato Regular (1.25px each at Medium), so List and Menu stay on it. Input stays on it too: its value is bold but its placeholder is regular, and an icon should not change while someone types. Snackbar and Rich tooltip icons sit beside a regular message as well as a bold title, so 500 looks too heavy there.

- **Figma:** the icon swaps in these components suggest the `Icon 500` set first. Picking from `Icon / *` still works, but looks too thin. One swap property cannot change with the Selected variant, so on a selected Chip pick the weight 500 glyph by hand.
- **New glyphs:** add both weights, at grade 0 and optical size 24.
- **SwiftUI and Compose:** bundle the weight 500 glyphs for these components. Do not thicken the 300 set with a stroke.

### Rejected alternatives

- **Weight 600.** Closest at Small, but 15 to 20% heavier than the label at Medium and Large.
- **A weight per size or per brand.** A slightly better match, but each step would need its own set of glyphs in Figma and on every platform.
- **Weight 500 everywhere.** Icons would look heavier than the regular text they sit beside in Input, List and Menu. In Tab / Primary the 24px icon would be a third heavier than its label.

## 19. Cross-platform optical alignment

Apply these rules when creating a component and whenever changing an existing one. The same text can sit at different heights in Figma and in a browser even when the line boxes match.

1. **Keep geometry and tokens identical across platforms.** For the same brand, variant and available space, use the same design tokens and layout. Move only the text that needs correction. Preserve the frame, icon positions, focus ring and hit area.
2. **Centralise corrections by font, size and rendering behaviour.** On the web, reuse [shared label alignment](../storybook/src/components/label-alignment.css). Select corrections by browser capabilities or measured baseline behaviour. Avoid user-agent checks. Keep [private Figma insets](figma.md#private-optical-insets) separate from exported tokens.
3. **Require consistent evidence for any new platform-specific correction.** Compare the shared treatment and the proposed correction against the same Figma examples. Measure the visible text centre relative to its container with the same copy, font, weight, size and density. Check short labels, descenders and numbers where applicable. Keep the shared treatment if the improvement depends on a single example or shifts the problem to another affected brand or size.

For a **new component**, establish the Figma and Storybook baseline for MakeMyTrip, myBiz and Goibibo. For an **existing component**, compare affected variants and states before and after the change across all three brands. If a shared correction changes, include its other consumers in the check. Record the measured offsets, platforms and densities tested, and any gaps in the PR. Cover new corrections with [alignment regression tests](../storybook/visual/label-alignment.spec.ts).
