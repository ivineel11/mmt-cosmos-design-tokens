import { brands } from "../../../../dist/web/brands";
import tokens from "../../../../dist/web/tokens";
import { composite } from "../../../../scripts/lib/color.mjs";
import { defaultOpacity, type Row } from "./StateLayerBoard";

export type Phase = "Default" | "Hover" | "Pressed" | "Focus";
export type Intent = "Default" | "Error" | "Disabled";
export type Selection = "Checked" | "Indeterminate" | "Unchecked" | "Selected" | "Unselected";
export type Levels = typeof defaultOpacity;

const { color, checkbox, radio } = tokens;

// Match the two Material sets. The halo is behind the original
// backplate. Only brand-coloured glyphs have a second paint over the vector.
export function materialPaint(row: Row, phase: Phase, levels: Levels, selection: Selection, intent: Intent, surface: string = color.canvas) {
  const b = brands[row.brand].tokens;
  const isRadio = selection === "Selected" || selection === "Unselected";
  const on = selection !== "Unchecked" && selection !== "Unselected";
  const control = isRadio ? radio : checkbox;
  const disabled = intent === "Disabled";
  const error = intent === "Error";
  const values = row.recipe === "palette" ? defaultOpacity : levels;
  const amount = phase === "Default" || disabled ? 0
    : (phase === "Hover" ? values.hover : phase === "Pressed" ? values.pressed : values.focus) / 100;
  const state = disabled ? "disabled" : error ? "error-default" : "default";
  const base = !on ? control[`border-unselected-${state}`]
    : state === "default" ? (isRadio ? b.radioBorderSelectedDefault : b.checkboxBgSelectedDefault)
    : isRadio ? radio[`border-selected-${state}`] : checkbox[`bg-selected-${state}`];
  const tint = error ? control["state-layer-error"] : !on ? control["state-layer-unselected"]
    : isRadio ? b.radioStateLayerSelected : b.checkboxStateLayerSelected;
  const halo = composite(tint, amount, surface);
  const glyph = on && !error && row.recipe !== "layer" ? composite(control["state-layer-glyph"], amount, base) : base;
  const backplate = isRadio ? radio[`bg-${state}`]
    : on ? checkbox[`icon-selected-${state}`] : checkbox[`bg-unselected-${state}`];
  const ring = control[error ? "focus-ring-error" : "focus-ring"];
  return { halo, glyph, backplate, ring };
}
