import { jsx } from "./playgroundCode";
import { useCallback, useState } from "react";
import { createPortal } from "react-dom";
import styles from "../../../storybook/src/components/Slider/Slider.module.css";
import { Slider } from "../../../storybook/src/components/Slider/Slider";
import { states } from "./buttonSettings";
import type { Settings, Values } from "./examples";

const positions = Array.from({ length: 21 }, (_, i) => i * 5 + "%");
const position = (initial: string) => [
  initial,
  ...positions.filter((p) => p !== initial),
];
export const sliderFields = {
  Type: ["single", "range"],
  Steps: ["continuous", "discrete"],
  Size: ["medium", "small"],
  State: [...states, "pressed grow", "dragged", "dragged grow"],
  Label: "Maximum fare",
  Value: "6000",
  Min: "0",
  Max: "10000",
  "Show header": true,
  "Show limits": true,
  "Show tooltip": false,
  "Tooltip.Caret": true,
  "Tooltip.Value": "",
  "Thumb position": position("60%"),
  "Min thumb": position("25%"),
  "Max thumb": position("75%"),
  Ticks: true,
} as const;
type SliderSettings = Values<typeof sliderFields>;

function bounds(v: SliderSettings) {
  const min = numbers(v.Min)[0] ?? 0;
  const max = Math.max(min + 1, numbers(v.Max)[0] ?? 10000);
  const span = max - min;
  return { min, max, span };
}
function numbers(text: string) {
  return (
    text
      .replaceAll(",", "")
      .replace(/(\d)-(\d)/g, "$1 $2")
      .match(/-?\d+(?:\.\d+)?/g)
      ?.map(Number)
      .filter((n) => Math.abs(n) < 1e12) ?? []
  );
}
function values(v: SliderSettings) {
  const { min, max, span } = bounds(v);
  const step = v.Steps === "discrete" ? span / 4 : 0;
  const clamp = (x: number) =>
    Math.min(
      max,
      Math.max(min, step ? min + step * Math.round((x - min) / step) : x),
    );
  const [a, b] = numbers(v.Value);
  const range = v.Type === "range";
  const start = clamp(a ?? min + span * (range ? 0.25 : 0.6));
  const end = clamp(b ?? min + span * 0.75);
  const gap = step || Math.min(1000, span / 10);
  const lower = Math.min(start, max - gap);
  return {
    min,
    max,
    step: step || undefined,
    gap,
    value: range
      ? ([lower, Math.max(lower + gap, end)] as [number, number])
      : start,
  };
}

export function syncThumbs(settings: Settings, patch: Settings) {
  const v = settings as SliderSettings;
  const { min, span } = bounds(v);
  for (const key of ["Thumb position", "Min thumb", "Max thumb"] as const) {
    if (!patch[key]) continue;
    const { value } = values(v);
    const x = min + (span * Number.parseInt(v[key])) / 100;
    if (Array.isArray(value)) value[key === "Min thumb" ? 0 : 1] = x;
    v.Value = Array.isArray(value) ? value.join(" – ") : String(x);
    const adjusted = values(v).value;
    v.Value = Array.isArray(adjusted) ? adjusted.join(" – ") : String(adjusted);
  }
  const { value } = values(v);
  const percent = (x: number) => Math.round(((x - min) / span) * 20) * 5 + "%";
  if (Array.isArray(value)) {
    v["Min thumb"] = percent(value[0]);
    v["Max thumb"] = percent(value[1]);
  } else v["Thumb position"] = percent(value);
}
function sliderProps(v: SliderSettings) {
  const { min, max, step, gap, value } = values(v);
  return {
    min,
    max,
    step,
    minGap: Array.isArray(value) ? gap : undefined,
    label: v.Label.trim() || "Fare",
    size: v.Size,
    showHeader: v["Show header"],
    showLimits: v["Show limits"],
    showTooltip: v["Show tooltip"],
    tooltipCaret: v["Show tooltip"] ? v["Tooltip.Caret"] : undefined,
    showTicks: Boolean(step) && v.Ticks,
    pressStyle: v.State.endsWith("grow") ? "grow" : "halo",
    disabled: v.State === "disabled",
    value,
  } as const;
}
export function sliderCode(v: SliderSettings) {
  const { value, ...props } = sliderProps(v);
  return jsx(
    "Slider",
    { ...props, defaultValue: value },
    {
      formatValue: 'n => "₹" + n.toLocaleString("en-IN")',
      onChangeEnd: "applyFare",
    },
  );
}
export function FareSlider({
  v,
  change,
}: {
  v: SliderSettings;
  change: (patch: Settings) => void;
}) {
  const props = sliderProps(v);
  const { value } = props;
  // Reuse the product tooltip and its positioning context for the resting
  // Figma preview. While dragging or using the keyboard, Slider owns the bubble.
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const host = useCallback(
    (node: HTMLDivElement | null) => {
      const index = v.Type === "range" ? 1 : 0;
      setTarget(
        node?.querySelectorAll('[role="slider"]')[index]?.parentElement ?? null,
      );
    },
    [v.Type],
  );
  const format = (n: number) => "₹" + n.toLocaleString("en-IN");
  return (
    <div ref={host} className="cg-wide">
      <Slider
        {...props}
        onChange={(next) =>
          change({
            Value: Array.isArray(next) ? next.join(" – ") : String(next),
          })
        }
        formatValue={format}
      />
      {target &&
        v["Show tooltip"] &&
        v.State !== "disabled" &&
        createPortal(
          <span
            className={styles.tooltip}
            data-resting-tooltip=""
            aria-hidden="true"
            data-caret={v["Tooltip.Caret"]}
            data-lifted={v.State.endsWith("grow")}
          >
            <span className={styles.tooltipText}>
              {v["Tooltip.Value"].trim() ||
                format(Array.isArray(value) ? value[1] : value)}
            </span>
          </span>,
          target,
        )}
    </div>
  );
}
