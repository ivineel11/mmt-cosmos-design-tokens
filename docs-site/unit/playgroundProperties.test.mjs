import { expect, test } from "vitest";
import { examples } from "../app/cosmos/examples";
import { initial, update } from "../app/cosmos/playgroundState";
import { available } from "../app/cosmos/propertyControls";

// Baseline from the current (non-archive) componentPropertyDefinitions in
// Cosmos. Each pipe-delimited variant starts with the Figma default. Text
// values use the site's travel examples. The image swap exposes Shape.
const figma = {
  button: {
    Label: "text",
    "Show Loading": false,
    "Select Trailing Icon": "icon:chevron-right",
    "Show Leading Icon": false,
    "Select Leading Icon": "icon:plus",
    "Show Trailing Icon": false,
    Hierarchy: "primary|secondary|tertiary|text",
    State: "default|hover|pressed|focus|disabled",
    Size: "medium|large|small",
    Intent: "default|destructive",
    Surface: "default|inverse",
  },
  checkbox: {
    Label: "text",
    Description: "text",
    "Show Label": true,
    "Show Description": true,
    Selection: "unchecked|checked|indeterminate",
    State: "default|disabled|hover|pressed|focus",
    Size: "medium|large|small",
    Intent: "default|error",
  },
  radio: {
    Label: "text",
    Description: "text",
    "Show Label": true,
    "Show Description": true,
    Selection: "unselected|selected",
    State: "default|disabled|hover|pressed|focus",
    Size: "medium|large|small",
    Intent: "default|error",
  },
  chip: {
    Label: "text",
    "Show secondary text": false,
    "Secondary text": "text",
    "Show leading icon": false,
    "Leading icon": "icon:plus",
    "Show leading image": false,
    "Leading image.Shape": "circle|square",
    "Show trailing icon": false,
    "Trailing icon": "icon:chevron-down",
    "Show border": true,
    Size: "small|medium|large",
    State: "default|hover|pressed|focus|disabled",
    Selected: false,
    Type: "default|removable",
  },
  "chip-vertical": {
    Label: "text",
    "Show secondary text": false,
    "Secondary text": "text",
    "Leading icon": "icon:plus",
    "Leading image.Shape": "circle|square",
    "Show label trailing icon": false,
    "Label trailing icon": "icon:chevron-down",
    "Show secondary trailing icon": false,
    "Secondary trailing icon": "icon:chevron-down",
    "Show border": true,
    "Match image height": false,
    Size: "small|medium",
    State: "default|hover|pressed|focus|disabled",
    Selected: false,
    Leading: "icon|image|none",
  },
  badge: {
    Count: "text",
    Label: "text",
    Type: "count|text|dot",
    Emphasis: "strong|subtle",
    Intent: "neutral|brand|info|success|caution|danger",
    Size: "small|medium",
  },
  tab: {
    Label: "text",
    "Show icon": true,
    Icon: "icon:plus",
    "Show badge": false,
    State: "default|hover|pressed|focus|disabled",
    Selected: false,
  },
  list: {
    "More rows": "text",
    "Show section header": true,
    "Show item 1": true,
    "Show item 2": true,
    "Show item 3": true,
    "Show item 4": false,
    "Show item 5": false,
    "Show more rows": false,
    Variant: "plain|grouped",
  },
  switch: {
    Selection: "off|on",
    State: "default|hover|pressed|focus|disabled",
    Size: "medium|small",
    Icon: false,
  },
  "segmented-control": {
    Style: "neutral|brand|tinted",
    Shape: "rounded|pill",
    Size: "medium|small",
    Segments: "2|3|4|5",
  },
  slider: {
    "Show header": true,
    "Show limits": true,
    "Show tooltip": false,
    Label: "text",
    Value: "text",
    Min: "text",
    Max: "text",
    Type: "single|range",
    Steps: "continuous|discrete",
    Size: "medium|small",
    State:
      "default|hover|pressed|focus|disabled|pressed grow|dragged|dragged grow",
  },
  menu: {
    "More items": "text",
    "Show section header": true,
    "Show item 1": true,
    "Show item 2": true,
    "Show item 3": true,
    "Show item 4": false,
    "Show item 5": false,
    "Show divider": true,
    "Show destructive item": true,
    "Show more items": false,
  },
  tooltip: {
    Label: "text",
    Title: "text",
    Message: "text",
    "Show media": false,
    "Show icon": false,
    Icon: "icon:auto-awesome",
    "Show title": true,
    "Show close": true,
    "Show footer": true,
    "Show secondary action": true,
    "Show primary action": true,
    Type: "plain|rich",
    Surface: "dark|light|info",
    Side: "top|bottom|left|right",
    Caret: "center|start|end|none",
  },
  input: {
    Label: "text",
    "Input text": "text",
    Placeholder: "text",
    Prefix: "text",
    "Supporting text": "text",
    "Show Leading Icon": false,
    "Show Trailing Icon": false,
    "Show Prefix": false,
    "Show Supporting Text": true,
    "Leading Icon": "icon:search",
    "Trailing Icon": "icon:cancel",
    "Show Country": false,
    Value: "empty|populated",
    State: "default|hover|active|disabled|pressed|read-only|typing",
    Intent: "default|error",
  },
  snackbar: {
    "Show icon": true,
    "Show title": false,
    Title: "text",
    "Show action": true,
    "Show close": false,
    Message: "text",
    Appearance: "inverse|tinted",
    Intent: "neutral|info|success|caution|danger",
    Layout: "inline|stacked",
  },
};
for (const [topic, properties] of Object.entries({
  ...figma,
  "phone-input": { ...figma.input, "Show Country": true },
})) {
  test(
    topic + " includes the Figma properties, variant choices and defaults",
    () => {
      const fields = examples[topic].fields;
      for (const [key, expected] of Object.entries(properties)) {
        const name = topic + "." + key;
        const field = fields[key];
        if (typeof expected === "boolean") expect(field, name).toBe(expected);
        else if (expected === "text") expect(typeof field, name).toBe("string");
        else if (expected.startsWith("icon:"))
          expect(field?.[0], name).toBe(expected.slice(5));
        else {
          const choices = expected.split("|");
          expect(field?.[0], name).toBe(choices[0]);
          expect([...field].sort(), name).toEqual(choices.sort());
        }
      }
    },
  );
}

test("Input exposes exactly the 26 value, state and intent variants", () => {
  const { State, Value, Intent } = examples.input.fields;
  const variants = new Set();
  for (const state of State)
    for (const value of Value)
      for (const intent of Intent) {
        const v = initial(
          "input",
          new URLSearchParams({
            State: state,
            Value: value,
            Intent: intent,
          }).toString(),
        );
        expect(v.Value === "empty" && v.State === "typing").toBe(false);
        variants.add([v.Value, v.State, v.Intent].join("/"));
      }
  expect(variants.size).toBe(26);
});

test("The chip restores hidden slots and keeps its two leading choices exclusive", () => {
  const start = initial(
    "chip",
    "Show+trailing+icon=true&Trailing+icon=flight&Show+leading+icon=true",
  );
  const removed = update("chip", start, {
    Type: "removable",
    "Show leading image": true,
  });
  expect(available("chip", removed, "Trailing icon")).toBe(false);
  expect(removed["Show leading icon"]).toBe(false);
  const restored = update("chip", removed, { Type: "default" });
  expect(available("chip", restored, "Trailing icon")).toBe(true);
  expect(restored["Trailing icon"]).toBe("flight");
});
