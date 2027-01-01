import { expect, type Locator, type Page } from "@playwright/test";

export async function startOpacityDrag(slider: Locator, steps: number) {
  const { mouse } = slider.page();
  const thumb = (await slider.boundingBox())!;
  await mouse.move(thumb.x + thumb.width / 2, thumb.y + thumb.height / 2);
  await mouse.down();
  await mouse.move(thumb.x + 100, thumb.y + thumb.height / 2, { steps });
}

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

export async function openStory(page: Page, id: string, brand: string, args = "") {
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
