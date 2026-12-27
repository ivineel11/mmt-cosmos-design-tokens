import { brands } from "../../../../dist/web/brands";
import tokens from "../../../../dist/web/tokens";
import { composite } from "../../../../scripts/lib/color.mjs";
import type { Row } from "./StateLayerBoard";
import { inputPaint, switchPaint } from "./formPaint";
import { materialPaint, type Levels, type Phase, type Selection } from "./materialPaint";

export const targets = ["Parent only", "Child only", "Combined"] as const;
export const combinedTargets = ["Current Combined", "Contrast-corrected Combined"] as const;
export type Target = typeof targets[number] | typeof combinedTargets[number];
export type Child = "Checkbox" | "Radio button" | "Switch" | "Clear" | "Password" | "Trailing icon" | "Country selector";
type Pair = { label: string; fg: string; bg: string; min?: number };
const { color, input, list } = tokens;

type NestedState = {
  row: Row;
  target: Target;
  phase: Phase;
  opacity: Levels;
  child: Child;
  selected: boolean;
  onChild: boolean;
  focused: boolean;
  hasChild: boolean;
};

export function nestedPaint({ row, target, phase, opacity, child, selected, onChild, focused, hasChild }: NestedState) {
  const corrected = target === combinedTargets[1];
  const compare = corrected || target === combinedTargets[0];
  const isList = child === "Checkbox" || child === "Radio button" || child === "Switch";
  // Editing the text itself always belongs to the field. Only actions inside it
  // need a choice of target. Focus never adds a second layer on top of press.
  const parentActive = !onChild || target !== "Child only";
  const childActive = onChild && target !== "Parent only" && hasChild;
  const ring = !focused ? "none" : childActive ? "child" : "parent";
  const levels = { ...opacity, dragged: 0, pressed: phase === "Focus" ? opacity.focus : opacity.pressed };
  const formPhase = phase === "Focus" ? "Pressed" : phase;
  const alpha = (phase === "Default" ? 0 : phase === "Hover" ? levels.hover : levels.pressed) / 100;
  const field = inputPaint(row, parentActive ? formPhase : "Default", levels, false);
  const parent = isList ? composite(list["title-default"], parentActive ? alpha : 0, color.canvas) : field.bg;
  const label = isList ? list["title-default"] : field.label;
  const pairs: Pair[] = [{ label: "Label", fg: label, bg: parent, min: 4.5 }];
  // Pilot 6.1 tests fixed Cosmos colours at the same layer strengths. Do not
  // auto-adjust the paint to pass as the user moves an opacity slider.
  const ringColor = corrected ? color["control-info-hover"] : color["border-focus"];
  const style: Record<string, string> = { "--parent-fill": parent, "--parent-label": label, "--nested-ring": ringColor };
  let selection: Selection | undefined;
  let fill: string;
  if (child === "Switch") {
    const { track, thumb } = switchPaint(row, childActive ? formPhase : "Default", levels, selected);
    // The off track also needs contrast when resting on white.
    fill = corrected && !selected
      ? composite(color["control-inverse"], childActive ? alpha : 0, tokens.switch["track-off-pressed"])
      : track;
    pairs.push({ label: "Track", fg: fill, bg: parent }, { label: "Thumb", fg: thumb, bg: fill });
  } else if (child === "Checkbox" || child === "Radio button") {
    selection = child === "Checkbox" ? selected ? "Checked" : "Unchecked" : selected ? "Selected" : "Unselected";
    const { halo, glyph: original, backplate } = materialPaint(row, childActive ? phase : "Default", levels, selection, "Default", parent);
    // The selected MakeMyTrip glyph already clears 3:1 at 8% and 10%.
    // Change only the underlying glyph ink, leaving the brand halo intact.
    const glyph = corrected && selected && childActive && alpha > 0 && row.brand !== "mmt"
      ? composite(color["icon-primary"], alpha, brands[row.brand].tokens.colorControlBrandHover)
      : original;
    fill = halo;
    style["--plate"] = backplate;
    style["--glyph"] = glyph;
    pairs.push({ label: "Glyph", fg: glyph, bg: halo });
    if (selected) pairs.push({ label: child === "Checkbox" ? "Tick" : "Dot", fg: glyph, bg: backplate });
  } else {
    const phone = child === "Country selector";
    const ink = phone ? input["country-code"] : input["icon-default"];
    fill = composite(ink, childActive ? alpha : 0, parent);
    if (selected) pairs.push({ label: "Value", fg: field.value, bg: parent, min: 4.5 });
    if (phone) pairs.push({ label: "Code", fg: ink, bg: fill, min: 4.5 });
    if (hasChild) pairs.push({ label: phone ? "Chevron" : "Icon", fg: input["icon-default"], bg: fill });
  }
  style["--child-fill"] = fill;
  if (focused) {
    // A switch has a gap between track and ring, so both edges touch the row.
    const twoEdges = compare && child !== "Switch";
    pairs.push({ label: twoEdges ? "Ring outer" : "Ring", fg: ringColor, bg: ring === "child" ? parent : color.canvas });
    if (twoEdges) pairs.push({ label: "Ring inner", fg: ringColor, bg: ring === "child" ? fill : parent });
  }
  return { parent, fill, selection, ring, ringColor, style, pairs };
}
