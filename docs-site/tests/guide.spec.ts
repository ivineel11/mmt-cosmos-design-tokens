import { choose } from "./choose";
import { test, expect } from "@playwright/test";

test("The Cosmos homepage opens the Colours guide and restores Immersive on return", async ({
  page,
}) => {
  await page.goto("/cosmos");
  const reel = page.locator('.cosmos-reel[data-layout="immersive"]');
  await expect(reel.getByRole("button", { name: "Pause reel" })).toBeVisible();
  const header = page.locator("header");
  await header.getByRole("link", { name: "Colours" }).click();
  await expect(page).toHaveURL(/\/cosmos#Colours$/);
  await expect(reel).toHaveCount(0);
  await expect(page.locator(".t-tig, .t-gen")).toHaveCount(0);
  await expect(page.locator(".cg-colour-hero h1")).toHaveText("Colours");
  const brand = page.getByRole("combobox", { name: "Colour brand" });
  await brand.click();
  await page.getByRole("option", { name: "myBiz" }).click();
  await header.getByRole("link", { name: "Cosmos" }).click();
  await expect(reel.locator(".reel-glyph")).toHaveText("Cosmos");
  await reel.getByRole("button", { name: "Explore Cosmos" }).click();
  await page
    .locator("#cg-index")
    .getByRole("link", { name: /Colours/ })
    .click();
  await expect(brand).toHaveText("myBiz");
});

test("Geist direction · token lookup, aliases and platform switch", async ({
  page,
}) => {
  await page.goto("/cosmos");
  await expect(page.locator(".cg-cell")).toHaveCount(4);
  await page.getByRole("button", { name: "Dark theme" }).click();
  await expect(page.locator(".cg-surface")).toHaveCSS("color-scheme", "dark");
  await page.keyboard.press("Control+k");
  await page
    .getByRole("dialog")
    .getByRole("combobox")
    .fill("button.bg-primary-default");
  await page.keyboard.press("Enter");
  await expect(page.locator("article h2")).toHaveText(
    "button.bg-primary-default",
  );
  await page.getByRole("combobox", { name: "Platform" }).click();
  await page.getByRole("option", { name: "Swift" }).click();
  await expect(page.locator("article code")).toHaveText(
    "CosmosTokens.buttonBgPrimaryDefault",
  );
  await page.getByRole("link", { name: "color.control-brand" }).click();
  await expect(page.locator("article")).toContainText("color.azure.700");
  await expect(page.locator("article code")).toHaveText(
    "CosmosTokens.colorControlBrand",
  );
  await page.getByRole("link", { name: "color.azure.700" }).click();
  await expect(page.locator("article code")).toHaveText(
    "CosmosTokens.colorAzure700",
  );
  await page.goBack();
  await expect(page.locator("article code")).toHaveText(
    "CosmosTokens.colorControlBrand",
  );
  await page.reload();
  await expect(page.locator("article h2")).toHaveText("color.control-brand");
  await expect(page.locator(".cg-surface")).toHaveCSS("color-scheme", "dark");
});

test.describe("Before the guide JavaScript loads", () => {
  test.use({ javaScriptEnabled: false });

  test("Direct guide links show the requested introduction without the reel", async ({
    page,
  }) => {
    for (const [topic, name] of [
      ["Colours", "Colours"],
      ["Typography", "Typography"],
      ["Tokens", "Design Tokens"],
      ["Components", "All components"],
      ["Components?view=list", "All components"],
      ["TokenExplorer", "Token Explorer"],
      ["TokenExplorer?view=graph", "Token Explorer"],
    ]) {
      await page.goto("/cosmos#" + topic);
      await expect(
        page.getByRole("heading", {
          level: 1,
          name,
          exact: true,
        }),
      ).toBeVisible();
      await expect(page.locator(".cosmos-reel")).toBeHidden();
      await expect(page.locator(".cg-search")).toBeDisabled();
      await expect(page.locator(".cg-menu")).toBeDisabled();
      await expect(page.locator('header a[href="#Tokens"]')).toHaveAttribute("href", "#Tokens");
    }
  });
});

test("Tokens opens the guide and links to the separate Token Explorer", async ({
  page,
}) => {
  await page.goto("/cosmos");
  await page.locator('header a[href="#Tokens"]').click();
  await expect(page).toHaveURL(/\/cosmos#Tokens$/);
  const hero = page.locator("main .cg-tokens-hero");
  await expect(hero.getByRole("heading", { level: 1 })).toHaveText(
    "Design Tokens",
  );
  await expect(
    page.getByRole("region", { name: "What are design tokens?" }),
  ).toHaveCSS("border-top-width", "0px");
  await expect(page.getByRole("region", { name: "The three tiers" })).toHaveCSS(
    "border-top-width",
    "1px",
  );
  const reel = hero.locator(".tc-reel");
  await expect(reel).toHaveAttribute("data-view", "front");
  await expect(reel).toHaveAttribute("data-lens", "readable");
  await expect(reel).toHaveAttribute("data-paused", "false");
  await expect(reel.locator(".tc-journey")).toBeVisible();
  await expect(page.locator(".tp-switch, .tc-switch")).toHaveCount(0);
  const filter = page.getByLabel("Filter tokens");
  await expect(filter).toHaveCount(0);
  await expect(page.locator("main h2")).toHaveText([
    "What are design tokens?",
    "The three tiers",
    "Why use tokens?",
    "How to read token names",
    "Choosing the right token",
    "Using tokens in Figma and code",
    "Best practices",
  ]);
  await page.getByRole("link", { name: "Token Explorer", exact: true }).click();
  await expect(page).toHaveURL(/\/cosmos#TokenExplorer$/);
  await expect(page.locator("main h1")).toHaveText("Token Explorer");
  await expect(hero).toHaveCount(0);
  await filter.fill("button.bg-primary-default");
  await page
    .getByRole("link", { name: /\bbutton\.bg-primary-default(?=\s|$)/ })
    .click();
  await page.getByRole("link", { name: "color.control-brand" }).click();
  await expect(page.locator("article h2")).toHaveText("color.control-brand");
  await expect(hero).toHaveCount(0);
  await page.getByRole("button", { name: "Close token details" }).click();
  await expect(page).toHaveURL(/#TokenExplorer$/);
  await expect(filter).toBeVisible();
  await page.getByRole("link", { name: "Design Tokens guide" }).click();
  await expect(reel).toBeVisible();
});

test("Tokens respects reduced motion on direct visits and preference changes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cosmos#Tokens");
  const reel = page.locator("main .tc-reel");
  await expect(reel).toHaveAttribute("data-paused", "true");
  await expect(reel.locator(".tc-map")).toHaveAttribute(
    "data-source",
    "color.azure.700",
  );
  await expect(reel.locator(".tc-journey")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "What are tokens?" }),
  ).toBeInViewport();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(reel.locator(".tc-journey")).toBeVisible();
  await expect(reel).toHaveAttribute("data-paused", "false");
});

test("Geist direction · narrow navigation and product preview", async ({
  page,
}) => {
  await page.goto("/cosmos");
  for (const width of [320, 390, 768, 1152, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByTitle("Browse documentation").click();
  const drawer = page.getByRole("navigation", { name: "Documentation" });
  await expect(drawer).toBeVisible();
  await drawer.getByRole("link", { name: "Introduction" }).focus();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(page.getByTitle("Browse documentation")).toBeFocused();
  await page.getByTitle("Browse documentation").click();
  await page.getByRole("link", { name: "Button", exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Button");
  await choose(page, "Hierarchy", "Secondary");
  await choose(page, "Surface", "Inverse");
  await choose(page, "State", "Disabled");
  const preview = page.getByRole("button", { name: "Search flights" });
  await expect(preview).toHaveAttribute("data-hierarchy", "secondary");
  await expect(preview).toBeDisabled();
  await expect(preview).toHaveAttribute("data-surface", "inverse");
  await page.getByRole("tab", { name: "Tokens", exact: true }).click();
  await page.getByLabel("Filter tokens").fill("bg-primary-default");
  await expect(page.locator("summary")).toHaveCount(1);
  await page.locator("summary").click();
  await expect(page.locator("article")).toContainText(
    "Background of the primary",
  );
  expect(
    await page.evaluate(() => document.body.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

for (const denied of ["read", "write"]) {
  test(`Guide navigation and theme survive a blocked storage ${denied}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript((operation) => {
      const fail = () => {
        throw new DOMException("Storage denied", "SecurityError");
      };
      if (operation === "read")
        Object.defineProperty(window, "localStorage", { get: fail });
      else Storage.prototype.setItem = fail;
    }, denied);
    await page.goto("/cosmos#Colours");
    await expect(page.locator(".cg-colour-hero h1")).toHaveText("Colours");
    await page.getByRole("button", { name: "Dark theme" }).click();
    await page
      .locator("header")
      .getByRole("link", { name: "Typography" })
      .click();
    await expect(page.locator("h1")).toHaveText("Typography");
    await expect(page.locator(".cg-surface")).toHaveAttribute(
      "data-mode",
      "dark",
    );
    await page.goBack();
    await expect(page.locator("h1")).toHaveText("Colours");
    expect(errors).toEqual([]);
  });
}

test("The drawer isolates the article and releases it on navigation or resize", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/cosmos#Typography");
  await expect(page.locator(".cg-curve-editor")).toBeVisible();
  const menu = page.getByTitle("Browse documentation");
  const article = page.locator("main");
  await menu.press("Enter");
  await expect(page.locator("aside a[aria-current]")).toBeFocused();
  await expect(article).toHaveAttribute("inert", "");
  await page.locator("aside button:visible").last().focus();
  await page.keyboard.press("Tab");
  await expect(page.locator("main :focus")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await page.locator('aside a[href="#Tokens"]').click();
  await expect(page.locator("main h1")).toBeFocused();
  await expect(page).toHaveTitle("Tokens · Cosmos");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "What are tokens?" }),
  ).toBeFocused();
  await menu.click();
  // The Tokens cover keeps its drawer at every width. A token list switches
  // to the permanent sidebar when the viewport grows.
  await page.locator('aside a[href="#primitives"]').click();
  await expect(page.locator("main h1")).toHaveText("Primitives");
  await menu.click();
  await page.setViewportSize({ width: 1280, height: 840 });
  await expect(article).not.toHaveAttribute("inert", "");
  await expect(page.locator("aside")).toBeVisible();
});

test("Skip navigation keeps the fragment and bypasses the sidebar", async ({
  page,
}) => {
  await page.goto("/cosmos#TokenExplorer");
  await expect(page.getByLabel("Filter tokens")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("h1")).toBeFocused();
  for (const name of ["Table", "Graph"]) {
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name, exact: true })).toBeFocused();
  }
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Filter tokens")).toBeFocused();
  await expect(page).toHaveURL(/#TokenExplorer$/);
});

test("Search waits for composition and follows the first result on ordinary Enter", async ({
  page,
}) => {
  await page.goto("/cosmos");
  await page.getByRole("button", { name: "Search Cosmos" }).click();
  const input = page.getByRole("dialog").getByRole("combobox");
  await input.fill("Typography");
  for (const props of [{ isComposing: true }, { keyCode: 229 }]) {
    await input.dispatchEvent("keydown", { key: "Enter", ...props });
    await expect(input).toBeFocused();
    await expect(page).toHaveURL(/\/cosmos$/);
  }
  await input.press("Enter");
  await expect(page.locator("main h1")).toHaveText("Typography");
  await expect(page.locator("main h1")).toBeFocused();
});

test("Selecting the current page in search restores focus to the opener", async ({
  page,
}) => {
  await page.goto("/cosmos#button");
  await expect(page.locator("main h1")).toHaveText("Button");
  const launch = page.getByRole("button", { name: "Search Cosmos" });
  await launch.press("Enter");
  const input = page.getByRole("dialog").getByRole("combobox");
  await input.fill("Button");
  await input.press("Enter");
  await expect(page).toHaveURL("/cosmos#button");
  await expect(launch).toBeFocused();
});

test("Dark documentation styles preserve the product's helper and error colours", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/cosmos#phone-input");
  const hint = page.locator(".cg-demo p");
  await expect(hint).toHaveCSS("color", "rgb(82, 82, 82)");
  await choose(page, "Intent", "Error");
  await expect(hint).toHaveCSS("color", "rgb(193, 0, 7)");
});

test("Command search restores focus on Escape and follows a keyboard selection", async ({
  page,
}) => {
  await page.goto("/cosmos#Components");
  const launch = page.getByRole("button", { name: "Search Cosmos" });
  const dialog = page.getByRole("dialog", { name: "Search documentation" });
  const input = dialog.getByRole("combobox");
  await expect(page.locator("h1")).toHaveText("All components");
  await launch.click();
  await expect(input).toBeFocused();
  await input.press("Escape");
  await expect(launch).toBeFocused();
  await launch.press("Control+k");
  await input.fill("button");
  const results = dialog.getByRole("option");
  await expect(results.first()).toHaveText("Button");
  await expect(results.nth(1)).toHaveText(/^button\./);
  const target = await results.nth(1).innerText();
  await input.press("ArrowDown");
  await expect(results.nth(1)).toHaveAttribute("aria-selected", "true");
  await input.press("Enter");
  await expect(page.locator("article h2")).toHaveText(target);
});

test("The mobile token menu jumps to a section and closes", async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 320, height: 720 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Jump to section" }).tap();
  const menu = page.getByRole("menu", { name: "Jump to section" });
  await expect(menu).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await menu.getByRole("menuitem", { name: "Spacing" }).tap();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/#spacing$/);
  await expect(page.locator("#spacing h2")).toBeInViewport();
  await page.close();
});
