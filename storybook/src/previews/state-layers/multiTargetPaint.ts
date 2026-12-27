import { brands, type BrandId } from "../../../../dist/web/brands";
import tokens from "../../../../dist/web/tokens";
import { composite } from "../../../../scripts/lib/color.mjs";
import type { Levels, Phase } from "./materialPaint";

export const kinds = ["Removable Chip", "Submenu", "Scrollable Tabs"] as const;
export const treatments = ["Combined", "Independent", "Contextual"] as const;
export type Kind = typeof kinds[number];
export type Treatment = typeof treatments[number];

type PaintOptions = {
  kind: Kind;
  treatment: Treatment;
  brand: BrandId;
  phase: Phase;
  levels: Levels;
  secondary: boolean;
  selected: boolean;
  open: boolean;
};

// Distinguish a persistent background from the transient wash. Only Remove
// sits over the first surface. Menu rows and tabs sit on separate surfaces.
export function multiTargetPaint({ kind, treatment, brand, phase, levels, secondary, selected, open }: PaintOptions) {
  const { chip, menu, tab, color, badge } = tokens;
  const b = brands[brand].tokens;
  const alpha = phase === "Hover" ? levels.hover : phase === "Pressed" ? levels.pressed : phase === "Focus" ? levels.focus : 0;
  const isChip = kind === "Removable Chip";
  const isMenu = kind === "Submenu";
  const activeChild = secondary && phase !== "Default";
  const base = isChip ? chip["bg-unselected-default"] : isMenu ? menu.bg : color.canvas;
  const resting = isChip ? (selected ? b.chipBgSelectedDefault : base)
    : isMenu && open ? menu["item-bg-open"] : base;
  const firstInk = isChip ? (selected ? b.chipLabelSelectedDefault : chip["label-unselected-default"])
    : isMenu ? menu["label-default"] : b.tabLabelSelectedDefault;
  const secondInk = isChip ? (selected ? b.chipIconSelectedDefault : chip["icon-unselected-default"])
    : isMenu ? menu["label-default"] : tab["label-unselected-default"];

  // Tabs normally have a transparent selected surface. Contextual tests a
  // persistent brand tint behind the underline while a different tab is active.
  const context = !isChip && !isMenu ? b.colorControlBrandSubtlest : resting;
  const primary = !activeChild || treatment === "Combined" ? composite(firstInk, alpha / 100, resting)
    : treatment === "Independent" ? base : context;
  const child = composite(secondInk, activeChild ? alpha / 100 : 0, isChip ? primary : base);
  const ring = isChip ? chip["focus-ring"] : isMenu ? menu["focus-ring"] : tab["focus-ring"];
  const ringBg = isChip ? (secondary ? primary : color.canvas) : secondary ? child : primary;

  return {
    primary, child, firstInk, secondInk, ring, ringBg,
    badgeLabel: badge["label-strong-danger"], badgeBg: badge["bg-strong-danger"],
    indicator: b.tabIndicatorDefault, check: b.menuCheckDefault,
  };
}
