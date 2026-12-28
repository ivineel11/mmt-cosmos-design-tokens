// url=https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/Cosmos?node-id=811-1622
// source=https://github.com/ivineel11/mmt-cosmos-design-tokens/blob/main/storybook/src/components/Slider/Slider.tsx
// component=Slider
import figma from "figma";
import { expr, firstNumber, flag, numbers, str, tag } from "../../code-connect/helpers";

const instance = figma.selectedInstance;

const range = instance.getEnum("Type", { Single: false, Range: true });
const discrete = instance.getEnum("Steps", { Continuous: false, Discrete: true });
const size = instance.getEnum("Size", { Medium: undefined, Small: "small" });
// Dragging is transient. Both grow variants select the same press style.
const state = instance.getEnum("State", {
  Default: "default",
  Hover: "default",
  Pressed: "default",
  Dragged: "default",
  Focus: "default",
  Disabled: "disabled",
  "Pressed grow": "grow",
  "Dragged grow": "grow",
});

// Keep whole-hour examples in hours. Use minutes if any time has a fractional hour.
const copy = instance.getString("Value");
const lower = instance.getString("Min");
const upper = instance.getString("Max");
const times = [lower, upper, copy].join(" ");
const clock = /\d:[0-5]\d\b/.test(times);
const minutes = /\d:(?!00)[0-5]\d\b/.test(times);
function readTimes(text: string) {
  return text.replace(/(\d{1,2}):([0-5]\d)\b/g, (_, h, m) => minutes ? String(Number(h) * 60 + Number(m)) : h);
}
const min = firstNumber(readTimes(lower)) ?? 0;
const max = firstNumber(readTimes(upper)) ?? (clock ? (minutes ? 1440 : 24) : 100);

// Use the exposed thumb positions when the display copy still says "Value".
function position(layer: string, fallback: number) {
  const thumb = instance.findInstance(layer);
  const value = thumb.type === "INSTANCE" && thumb.getPropertyValue("Value");
  const percent = typeof value === "string" ? firstNumber(value) ?? fallback : fallback;
  return min + (max - min) * percent / 100;
}

const values = numbers(readTimes(copy).replace(/(\d)-(?=\d)/g, "$1 "));
const value = range
  ? values.length >= 2 ? values.slice(0, 2) : [position("Min thumb", 25), position("Max thumb", 75)]
  : values[0] ?? position("Thumb position", discrete ? 75 : 60);
const showLimits = instance.getBoolean("Show limits");
const showTooltip = instance.getBoolean("Show tooltip");
const tooltip = showTooltip && instance.findInstance("Tooltip");
const hideCaret = tooltip && tooltip.type === "INSTANCE" && tooltip.getEnum("Caret", { True: false, False: true });

const attrs = [
  str("label", instance.getString("Label")),
  value !== min && expr("defaultValue", Array.isArray(value) ? `[${value.join(", ")}]` : String(value)),
  min !== 0 && expr("min", String(min)),
  max !== 100 && expr("max", String(max)),
  // The discrete Figma track has four equal intervals.
  discrete && expr("step", String((max - min) / 4)),
  discrete && flag("showTicks", true),
  clock && expr("formatValue", minutes
    ? '(v) => [Math.floor(v / 60), v % 60].map(n => String(n).padStart(2, "0")).join(":")'
    : '(v) => String(v).padStart(2, "0") + ":00"'),
  !instance.getBoolean("Show header") && expr("showHeader", "false"),
  flag("showLimits", showLimits),
  !showTooltip && expr("showTooltip", "false"),
  hideCaret && expr("tooltipCaret", "false"),
  str("size", size),
  state === "grow" && str("pressStyle", "grow"),
  flag("disabled", state === "disabled"),
];

export default {
  example: figma.code`${tag("Slider", attrs)}`,
  imports: ['import { Slider } from "@mmt/cosmos"'],
  id: "slider",
  metadata: { nestable: true },
};
