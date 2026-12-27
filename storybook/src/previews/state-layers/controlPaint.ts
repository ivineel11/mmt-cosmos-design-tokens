import type { BrandId } from "../../../../dist/web/brands";
import { brands } from "../../../../dist/web/brands";
import tokens from "../../../../dist/web/tokens";
import { composite } from "../../../../scripts/lib/color.mjs";
import type { SnackbarIntent } from "../../components/Snackbar/Snackbar";
import type { SegmentedControlProps } from "../../components/SegmentedControl/SegmentedControl";
import type { TooltipBubbleProps } from "../../components/Tooltip/Tooltip";
import type { Recipe } from "./StateLayerBoard";

export type Tone = "inverse" | SnackbarIntent;
export type Surface = NonNullable<TooltipBubbleProps["surface"]>;
export type Thumb = NonNullable<SegmentedControlProps["thumbStyle"]>;
export type Phase = "Default" | "Hover" | "Pressed";
export type Action = "Action" | "Primary" | "Secondary" | "Close";
export type Panel = { kind: "Snackbar"; tone: Tone } | { kind: "Tooltip"; surface: Surface };
type Pair = { bg: string; fg: string };

const { snackbar, tooltip, color } = tokens;
const segment = tokens["segmented-control"];

function actionPalette(brand: BrandId, panel: Panel, action: Action, phase: Phase): Pair {
  const b = brands[brand].tokens;
  const state = phase === "Default" ? "default" : phase === "Hover" ? "hover" : "pressed";
  if (panel.kind === "Snackbar") {
    const tone = panel.tone;
    const key = tone === "inverse" ? "inverse" : `tinted-${tone}` as const;
    const bg = tone === "neutral" && phase !== "Default"
      ? b[`snackbarBgControlTintedNeutral${phase}`] : snackbar[`bg-control-${key}-${state}`];
    const fg = action === "Close" ? snackbar[`icon-control-${key}-${state}`]
      : tone === "neutral" ? b[`snackbarLabelControlTintedNeutral${phase}`]
      : snackbar[`label-control-${key}-${state}`];
    return { bg, fg };
  }
  const { surface } = panel;
  const bg = phase === "Default" ? tooltip[`bg-${surface}`]
    : surface === "light" ? b[`tooltipControlBgLight${phase}`]
    : tooltip[`control-bg-${surface}-${phase === "Hover" ? "hover" : "pressed"}`];
  const fg = action === "Close" ? tooltip[`close-icon-${surface}`]
    : action === "Secondary" ? tooltip[`secondary-label-${surface}`]
    : surface === "dark" ? tooltip["primary-label-dark"]
    : surface === "light" ? b[`tooltipPrimaryLabelLight${phase === "Default" ? "" : phase}`]
    : tooltip[`primary-label-info${phase === "Default" ? "" : phase === "Hover" ? "-hover" : "-pressed"}`];
  return { bg, fg };
}

// Only the targeted control gets a layer. On dark surfaces the existing light
// foreground stays intact, as it does on inverse buttons.
export function actionPaint(brand: BrandId, panel: Panel, action: Action, recipe: Recipe, phase: Phase, alpha: number) {
  const dark = panel.kind === "Snackbar" ? panel.tone === "inverse" : panel.surface === "dark";
  const accent = panel.kind === "Snackbar" ? panel.tone === "neutral" || panel.tone === "info" : !dark;
  const min = action === "Close" || (accent && action !== "Secondary") ? 3 : 4.5;
  const rest = actionPalette(brand, panel, action, "Default");
  if (phase === "Default") return { ...rest, min };
  if (recipe === "palette") return { ...actionPalette(brand, panel, action, phase), min };
  const ink = action === "Close" ? color["icon-primary"] : color["text-primary"];
  return {
    bg: composite(rest.fg, alpha, rest.bg),
    fg: recipe === "pilot" && !dark ? composite(ink, alpha, rest.fg) : rest.fg,
    min,
  };
}

type SegmentPaint = Pair & { icon: string; border?: string };

function segmentPalette(brand: BrandId, thumb: Thumb, selected: boolean, pressed: boolean): SegmentPaint {
  const b = brands[brand].tokens;
  const phase = pressed ? "Pressed" : "Default";
  const state = pressed ? "pressed" : "default";
  if (!selected) return {
    // A transparent unselected segment shows the track, even on a white page.
    bg: pressed ? segment["bg-unselected-pressed"] : segment.track,
    fg: segment[`label-unselected-${state}`],
    icon: segment[`icon-unselected-${state}`],
  };
  if (thumb === "brand") return {
    bg: b[`segmentedControlBrandThumb${phase}`],
    fg: segment["brand-label-selected-default"],
    icon: segment[`brand-icon-selected-${state}`],
  };
  if (thumb === "tinted") return {
    bg: b[`segmentedControlTintedThumb${phase}`],
    fg: b[`segmentedControlTintedLabelSelected${phase}`],
    icon: b[`segmentedControlTintedIconSelected${phase}`],
    border: b[`segmentedControlTintedThumbBorder${phase}`],
  };
  return {
    bg: segment[`neutral-thumb-${state}`],
    fg: b[`segmentedControlNeutralLabelSelected${phase}`],
    icon: b[`segmentedControlNeutralIconSelected${phase}`],
  };
}

export function segmentPaint(brand: BrandId, thumb: Thumb, selected: boolean, recipe: Recipe, pressed: boolean, alpha: number): SegmentPaint {
  if (recipe === "palette" || !pressed) return segmentPalette(brand, thumb, selected, pressed);
  const rest = segmentPalette(brand, thumb, selected, false);
  const solid = selected && thumb === "brand";
  const bg = composite(solid ? color["control-inverse"] : rest.fg, alpha, rest.bg);
  if (recipe === "layer" || solid) return { ...rest, bg };
  return {
    bg,
    fg: composite(color["text-primary"], alpha, rest.fg),
    icon: composite(color["icon-primary"], alpha, rest.icon),
    border: rest.border && composite(color["border-inverse"], alpha, rest.border),
  };
}
