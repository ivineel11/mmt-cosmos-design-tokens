import { brands } from "../../../../dist/web/brands";
import tokens from "../../../../dist/web/tokens";
import { composite } from "../../../../scripts/lib/color.mjs";
import type { Opacity, Row } from "./StateLayerBoard";

export type Phase = "Default" | "Hover" | "Pressed";
export type Levels = Opacity & { dragged: number };

const { color, input, slider, switch: toggle } = tokens;

function alpha(phase: Phase | "Dragged", levels: Levels) {
  if (phase === "Default") return 0;
  return (phase === "Hover" ? levels.hover : phase === "Pressed" ? levels.pressed : levels.dragged) / 100;
}

export function switchPaint({ brand, recipe }: Row, phase: Phase, levels: Levels, on: boolean) {
  const b = brands[brand].tokens;
  const state = recipe === "palette" ? phase : "Default";
  const suffix = state === "Hover" ? "hover" : state === "Pressed" ? "pressed" : "default";
  const track = on ? b[`switchTrackOn${state}`] : toggle[`track-off-${suffix}`];
  const icon = on ? b[`switchIconOn${state}`] : toggle[`icon-off-${suffix}`];
  const tint = alpha(phase, levels);
  return {
    track: recipe === "palette" ? track : composite(color["control-inverse"], tint, track),
    icon: recipe === "pilot" ? composite(color["icon-primary"], tint, icon) : icon,
    thumb: toggle["thumb-default"],
  };
}

// The halo sits behind the track. Measure the active track against the visible
// halo (canvas when absent), and the thumb against the active track.
export function sliderPaint({ brand, recipe }: Row, phase: Phase | "Dragged", levels: Levels, grow: boolean) {
  const b = brands[brand].tokens;
  const track = b.sliderTrackActive;
  const tint = alpha(phase, levels);
  const halo = grow || phase === "Default" ? color.canvas
    : recipe === "palette" ? (phase === "Hover" ? b.sliderHaloHover : b.sliderHaloPressed)
    : composite(track, tint, color.canvas);
  return {
    halo,
    track: recipe === "pilot" ? composite(color["control-inverse"], tint, track) : track,
    thumb: phase === "Hover" ? slider["thumb-hover"] : slider["thumb-default"],
  };
}

export function inputPaint({ brand, recipe }: Row, phase: Phase | "Active", levels: Levels, error: boolean) {
  const label = error ? input["label-error"] : input["label-default"];
  const bg = error ? input["bg-error"] : input["bg-default"];
  const value = input["value-default"];
  const border = error ? input["border-error-default"] : input["border-default"];
  if (phase === "Active") return {
    bg, label, value, border: error ? input["border-error-active"] : brands[brand].tokens.inputBorderActive,
  };
  if (phase === "Default") return { bg, label, value, border };

  // Only the current palette swaps outlines on hover and press.
  if (recipe === "palette") {
    const state = phase === "Hover" ? "hover" : "pressed";
    return {
      bg: phase === "Hover" ? bg : error ? input["bg-error-pressed"] : input["bg-pressed"],
      label, value, border: error ? input[`border-error-${state}`] : input[`border-${state}`],
    };
  }
  const tint = alpha(phase, levels);
  return {
    bg: composite(label, tint, bg),
    label: recipe === "pilot" ? composite(color["text-primary"], tint, label) : label,
    value, border,
  };
}
