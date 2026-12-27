import { expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

// Preserve Fontsource's unicode ranges. Rubik puts ₹ in Latin Extended,
// so serving Latin alone silently substitutes the system currency glyph.
const rubik = "node_modules/@fontsource-variable/rubik";
const rubikCss = readFileSync(rubik + "/index.css", "utf8").replaceAll("Rubik Variable", "Rubik");

/** Exercise the percentage fallback with the browser's real fonts and layout. */
export async function withoutCalcSize(page: Page) {
  // Tabs makes the same feature check in its indicator measurement.
  await page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS);
    CSS.supports = (property: string, value?: string) => value === undefined
      ? !property.includes("calc-size(") && supports(property)
      : !value.includes("calc-size(") && supports(property, value);
  });
  await page.route("**/*.css", async route => {
    const response = await route.fetch();
    const body = (await response.text()).replaceAll("calc-size(", "unsupported-size(");
    await route.fulfill({ response, body });
  });
}

export async function serveRubik(page: Page) {
  await page.route("https://fonts.googleapis.com/css2?family=Rubik:**", route =>
    route.fulfill({ contentType: "text/css", body: rubikCss }));
  await page.route(/^https:\/\/fonts\.googleapis\.com\/files\/rubik-[a-z-]+-wght-normal\.woff2$/, route => route.fulfill({
    path: rubik + new URL(route.request().url()).pathname,
    headers: { "Access-Control-Allow-Origin": "*" },
  }));
}

export async function openStory(page: Page, id: string, brand: string, args = "") {
  await serveRubik(page);
  await page.goto(`/iframe.html?id=components-${id}&viewMode=story&globals=brand:${brand}&args=${args}`);
  await expect(page.locator("html")).toHaveAttribute("data-brand", brand);
  const root = page.locator("#storybook-root");
  await expect(root.locator(":scope > *").first()).toBeVisible();
  // Keep focus outlines, shadows and carets inside the crop.
  await page.addStyleTag({ content: "#storybook-root { padding: 24px; }" });
  await page.evaluate(async () => {
    await Promise.all([...document.images].map(img => img.decode()));
    await document.fonts.ready;
    if ([...document.fonts].some(font => font.status === "error")) throw Error("Story font failed to load");
  });
  return root;
}
