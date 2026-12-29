# 009 — Keep the next action available

Implemented at `b986d54` · High · Accessibility and interruption · Guide, Token Explorer, playgrounds and local reference

## Findings

| Where | Interrupted by | What happened | Fix |
| --- | --- | --- | --- |
| [Picker exit](../app/globals.css#L100) | A key press during the 100 ms pointer exit | Radix saw the animation name change to `none` and ignored cancellation. Chrome kept an invisible listbox mounted with the rest of the page locked. | Keep `animation: docs-menu-close 0s` on the closed element. Only eligible pointer exits extend it to 100 ms. The archived [comparison picker](../app/cosmos/guide-select.css) now follows the same trigger and popover timing. |
| [Guide header](../app/cosmos/Guide.tsx#L233) | A click before JavaScript attached | Search appeared ready but ignored the click. | The Skip, Search, Appearance and menu buttons use the same readiness check as the heading preview. Native chapter links work immediately. |
| [Colour and type details](../app/cosmos/Guide.tsx#L337) | Cmd/Ctrl+K on a phone | A native popover remained above a focused command input. | Dismiss the token popover before opening search. Keep the native modal guard. |
| [Token Explorer](../app/cosmos/TokenExplorer.tsx#L213) | Choosing Graph with no matches | Focus went to the Table input just before React removed it. | Focus the replacement field on mount for that specific switch. The existing query stays editable. |
| [Token groups](../app/cosmos/colours.css#L328) | First collapse after filtering | Chrome had no grid track to interpolate from. Only the chevron moved. | Keep an open `1fr` track for filtered results. Animate manual changes only, at 200 ms in and 150 ms out. Typing stays immediate. |
| [Graph](../app/cosmos/GraphLayer.tsx#L25) | Changing brand on `space.md` | The same 25 mobile connections fell to zero opacity. | Compare node geometry and link endpoints before taking a layout snapshot. With the same scene the wires stay at opacity 1 with zero reveal animations. |
| [Show more](../app/cosmos/useShowMore.ts) and [removable Chip](../app/cosmos/examples.tsx#L104) | The active control moved or disappeared | Tab could skip newly inserted rows or lose the active demo. | Transfer keyboard focus to the first new row or the replacement control. The four pagination cases start on rows 8, 36, 36 and 61. |
| [Local reference](../components/Sidebar.tsx#L18) | Clearing a filter | The section observer kept watching removed elements. | Observe the current sections and let keyboard anchors arrive immediately. |

## How to check

1. In Chip, change Mode to Removable and immediately use the keyboard to remove and restore the filter. The next click anywhere on the page should work. Repeat with a mobile Jump to section menu. The [mixed-input test](../tests/motion.spec.ts) lengthens the exit to catch this reliably.
2. Filter Colours by `color.azure`, collapse Azure, reopen, inspect a row and use the search shortcut. Check the first collapse, then check the focus handoff at 390 px.
3. In Token Explorer, search for an unknown name, switch to Graph and edit the query to `space.md`. Switch brands and compare with `color.control-brand`, whose connections really do change.
4. Press Enter on Show more at the end of Typography’s Text styles. Focus should land on the 36th style. Repeat on the Colours role list, primitive tokens and Explorer table.

The [guide picker](../app/cosmos/GuideSelect.tsx) remains the shared control. No selection logic, token aliases or graph timings changed.
