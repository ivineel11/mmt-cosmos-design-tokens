import { expect, test, type Locator, type Page } from "@playwright/test";
import records from "../data/tokens.json";
import { fillRgba } from "./fill-rgba";
import {
  componentColourCount,
  controlColourCount,
  semanticColourCount,
  textColourCount,
} from "./token-counts";

const showAllText = `Show all ${textColourCount} tokens`;

test("Phone palette labels meet contrast on every opaque shade", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/cosmos#Colours");
  const labels = page.locator(".cg-ramp:not(:has(#ramp-alpha)) .cg-step");
  await expect(labels.first()).toBeVisible();
  const failures = await labels.evaluateAll((steps) => {
    function luminance(rgb: string) {
      const [r, g, b] = rgb.match(/\d+/g)!.map((n) => {
        const value = Number(n) / 255;
        return value <= 0.04045
          ? value / 12.92
          : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    return steps.flatMap((step) => {
      const button = step.closest("button")!;
      const tile = button.querySelector(".cg-tile")!;
      const fg = luminance(getComputedStyle(step).color);
      const bg = luminance(getComputedStyle(tile).backgroundColor);
      const ratio = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
      return ratio >= 4.5 ? [] : [button.getAttribute("aria-label")];
    });
  });
  expect(failures).toEqual([]);
});

test("Colours opens with the spectrum and measured role pairs across brands", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/cosmos#Colours");
  const hero = page.locator(".cg-colour-hero");
  await expect(hero.locator("h1")).toHaveText("Colours");
  await expect(hero.locator("p")).toContainText("Choose a colour by role");
  await expect(hero.locator("canvas")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("main h2").first()).toHaveText(
    "Roles and contrast",
  );
  const browser = page.getByRole("region", { name: "Roles and contrast" });
  const rows = browser.locator(".cg-role-row");
  await browser.getByRole("button", { name: showAllText }).click();
  await expect(rows).toHaveCount(textColourCount);
  await expect(rows.filter({ hasText: "color.text-disabled" })).toContainText(
    "Below AA",
  );
  const search = browser.getByLabel("Filter colour roles");
  await search.fill("no-such-token");
  await expect(browser.getByRole("status")).toBeVisible();
  await search.fill("color.text-on-brand");
  await expect(rows.locator(".cg-colour-value code")).toHaveText([
    "color.text-on-brand",
    "color.text-on-brand-secondary",
    "color.text-on-brand-secondary-subtlest-hover",
    "color.text-on-brand-secondary-subtlest-pressed",
    "color.text-on-brand-subtlest-hover",
    "color.text-on-brand-subtlest-pressed",
  ]);
  await expect(rows.first()).toContainText("3.52:1");
  await expect(rows.first()).toContainText("Large only");
  // Bring the trigger into view before measuring the effect of opening the panel.
  await rows
    .first()
    .evaluate((row) =>
      row.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await rows.first().focus();
  const nextRow = await rows.nth(1).boundingBox();
  await rows.first().press("Enter");
  const panel = page.getByRole("dialog", {
    name: "color.text-on-brand",
  });
  await expect(panel).toBeVisible();
  expect(await rows.nth(1).boundingBox()).toEqual(nextRow);
  const bounds = await panel.boundingBox();
  expect(bounds!.x).toBeGreaterThan(page.viewportSize()!.width / 2);
  await expect(
    panel.getByRole("button", { name: "Close token details" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(rows.first()).toBeFocused();
  const brand = browser.getByRole("combobox", { name: "Colour brand" });
  await brand.click();
  await expect(
    page.getByRole("option", { name: "MakeMyTrip" }),
  ).toHaveAttribute("data-state", "checked");
  await page.getByRole("option", { name: "myBiz" }).click();
  await expect(brand).toHaveText("myBiz");
  await expect(brand).toBeFocused();
  await expect(rows.first()).toContainText("3.37:1");
  await rows.first().click();
  await expect(panel).toContainText("color.pomegranate.400");
  await panel
    .getByRole("button", { name: "Copy var(--color-text-on-brand)" })
    .click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "var(--color-text-on-brand)",
  );
  await panel
    .getByRole("button", { name: "Copy var(--color-control-brand)" })
    .click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "var(--color-control-brand)",
  );
  await browser.getByRole("heading", { name: "Roles and contrast" }).click();
  await expect(panel).toBeHidden();
  const exampleBrand = page.getByRole("combobox", { name: "Example brand" });
  await expect(exampleBrand).toHaveText("myBiz");
  const sample = page.locator(".cg-colour-sample button");
  await expect.poll(() => fillRgba(sample)).toEqual([255, 73, 41, 255]);
  await exampleBrand.press("Enter");
  await expect(page.getByRole("option", { name: "myBiz" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Goibibo" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(brand).toHaveText("Goibibo");
  await expect.poll(() => fillRgba(sample)).toEqual([244, 89, 0, 255]);
  await expect(rows.first()).toContainText("3.35:1");
  await expect(page.locator(".cg-colour-example")).toContainText(
    "color.thunderbird.600",
  );
  await browser.getByRole("button", { name: "Control", exact: true }).click();
  await search.fill("thunderbird.600");
  await expect(
    rows.filter({ hasText: "color.control-brand" }).first(),
  ).toContainText("#F45900");
  await page.getByRole("tab", { name: "Semantic" }).click();
  await page
    .getByLabel("Filter tokens", { exact: true })
    .fill("color.control-brand");
  const fill = page.locator(".cg-token-row").first();
  await expect(fill).toContainText("#F45900");
  await fill.click();
  const details = page.getByRole("dialog", {
    name: "color.control-brand",
    exact: true,
  });
  await expect(details).toContainText("Goibibo");
  await expect(details).toContainText("#F45900");
  await expect(
    details.getByRole("link", { name: "color.thunderbird.600" }),
  ).toBeVisible();
});

// Keep the sample inside a tile on both phone and desktop. Antialiasing
// along a seam can change the pixel sum even after the tile has settled.
const swatch = { x: 0.83, y: 0.4 };
async function tileOpacity(art: Locator) {
  return art.evaluate((canvas: HTMLCanvasElement, point) => {
    const { width, height } = canvas;
    const pixels = canvas
      .getContext("2d")!
      .getImageData(
        Math.floor(width * point.x) - 4,
        Math.floor(height * point.y) - 4,
        8,
        8,
      ).data;
    let alpha = 0;
    for (let i = 3; i < pixels.length; i += 4) alpha += pixels[i];
    return alpha;
  }, swatch);
}

async function enableHorizonMotion(page: Page) {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  // ColourHorizon resets the pointer on a media query change. Let the browser
  // deliver that event before sending the first mouse move or tap.
  await page.evaluate(() => new Promise(requestAnimationFrame));
}

test("The spectrum responds locally, settles and respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cosmos#Colours");
  const art = page.locator(".cg-colour-horizon");
  await expect(art).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => tileOpacity(art)).toBeGreaterThan(0);
  const resting = await tileOpacity(art);
  const box = (await art.boundingBox())!;
  const x = box.x + box.width * swatch.x;
  const y = box.y + box.height * swatch.y;
  await page.mouse.move(x, y);
  await enableHorizonMotion(page);
  await page.mouse.move(x + 1, y);
  await expect.poll(() => tileOpacity(art)).toBeGreaterThan(resting);
  await page.mouse.move(0, 0);
  await expect.poll(() => tileOpacity(art)).toEqual(resting);
  await page.mouse.move(x, y);
  await expect.poll(() => tileOpacity(art)).toBeGreaterThan(resting);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => tileOpacity(art)).toEqual(resting);
  await page.mouse.move(x + 1, y);
  await page.mouse.move(x, y);
  expect(await tileOpacity(art)).toEqual(resting);
  await expect(
    page.getByRole("button", { name: "Palettes", exact: true }),
  ).toBeInViewport();
});

test("Tapping a swatch reveals its colour briefly without navigating", async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  await page.goto("/cosmos#Colours");
  const art = page.locator(".cg-colour-horizon");
  await expect(art).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => tileOpacity(art)).toBeGreaterThan(0);
  const resting = await tileOpacity(art);
  const box = (await art.boundingBox())!;
  await enableHorizonMotion(page);
  await page.touchscreen.tap(
    box.x + box.width * swatch.x,
    box.y + box.height * swatch.y,
  );
  await expect.poll(() => tileOpacity(art)).toBeGreaterThan(resting);
  await expect.poll(() => tileOpacity(art)).toEqual(resting);
  await expect(page).toHaveURL(/#Colours$/);
  await page.close();
});

test("Narrow role browser supports touch, dark mode and long names", async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 320, height: 740 },
    hasTouch: true,
    colorScheme: "dark",
  });
  await page.goto("/cosmos/immersive#Colours");
  await expect(page.locator(".cg-colour-hero")).toBeVisible();
  const brand = page.getByRole("combobox", { name: "Colour brand" });
  await expect(brand).toHaveText("MakeMyTrip");
  const value = brand.locator('[data-slot="select-value"]');
  expect(
    await value.evaluate(
      (el) =>
        el.clientHeight <= parseFloat(getComputedStyle(el).lineHeight) + 1 &&
        el.scrollWidth <= el.clientWidth,
    ),
  ).toBe(true);
  await brand.tap();
  await page.getByRole("option", { name: "Goibibo" }).tap();
  await expect(brand).toHaveText("Goibibo");
  await page.getByRole("combobox", { name: "Colour role" }).tap();
  await page.getByRole("option", { name: "Control", exact: true }).tap();
  await page.getByLabel("Filter colour roles").fill("subtlest-pressed");
  await page.locator(".cg-role-row").first().tap();
  const panel = page.getByRole("dialog");
  await expect(panel).toBeVisible();
  expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await panel.getByRole("button", { name: "Close token details" }).tap();
  await expect(panel).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await page.getByRole("button", { name: "Brand example", exact: true }).tap();
  await expect(page.locator("#cg-brand-example")).toBeFocused();
  await page.close();
});

test("The cover header and role reference fit at double zoom", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.goto("/cosmos/split#Colours");
  await expect(page.locator(".cg-colour-hero")).toBeVisible();
  await page.evaluate(() => {
    document.documentElement.style.zoom = "200%";
  });
  await expect(page.getByTitle("Browse documentation")).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    1280,
  );
});

test("The brand menu aligns with its trigger and Escape preserves the selection", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1801, height: 1315 });
  await page.goto("/cosmos#Colours");
  const trigger = page.getByRole("combobox", { name: "Colour brand" });
  await expect(trigger).toHaveText("MakeMyTrip");
  const box = (await trigger.boundingBox())!;
  await trigger.press("Space");
  const menu = page.getByRole("listbox");
  await expect(menu).toBeVisible();
  const popup = (await menu.boundingBox())!;
  expect(Math.abs(box.x - popup.x)).toBeLessThan(1);
  expect(Math.abs(box.width - popup.width)).toBeLessThan(1);
  expect(popup.y).toBeGreaterThan(box.y + box.height);
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: "myBiz" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toHaveText("MakeMyTrip");
  await expect(trigger).toBeFocused();
});

test("Every colour role keeps related states together and preserves the full set", async ({
  page,
}) => {
  await page.goto("/cosmos#Colours");
  const region = page.getByRole("region", { name: "Roles and contrast" });
  const preview: Record<string, string[]> = {
    text: [
      "text-primary",
      "text-secondary",
      "text-tertiary",
      "text-placeholder",
      "text-link",
      "text-link-hover",
      "text-link-pressed",
    ],
    canvas: ["canvas", "canvas-secondary"],
    surface: [
      "surface",
      "surface-secondary",
      "surface-brand",
      "surface-brand-secondary",
      "surface-info",
      "surface-success",
      "surface-caution",
    ],
    control: [
      "control",
      "control-hover",
      "control-pressed",
      "control-pressed-subtle",
      "control-secondary",
      "control-secondary-hover",
      "control-secondary-pressed",
    ],
    border: [
      "border",
      "border-hover",
      "border-secondary",
      "border-strong",
      "border-focus",
      "border-brand",
      "border-brand-hover",
      "border-brand-pressed",
    ],
    icon: [
      "icon-primary",
      "icon-secondary",
      "icon-tertiary",
      "icon-brand",
      "icon-brand-hover",
      "icon-brand-pressed",
      "icon-brand-secondary",
      "icon-brand-secondary-hover",
      "icon-brand-secondary-pressed",
    ],
    other: ["transparent"],
  };
  const names = region.locator(".cg-role-row .cg-colour-value code");
  const headings = region.getByRole("heading", { level: 3 });
  const feedback = ["Info", "Success", "Caution", "Danger"];
  for (const { id, title, tokens } of records.semantic.colorGroups) {
    await region
      .getByRole("button", {
        name: id === "other" ? "Transparent" : title,
        exact: true,
      })
      .click();
    const first = preview[id].map((key) => "color." + key);
    await expect(names).toHaveText(first);
    await expect(headings).toHaveCount(0);
    if (tokens.length > first.length) {
      await region
        .getByRole("button", { name: "Show all " + tokens.length + " tokens" })
        .click();
      await expect(headings).toHaveText([
        id === "border" ? "Default and focus" : "Default",
        ...(id === "text" ? ["Links"] : []),
        "Brand",
        ...(id === "border" || id === "surface" ? ["Feedback"] : feedback),
        "Disabled",
        "Inverse",
      ]);
    }
    const all = await names.allTextContents();
    expect(all.slice(0, first.length)).toEqual(first);
    expect([...all].sort()).toEqual(tokens.map((t) => t.path).sort());
    const intents = [
      "brand",
      "info",
      "success",
      "caution",
      "danger",
      "disabled",
      "inverse",
    ]
      .map((intent) => all.findIndex((key) => key.includes("-" + intent)))
      .filter((index) => index !== -1);
    expect(intents).toEqual([...intents].sort((a, b) => a - b));
    for (const [index, key] of all.entries()) {
      if (key.endsWith("-pressed"))
        expect(all[index - 1]).toBe(key.replace(/-pressed$/, "-hover"));
    }
  }
  await expect(page.getByRole("region", { name: "Brand example" })).toHaveCSS(
    "border-top-width",
    "0px",
  );
});

test("Expanded headings follow the filtered rows and disappear on collapse", async ({
  page,
}) => {
  await page.goto("/cosmos#Colours");
  const region = page.getByRole("region", { name: "Roles and contrast" });
  const headings = region.getByRole("heading", { level: 3 });
  const filter = region.getByLabel("Filter colour roles");
  await region.getByRole("button", { name: /Show all/ }).click();
  await filter.fill("text-brand");
  await expect(headings).toHaveText(["Brand", "Inverse"]);
  await filter.fill("text-brand-inverse");
  await expect(headings).toHaveText(["Inverse"]);
  await filter.fill("no-such-token");
  await expect(headings).toHaveCount(0);
  await filter.clear();
  await region.getByRole("button", { name: "Show fewer" }).click();
  await expect(headings).toHaveCount(0);
});

test("Expanded roles keep tabs and column labels together until the reference ends", async ({
  page,
}) => {
  await page.goto("/cosmos#Colours");
  await page.getByRole("button", { name: showAllText }).click();
  const tabs = page.locator(".cg-role-options");
  const columns = page.locator(".cg-role-columns");
  const header = page.locator("header");
  const rows = page.locator(".cg-role-row");
  for (const index of [13, 33]) {
    await rows
      .nth(index)
      .evaluate((el) =>
        el.scrollIntoView({ behavior: "instant", block: "center" }),
      );
    const headerBox = (await header.boundingBox())!;
    const tabBox = (await tabs.boundingBox())!;
    const columnBox = (await columns.boundingBox())!;
    expect(tabBox.y).toBeCloseTo(headerBox.y + headerBox.height, 0);
    expect(columnBox.y).toBeCloseTo(tabBox.y + tabBox.height, 0);
  }
  const text = tabs.getByRole("button", { name: "Text", exact: true });
  const canvas = tabs.getByRole("button", { name: "Canvas" });
  await expect(text).toHaveCSS("font-weight", "600");
  await expect(canvas).toHaveCSS("font-weight", "500");
  await canvas.click();
  await expect(text).toHaveCSS("font-weight", "500");
  await expect(canvas).toHaveCSS("font-weight", "600");
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toBeInViewport();
  await tabs.getByRole("button", { name: "Control", exact: true }).click();
  await page
    .getByRole("button", { name: `Show all ${controlColourCount} tokens` })
    .click();
  await page
    .locator("#cg-brand-example")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(tabs).not.toBeInViewport();
  await expect(columns).not.toBeInViewport();
});

test("The narrow role picker stays usable mid-list", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 820 });
  await page.goto("/cosmos#Colours");
  await page.getByRole("button", { name: showAllText }).click();
  await page
    .locator(".cg-role-row")
    .nth(21)
    .evaluate((el) =>
      el.scrollIntoView({ behavior: "instant", block: "center" }),
    );
  const picker = page.getByRole("combobox", { name: "Colour role" });
  await expect(picker).toBeInViewport();
  await picker.click();
  await page.getByRole("option", { name: "Canvas" }).click();
  await expect(page.locator(".cg-role-row").first()).toBeInViewport();
});

test("Colour tokens group palettes, roles and component names, with scoped search and copy", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cosmos#Colours");
  await page
    .getByRole("button", { name: "Colour tokens", exact: true })
    .click();
  const tiers = page.locator(".cg-token-tiers");
  const tabs = tiers.getByRole("tab");
  const search = tiers.getByLabel("Filter tokens", { exact: true });
  const platform = tiers.getByRole("combobox", { name: "Platform" });
  await expect(tabs).toHaveCount(3);
  await expect(tabs.locator(".cg-token-count")).toHaveText([
    "172 tokens",
    `${semanticColourCount} tokens`,
    `${componentColourCount} tokens`,
  ]);
  const primitive = tiers.getByRole("tabpanel", { name: "Primitive" });
  const semantic = tiers.getByRole("tabpanel", { name: "Semantic" });
  const component = tiers.getByRole("tabpanel", { name: "Component" });
  await expect(primitive.locator(".cg-token-subgroup > h3")).toHaveCount(16);
  await primitive.getByRole("button", { name: /^Azure/ }).click();
  await expect(primitive.locator(".cg-token-row")).toHaveCount(11);
  await expect(primitive.locator(".cg-token-row code").first()).toHaveText(
    "color.azure.50",
  );
  await tiers.getByRole("tab", { name: "Semantic" }).click();
  await expect(primitive).toBeHidden();
  await expect(semantic.locator(".cg-token-subgroup > h3")).toHaveCount(8);
  await expect(
    semantic.getByRole("button", { name: /^Expressive/ }),
  ).toBeVisible();
  await semantic.getByRole("button", { name: /^Text/ }).click();
  await expect(semantic.locator(".cg-token-row code").first()).toHaveText(
    "color.text-primary",
  );
  await semantic.getByRole("button", { name: /Show more/ }).click();
  await expect(semantic.locator(".cg-token-row")).toHaveCount(textColourCount);
  const componentTab = tiers.getByRole("tab", { name: "Component" });
  await expect(componentTab).toHaveCSS("font-weight", "500");
  await componentTab.click();
  await expect(componentTab).toHaveCSS("font-weight", "600");
  await component.getByRole("button", { name: /^Button/ }).click();
  await expect(component.locator(".cg-token-row code").first()).toHaveText(
    "button.bg-primary-default",
  );
  await search.fill("button.bg-primary-default");
  await expect(component.locator(".cg-token-subgroup > h3")).toHaveCount(1);
  await expect(componentTab).toHaveAccessibleName("Component 1 token");
  await platform.click();
  await page.getByRole("option", { name: "Swift" }).click();
  await expect(platform).toBeFocused();
  await tiers.getByRole("tab", { name: "Semantic" }).click();
  await expect(semantic.getByRole("status")).toHaveText(
    "No matches in Semantic. Try Component.",
  );
  await componentTab.click();
  await expect(search).toHaveValue("button.bg-primary-default");
  await expect(platform).toHaveText("Swift");
  await component.locator(".cg-token-row").click();
  const details = component.getByRole("dialog", {
    name: "button.bg-primary-default",
  });
  await expect(details).toContainText("Background of the primary");
  await details
    .getByRole("button", { name: "Copy CosmosTokens.buttonBgPrimaryDefault" })
    .click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "CosmosTokens.buttonBgPrimaryDefault",
  );
  await page.setViewportSize({ width: 320, height: 740 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(320);
  await expect(details.locator(".cg-detail-code code")).toBeInViewport();
  expect(await details.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await details.getByRole("button", { name: "Close token details" }).click();
  await expect(details).toBeHidden();
  await search.fill("no-such-token");
  await expect(component.getByRole("status")).toContainText("No tokens match");
  await expect(tabs).toHaveCount(3);
  await search.clear();
  await expect(component.locator(".cg-token-subgroup > h3")).toHaveCount(15);
  await expect(
    component.getByRole("button", { name: /^Phone input/ }),
  ).toBeVisible();
  expect(await tiers.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
});

for (const width of [1280, 320]) {
  test(`Colour token tabs, search and platform stay pinned at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/cosmos#Colours");
    await page
      .getByRole("button", { name: "Colour tokens", exact: true })
      .click();
    const tiers = page.locator(".cg-token-tiers");
    const bar = tiers.locator(".cg-tier-bar");
    const component = bar.getByRole("tab", { name: "Component" });
    await bar.getByRole("tab", { name: "Primitive" }).press("End");
    await expect(component).toBeFocused();
    await expect(component).toHaveAttribute("aria-selected", "true");
    await tiers.getByRole("button", { name: /^Button/ }).click();
    for (const index of [18, 26]) {
      await tiers
        .locator(".cg-token-row")
        .nth(index)
        .evaluate((el) =>
          el.scrollIntoView({ behavior: "instant", block: "center" }),
        );
      const header = (await page.locator("header").boundingBox())!;
      expect((await bar.boundingBox())!.y).toBeCloseTo(
        header.y + header.height,
        0,
      );
      await expect(bar.getByRole("tablist")).toBeInViewport({ ratio: 1 });
      await expect(
        bar.getByLabel("Filter tokens", { exact: true }),
      ).toBeInViewport({ ratio: 1 });
      await expect(bar.getByLabel("Platform")).toBeInViewport({ ratio: 1 });
    }
    const platform = bar.getByRole("combobox", { name: "Platform" });
    const trigger = (await platform.boundingBox())!;
    const search = (await bar.getByRole("searchbox").boundingBox())!;
    expect(trigger.height).toBeCloseTo(search.height, 0);
    expect(search.width).toBeGreaterThan(trigger.width);
    await platform.press("Space");
    const menu = page.getByRole("listbox");
    await expect(menu).toBeInViewport({ ratio: 1 });
    await expect(menu.getByRole("option")).toHaveText([
      "CSS",
      "JS",
      "Swift",
      "Kotlin",
    ]);
    await expect(menu.getByRole("option", { name: "CSS" })).toHaveAttribute(
      "data-state",
      "checked",
    );
    const popup = (await menu.boundingBox())!;
    expect(popup.x).toBeCloseTo(trigger.x, 0);
    expect(popup.width).toBeCloseTo(trigger.width, 0);
    await page.keyboard.press("ArrowDown");
    await expect(menu.getByRole("option", { name: "JS" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(platform).toBeFocused();
    await expect(platform).toHaveText("CSS");
    await component.press("ArrowLeft");
    const semantic = bar.getByRole("tab", { name: "Semantic" });
    await expect(semantic).toBeFocused();
    await expect(semantic).toHaveAttribute("aria-selected", "true");
    const first = tiers.getByRole("heading").first();
    await expect(first).toContainText("Text");
    const box = (await bar.boundingBox())!;
    expect((await first.boundingBox())!.y).toBeCloseTo(box.y + box.height, 0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}

test("Filtering reuses matching rows and only builds details on demand", async ({
  page,
}) => {
  await page.goto("/cosmos#Colours");
  const tiers = page.locator(".cg-token-tiers");
  const search = tiers.getByLabel("Filter tokens", { exact: true });
  const rows = tiers.locator(".cg-token-row");
  const details = tiers.locator(".cg-detail-head");
  await search.fill("color.");
  await expect(rows).toHaveCount(172);
  await expect(details).toHaveCount(0);
  const first = await rows
    .filter({ hasText: "color.azure.50" })
    .first()
    .elementHandle();
  await search.fill("color.azure");
  await expect(rows).toHaveCount(11);
  expect(
    await rows.first().evaluate((row, original) => row === original, first),
  ).toBe(true);
  await tiers.evaluate((root) => {
    root.addEventListener("transitionrun", (event) => {
      if ((event.target as Element).matches(".cg-fold"))
        root.setAttribute("data-collapse", (event as TransitionEvent).propertyName);
    });
  });
  await tiers.getByRole("button", { name: /^Azure/ }).click();
  await expect(rows).toHaveCount(0);
  await expect(tiers).toHaveAttribute("data-collapse", "grid-template-rows");
  await search.fill("color.azure.700");
  await expect(rows).toHaveCount(1);
  await rows.click();
  await expect(details).toHaveCount(1);
  const panel = tiers.getByRole("dialog");
  await expect(panel).toHaveCSS("transition-property", "opacity, transform");
  await page.keyboard.press("Escape");
  await expect(rows).toBeFocused();
  await rows.press("Enter");
  await expect(panel).toHaveCSS("transition-duration", "0s");
});

test("The colour reference floats details without moving rows and keeps token links", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cosmos#Colours");
  await page
    .getByRole("button", { name: "Colour tokens", exact: true })
    .click();
  const tiers = page.locator(".cg-token-tiers");
  await tiers.getByRole("button", { name: /^Azure/ }).click();
  const rows = tiers.locator(".cg-token-row");
  await rows.first().focus();
  const next = await rows.nth(1).boundingBox();
  await rows.first().press("Enter");
  const panel = page.getByRole("dialog", {
    name: "color.azure.50",
    exact: true,
  });
  await expect(
    panel.getByRole("button", { name: "Close token details" }),
  ).toBeFocused();
  await expect(panel).toContainText("#EDFAFF");
  expect(await panel.evaluate((el) => el.getAnimations().length)).toBe(0);
  await expect(panel).toContainText("var(--color-azure-50)");
  await expect(panel.getByRole("link")).toHaveCount(0);
  expect((await panel.boundingBox())!.x).toBeGreaterThan(640);
  expect(await rows.nth(1).boundingBox()).toEqual(next);
  await page.keyboard.press("Escape");
  await expect(rows.first()).toBeFocused();
  await expect(panel).toBeHidden();

  await tiers.getByRole("tab", { name: "Semantic" }).click();
  await tiers.getByRole("button", { name: /^Text/ }).click();
  await rows.first().click();
  const primary = tiers.getByRole("dialog", {
    name: "color.text-primary",
    exact: true,
  });
  await expect(primary).toBeVisible();
  await rows.nth(1).click();
  await expect(primary).toBeHidden();
  await expect(
    tiers.getByRole("dialog", { name: "color.text-secondary", exact: true }),
  ).toBeVisible();
  await tiers.getByRole("tab", { name: "Component" }).click();
  await expect(tiers.getByRole("dialog")).toHaveCount(0);
  await tiers.getByRole("button", { name: /^Button/ }).click();
  await rows.first().click();
  await tiers
    .getByRole("dialog")
    .getByRole("link", { name: "color.control-brand" })
    .click();
  await expect(page.locator("main h1")).toHaveText("Token Explorer");
  await expect(page.locator("article h2")).toHaveText("color.control-brand");
});

test("The four Colours section headings have the same responsive size", async ({
  page,
}) => {
  await page.goto("/cosmos#Colours");
  const headings = page.locator("main h2");
  await expect(headings).toHaveText([
    "Roles and contrast",
    "Brand example",
    "Palettes",
    "Colour tokens",
  ]);
  for (const width of [2031, 1440, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await expect
      .poll(() =>
        headings.evaluateAll((nodes) =>
          nodes.map((node) => getComputedStyle(node).fontSize),
        ),
      )
      .toEqual(Array(4).fill(width === 320 ? "28px" : "48px"));
  }
});
