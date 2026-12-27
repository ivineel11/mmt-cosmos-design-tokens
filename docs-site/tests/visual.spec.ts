import { expect, test } from "@playwright/test";

for (const [device, viewport] of Object.entries({
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
})) {
  for (const colorScheme of ["light", "dark"] as const) {
    test.describe(`${device} ${colorScheme}`, () => {
      test.use({ viewport, colorScheme, reducedMotion: "reduce" });
      for (const topic of ["Home", "Typography"]) {
        test(topic, async ({ page }) => {
          await page.goto(topic === "Home" ? "/cosmos" : "/cosmos#Typography");
          await expect(
            page.locator('main:not([aria-busy="true"]) h1'),
          ).toHaveText(topic === "Home" ? "Cosmos" : topic);
          await page.waitForFunction(() =>
            Array.from(document.fonts).some(
              (font) =>
                font.family.includes("Timeless Sans") &&
                font.status === "loaded",
            ),
          );
          await expect(page.locator(".cg-surface")).toHaveCSS(
            "color-scheme",
            /light dark|dark light/,
          );
          await page.evaluate(async () => {
            await document.fonts.ready;
          });
          await expect(page).toHaveScreenshot(
            `${topic}-${device}-${colorScheme}.png`,
            {
              animations: "disabled",
              maxDiffPixelRatio: 0.001,
            },
          );
        });
      }
    });
  }
}
