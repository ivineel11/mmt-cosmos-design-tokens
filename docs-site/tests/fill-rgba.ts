import type { Locator } from "@playwright/test";

// Chromium can serialize a color-mix() fill as color(srgb …) even at 0% overlay.
export function fillRgba(control: Locator, pseudo?: string) {
  return control.evaluate((el, pseudo) => {
    const ctx = new OffscreenCanvas(1, 1).getContext("2d")!;
    ctx.fillStyle = getComputedStyle(el, pseudo).backgroundColor;
    ctx.fillRect(0, 0, 1, 1);
    return Array.from(ctx.getImageData(0, 0, 1, 1).data);
  }, pseudo);
}
