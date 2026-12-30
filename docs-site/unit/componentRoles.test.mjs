import { expect, test } from "vitest";
import { all } from "../app/cosmos/catalog";
import { componentRole } from "../app/cosmos/componentRoles";

test("component roles distinguish the property from its part, state and variant", () => {
  const roles = new Map(
    all
      .filter((t) => t.set === "component")
      .map((t) => [t.path, componentRole(t)]),
  );
  for (const [path, role] of Object.entries({
    "button.bg-text-default": "Background",
    "checkbox.state-layer-opacity-focus": "State layer",
    "checkbox.control-size-md": "Size",
    "radio.dot-selected-default": "Dot",
    "radio.border-unselected-error-hover": "Border",
    "input.supporting-icon-error": "Icon",
    "input.supporting-padding-top": "Spacing",
    "chip.secondary-text-default": "Text",
    "chip.remove-bg-selected-hover": "Background",
    "chip.image-radius-square": "Shape",
    "snackbar.focus-ring-radius": "Focus",
    "snackbar.exit-duration": "Motion",
  }))
    expect(roles.get(path), path).toBe(role);
});
