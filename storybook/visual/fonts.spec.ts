import { expect, test, type Page } from "@playwright/test";
import { openStory } from "./openStory";

for (const [component, story] of [["snackbar", "queue"], ["menu", "comfortable"], ["tooltip", "examples"]]) {
  test(`${component} Docs follows the Brand toolbar when a separate preview loads`, async ({ page }) => {
    await page.goto(`/?path=/docs/components-${component}--docs&globals=brand:goibibo`);
    const docs = page.frameLocator("#storybook-preview-iframe");
    const embed = docs.locator(`#iframe--components-${component}--${story}`);
    const child = embed.contentFrame();
    for (const [brand, name, font] of [["goibibo", "Goibibo", "Rubik"], ["mybiz", "myBiz", "Lato"], ["mmt", "MakeMyTrip", "Lato"]]) {
      if (brand !== "goibibo") {
        await page.getByRole("button").filter({ hasText: brand === "mybiz" ? "Goibibo" : "myBiz" }).click();
        await page.getByText(name, { exact: true }).last().click();
      }
      await expect(docs.locator("html")).toHaveAttribute("data-brand", brand);
      await expect(docs.locator("body")).toHaveCSS("font-family", new RegExp(font));

      // Docs can remount a lazy iframe outside the viewport on a brand change.
      await embed.scrollIntoViewIfNeeded();
      await expect(child.locator("#storybook-root > *").first()).toBeVisible();
      await expect(child.locator("html")).toHaveAttribute("data-brand", brand);
      await expect(child.locator("body")).toHaveCSS("font-family", new RegExp(font));
    }
  });
}

// Loading a face does not prove which glyphs the browser painted with it.
async function paintedFonts(page: Page, selector: string) {
  const session = await page.context().newCDPSession(page);
  try {
    await session.send("DOM.enable");
    await session.send("CSS.enable");
    const { root } = await session.send("DOM.getDocument");
    const { nodeId } = await session.send("DOM.querySelector", { nodeId: root.nodeId, selector });
    const { fonts } = await session.send("CSS.getPlatformFontsForNode", { nodeId });
    return fonts;
  } finally {
    await session.detach();
  }
}

for (const [surface, url] of Object.entries({
  manager: "/index.html",
  preview: "/iframe.html?id=components-button--playground&viewMode=story",
})) {
  test(`${surface} serves every Lato face offline`, async ({ page }) => {
    await page.route("https://**", route => route.abort());
    await page.goto(url);
    // A missing weight can silently match another face, including Black for Heavy.
    const faces = await page.evaluate(async () => {
      const requests = ["400", "italic 400", "700", "800", "900"];
      return Promise.all(requests.map(async request => {
        const fonts = await document.fonts.load(`${request} 16px Lato`, "Flights");
        return fonts.map(font => `${font.style} ${font.weight}`);
      }));
    });
    expect(faces).toEqual([["normal 400"], ["italic 400"], ["normal 700"], ["normal 800"], ["normal 900"]]);
  });
}

// Coarse input and high resolution must both match. A Retina laptop still
// gets native metrics. Both Heavy ranges must have the same baseline.
for (const [hasTouch, deviceScaleFactor] of [[false, 2], [true, 1], [true, 2], [true, 3]] as const) {
  test.describe(`${hasTouch ? "Touch" : "Mouse"} at ${deviceScaleFactor}×`, () => {
    test.use({ hasTouch, deviceScaleFactor });
    test("uses the correct Lato baseline for every style", async ({ page }) => {
      await openStory(page, "button--playground", "mmt");
      const metrics = await page.evaluate(() => {
        return [...document.fonts].filter(face => face.family === "Lato").map(face => [
          face.style, face.weight, face.ascentOverride, face.descentOverride, face.lineGapOverride,
        ]).sort();
      });
      const expected = hasTouch && deviceScaleFactor >= 2
        ? ["92%", "18%", "10%"]
        : ["normal", "normal", "normal"];
      expect(metrics).toEqual([
        ["italic", "400", ...expected],
        ...["400", "700", "800", "800", "900"].map(weight => ["normal", weight, ...expected]),
      ]);
    });
  });
}

for (const brand of ["mmt", "mybiz"]) {
  test(`${brand} loads extended Heavy only when the button needs it`, async ({ page }) => {
    const heavy: string[] = [];
    page.on("request", request => {
      const file = new URL(request.url()).pathname.split("/").pop()!;
      if (file.startsWith("lato-800")) heavy.push(file);
    });
    const root = await openStory(page, "button--playground", brand);
    expect(heavy).toEqual(["lato-800.woff2"]);
    // Storybook URL args strip symbols. Exercise the real label with travel copy.
    const label = root.getByRole("button").locator("span").first();
    await label.evaluate(async node => {
      node.textContent = "₹4,520 → DEL";
      node.getBoundingClientRect();
      await document.fonts.ready;
    });
    expect(heavy).toEqual(["lato-800.woff2", "lato-800-extended.woff2"]);
    const fonts = await paintedFonts(page, "#storybook-root button span");
    expect(fonts.map(font => font.postScriptName)).toEqual(["Lato-Heavy"]);
  });
}

test("Goibibo fares use Rubik for the rupee sign and digits offline", async ({ page }) => {
  await page.route("https://**", route => route.abort());
  const root = await openStory(page, "slider--budget", "goibibo");
  await expect(root.getByText("₹63,000", { exact: true })).toBeVisible();
  const fonts = await paintedFonts(page, '#storybook-root [class*="_value_"]');
  for (const font of fonts) {
    expect(font.familyName).toMatch(/^Rubik\b/);
    expect(font.isCustomFont).toBe(true);
  }
  expect(fonts.reduce((total, font) => total + font.glyphCount, 0)).toBe("₹63,000".length);
});

for (const brand of ["mmt", "mybiz", "goibibo"]) {
  test(`${brand} button uses its brand face`, async ({ page }) => {
    const root = await openStory(page, "button--playground", brand);
    const button = root.getByRole("button");
    const rubik = brand === "goibibo";
    await expect(button).toHaveCSS("font-family", rubik ? /^Rubik\b/ : /^Lato\b/);
    await expect(button).toHaveCSS("font-weight", rubik ? "600" : "800");
    // Check what actually loaded before this assertion, without requesting a font.
    const loaded = await page.evaluate(() =>
      [...document.fonts].filter(font => font.status === "loaded").map(font => font.family)
    );
    expect(loaded).toContain(rubik ? "Rubik" : "Lato");
  });
}

for (const touch of [false, true]) {
  test.describe(touch ? "High-density touch" : "Desktop", () => {
    test.use({ hasTouch: touch, deviceScaleFactor: touch ? 3 : 1 });
    for (const brand of ["mmt", "mybiz", "goibibo"]) {
      test(`${brand} aligns Button labels independently of icons and spinners`, async ({ page }) => {
        const root = await openStory(page, "button--icons-and-loading", brand, "label:Continue");
        const buttons = root.getByRole("button", { name: "Continue" });
        await expect(buttons).toHaveCount(12);
        const measurements = await buttons.evaluateAll(nodes => nodes.map(button => {
          const centre = (node: Element) => {
            const box = node.getBoundingClientRect();
            return box.top + box.height / 2;
          };
          const middle = centre(button);
          return {
            size: button.getAttribute("data-size"),
            width: button.getBoundingClientRect().width,
            offset: centre(button.querySelector("span")!) - middle,
            icons: [...button.querySelectorAll("svg")].map(icon => centre(icon) - middle),
          };
        }));
        const rubik = brand === "goibibo";
        const small = touch ? 1 : 0.5;
        const medium = rubik ? 0.5 : -0.5;
        for (const { size, width, offset, icons } of measurements) {
          expect(Number.isInteger(width)).toBe(true);
          expect(icons.length).toBeGreaterThan(0);
          // SVG bounding boxes can return fractional floating-point noise on Linux.
          for (const icon of icons) expect(icon).toBeCloseTo(0, 3);
          if (size === "small") expect(offset).toBe(rubik ? 0 : small);
          if (size === "medium") {
            if (touch && rubik) expect(offset).toBeCloseTo(1 / 3, 1);
            else expect(offset).toBe(touch ? 0 : medium);
          }
          if (size === "large") {
            if (touch) expect(offset).toBeCloseTo(rubik ? -1 / 3 : 1 / 3, 1);
            else expect(offset).toBe(0);
          }
        }
      });
    }
  });
}
