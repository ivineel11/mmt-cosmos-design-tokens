# Back button

<!-- Hand-authored. Proposed spec: there is no Figma component set, code component or token group yet. -->
<!-- Decided on 2026-12-11 (option C of the icon button review), alongside icon-button.md. -->
<!-- Authored at: 2026-12-11 -->

## Overview

A back button returns to the previous screen. It sits at the start of an app bar or a sheet header: from hotel details back to results, from a booking step back to the one before.

It is a preset of [Icon button](icon-button.md), Standard, Large, with three things fixed in one place: the glyph for each platform, the accessible name, and the alignment with the page gutter. Before this spec, a screen built its own back control from a Text [Button](button.md) labelled "Back" with a leading arrow, then pulled it into line with a negative margin borrowed from `button/padding-x-sm`. This component replaces that.

The set is **Back Button**. It has 16 variants across three axes:

- **Platform** is Android and web, or iOS. It sets the glyph.
- **State** covers Default, Hover, Pressed and Focus. Back is never disabled; if there is nowhere to go back to, leave it out.
- **Surface** is Default or Inverse, for app bars over a hero photo or a dark section.

Platform 2 x State 4 x Surface 2 makes 16.

### When to use something else

| Situation | Use |
|---|---|
| Closing a sheet, dialog or full-screen overlay that opened on top of a screen | [Icon button](icon-button.md) with Icon / close, "Close" |
| Going up or back inside running text, such as "Back to all offers" | An inline link (`text-link`) |
| A Cancel or Back step in a multi-step form footer, beside Continue | [Button](button.md), Secondary or Text, with a visible label |

---

## API

| Property | Figma | Code (`BackButton`) | Default |
|---|---|---|---|
| Platform | `Platform` variant | none on web (always arrow-back); native apps use their own platform | Android and web |
| Name | none (written in the layer description for handoff) | `label` | "Back" |
| Surface | `Surface` variant | `surface`: `default`, `inverse` | Default |

The code component passes through `onClick` and `aria-*`, and nothing else. There is no `icon`, `size`, `hierarchy` or `isDisabled`, so every screen's back control looks, reads and lines up the same.

`label` is the accessible name and the web tooltip. Keep "Back" unless a more specific name helps someone using a screen reader, such as "Back to results". It is never shown as text beside the glyph: Apple advises against a text label that says Back, and Material uses the arrow alone.

### Examples

| Pattern | Setup |
|---|---|
| Hotel details app bar | Back button, then the title, then share and save icon buttons |
| Booking review, step 2 | Back button, `label="Back to traveller details"` |
| Hotel gallery over a photo | Back button, Surface Inverse |

---

## Behaviour

- **Glyph.** Icon / arrow-back on Android and web, Icon / chevron-left on iOS, at 24.
- **Placement.** First item in the app bar, at the start edge. In right-to-left layouts the glyph mirrors and the button moves to the right edge.
- **Alignment.** The button sits `back-button/inset-start` (4) from the screen edge. With a 24 glyph centred in a 48 container, that puts the glyph's edge on the 16 px gutter, in line with the screen title and content below it.
- **Hardware and gesture back.** On Android the system back gesture does the same thing. The button is still shown, because not everyone uses the gesture.
- Everything else (hit area, colours, focus ring, tooltip) is the Standard, Large [Icon button](icon-button.md).

---

## Structure

| Measure | Token | Value |
|---|---|---|
| Container and hit area | `icon-button/size-lg` (proposed) | 48 |
| Glyph | `icon-button/icon-size-lg` (proposed) | 24 |
| Inset from the screen edge | `back-button/inset-start` (proposed, aliasing `space-2xs`) | 4 |

The only new token is `back-button/inset-start`. It replaces the borrowed `calc(-1 * var(--button-padding-x-sm))` margin.

---

## Color

As the Standard [Icon button](icon-button.md#standard): glyph `icon-secondary` #525252, hover fill `bg-fill-hover` #F5F5F5, pressed fill `bg-fill-pressed-strong` #E5E5E5, focus ring `border-focus` #0088FF. Inverse as the Standard inverse icon button.

---

## Accessibility

- **The name is "Back"** by default, read as "Back, button". A screen may make it more specific.
- **Focus order.** The back button is the first focus stop in the app bar.
- **Touch target** is 48, as on every icon button.

| Platform | Mapping |
|---|---|
| Web | `IconButton` with `icon="arrow-back"` and `aria-label="Back"`. |
| iOS / VoiceOver | The system back button where the screen uses `NavigationStack`; a custom one uses `chevron.left` at the same size and the name "Back". |
| Android / TalkBack | An icon button with `contentDescription = "Back"`, as the top app bar's navigation icon. |

---

## Enforcement

A lint rule, `cosmos/use-back-button`, comes with the component. It flags a `Button` or `IconButton` with `arrow-back` or `chevron-left`, and a `Button` labelled "Back". It would have caught the back control in the drift test screen from the setup review, a Text button labelled Back.
