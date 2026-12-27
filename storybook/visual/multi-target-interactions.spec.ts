import { expect, test } from "@playwright/test";
import { brands, type BrandId } from "../../dist/web/brands";
import tokens from "../../dist/web/tokens";
import { composite, contrast } from "../../scripts/lib/color.mjs";
import { layerFill, paint } from "./paint";
import { openStory } from "./openStory";

const { color, chip, menu, tab, opacity } = tokens;
const hover = Number(opacity["state-layer-hover"]);
const press = Number(opacity["state-layer-pressed"]);
const focus = Number(opacity["state-layer-focus"]);

for (const brand of Object.keys(brands) as BrandId[]) {
  const ink = brands[brand].tokens;
  test(brand + " keeps the selected chip underneath the separate Remove layer", async ({ page }) => {
    const root = await openStory(page, "chip--slots", brand);
    const remove = root.getByRole("button", { name: "Remove Label" }).nth(1);
    const surface = remove.locator("..");
    const main = surface.locator("[aria-pressed]");
    await remove.hover();
    await layerFill(remove, chip["icon-unselected-default"], hover, chip["bg-unselected-default"]);
    await main.click();
    await expect(main).toHaveAttribute("aria-pressed", "true");
    const rest = ink.chipBgSelectedDefault;
    await paint(surface, composite(ink.chipLabelSelectedDefault, hover, rest));
    await paint(main, composite(color["text-primary"], hover, ink.chipLabelSelectedDefault), "color");
    await paint(surface, composite(color["border-inverse"], hover, ink.chipBorderSelectedDefault), "boxShadow");
    await remove.hover();
    await paint(surface, rest);
    await paint(surface, ink.chipBorderSelectedDefault, "boxShadow");
    await paint(remove, composite(ink.chipIconSelectedDefault, hover, rest));
    await page.mouse.down();
    const chipPress = Number(chip["state-layer-opacity-pressed"]);
    const pressedCircle = await layerFill(remove, ink.chipIconSelectedDefault, chipPress, rest);
    const pressedIcon = composite(color["icon-primary"], chipPress, ink.chipIconSelectedDefault);
    await paint(remove, pressedIcon, "color");
    expect(contrast(pressedIcon, pressedCircle)).toBeGreaterThanOrEqual(3);
    await paint(surface, rest);
    await page.mouse.up();
    await expect(main).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Shift+Tab");
    await expect(main).toBeFocused();
    await paint(surface, rest);
    await expect(surface).toHaveCSS("outline-width", "2px");
    await page.keyboard.press("Tab");
    await expect(remove).toBeFocused();
    await expect(remove).toHaveCSS("outline-width", "2px");
    await expect(surface).toHaveCSS("outline-style", "none");
    await paint(remove, rest);
    await paint(surface, rest);
    await paint(surface, ink.chipBorderSelectedDefault, "boxShadow");
  });

  test(brand + " keeps the open submenu parent at rest while an item owns the layer", async ({ page }) => {
    const root = await openStory(page, "menu--examples", brand);
    const trigger = root.getByRole("button", { name: "Goa weekend trip" });
    const parent = page.getByRole("menuitem", { name: "Move to" });
    const child = page.getByRole("menuitem", { name: "Kerala in March" });
    const open = menu["item-bg-open"];
    const label = menu["label-default"];
    await trigger.click();
    await parent.hover();
    await expect(child).toBeVisible();
    await paint(parent, composite(label, hover, open));
    await child.hover();
    await paint(parent, open);
    await paint(child, composite(label, hover, menu.bg));
    await page.mouse.down();
    await paint(child, composite(label, press, menu.bg));
    await paint(parent, open);
    await page.mouse.up();
    await expect(trigger).toBeFocused();
    await expect(child).toBeHidden();
    await trigger.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await expect(parent).toBeFocused();
    await paint(parent, composite(label, focus, menu.bg));
    await parent.press("ArrowRight");
    await expect(child).toBeFocused();
    await paint(parent, open);
    await expect(parent).toHaveCSS("outline-style", "none");
    await paint(child, composite(label, focus, menu.bg));
    await expect(child).toHaveCSS("outline-width", "2px");
    await child.press("Escape");
    await expect(parent).toBeFocused();
    await expect(parent).toHaveAttribute("aria-expanded", "false");
    await parent.press("Escape");
    await expect(trigger).toBeFocused();
  });

  test(brand + " isolates the active scrollable tab from selection and badges", async ({ page }) => {
    const root = await openStory(page, "tabs--primary", brand, "layout:scrollable");
    const tabs = root.getByRole("tab");
    const selected = tabs.first();
    const other = tabs.nth(1);
    const badge = other.locator("[data-type=count]");
    const marker = root.locator("[role=tablist] > span");
    const badgeFill = await badge.evaluate(node => getComputedStyle(node).backgroundColor);
    const neutral = tab["label-unselected-default"];
    await selected.hover();
    await paint(selected, composite(ink.tabLabelSelectedDefault, hover, color.canvas));
    await badge.hover();
    await expect(selected).toHaveCSS("background-color", "rgba(255, 255, 255, 0)");
    await paint(other, composite(neutral, hover, color.canvas));
    await page.mouse.down();
    await paint(other, composite(neutral, press, color.canvas));
    await paint(other, neutral, "color");
    await paint(marker, ink.tabIndicatorDefault);
    await expect(badge).toHaveCSS("background-color", badgeFill);
    await page.mouse.up();
    await expect(other).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowLeft");
    await expect(selected).toBeFocused();
    await expect(other).toHaveAttribute("aria-selected", "true");
    await expect(other).toHaveCSS("background-color", "rgba(255, 255, 255, 0)");
    await expect(selected).toHaveCSS("background-color", "rgba(255, 255, 255, 0)");
    await paint(selected, neutral, "color");
    expect(await selected.evaluate(node => getComputedStyle(node, "::after").borderWidth)).toBe("2px");
    await page.keyboard.press("Space");
    await expect(selected).toHaveAttribute("aria-selected", "true");
    await expect(selected).toHaveCSS("background-color", "rgba(255, 255, 255, 0)");
    await paint(selected, ink.tabLabelSelectedDefault, "color");
    await paint(marker, ink.tabIndicatorDefault);
    await expect(badge).toHaveCSS("background-color", badgeFill);
    await expect(tabs.last()).toBeDisabled();
  });
}

test("Fixed and Auto tabs keep the same layer when overflow changes", async ({ page }) => {
  for (const layout of ["auto", "fixed"]) {
    const root = await openStory(page, "tabs--booking-status", "mmt", "layout:" + layout);
    const list = root.getByRole("tablist");
    const other = list.getByRole("tab").nth(1);
    for (const width of [640, 310, 640]) {
      await list.evaluate((node, w) => { node.style.width = w + "px"; }, width);
      const scrollable = layout === "auto" && width === 310;
      await expect(list).toHaveAttribute("data-scrollable", String(scrollable));
      await other.hover();
      await paint(other, composite(tab["label-unselected-default"], hover, color.canvas));
    }
  }
});
