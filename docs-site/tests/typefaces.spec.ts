import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

for (const route of ["/cosmos", "/cosmos/inter", "/cosmos/geist"]) {
  test(`${route} renders the guide and token typefaces`, async ({ page }) => {
    await page.goto(route + "#TokenExplorer");
    await expect(page.locator(".ex code").first()).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
    });

    // Computed CSS lists every fallback, even when the first face is missing.
    const session = await page.context().newCDPSession(page);
    await session.send("DOM.enable");
    await session.send("CSS.enable");
    const { root } = await session.send("DOM.getDocument");
    async function face(selector: string) {
      const { nodeId } = await session.send("DOM.querySelector", {
        selector,
        nodeId: root.nodeId,
      });
      const { fonts } = await session.send("CSS.getPlatformFontsForNode", {
        nodeId,
      });
      return fonts[0];
    }
    const apple = route === "/cosmos" && process.platform === "darwin";
    const heading = await face(".ex h1");
    const token = await face(".ex code");
    expect(heading.isCustomFont).toBe(!apple);
    expect(token.isCustomFont).toBe(!apple);
    expect(heading.familyName).toMatch(
      apple ? /^\.?SF (NS|Pro)/ : route.endsWith("geist") ? /^Geist/ : /^Inter/,
    );
    expect(token.familyName).toMatch(apple ? /SF.*Mono/ : /Geist Mono/);
    await session.detach();
  });
}

test("Cosmos stays readable while Inter loads", async ({ page }) => {
  let release!: () => void;
  const delay = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/inter-latin-standard-normal.*\.woff2/, async (route) => {
    await delay;
    await route.continue();
  });
  const request = page.waitForRequest(/inter-latin-standard-normal.*\.woff2/);
  await page.goto("/cosmos/inter", { waitUntil: "domcontentloaded" });
  await request;
  const loaded = () =>
    page.evaluate(() => document.fonts.check('16px "Inter Variable"', "Cosmos"));
  try {
    await expect(page.locator("header > a")).toBeVisible();
    expect(await loaded()).toBe(false);
  } finally {
    release();
  }
  await expect.poll(loaded).toBe(true);
});
