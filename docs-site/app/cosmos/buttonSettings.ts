import type { ButtonProps } from "../../../storybook/src/components/Button/Button";
import {
  ICON_NAMES,
  type IconName,
} from "../../../storybook/src/components/Icon/paths";
import type { Values } from "./examples";

export function iconOptions(first: IconName) {
  return [
    first,
    ...ICON_NAMES.filter((name) => name !== "spinner" && name !== first).sort(),
  ];
}
export const states = [
  "default",
  "hover",
  "pressed",
  "focus",
  "disabled",
] as const;
export const sizes = ["medium", "large", "small"] as const;

export const buttonFields = {
  Hierarchy: ["primary", "secondary", "tertiary", "text"],
  State: states,
  Size: sizes,
  Intent: ["default", "destructive"],
  Surface: ["default", "inverse"],
  Label: sampleLabel("default"),
  "Show Leading Icon": false,
  "Select Leading Icon": iconOptions("plus"),
  "Show Trailing Icon": false,
  "Select Trailing Icon": iconOptions("chevron-right"),
  "Show Loading": false,
} as const;

export function sampleLabel(intent: string) {
  return intent === "destructive" ? "Cancel booking" : "Search flights";
}

export function buttonProps(v: Values<typeof buttonFields>) {
  return {
    label: v.Label.trim() || sampleLabel(v.Intent),
    hierarchy: v.Hierarchy,
    intent: v.Intent,
    size: v.Size,
    surface: v.Surface,
    leadingIcon: v["Show Leading Icon"] ? v["Select Leading Icon"] : undefined,
    trailingIcon: v["Show Trailing Icon"]
      ? v["Select Trailing Icon"]
      : undefined,
    isLoading: v["Show Loading"],
    isDisabled: v.State === "disabled",
  } satisfies ButtonProps;
}
