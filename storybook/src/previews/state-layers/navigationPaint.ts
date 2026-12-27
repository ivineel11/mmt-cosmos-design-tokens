import { brands, type BrandId } from "../../../../dist/web/brands";
import type { Recipe } from "./StateLayerBoard";
import tokens from "../../../../dist/web/tokens";
import { composite } from "../../../../scripts/lib/color.mjs";

export type Kind = "List" | "Menu" | "Tabs";
export type MenuStyle = "standard" | "checked" | "destructive";
export type Phase = "Default" | "Hover" | "Pressed";
type Paint = {
  bg: string;
  label: string;
  icon: string;
  detail?: string;
  chevron?: string;
  check?: string;
  indicator?: string;
};

type Specimen = {
  brand: BrandId;
  kind: Kind;
  grouped: boolean;
  menuStyle: MenuStyle;
  selected: boolean;
};

// Resting rows and tabs are transparent. Measure them against the actual
// container, including the white card underneath a grouped list on grey.
function palette({ brand, kind, grouped, menuStyle, selected }: Specimen, phase: Phase): Paint {
  const { list, menu, tab, color } = tokens;
  const b = brands[brand].tokens;
  const step = phase === "Hover" ? "hover" : "pressed";
  if (kind === "List") return {
    bg: phase === "Default" ? (grouped ? list["bg-grouped"] : color.canvas) : list[`item-bg-${step}`],
    label: list["title-default"],
    icon: list["leading-icon-default"],
    detail: list["supporting-text-default"],
    chevron: list["chevron-default"],
  };
  if (kind === "Menu") {
    if (menuStyle === "destructive") {
      const state = phase === "Default" ? "default" : step;
      return {
        bg: phase === "Default" ? menu.bg : menu[`item-bg-destructive-${step}`],
        label: menu[`label-destructive-${state}`],
        icon: menu[`leading-icon-destructive-${state}`],
      };
    }
    return {
      bg: phase === "Default" ? menu.bg : menu[`item-bg-${step}`],
      label: menu["label-default"],
      icon: menu["leading-icon-default"],
      check: menuStyle === "checked" ? (phase === "Pressed" ? b.menuCheckPressed : b.menuCheckDefault) : undefined,
    };
  }
  if (selected) return {
    bg: phase === "Default" ? color.canvas : tab[`bg-selected-${step}`],
    label: b[`tabLabelSelected${phase}`],
    icon: b[`tabIconSelected${phase}`],
    indicator: b.tabIndicatorDefault,
  };
  return {
    bg: phase === "Default" ? color.canvas : tab[`bg-unselected-${step}`],
    label: phase === "Default" ? tab["label-unselected-default"] : tab[`label-unselected-${step}`],
    icon: phase === "Default" ? tab["icon-unselected-default"] : tab[`icon-unselected-${step}`],
  };
}

// One sRGB blend supplies both the painted fill and the contrast readout.
// Press replaces hover, so both always start at rest.
export function navigationPaint(sample: Specimen, recipe: Recipe, phase: Phase, alpha: number): Paint {
  if (recipe === "palette" || phase === "Default") return palette(sample, phase);
  const rest = palette(sample, "Default");
  const bg = composite(rest.label, alpha, rest.bg);
  if (recipe === "layer") return { ...rest, bg };
  const { color } = tokens;
  const icon = (value: string) => composite(color["icon-primary"], alpha, value);
  return {
    bg,
    label: composite(color["text-primary"], alpha, rest.label),
    icon: icon(rest.icon),
    detail: rest.detail && composite(color["text-primary"], alpha, rest.detail),
    chevron: rest.chevron && icon(rest.chevron),
    check: rest.check && icon(rest.check),
    indicator: rest.indicator && composite(color["control-inverse"], alpha, rest.indicator),
  };
}
