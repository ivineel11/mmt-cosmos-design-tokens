# Icon button

<!-- Hand-authored. Proposed spec: there is no Figma component set, code component or token group yet. -->
<!-- Decided on 2026-12-11 (option C of the icon button review): a separate IconButton, with BackButton built on it (back-button.md). -->
<!-- Authored at: 2026-12-11 -->

## Overview

An icon button starts an action with a glyph and no visible text: share a hotel, save it to a trip, open a menu of more options, show notifications, close a sheet. It does the same job as a [Button](button.md), in less room, for actions people already recognise from the glyph alone.

Before this spec, screens drew their own. The setup review of 2026-12-10 found four hand-built icon buttons in three story files (Tooltip, Menu and Badge), all a 48 px round target with a grey glyph, and a back control built from a Text button. This component replaces them, and [Back button](back-button.md) replaces the back control.

The set is **Icon Button**. It has 60 variants across five axes:

- **Hierarchy** sets how much attention the action asks for: Standard, Tertiary or Primary.
- **Size** is Large (48), Medium (40) or Small (32). The hit area is 48 at every size.
- **State** covers Default, Hover, Pressed, Focus and Disabled.
- **Selected** is On or Off, on Standard only, for actions that toggle: Save, Favourite, Mute.
- **Surface** is Default or Inverse, for dark sections such as hero banners and photos under a scrim.

Standard x 3 sizes x 5 states x 2 selected (30), plus Tertiary and Primary x 3 sizes x 5 states (30), makes 60. Inverse doubles that to 120 once it is built.

### Choosing a hierarchy

| Hierarchy | Looks like | Use it for |
|---|---|---|
| **Standard** | Grey glyph, no fill until hover | Most icon buttons: app bar actions, card actions, close, more options. The default. |
| **Tertiary** | Light brand tint behind a brand glyph | An icon action that needs a visible target, such as a map or filter toggle floating on content. |
| **Primary** | Solid brand fill, white glyph | The one icon action a screen exists for, such as a floating add or a play button. Rare: one per screen at most. |

- **There is no Destructive intent.** Red cannot name its consequence, and a glyph cannot either. Put Delete or Cancel booking on a Button with a label, or behind a Menu.
- **Size follows the layout.** Large in app bars and on touch screens. Medium and Small in dense rows, tables and web toolbars, where the 48 hit area still applies.

### When to use something else

| Situation | Use |
|---|---|
| The glyph needs words to be understood, or the action deletes, pays or books | [Button](button.md), with the icon as `leadingIcon` and a visible label |
| Going back to the previous screen | [Back button](back-button.md) |
| Turning a setting on or off in a list of settings | [Switch](switch.md) |
| Picking one of a few views, such as list or map | [Segmented control](segmented-control.md) |
| A count or dot with nothing to tap | [Badge](badge.md) on its own |

### Composition

- **Container**: a circle (`radius-full`) holding the fill.
- **Glyph**: one icon, centred. It comes from the `Select Icon` instance swap (see Icons from outside Cosmos).
- **Badge** (optional): a Small, Strong [Badge](badge.md) on the glyph's top-right corner.
- **Focus ring**: a circle 4 px outside the container, shown only on keyboard focus.
- **Hit area**: an invisible 48 x 48 box centred on the container. It is the container itself at Large.

---

## API

| Property | Figma | Code (`IconButton`) | Default |
|---|---|---|---|
| Icon | `Select Icon` instance swap | `icon` (required, an icon name) | Icon / share |
| Name | none (written in the layer description for handoff) | `label` (required) | none |
| Hierarchy | `Hierarchy` variant | `hierarchy`: `standard`, `tertiary`, `primary` | Standard |
| Size | `Size` variant | `size`: `small`, `medium`, `large` | Large |
| Surface | `Surface` variant | `surface`: `default`, `inverse` | Default |
| Selected | `Selected` variant (Standard only) | `isSelected` (sets `aria-pressed`) | off |
| Selected icon | `Select Selected Icon` instance swap | `selectedIcon` (an icon name; falls back to `icon`) | same as Icon |
| Badge | `Show Badge` + nested Badge | `badge`: a number for Count, `true` for Dot | off |
| Disabled | `State=Disabled` | `isDisabled` | enabled |

The code component passes through `onClick`, `type` (default `button`) and `aria-*`. It does not take `className` or `style`, so a screen cannot restyle it; layout spacing comes from the parent.

`label` is never shown on the button. It is the accessible name, and on web the text of a Plain [Tooltip](tooltip.md) on hover and focus. Write it as the action: "Share hotel", "Save to trip", "More options". A missing `label` fails the type check.

### Icons from outside Cosmos

Cosmos does not have a full icon set yet, so designers will bring glyphs from their own projects.

- **Figma.** `Select Icon` is an instance swap with the Cosmos `Icon / *` glyphs as preferred values. Preferred values only put those glyphs first: the swap menu can still search any component in the designer's own file or in any library added to it. A project glyph works if it is a component. Build it like the Cosmos glyphs, on a 24 x 24 frame with the glyph flattened into one vector layer, so the button's glyph colour carries across the swap. Check it in every state after swapping.
- **Why not a slot.** A slot takes any layer, including raw vectors and images, so the button could no longer hold the glyph to its size or colour tokens.
- **Code.** `icon` takes a name from `storybook/src/components/Icon/paths.ts`, so glyph sizes and colours stay controlled. A project glyph that ships is added to that file first (24 x 24 viewBox, `currentColor`), then `npm run connect:icons` regenerates its Code Connect template.

### Examples

| Pattern | Setup |
|---|---|
| Hotel details app bar | Standard, Large: Icon / share "Share hotel", Icon / favorite "Save hotel" with `isSelected`, Icon / more-vert "More options" |
| Notifications in a header | Standard, Large, Icon / bell "Notifications", `badge={3}` |
| Close a bottom sheet | Standard, Large, Icon / close "Close" |
| Row actions in a trips table on web | Standard, Small: Icon / edit "Edit trip", Icon / content-copy "Duplicate trip" |
| Map toggle floating on results | Tertiary, Medium, Icon / map "Show map" |
| Share on a hero photo | Standard, Large, Surface Inverse, Icon / share "Share hotel" |

---

## Behaviour

- **Hit area.** Every size has a 48 x 48 hit area, centred on the container. At Medium and Small it reaches past the container, so leave at least 48 between the centres of neighbouring icon buttons: 8 between two Medium containers, 16 between two Small ones.
- **Selected** toggles on press. The glyph turns brand blue, and `selectedIcon` swaps in a filled glyph where one exists (a filled heart for Save). The state is announced, so colour is not the only signal for screen reader users.
- **Badge.** The badge is part of the button and takes no tap of its own. A Count badge caps at "99+".
- **Hover** applies to pointer devices only. On touch screens the pressed state is the feedback.
- **Tooltip.** On web the label shows in a Plain Tooltip after the hover delay (300 ms) or at once on keyboard focus. On Android a long-press shows it. On iOS there is none; the name is read by VoiceOver.
- **Prefer hiding over disabling.** An icon with no visible reason for being dimmed confuses people. Disable it only when the reason is plain from the screen, such as Share before a page has loaded.

---

## Structure

### Anatomy

| # | Part | Layer | Notes |
|---|---|---|---|
| 1 | Hit area | `Hit Area` | Invisible, 48 x 48. Same as the container at Large |
| 2 | Container | the variant root | Fill, circle |
| 3 | Focus ring | `Focus Ring` | Focus only, 4 px outside the container |
| 4 | Glyph | `Icon` (Icon / share by default) | Always shown |
| 5 | Badge | `Badge` (Badge, Count, Small, Strong, Warning) | Optional |

### Dimensions

Proposed `icon-button/*` tokens. None exist yet; they come with the component.

| Measure | Proposed token | Large | Medium | Small |
|---|---|---|---|---|
| Container | `icon-button/size-*` | 48 | 40 | 32 |
| Hit area | `icon-button/hit-area` | 48 | 48 | 48 |
| Glyph | `icon-button/icon-size-*` | 24 | 24 | 20 |
| Corner radius | `icon-button/radius` | full | full | full |
| Focus ring width | `icon-button/focus-ring-width` | 2 | 2 | 2 |
| Focus ring gap | `icon-button/focus-ring-offset` | 2 | 2 | 2 |
| Badge offset | `icon-button/badge-offset` | badge centre on the glyph's top-right corner | | |

- **The glyph stays 24 down to Medium.** With no label beside it, the glyph is the whole message, so it shrinks only at Small.
- **Every hierarchy has the same footprint.** No hierarchy has an outline.
- **The focus ring** sits 4 px outside the container, a 2 px gap and then the 2 px ring, as on Button.

---

## Color

Proposed tokens follow `icon-button/{part}-{hierarchy}[-selected][-inverse]-{state}`, where part is `bg` or `icon` and state is `default`, `hover`, `pressed` or `disabled`. Each aliases a semantic token; Tertiary and Primary alias the same semantic tokens as their Button counterparts, so the two components move together.

### Standard

| Part | Rest | Hover | Pressed | Disabled |
|---|---|---|---|---|
| Fill | transparent | `bg-fill-hover` #F5F5F5 | `bg-fill-pressed-strong` #E5E5E5 | transparent |
| Glyph | `icon-secondary` #525252 | same | same | `icon-disabled` #A1A1A1 |
| Glyph, selected | `icon-brand` #0088FF | `icon-brand-on-bg-fill-subtlest-hover` #0868C5 | `icon-brand-on-bg-fill-subtlest-pressed` #0D589B | `icon-disabled` #A1A1A1 |
| Focus ring | `border-focus` #0088FF | | | |

This is the look the four hand-built buttons already have, so screens that switch to the component do not change.

### Tertiary

| Part | Rest | Hover | Pressed | Disabled |
|---|---|---|---|---|
| Fill | `bg-fill-brand-subtlest` #EDFAFF | `bg-fill-brand-subtlest-hover` #D6F3FF | `bg-fill-brand-subtlest-pressed` #B5EAFF | `bg-fill-disabled-subtle` #E5E5E5 |
| Glyph | `icon-brand` #0088FF | `icon-brand-on-bg-fill-subtlest-hover` #0868C5 | `icon-brand-on-bg-fill-subtlest-pressed` #0D589B | `icon-disabled` #A1A1A1 |

### Primary

| Part | Rest | Hover | Pressed | Disabled |
|---|---|---|---|---|
| Fill | `bg-fill-brand` #0088FF | `bg-fill-brand-hover` #0868C5 | `bg-fill-brand-pressed` #0D589B | `bg-fill-disabled-subtle` #E5E5E5 |
| Glyph | `icon-brand-on-bg-fill` #FFFFFF | same | same | `icon-disabled` #A1A1A1 |

### Inverse surface

- **Standard** uses a white glyph (`icon-inverse` #FFFFFF, disabled `icon-inverse-disabled` #737373) with a translucent white fill on hover (10%) and press (15%), drawn the same way as Button's inverse tints, so it works on near-black, navy and photos.
- **Selected, inverse** uses `icon-brand-inverse` for the glyph, the light brand blue of Button's inverse icons.
- **Tertiary and Primary** take Button's inverse colours for the same hierarchy.
- **Focus ring** is `border-brand-inverse` #48BBFF, as on Button.

---

## Accessibility

### Contrast

MakeMyTrip, light surface:

| Pair | Ratio | Needs | Result |
|---|---|---|---|
| Standard glyph #525252 on white / hover #F5F5F5 / pressed #E5E5E5 | 7.81 / 7.17 / 6.20:1 | 3:1 (1.4.11) | Pass |
| Selected glyph #0088FF on white | 3.52:1 | 3:1 | Pass |
| Selected glyph hover #0868C5 on #F5F5F5 / pressed #0D589B on #E5E5E5 | 5.07 / 5.78:1 | 3:1 | Pass |
| Tertiary glyph #0088FF on #EDFAFF | 3.31:1 | 3:1 | Pass |
| Primary glyph #FFFFFF on #0088FF | 3.52:1 | 3:1 | Pass |
| Focus ring #0088FF on white | 3.52:1 | 3:1 | Pass |

Inverse, white glyph on near-black #0A0A0A / navy #0E365D with the pressed tint blended: 13.39 / 7.89:1. Disabled buttons are exempt from 1.4.3 and 1.4.11.

### Semantics

- **The label is the name.** Every icon button has one, and the glyph is hidden from assistive technology.
- **Selected is a toggle state**, not a new name. The name stays "Save hotel"; the state is announced as pressed or selected.
- **The badge count is part of the name**: "Notifications, 3 new". It is not a separate stop.
- **Touch target.** 48 at every size clears the 44 pt iOS and 48 dp Android targets.

| Platform | Mapping |
|---|---|
| Web | A native `button type="button"` with `aria-label` set to `label`. `isSelected` sets `aria-pressed`. The glyph is `aria-hidden`. The hit area is a `::before` box, so it adds no layout size. The ring follows `:focus-visible`. A Plain Tooltip shows the label on hover and focus. |
| iOS / VoiceOver | SwiftUI `Button` with `.accessibilityLabel(label)`. Selected adds the `.isSelected` trait. Hit area through `.contentShape` on a 48 pt frame. |
| Android / TalkBack | A clickable composable with `Role.Button`, `contentDescription = label`, and a `toggleable` role with `selected` when it toggles. `minimumInteractiveComponentSize()` gives the 48 dp target. Long-press shows the Plain Tooltip. |

---

## Enforcement

A lint rule, `cosmos/no-handmade-icon-button`, comes with the component. It flags a `<button>` whose only child is an `Icon` outside `storybook/src/components/IconButton`, with the message "Use IconButton with a label." On today's code it would flag the four hand-built buttons in the Tooltip, Menu and Badge stories, and the `iconButton` helper class in `storybook-helpers.module.css` can then go.

---

## Open questions

- **Selected glyphs.** The Cosmos set has no filled glyphs (no filled heart or bookmark), so Selected relies on colour and the announced state until they are added.
- **Inverse white tint.** There is no semantic white tint for inverse fills yet. Button tints with the brand colour; Standard needs a neutral one.
- **Project glyphs in code.** `icon` takes Cosmos names only. If screens need glyphs before they reach `paths.ts`, `icon` could also take an element, at the cost of losing size and colour control.

---

## Platform mapping

| | Android | iOS | Web |
|---|---|---|---|
| Base | A custom composable on `Box` with `clickable(role = Role.Button)`; Material 3 `IconButton` only if its colours and sizes are overridden from the tokens | `Button` with a custom `ButtonStyle` drawn from the tokens | An `IconButton` component in `storybook/src/components/IconButton` |
| Pressed | `interactionSource.collectIsPressedAsState()` | `configuration.isPressed` in the style | `:active` |
| Focus ring | Drawn on keyboard focus only | Shown under Full Keyboard Access focus | `outline` with `outline-offset`, on `:focus-visible` |
| Inverse tints | `color.copy(alpha = opacity)` | `.opacity(opacity)` on the fill | `color-mix()` with the opacity token |
