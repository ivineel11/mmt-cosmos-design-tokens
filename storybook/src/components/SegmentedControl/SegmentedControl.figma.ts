// url=https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/Cosmos?node-id=765-186
// source=https://github.com/ivineel11/mmt-cosmos-design-tokens/blob/main/storybook/src/components/SegmentedControl/SegmentedControl.tsx
// component=SegmentedControl
import figma from "figma";
import { childProps, expr, literal, str, tag, uniqueId } from "../../code-connect/helpers";
import type { SegmentItem } from "./SegmentedControl";

const instance = figma.selectedInstance;

const thumbStyle = instance.getEnum("Style", { Neutral: undefined, Brand: "brand", Tinted: "tinted" });
const shape = instance.getEnum("Shape", { Rounded: undefined, Pill: "pill" });
const size = instance.getEnum("Size", { Medium: undefined, Small: "small" });
const count = instance.getEnum("Segments", { "2": 2, "3": 3, "4": 4, "5": 5 }) ?? 2;

// Each "Segment N" layer runs the Segment template, which reports its item and selection.
const items: SegmentItem[] = [];
const used = new Set<string>();
let selectedId: string | undefined;
for (let n = 1; n <= count; n++) {
  const segment = childProps(instance.findInstance(`Segment ${n}`));
  const item = segment.item as SegmentItem | undefined;
  if (!item) continue;
  const id = uniqueId(item.id, used);
  items.push({ ...item, id });
  if (segment.selected && !selectedId) selectedId = id;
}

const attrs = [
  // Names the group for assistive tech, such as "Trip type".
  str("aria-label", "Describe the choice"),
  expr("items", literal(items, 1)),
  // An uncontrolled control starts on the first enabled segment.
  selectedId !== items.find((item) => !item.disabled)?.id && str("defaultValue", selectedId),
  str("size", size),
  str("thumbStyle", thumbStyle),
  str("shape", shape),
];

export default {
  example: figma.code`${tag("SegmentedControl", attrs)}`,
  imports: ['import { SegmentedControl } from "@mmt/cosmos"'],
  id: "segmented-control",
  metadata: { nestable: false },
};
