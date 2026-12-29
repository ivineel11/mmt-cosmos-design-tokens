import type { ButtonProps } from "../../../storybook/src/components/Button/Button";
import { ICON_NAMES } from "../../../storybook/src/components/Icon/paths";
import type { Values } from "./examples";

const icons = [
  "none",
  ...ICON_NAMES.filter((name) => name !== "spinner").sort(),
] as const;
export const buttonFields = {
  Hierarchy: ["primary", "secondary", "tertiary", "text"],
  Intent: ["default", "destructive"],
  Size: ["medium", "small", "large"],
  State: ["default", "hover", "pressed", "focus"],
  Label: sampleLabel("default"),
  "Leading icon": icons,
  "Trailing icon": icons,
  Inverse: false,
  Loading: false,
  Disabled: false,
} as const;

export function sampleLabel(intent: string) {
  return intent === "destructive" ? "Cancel booking" : "Search flights";
}

// Only the disabled state is a React prop. The other interaction states
// belong to the browser and are simulated in the documentation preview.
export function buttonProps(v: Values<typeof buttonFields>) {
  const leading = v["Leading icon"];
  const trailing = v["Trailing icon"];
  return {
    label: v.Label.trim() || sampleLabel(v.Intent),
    hierarchy: v.Hierarchy,
    intent: v.Intent,
    size: v.Size,
    surface: v.Inverse ? "inverse" : "default",
    leadingIcon: leading === "none" ? undefined : leading,
    trailingIcon: trailing === "none" ? undefined : trailing,
    isLoading: v.Loading,
    isDisabled: v.Disabled,
  } satisfies ButtonProps;
}

export function buttonCode(values: Values<typeof buttonFields>, brand: string) {
  const attributes = Object.entries(buttonProps(values)).flatMap(
    ([key, value]) => {
      if (!value) return [];
      if (value === true) return [key];
      const quoted = JSON.stringify(value);
      // A JSX string literal decodes HTML entities and cannot escape quotes.
      return [
        key + "=" + (/[<>&"\\]/.test(value) ? "{" + quoted + "}" : quoted),
      ];
    },
  );
  const button = "<Button\n  " + attributes.join("\n  ") + "\n/>";
  if (brand === "mmt") return button;
  return (
    '<div data-brand="' +
    brand +
    '">\n  ' +
    button.replaceAll("\n", "\n  ") +
    "\n</div>"
  );
}
