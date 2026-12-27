import { expect, type Locator } from "@playwright/test";
import { parseHex } from "../../scripts/lib/color.mjs";

type PaintProperty = "backgroundColor" | "color" | "borderTopColor" | "outlineColor" | "boxShadow";

// Chromium serialises color-mix as color(srgb …). Compare the actual
// channels on the canvas, allowing one rounding step at the very end.
export async function paint(node: Locator, expected: string, property: PaintProperty = "backgroundColor", underlay?: string, pseudo?: string) {
  return checkPaint(node, expected, property, 1, underlay, pseudo);
}

// Quantise coverage and premultiplied ink before compositing onto the surface.
export function layerColor(ink: string, opacity: number, surface: string) {
  const fg = parseHex(ink);
  const bg = parseHex(surface);
  const coverage = Math.round(opacity * 255);
  return "#" + (["r", "g", "b"] as const).map(channel => {
    const premultiplied = Math.round(fg[channel] * opacity);
    const value = premultiplied + Math.round(bg[channel] * (255 - coverage) / 255);
    return value.toString(16).padStart(2, "0");
  }).join("");
}

// An 8-bit layer on an opaque fill must match all three channels exactly.
export async function layerFill(node: Locator, ink: string, opacity: number, surface: string, pseudo?: string) {
  const expected = layerColor(ink, opacity, surface);
  await checkPaint(node, expected, "backgroundColor", 0, undefined, pseudo);
  return expected;
}

async function checkPaint(node: Locator, expected: string, property: PaintProperty, tolerance: number, underlay?: string, pseudo?: string) {
  const { r, g, b } = parseHex(expected);
  await expect.poll(() => node.evaluate((el, { property, rgb, underlay, pseudo }) => {
    const ctx = document.createElement("canvas").getContext("2d")!;
    if (underlay) {
      ctx.fillStyle = underlay;
      ctx.fillRect(0, 0, 1, 1);
    }
    const value = getComputedStyle(el, pseudo)[property];
    ctx.fillStyle = property === "boxShadow" ? value.split(" 0px")[0] : value;
    ctx.fillRect(0, 0, 1, 1);
    const rendered = ctx.getImageData(0, 0, 1, 1).data;
    return Math.max(...rgb.map((v, i) => Math.abs(rendered[i] - v)));
  }, { property, underlay, pseudo, rgb: [r, g, b, 255] }), { message: property + " on " + node + " should be " + expected }).toBeLessThanOrEqual(tolerance);
}
