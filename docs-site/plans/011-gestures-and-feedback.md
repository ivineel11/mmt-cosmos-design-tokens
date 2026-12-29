# 011 — Continue from the visible position

Implemented at `b986d54` · Medium · Physicality and feedback · Shared segmented control, Typography and clipboard feedback

| Where | Interrupted by | What happened | Fix |
| --- | --- | --- | --- |
| [Segmented control](../../storybook/src/components/SegmentedControl/SegmentedControl.tsx#L111) | Grabbing a thumb before it reached the selected segment | The press registered on another segment. The thumb ignored a 13 px move. | Hit test the visible thumb. Measure the difference between its centre and the selected slot once on press. Add the signed offset during a drag. A plain tap still chooses the segment under the pointer. |
| [Typography curve](../app/cosmos/CurveEditor.tsx#L128) | Grabbing a point while it settled or pulsed | `pull.x = pull.y = 0` restored the original shape on press. | Use the same bounds as the drawing and invert the 119 and 90 unit drag limits when picking up a moving point. Keep the existing return timing and reduced-motion behaviour. |
| [Playground link](../app/cosmos/Playground.tsx#L86) | Reset, a brand change or another write before the clipboard responded | The old link could report success after the controls changed. | Invalidate pending writes when the controls change. Give a successful write its own 3 second confirmation. |
| [Concept colour](../app/concepts/Home.tsx#L107) | Copying twice or failing the second write | A repeated confirmation expired early. An error could push the rows down and leave a stale check mark. | Renew the 1.6 second interval. Place a selected manual value in the swatch when a write fails. Paint and hex change together. |

## Check by hand

- Tap a different segment, catch its moving thumb and reverse. The [Storybook control tests](../../storybook/visual/controls.spec.ts) pause a real slide at 30 ms and check both reading directions. The independent Chrome probe measured a 13 px centre movement for a 13 px drag in each direction. Repeat with a finger and start a vertical scroll over the control.
- Drag the top of the lowercase a and immediately take hold again. Check that it keeps its bend, releases on cancellation and settles when motion preference changes. Repeat after a tap.
- Delay clipboard permission while resetting Chip. Try writing the same colour twice, then denying access. The manual value should be selected and the three rows should remain in place. See [concepts](../tests/concepts.spec.ts) and [playground checks](../tests/motion.spec.ts).

The [shared feedback helper](../lib/useCopyFeedback.ts) handles pending writes and expiry. The control’s existing spring, API, token values and Figma variants are unchanged.
