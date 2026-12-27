import { expect, test } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import tokens from "../../dist/web/tokens";
import { composite, contrast } from "../../scripts/lib/color.mjs";
import { openStory } from "./openStory";
import { layerColor, layerFill, paint } from "./paint";

const { menu, opacity, color } = tokens;
const focusAmount = Number(opacity["state-layer-focus"]);
const ring = composite(color["icon-primary"], focusAmount, menu["focus-ring"]);

for (const brand of Object.keys(brands)) {
  test(brand + " menu layers tint icons and secondary text in both densities", async ({ page }) => {
    for (const density of ["comfortable", "compact"]) {
      const root = await openStory(page, "menu--playground", brand, "density:" + density);
      await root.getByRole("button").press("ArrowDown");
      const items = page.getByRole("menuitem");
      const supported = items.nth(1);
      await page.keyboard.press("ArrowDown");
      await expect(supported).toBeFocused();
      await expect(supported).toHaveCSS("outline-width", "2px");
      await expect(supported).toHaveCSS("outline-offset", "-2px");
      for (const phase of ["focus", "hover", "pressed"] as const) {
        if (phase === "hover") {
          await items.first().hover();
          await supported.hover();
          await expect(supported).toHaveCSS("outline-style", "none");
        }
        if (phase === "pressed") await page.mouse.down();
        const amount = Number(opacity[`state-layer-${phase}`]);
        await layerFill(supported, menu["label-default"], amount, menu.bg);
        await paint(supported.getByText("Supporting text"), composite(color["text-primary"], amount, menu["supporting-text-default"]), "color");
        await paint(supported.locator("svg"), composite(color["icon-primary"], amount, menu["leading-icon-default"]), "color");
      }
      await page.mouse.up();
      await root.getByRole("button").click();
      const meta = items.nth(2);
      await meta.hover();
      await paint(meta.getByText("Meta"), composite(color["text-primary"], Number(opacity["state-layer-hover"]), menu["meta-text-default"]), "color");
      const disabled = items.nth(3);
      await disabled.hover();
      await paint(disabled.locator("svg"), menu["leading-icon-disabled"], "color");
      await page.keyboard.press("End");
      const danger = items.last();
      await expect(danger).toBeFocused();
      const focus = Number(opacity["state-layer-focus"]);
      const fill = await layerFill(danger, menu["label-destructive-default"], focus, menu.bg);
      await paint(danger, composite(color["text-primary"], focus, menu["label-destructive-default"]), "color");
      await expect(danger).toHaveCSS("outline-width", "2px");
      await paint(danger, ring, "outlineColor");
      expect(contrast(ring, fill)).toBeGreaterThanOrEqual(3);
    }
  });

  test(brand + " menu chevron returns to rest when focus enters the submenu", async ({ page }) => {
    const root = await openStory(page, "menu--examples", brand);
    await root.getByRole("button", { name: "Goa weekend trip" }).press("ArrowDown");
    await page.keyboard.press("m");
    const parent = page.getByRole("menuitem", { name: "Move to" });
    const chevron = parent.locator("svg");
    await paint(parent, ring, "outlineColor");
    for (const base of [menu.bg, menu["item-bg-open"]]) {
      expect(contrast(ring, layerColor(menu["label-default"], focusAmount, base))).toBeGreaterThanOrEqual(3);
    }
    await paint(chevron, composite(color["icon-primary"], Number(opacity["state-layer-focus"]), menu["chevron-default"]), "color");
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("menuitem", { name: "Kerala in March" })).toBeFocused();
    await paint(chevron, menu["chevron-default"], "color");
    await paint(parent, menu["item-bg-open"]);
  });
}

test("menu text follows the nearest brand without moving the icon or row", async ({ page }) => {
  for (const density of ["compact", "comfortable"]) {
    const root = await openStory(page, "menu--playground", "goibibo", "density:" + density);
    await root.getByRole("button").click();
    const compact = density === "compact";
    const items = page.getByRole("menuitem");
    for (const brand of ["goibibo", "mybiz", "mmt"]) {
      const rubik = brand === "goibibo";
      await root.evaluate((element, name) => element.dataset.brand = name, brand);
      await expect(page.getByRole("menu")).toHaveAttribute("data-brand", brand);
      const row = items.nth(2);
      const box = (await row.boundingBox())!;
      const centre = box.y + box.height / 2;
      expect(box.height).toBe(compact ? 36 : 48);
      const label = (await row.getByText("Label").boundingBox())!;
      const icon = (await row.locator("svg").boundingBox())!;
      const hint = (await row.getByText("Meta").boundingBox())!;
      expect(icon.y + icon.height / 2).toBe(centre);
      expect(label.y + label.height / 2 - centre).toBe(rubik ? (compact ? 0.5 : 0) : -0.5);
      const metaOffset = compact ? (rubik ? 0 : 0.5) : (rubik ? 0.5 : -0.5);
      expect(hint.y + hint.height / 2 - centre).toBe(metaOffset);
      const detail = items.nth(1);
      const pair = (await detail.boundingBox())!;
      const support = (await detail.getByText("Supporting text").boundingBox())!;
      expect(pair.height).toBe(compact ? 54 : 70);
      const supportCentre = compact ? (rubik ? 37.5 : 38) : (rubik ? 48.5 : 47.5);
      expect(support.y + support.height / 2 - pair.y).toBe(supportCentre);
    }
  }
});

test.describe("High-density touch Menu", () => {
  test.use({ hasTouch: true, deviceScaleFactor: 3, viewport: { width: 390, height: 844 } });

  test("supporting text stays aligned as the brand changes", async ({ page }) => {
    const root = await openStory(page, "menu--playground", "goibibo", "density:compact");
    await root.getByRole("button").click();
    const panel = page.getByRole("menu");
    for (const brand of ["goibibo", "mmt", "mybiz", "goibibo"]) {
      await root.evaluate((element, name) => element.dataset.brand = name, brand);
      await expect(panel).toHaveAttribute("data-brand", brand);
      await expect(panel).toHaveAttribute("data-density", "comfortable");
      await expect(panel.getByText("Meta", { exact: true })).toHaveCount(0);
      const row = panel.getByRole("menuitem").nth(1);
      const box = (await row.boundingBox())!;
      const support = (await row.getByText("Supporting text").boundingBox())!;
      expect(box.height).toBe(70);
      expect(support.y + support.height / 2 - box.y).toBe(47.5);
    }
  });
});
