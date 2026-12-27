import { brands } from "../../../../dist/web/brands";
import tokens from "../../../../dist/web/tokens";
import { composite } from "../../../../scripts/lib/color.mjs";
import { defaultOpacity, type Row } from "./StateLayerBoard";

export type Phase = "Default" | "Hover" | "Pressed" | "Focus";
export type Intent = "Default" | "Error" | "Disabled";
export type Selection = "Checked" | "Indeterminate" | "Unchecked" | "Selected" | "Unselected";
export type Levels = typeof defaultOpacity;

const { color, checkbox, radio } = tokens;

// Match the two Material sets in the branch. The halo is behind the original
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
  const base = disabled ? control["border-unselected-disabled"]
    : error ? control["border-unselected-error-default"]
    : !on ? control["border-unselected-default"]
    : isRadio ? b.radioBorderSelectedDefault : b.checkboxBgSelectedDefault;
  const tint = error ? color["border-danger-strong"] : !on ? color["border-strong"]
    : isRadio ? b.radioStateLayerSelected : b.colorControlBrand;
  const halo = composite(tint, amount, surface);
  const glyph = on && !error && row.recipe !== "layer" ? composite(color["icon-primary"], amount, base) : base;
  const backplate = isRadio ? radio[disabled ? "bg-disabled" : "bg-default"]
    : on ? checkbox[disabled ? "icon-selected-disabled" : "icon-selected-default"]
    : checkbox[disabled ? "bg-unselected-disabled" : "bg-unselected-default"];
  const ring = error ? color["border-danger-strong"] : color["border-focus"];
  return { halo, glyph, backplate, ring };
}
