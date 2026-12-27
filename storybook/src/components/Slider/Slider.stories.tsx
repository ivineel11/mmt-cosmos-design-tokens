import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FormStateLayers } from "../../previews/state-layers/FormStateLayers";
import { Matrix } from "../storybook-helpers";
import { Slider, type SliderProps } from "./Slider";

const meta = {
  title: "Components/Slider",
  component: Slider,
  args: { label: "Label", defaultValue: 60, min: 0, max: 100, showHeader: true, showLimits: true, showTooltip: true, tooltipCaret: true, size: "medium", disabled: false, pressStyle: "halo", showTicks: false },
  argTypes: {
    size: { control: "inline-radio", options: ["medium", "small"] },
    pressStyle: { control: "inline-radio", options: ["halo", "grow"] },
    value: { control: false },
    formatValue: { control: false },
  },
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

const narrow: NonNullable<Story["decorators"]> = [(Story) => <div style={{ width: "var(--spacing-320)" }}><Story /></div>];

/** Drag a thumb, tap the track, or focus a thumb and use the arrow keys. */
export const Playground: Story = { decorators: narrow };

const types = ["single continuous", "range continuous", "single discrete", "range discrete"] as const;

function sample(type: typeof types[number]): Pick<SliderProps, "defaultValue" | "step" | "showTicks"> {
  const discrete = type.endsWith("discrete");
  return {
    defaultValue: type.startsWith("range") ? [25, 75] : discrete ? 75 : 60,
    step: discrete ? 25 : undefined,
    showTicks: discrete,
  };
}

/** The Figma masters use plain numbers and reserve no space for a value bubble. */
export const FigmaExamples: Story = {
  name: "Figma examples",
  args: { showTooltip: false },
  parameters: { controls: { include: ["size", "disabled", "pressStyle", "showTooltip"] } },
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--space-5xl)", width: args.size === "small" ? "calc(var(--spacing-240) + var(--spacing-40))" : "var(--spacing-320)" }}>
      {types.map(type => (
        <div key={type} role="group" aria-label={type}>
          <Slider {...args} {...sample(type)} />
        </div>
      ))}
    </div>
  ),
};

export const StateLayers: Story = {
  name: "Under test: state layers",
  parameters: { layout: "fullscreen", controls: { disable: true } },
  render: () => <FormStateLayers initial="Slider" />,
};

/** The preview follows the thumb. Only a completed interaction applies the price filter. */
export const Budget: Story = {
  decorators: narrow,
  args: { label: "Maximum fare", min: 1000, max: 125000, defaultValue: 63000, step: 1000, formatValue: (v) => `₹${v.toLocaleString("en-IN")}` },
  render: function BudgetExample(args) {
    const [fare, setFare] = useState(args.defaultValue);
    const [applied, setApplied] = useState(args.defaultValue);
    return (
      <div style={{ display: "grid", gap: "var(--space-md)" }}>
        <Slider {...args} value={fare} onChange={setFare} onChangeEnd={setApplied} />
        <output>Applied fare: {typeof applied === "number" && args.formatValue?.(applied)}</output>
      </div>
    );
  },
};

/** Type by steps, with placeholder labels. Hover, press and focus a thumb to see its states. */
export const Types: Story = {
  render: (args) => (
    <Matrix
      rows={types}
      columns={["enabled", "disabled"] as const}
      cell={(row, column) => (
        <div style={{ width: args.size === "small" ? "var(--spacing-240)" : "var(--spacing-320)" }}>
          <Slider
            label="Label"
            size={args.size}
            pressStyle={args.pressStyle}
            showLimits
            {...sample(row)}
            disabled={column === "disabled"}
            formatValue={(v) => `${v}%`}
          />
        </div>
      )}
    />
  ),
};

export const Small: Story = { ...Types, args: { size: "small" } };

/** Under test: the halo press against the grow press. Press and hold a thumb in each. */
export const UnderTestPress: Story = {
  name: "Under test: halo vs grow press",
  render: () => (
    <Matrix
      rows={["medium", "small"] as const}
      columns={["halo", "grow"] as const}
      cell={(size, pressStyle) => (
        <div style={{ width: size === "small" ? "var(--spacing-240)" : "var(--spacing-320)" }}>
          <Slider label={`${pressStyle} press`} size={size} pressStyle={pressStyle} defaultValue={[25, 75]} formatValue={(v) => `${v}%`} />
        </div>
      )}
    />
  ),
};

const rupees = (v: number) => `₹${v.toLocaleString("en-IN")}${v >= 20000 ? "+" : ""}`;
const clock = (v: number) => `${String(v).padStart(2, "0")}:00`;

/** The spec examples with realistic copy. */
export const Examples: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-5xl)", width: "var(--spacing-320)" }}>
      <Slider label="Price per night" min={500} max={20000} step={500} defaultValue={[2000, 8000]} formatValue={rupees} showLimits />
      <Slider label="Departure time" min={0} max={24} step={6} showTicks defaultValue={[6, 18]} formatValue={clock} showLimits />
      <Slider label="Distance from centre" min={0} max={10} step={0.1} defaultValue={6} formatValue={(v) => `${v} km`} showLimits />
      <div style={{ width: "var(--spacing-240)" }}>
        <Slider label="Guest rating" size="small" min={1} max={5} step={1} showTicks defaultValue={4} formatValue={(v) => `${v}`} showLimits />
      </div>
    </div>
  ),
};
