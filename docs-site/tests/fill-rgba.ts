import type { Locator } from "@playwright/test";

// Chromium can serialize a color-mix() fill as color(srgb …) even at 0% overlay.
export function fillRgba(control: Locator) {
  return control.evaluate((el) => {
    const ctx = new OffscreenCanvas(1, 1).getContext("2d")!;
    ctx.fillStyle = getComputedStyle(el).backgroundColor;
    ctx.fillRect(0, 0, 1, 1);
    return Array.from(ctx.getImageData(0, 0, 1, 1).data);
  });
}
