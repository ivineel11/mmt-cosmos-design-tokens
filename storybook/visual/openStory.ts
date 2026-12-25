import { expect, type Page } from "@playwright/test";

// Match the preview's Google Fonts request with pinned assets. Lato 800 is bundled by Vite.
export async function openStory(page: Page, id: string, brand: string, args = "") {
  const fonts = [
    ...[400, 700, 900].map(weight => ({
      family: "Lato", weight, path: "../docs-site/public/fonts/lato-" + weight + ".woff2",
    })),
    { family: "Rubik", weight: "300 900", path: "node_modules/@fontsource-variable/rubik/files/rubik-latin-wght-normal.woff2" },
  ];
  const css = fonts.map(({ family, weight }, i) =>
    `@font-face { font-family: ${family}; font-weight: ${weight}; src: url("https://fonts.gstatic.com/visual-font-${i}.woff2"); }`
  ).join("\n");
  await page.route("https://fonts.googleapis.com/**", route =>
    route.fulfill({ contentType: "text/css", body: css }));
  for (const [i, font] of fonts.entries()) {
    await page.route("**/visual-font-" + i + ".woff2", route => route.fulfill({ path: font.path, headers: { "Access-Control-Allow-Origin": "*" } }));
  }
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
