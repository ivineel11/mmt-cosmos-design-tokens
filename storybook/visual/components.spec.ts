import { test, expect, type Page } from "@playwright/test";
import { brands } from "../../dist/web/brands";

const stories = [
  "badge--small", "badge--count-overflow",
  "button--hierarchies", "button--icons-and-loading", "button--inverse", "button--destructive",
  "checkbox--selection", "checkbox--invalid",
  "chip--selection", "chip--slots", "chip-vertical--leading",
  "input--states", "input--slots", "list--leading-slot", "list--trailing-slot",
  "menu--comfortable", "menu--compact", "phone-input--states", "phone-input--validation",
  "radio--selection", "radio--invalid", "segmented-control--segments",
  "slider--types", "snackbar--appearance-and-intent", "switch--states",
  "tabs--primary", "tabs--secondary", "tooltip--surfaces", "tooltip--side-and-caret",
];

// Match the preview's Google Fonts request with pinned assets. Lato 800 is bundled by Vite.
async function openStory(page: Page, id: string, brand: string) {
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
  await page.goto(`/iframe.html?id=components-${id}&viewMode=story&globals=brand:${brand}`);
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

for (const brand of Object.keys(brands)) {
  test.describe(brand, () => {
    for (const story of stories) {
      test(story, async ({ page }) => {
        const root = await openStory(page, story, brand);
        if (story.startsWith("menu--")) {
          // The panel lives outside the story's normal flow.
          await expect(page.getByRole("menu")).toBeVisible();
          await expect(page).toHaveScreenshot([brand, story + ".png"], {
            clip: { x: 0, y: 0, width: 460, height: 520 },
          });
          return;
        }
        if (story === "phone-input--validation") {
          const input = root.getByRole("textbox");
          await input.fill("987");
          await input.blur();
          await expect(root.getByText(/Enter a valid mobile/)).toBeVisible();
        }
        await expect(root).toHaveScreenshot([brand, story + ".png"]);
      });
    }

    test("button interactions", async ({ page }) => {
      const root = await openStory(page, "button--playground", brand);
      const button = root.getByRole("button");
      // Report all three state differences in one run, even if focus already differs.
      const snapshot = expect.soft(root);
      await page.keyboard.press("Tab");
      await expect(button).toBeFocused();
      await snapshot.toHaveScreenshot([brand, "button--focus.png"]);
      await button.blur();
      await button.hover();
      await page.mouse.down();
      await snapshot.toHaveScreenshot([brand, "button--pressed.png"]);
      await page.mouse.up();
      await snapshot.toHaveScreenshot([brand, "button--hover.png"]);
    });
  });
}
