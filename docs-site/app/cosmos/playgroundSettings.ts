import type { ChipProps } from "../../../storybook/src/components/Chip/Chip";
import type { InputProps } from "../../../storybook/src/components/Input/Input";
import type { SnackbarProps } from "../../../storybook/src/components/Snackbar/Snackbar";
import { iconOptions, sampleLabel, states, sizes } from "./buttonSettings";
import type { Settings, Values } from "./examples";

export function badgeCount(text: string) {
  const count = Math.floor(Number(text));
  return Number.isSafeInteger(count) && count > 0 ? count : 0;
}

const intent = ["default", "error"] as const;
const choice = {
  State: states,
  Size: sizes,
  Intent: intent,
  "Show Label": true,
  "Show Description": true,
} as const;

export const checkboxFields = {
  Selection: ["unchecked", "checked", "indeterminate"],
  ...choice,
  Label: "Select all travellers",
  Description: "Apply meal preferences to everyone.",
} as const;

export function checkboxProps(v: Values<typeof checkboxFields>) {
  const label = v.Label.trim() || checkboxFields.Label;
  return {
    size: v.Size,
    label: v["Show Label"] ? label : undefined,
    "aria-label": v["Show Label"] ? undefined : label,
    description:
      v["Show Label"] && v["Show Description"]
        ? v.Description.trim() || undefined
        : undefined,
    indeterminate: v.Selection === "indeterminate",
    invalid: v.Intent === "error" && v.State !== "disabled",
    disabled: v.State === "disabled",
  };
}

export const radioFields = {
  Size: sizes,
  Selection: ["unselected", "selected"],
  State: states,
  Intent: intent,
  Label: "Standard",
  Description: "Included",
  "Show Label": true,
  "Show Description": true,
  Legend: "Fare type",
  "Second label": "Flexible",
  "Second description": "Free date changes · +₹850",
  "Select second": false,
} as const;

export const fares = ["standard", "flexible"] as const;
export const fareError = "Review the fare before continuing.";

export function radioChecked(
  v: Values<typeof radioFields>,
  fare: (typeof fares)[number],
) {
  return fare === "standard" ? v.Selection === "selected" : v["Select second"];
}

export function radioProps(
  v: Values<typeof radioFields>,
  fare: (typeof fares)[number],
) {
  const first = fare === "standard";
  const key = first ? "Label" : "Second label";
  const label = v[key].trim() || radioFields[key];
  return {
    name: "fare",
    value: fare,
    size: v.Size,
    label: v["Show Label"] ? label : undefined,
    "aria-label": v["Show Label"] ? undefined : label,
    description:
      v["Show Label"] && v["Show Description"]
        ? v[first ? "Description" : "Second description"].trim() || undefined
        : undefined,
    invalid: v.Intent === "error" && v.State !== "disabled",
    disabled: v.State === "disabled",
  };
}

const chipContent = {
  State: states,
  Selected: false,
  Label: "Non-stop",
  "Show secondary text": false,
  "Secondary text": "₹5,200",
  "Show border": true,
} as const;
export const controlStates = ["default", "hover", "pressed", "focus"] as const;
export const chipFields = {
  Type: ["default", "removable"],
  Size: ["small", "medium", "large"],
  ...chipContent,
  "Show leading icon": false,
  "Leading icon": iconOptions("plus"),
  "Show leading image": false,
  "Leading image.Shape": ["circle", "square"],
  "Show trailing icon": false,
  "Trailing icon": iconOptions("chevron-down"),
  "Remove.State": controlStates,
} as const;

export const verticalFields = {
  Leading: ["icon", "image", "none"],
  Size: ["small", "medium"],
  ...chipContent,
  Label: "Flights",
  "Leading icon": iconOptions("plus"),
  "Leading image.Shape": ["circle", "square"],
  "Match image height": false,
  "Show label trailing icon": false,
  "Label trailing icon": iconOptions("chevron-down"),
  "Show secondary trailing icon": false,
  "Secondary trailing icon": iconOptions("chevron-down"),
  "Full width": false,
} as const;

export function chipProps(v: Values<typeof chipFields>, photo: string) {
  return {
    label: v.Label.trim() || chipFields.Label,
    size: v.Size,
    bordered: v["Show border"],
    leadingImage: v["Show leading image"] ? photo : undefined,
    imageShape: v["Show leading image"] ? v["Leading image.Shape"] : undefined,
    leadingIcon: v["Show leading icon"] ? v["Leading icon"] : undefined,
    trailingIcon:
      v.Type === "default" && v["Show trailing icon"]
        ? v["Trailing icon"]
        : undefined,
    secondaryText: v["Show secondary text"]
      ? v["Secondary text"].trim() || undefined
      : undefined,
    disabled: v.State === "disabled",
  } satisfies ChipProps;
}

// Input / Country swaps. PhoneInput derives the dial code from the flag.
export const countries = {
  IN: "+91",
  AE: "+971",
  US: "+1",
  GB: "+44",
  SG: "+65",
  QA: "+974",
  KW: "+965",
  BH: "+973",
  TH: "+66",
  MY: "+60",
  AU: "+61",
  CA: "+1",
  NP: "+977",
  LK: "+94",
} as const;
const flags = Object.keys(countries) as (keyof typeof countries)[];
export const inputFields = {
  Value: ["empty", "populated"],
  State: [
    "default",
    "hover",
    "pressed",
    "active",
    "typing",
    "read-only",
    "disabled",
  ],
  Intent: intent,
  Label: "Destination",
  "Input text": "Goa",
  Placeholder: "Enter a city",
  "Show Leading Icon": false,
  "Leading Icon": iconOptions("search"),
  "Show Trailing Icon": false,
  "Trailing Icon": iconOptions("cancel"),
  "Show Prefix": false,
  Prefix: "+91",
  "Show Supporting Text": true,
  "Supporting text": "Enter a city or airport name.",
  "Show Country": false,
  "Country.Flag": flags,
  Clearable: false,
} as const;
export const phoneFields = {
  ...inputFields,
  "Show Country": true,
  Clearable: true,
  "Validate on blur": true,
} as const;

function inputDefaults(v: Settings) {
  const phone = v["Show Country"];
  const error = v.Intent === "error";
  return {
    Label: phone ? "Mobile number" : inputFields.Label,
    "Input text": phone ? "9876543210" : inputFields["Input text"],
    Placeholder: phone ? "Enter a number" : inputFields.Placeholder,
    "Supporting text": phone
      ? error
        ? "Check the number and country code."
        : "Use a sample number to try formatting."
      : error
        ? "Choose a city from the results."
        : inputFields["Supporting text"],
  };
}
export function inputProps(v: Values<typeof inputFields>) {
  const phone = v["Show Country"];
  const sample = v["Input text"].trim() || inputDefaults(v)["Input text"];
  return {
    label: v.Label.trim() || inputDefaults(v).Label,
    defaultValue:
      v.Value === "populated"
        ? phone
          ? sample.replace(/\D/g, "")
          : sample
        : undefined,
    placeholder: v.Placeholder.trim() || undefined,
    ...(phone
      ? { defaultCountry: v["Country.Flag"] }
      : {
          prefix: v["Show Prefix"] ? v.Prefix.trim() || undefined : undefined,
        }),
    leadingIcon: v["Show Leading Icon"] ? v["Leading Icon"] : undefined,
    trailingIcon: v["Show Trailing Icon"] ? v["Trailing Icon"] : undefined,
    supportingText: v["Show Supporting Text"]
      ? v["Supporting text"].trim() || undefined
      : undefined,
    clearable:
      (v.State === "typing" || v.Clearable) &&
      v.State !== "read-only" &&
      v.State !== "disabled",
    invalid: v.Intent === "error" && v.State !== "disabled",
    readOnly: v.State === "read-only",
    disabled: v.State === "disabled",
  } satisfies InputProps;
}

export const intents = [
  "neutral",
  "info",
  "success",
  "caution",
  "danger",
] as const;

function snackbarDefaults(intent: string) {
  switch (intent) {
    case "info":
      return { Message: "Your gate has changed", "Action.Label": "View pass" };
    case "success":
      return { Message: "Trip saved", "Action.Label": "View trip" };
    case "caution":
      return {
        Message: "Your fare expires soon",
        "Action.Label": "Review fare",
      };
    case "danger":
      return { Message: "Could not save trip", "Action.Label": "Retry" };
    default:
      return { Message: "Trip removed", "Action.Label": "Undo" };
  }
}

export const snackbarFields = {
  Appearance: ["inverse", "tinted"],
  Intent: intents,
  Layout: ["inline", "stacked"],
  Message: snackbarDefaults("neutral").Message,
  "Show icon": true,
  "Show title": false,
  Title: "Trip update",
  "Show action": true,
  "Action.Label": snackbarDefaults("neutral")["Action.Label"],
  "Action.State": controlStates,
  "Show close": false,
  "Close.State": controlStates,
  Duration: ["indefinite", "short", "long"],
} as const;

export function snackbarProps(v: Values<typeof snackbarFields>) {
  const defaults = snackbarDefaults(v.Intent);
  return {
    message: v.Message.trim() || defaults.Message,
    title: v["Show title"] ? v.Title.trim() || snackbarFields.Title : undefined,
    appearance: v.Appearance,
    intent: v.Intent,
    icon: v["Show icon"] ? undefined : false,
    action: v["Show action"]
      ? { label: v["Action.Label"].trim() || defaults["Action.Label"] }
      : undefined,
    layout: v.Layout,
    duration: v.Duration,
    showClose:
      v["Show close"] || (v.Duration === "indefinite" && !v["Show action"]),
  } satisfies SnackbarProps;
}

export function sampleCopy(topic: string, values: Settings): Settings {
  switch (topic) {
    case "button":
      return { Label: sampleLabel(String(values.Intent)) };
    case "checkbox":
      return {
        Description:
          values.Intent === "error"
            ? "Select at least one traveller."
            : checkboxFields.Description,
      };
    case "chip-vertical":
      return { Label: values.Leading === "image" ? "Goa" : "Flights" };
    case "phone-input":
    case "input":
      return inputDefaults(values);
    case "snackbar":
      return snackbarDefaults(String(values.Intent));
    case "menu": {
      const sort = values.Mode === "sort";
      return {
        "Section header": sort ? "Sort flights" : "Trip options",
        "Item 1.Label": sort ? "Lowest fare" : "Save trip",
        "Item 2.Label": sort ? "Shortest flight" : "Share trip",
        "Item 3.Label": sort ? "Earliest departure" : "Edit trip",
        "Item 1.Show check": sort,
        "Item 2.Show chevron": values.Mode === "nested",
      };
    }
    case "slider":
      return values.Type === "range"
        ? { Label: "Price range", Value: "2500 – 7500" }
        : {
            Label: "Maximum fare",
            Value: values.Steps === "discrete" ? "7500" : "6000",
          };
    default:
      return {};
  }
}

export function textLimit(name: string) {
  return name === "Action.Label" ? 24 : 80;
}
