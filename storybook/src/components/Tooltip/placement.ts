export type Side = "top" | "bottom" | "left" | "right";
export type Caret = "center" | "start" | "end" | "none";

const opposite = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

/** Coordinates are relative to the viewport, just like the fixed portal. */
export function placeTooltip(trigger: DOMRect, bubble: HTMLElement, preferred: Side = "top", caret: Caret = "center") {
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;
  if (trigger.bottom <= 0 || trigger.top >= vh || trigger.right <= 0 || trigger.left >= vw) return null;

  const style = getComputedStyle(bubble);
  const px = (name: string) => parseFloat(style.getPropertyValue(name));
  const rtl = style.direction === "rtl";
  const depth = px("--tooltip-caret-width") / 2;
  const gap = px("--tooltip-offset") + depth;
  const margin = px("--tooltip-viewport-margin");
  const { width, height } = bubble.getBoundingClientRect();
  const room = {
    top: trigger.top - height,
    bottom: vh - trigger.bottom - height,
    left: trigger.left - width,
    right: vw - trigger.right - width,
  };
  const first = rtl && (preferred === "left" || preferred === "right") ? opposite[preferred] : preferred;
  // A wide Rich bubble on a phone may only fit above or below the trigger.
  const sides: Side[] = [first, opposite[first], "bottom", "top", "right", "left"];
  const side = sides.find(s => room[s] >= gap + margin) ?? sides.reduce((a, b) => room[a] >= room[b] ? a : b);
  const vertical = side === "top" || side === "bottom";
  const cx = trigger.left + trigger.width / 2;
  const cy = trigger.top + trigger.height / 2;
  const along = vertical ? width : height;
  // Match --_caret-start in Tooltip.module.css, including short edges after a flip.
  const inset = Math.min(px("--tooltip-caret-inset") + depth, along / 2 - px("--space-3xs"));
  const start = vertical && rtl ? along - inset : inset;
  const aim = caret === "start" ? start : caret === "end" ? along - start : along / 2;
  const x = vertical ? cx - aim : side === "left" ? trigger.left - gap - width : trigger.right + gap;
  const y = vertical ? (side === "top" ? trigger.top - gap - height : trigger.bottom + gap) : cy - aim;
  const left = clamp(x, margin, vw - margin - width);
  const top = clamp(y, margin, vh - margin - height);
  return { left, top, side, caret: clamp(vertical ? cx - left : cy - top, inset, along - inset) };
}
