// url=https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/Cosmos?node-id=3382-483
// source=https://github.com/ivineel11/mmt-cosmos-design-tokens/blob/main/storybook/src/components/SearchBar/SearchBar.tsx
// component=SearchBar
import figma from "figma";
import { expr, flag, str, swapIcon, tag } from "../../code-connect/helpers";

const instance = figma.selectedInstance;

const size = instance.getEnum("Size", { Medium: undefined, Small: "sm" });
const surface = instance.getEnum("Surface", { Default: undefined, Inverse: "inverse" });
const back = instance.getEnum("Leading", { Search: false, Back: true });
// Hover, Pressed and Active are browser states, not props. Typing and Filled carry a query.
const state = instance.getEnum("State", {
  Default: "rest",
  Hover: "rest",
  Pressed: "rest",
  Active: "active",
  Typing: "typing",
  Filled: "filled",
  Disabled: "disabled",
});
const hasQuery = state === "typing" || state === "filled";
// Cancel only exists while the bar is active, so the boolean counts in Active and Typing alone.
const cancel = (state === "active" || state === "typing") && instance.getBoolean("Cancel");
const cancelLabel = cancel ? instance.getString("Cancel label") : undefined;
const trailingIcon = swapIcon(instance, "Trailing icon", "Trailing action");
const placeholder = instance.getString("Placeholder");

const attrs = [
  str("size", size),
  str("surface", surface),
  str("placeholder", placeholder),
  str("aria-label", placeholder),
  str("defaultValue", hasQuery ? instance.getString("Query") : undefined),
  back && expr("onBack", "() => {}"),
  str("trailingIcon", trailingIcon),
  trailingIcon && str("trailingIconLabel", trailingIcon === "mic" ? "Search by voice" : "Describe the action"),
  trailingIcon && expr("onTrailingIconClick", "() => {}"),
  cancel && expr("onCancel", "() => {}"),
  cancelLabel !== "Cancel" && str("cancelLabel", cancelLabel),
  expr("onSearch", "(query) => {}"),
  flag("disabled", state === "disabled"),
];

export default {
  example: figma.tsx`${tag("SearchBar", attrs)}`,
  imports: ['import { SearchBar } from "@mmt/cosmos"'],
  id: "search-bar",
  metadata: { nestable: true, props: { placeholder } },
};
