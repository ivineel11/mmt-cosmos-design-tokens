import { expect, type Locator } from "@playwright/test";
import { parseHex } from "../../scripts/lib/color.mjs";

// Chromium serialises color-mix as color(srgb …). Compare the actual
// channels on the canvas, allowing one rounding step at the very end.
export async function paint(node: Locator, expected: string, property: "backgroundColor" | "color" | "borderTopColor" | "outlineColor" | "boxShadow" = "backgroundColor", underlay?: string, pseudo?: string) {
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
  }, { property, underlay, pseudo, rgb: [r, g, b, 255] }), { message: property + " on " + node + " should be " + expected }).toBeLessThanOrEqual(1);
}
