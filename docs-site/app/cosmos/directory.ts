// Keep navigation and search independent of the live product examples.
type Entry = { title: string; lead: string; family?: string };
const entries = {
  badge: {
    title: "Badge",
    lead: "Show a count, a short status or a new update beside the item it describes.",
  },
  button: {
    title: "Button",
    lead: "Trigger an action such as searching for flights or cancelling a booking.",
  },
  checkbox: {
    title: "Checkbox",
    lead: "Let travellers choose any number of independent options before submitting a form.",
  },
  chip: {
    title: "Chip",
    lead: "Apply a filter or remove a selection without opening another screen.",
  },
  "chip-vertical": {
    title: "Vertical chip",
    family: "chip",
    lead: "Stack a visual and a label when travellers compare categories side by side.",
  },
  input: {
    title: "Input",
    lead: "Collect a single value with a persistent label and optional supporting text.",
  },
  "phone-input": {
    title: "Phone input",
    family: "input",
    lead: "Pair a country code with a locally formatted phone number.",
  },
  list: {
    title: "List",
    lead: "Present related choices in rows with a consistent action and supporting detail.",
  },
  menu: {
    title: "Menu",
    lead: "Offer a short list of contextual actions or a single choice from a trigger.",
  },
  radio: {
    title: "Radio",
    lead: "Choose one option from a set of mutually exclusive alternatives.",
  },
  "segmented-control": {
    title: "Segmented control",
    lead: "Switch instantly between a few views of the same results.",
  },
  slider: {
    title: "Slider",
    lead: "Set a maximum fare or narrow results to a price range.",
  },
  snackbar: {
    title: "Snackbar",
    lead: "Confirm a recent action and offer a brief chance to undo it.",
  },
  switch: {
    title: "Switch",
    lead: "Turn a setting on or off with immediate effect.",
  },
  tab: {
    title: "Tabs",
    lead: "Move between related sections while staying on the same page.",
  },
  tooltip: {
    title: "Tooltip",
    lead: "Explain a term or control without interrupting the booking flow.",
  },
};
export type ComponentName = keyof typeof entries;
export const directory: Record<string, Entry> = entries;
