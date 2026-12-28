// url=https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/Cosmos?node-id=3255-206
// source=https://github.com/ivineel11/mmt-cosmos-design-tokens/blob/main/storybook/src/components/Radio/Radio.tsx
// component=Radio
import figma from "figma";
import { flag, str, tag } from "../../code-connect/helpers";

const instance = figma.selectedInstance;
const selected = instance.getEnum("Selection", { Unselected: false, Selected: true });
const size = instance.getEnum("Size", { Small: "small", Medium: undefined, Large: "large" });
const invalid = instance.getEnum("Intent", { Default: false, Error: true });
const disabled = instance.getEnum("State", {
  Default: false,
  Hover: false,
  Pressed: false,
  Focus: false,
  Disabled: true,
});

// Show Label controls the entire text block, including its description.
const showText = instance.getBoolean("Show Label");
const label = showText && instance.getString("Label");
const attrs = [
  str("name", "group-name"),
  str("label", label),
  showText && instance.getBoolean("Show Description") && str("description", instance.getString("Description")),
  !label && str("aria-label", "Describe the choice"),
  flag("defaultChecked", selected),
  str("size", size),
  flag("invalid", invalid),
  flag("disabled", disabled),
];

export default {
  example: figma.code`${tag("Radio", attrs)}`,
  imports: ['import { Radio } from "@mmt/cosmos"'],
  id: "radio-material",
  metadata: { nestable: true, props: { selected } },
};
