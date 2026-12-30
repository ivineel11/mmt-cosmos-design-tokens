import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

for (const [topic, heading] of Object.entries({
  "": "Cosmos",
  Colours: "Colours",
  Typography: "Typography",
  Tokens: "Design Tokens",
  TokenExplorer: "Token Explorer",
  Components: "All components",
  "button?tab=guidelines": "Button",
  "button?tab=accessibility": "Button",
})) {
  test(`WCAG A and AA · ${topic || "Home"}`, async ({ page }) => {
    await page.goto("/cosmos" + (topic ? "#" + topic : ""));
    await expect(page.locator('main:not([aria-busy="true"]) h1')).toHaveText(
      heading,
    );
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map((node) => node.target.join(" ")),
        reason: nodes[0].failureSummary,
      })),
    ).toEqual([]);
  });
}
