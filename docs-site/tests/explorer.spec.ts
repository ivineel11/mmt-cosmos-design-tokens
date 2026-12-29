import { choose } from "./choose";
import { test, expect } from "@playwright/test";
import {
  buttonCount,
  componentCount,
  primitiveCount,
  semanticCount,
} from "./token-counts";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cosmos#TokenExplorer");
  await expect(page.getByLabel("Filter tokens")).toBeVisible();
});

test("search across tiers by purpose, variable name and exact value", async ({
  page,
}) => {
  const filter = page.getByLabel("Filter tokens");
  const first = page.locator(".ex-row a").first();
  await expect(
    page.getByRole("button", {
      name: `Semantic ${semanticCount}`,
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "true");
  for (const [query, path] of [
    ["error text", "color.text-danger"],
    ["gap between fields", "space.md"],
    ["card shadow", "shadow.card"],
    ["button background", "button.bg-primary-default"],
    ["disabled text", "color.text-disabled"],
    ["color/control-brand", "color.control-brand"],
    [
      "color/border-on-brand-subtlest-hover",
      "color.border-on-brand-subtlest-hover",
    ],
    ["CosmosTokens.inputSupportingError", "input.supporting-error"],
    ["var(--color-text-primary)", "color.text-primary"],
  ]) {
    await filter.fill(query);
    await expect(first, query).toHaveAttribute("href", "#token/" + path);
  }
  await filter.fill("#C10007");
  await expect(
    page.getByRole("link", { name: /\bcolor\.text-danger(?=\s|$)/ }),
  ).toBeVisible();
  await filter.fill("nothing should match this");
  await expect(page.getByText("No matches")).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).first().click();
  await expect(first).toHaveAttribute("href", "#token/color.text-primary");
});

test("follow brand references, copy platform syntax, share a selection and return to results", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("combobox", { name: "Brand" }).click();
  await page.getByRole("option", { name: "Goibibo" }).click();
  const filter = page.getByLabel("Filter tokens");
  await filter.fill("button.bg-primary-default");
  await expect(page.locator(".ex-value").first()).toHaveText("#F45900");
  await page
    .getByRole("link", { name: /\bbutton\.bg-primary-default(?=\s|$)/ })
    .click();
  const detail = page.locator("article");
  await expect(detail).toContainText("color.thunderbird.600");
  await expect(detail).toContainText("#FF4929");
  await detail.getByRole("link", { name: "color.control-brand" }).click();
  await expect(detail.locator("h2")).toHaveText("color.control-brand");
  await detail.locator("summary").click();
  await expect(
    detail.getByRole("link", { name: "checkbox.bg-selected-default" }),
  ).toBeVisible();
  await page.getByRole("combobox", { name: "Platform" }).click();
  await page.getByRole("option", { name: "Figma" }).click();
  await detail
    .getByRole("button", { name: "Copy color/control-brand" })
    .click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "color/control-brand",
  );
  await detail.getByRole("button", { name: "Copy link to token" }).click();
  const url = await page.evaluate(() => navigator.clipboard.readText());
  await page.keyboard.press("Escape");
  await expect(detail).toHaveCount(0);
  await expect(filter).toHaveValue("button.bg-primary-default");
  await page.goto(url);
  await page.reload();
  await expect(detail.locator("code")).toHaveText("color/control-brand");
  await expect(detail.locator(".ex-full-value")).toHaveText("#F45900");
});

test("keep a selected result in view when opening and closing details", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 860 });
  const token = page.locator(".ex-row a").nth(45);
  await token.click();
  await expect(page.locator(".ex-details")).toBeFocused();
  await expect(token).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(token).toBeFocused();
  await expect(token).toBeInViewport();
});

test("trace a composite from its properties to the tokens that use them", async ({
  page,
}) => {
  await page.getByLabel("Filter tokens").fill("shadow.card");
  await page.getByRole("link", { name: /\bshadow\.card(?=\s|$)/ }).click();
  const panel = page.locator(".ex-details");
  await expect(panel.getByText("Layer 1 · Blur")).toBeVisible();
  await panel.getByRole("link", { name: "shadowOffset.0" }).first().click();
  await expect(panel.locator("h2")).toHaveText("shadowOffset.0");
  await expect(
    panel.locator('.ex-consumers a[href="#token/shadow.card"]'),
  ).toHaveCount(1);
});

test("browse categories and type-specific previews in each tier", async ({
  page,
}) => {
  const categories = page.getByRole("group", { name: "Categories" });
  for (const [name, kind] of [
    ["Spacing", "spacing"],
    ["Typography", "typography"],
    ["Shadows", "boxShadow"],
    ["Motion", "duration"],
    ["Shape", "borderRadius"],
  ]) {
    await categories
      .getByRole("button", { name: new RegExp("^" + name) })
      .click();
    await expect(
      page.locator('.ex-row [data-kind="' + kind + '"]').first(),
    ).toBeVisible();
  }
  const primitive = page.getByRole("button", {
    name: `Primitive ${primitiveCount}`,
    exact: true,
  });
  await expect(primitive).toHaveCSS("font-weight", "500");
  await primitive.click();
  await expect(primitive).toHaveCSS("font-weight", "600");
  await categories.getByRole("button", { name: /Colours/ }).click();
  await categories.getByRole("button", { name: /Azure/ }).click();
  await expect(
    page.getByRole("link", { name: "color.azure.700" }),
  ).toBeVisible();
  await page
    .getByRole("button", {
      name: `Component ${componentCount.toLocaleString("en-US")}`,
      exact: true,
    })
    .click();
  await categories
    .getByRole("button", { name: `Button ${buttonCount}`, exact: true })
    .click();
  await expect(
    page.getByRole("link", { name: /\bbutton\.bg-primary-default(?=\s|$)/ }),
  ).toBeVisible();
});

for (const width of [320, 768, 1024, 1440]) {
  test("Token details are usable at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 780 });
    await page.getByLabel("Filter tokens").fill("space.md");
    await page.getByRole("link", { name: /\bspace\.md(?=\s|$)/ }).click();
    await expect(page.locator("article h2")).toHaveText("space.md");
    if (width <= 896) await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.locator("article code")).toHaveText("var(--space-md)");
    if (width <= 896) {
      await choose(page, "Copy as", "Figma");
      await expect(page.locator("article code")).toHaveText("space/md");
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.getByRole("button", { name: "Close token details" }).click();
    await expect(page.locator("article")).toHaveCount(0);
    await expect(page.getByLabel("Filter tokens")).toHaveValue("space.md");
  });
}
