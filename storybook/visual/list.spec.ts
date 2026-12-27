import { expect, test } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import tokens from "../../dist/web/tokens";
import { composite, contrast } from "../../scripts/lib/color.mjs";
import { openStory } from "./openStory";
import { layerColor, paint } from "./paint";

const { list, color, opacity } = tokens;

for (const brand of Object.keys(brands)) {
  test(brand + " List trailing slots match the Figma label widths", async ({ page }) => {
    const rubik = brand === "goibibo";
    for (const density of ["compact", "comfortable"]) {
      const root = await openStory(page, "list--slot-states", brand, "density:" + density);
      const compact = density === "compact";
      for (const list of await root.getByRole("list").all()) {
        const trailing = list.locator('[class*="_trailing_"]');
        await expect(trailing.nth(1)).toHaveCSS("width", compact ? "28px" : "33px");
        await expect(trailing.nth(2)).toHaveCSS("width", compact ? "48px" : "61px");
      }
      const badge = root.getByRole("list", { name: "Enabled" }).locator('[data-type="text"]');
      const width = compact ? (rubik ? 40 : 37) : (rubik ? 54 : 50);
      await expect(badge).toHaveCSS("width", width + "px");
    }
  });

  test(brand + " List matches the full frame and preserves compact slot heights", async ({ page }) => {
    const example = await openStory(page, "list--figma-example", brand);
    await expect(example.locator("section")).toHaveCSS("width", "360px");
    await expect(example.locator("section")).toHaveCSS("height", "184px");
    const slots = await openStory(page, "list--slot-states", brand, "density:compact");
    const enabled = slots.getByRole("list", { name: "Enabled" });
    await expect(enabled.locator('[data-type="text"]')).toHaveCSS("height", "16px");
    await expect(slots.getByRole("list", { name: "Disabled" }).locator('[data-type="text"]')).toHaveCount(0);
    const meta = enabled.locator('[class*="_meta_"]').first();
    expect((await meta.boundingBox())!.height).toBe(brand === "goibibo" ? 16 : 18);
    const toggle = enabled.getByRole("switch");
    await toggle.click();
    await expect(toggle).not.toBeChecked();
  });

  test(brand + " List titles and dividers use the widest leading within their own group", async ({ page }) => {
    for (const [density, start, uniform] of [["comfortable", 72, 56], ["compact", 60, 48]] as const) {
      const mixed = await openStory(page, "list--leading-slot", brand, "density:" + density);
      const offsets = () => mixed.locator("li").evaluateAll(rows => rows.map(row => {
        const left = row.getBoundingClientRect().left;
        const title = row.querySelector('[class*="_title_"]')!;
        const divider = row.querySelector('[class*="_divider_"]')!;
        return [title, divider].filter(el => el.getClientRects().length).map(el => el.getBoundingClientRect().left - left);
      }));
      expect((await offsets()).flat()).toEqual(Array(13).fill(start));
      await openStory(page, "list--playground", brand, "density:" + density);
      expect((await offsets()).flat()).toEqual(Array(5).fill(uniform));
    }
  });

  test(brand + " List shows one layer for hover, press and keyboard focus", async ({ page }) => {
    for (const density of ["comfortable", "compact"]) {
      const root = await openStory(page, "list--playground", brand, "density:" + density);
      const row = root.getByRole("button").nth(1);
      await page.mouse.move(0, 0);
      await page.keyboard.press("Tab");
      await page.keyboard.press("Tab");
      await expect(row).toBeFocused();
      for (const phase of ["focus", "hover", "pressed"] as const) {
        if (phase === "hover") {
          await row.blur();
          await row.hover();
        }
        if (phase === "pressed") await page.mouse.down();
        const amount = Number(opacity[`state-layer-${phase}`]);
        const bg = layerColor(list["title-default"], amount, color.canvas);
        await paint(row, bg, "backgroundColor", color.canvas);
        await paint(row.getByText("Supporting text"), composite(color["text-primary"], amount, list["supporting-text-default"]), "color");
        await paint(row.locator("svg").first(), composite(color["icon-primary"], amount, list["leading-icon-default"]), "color");
        await paint(row.locator("svg").last(), composite(color["icon-primary"], amount, list["chevron-default"]), "color");
        if (phase === "focus") {
          const ring = composite(color["icon-primary"], amount, list["focus-ring"]);
          expect(contrast(ring, bg)).toBeGreaterThanOrEqual(3);
          await paint(row, ring, "borderTopColor", undefined, "::after");
          const geometry = await row.evaluate(el => {
            const style = getComputedStyle(el, "::after");
            return [style.top, style.borderTopWidth];
          });
          expect(geometry).toEqual(["2px", "2px"]);
        }
      }
      await page.mouse.up();
    }
  });

  test(brand + " List text badges are subtle brand by default", async ({ page }) => {
    const root = await openStory(page, "list--examples", brand);
    const link = root.getByRole("link", { name: "Notifications 3 new", exact: true });
    await expect(link.locator('[data-type="text"]')).toHaveAttribute("data-intent", "brand");
    await expect(link.locator('[data-type="text"]')).toHaveAttribute("data-emphasis", "subtle");
  });
}

for (const hasTouch of [false, true]) {
  test.describe(hasTouch ? "high-density touch" : "high-density pointer", () => {
    test.use({ hasTouch, deviceScaleFactor: 2, viewport: { width: 390, height: 844 } });

    for (const brand of Object.keys(brands)) {
      test(brand + " List aligns three lines without moving the row or divider", async ({ page }) => {
        const rubik = brand === "goibibo";
        for (const density of ["comfortable", "compact"]) {
          const root = await openStory(page, "list--item-states", brand, "density:" + density);
          const compact = density === "compact" && !hasTouch;
          await expect(root.getByRole("list")).toHaveAttribute("data-density", compact ? "compact" : "comfortable");
          const row = root.locator('[data-lines="3"]').first();
          const metrics = await row.evaluate(el => {
            const box = el.getBoundingClientRect();
            const divider = el.querySelector('[class*="_divider_"]')!.getBoundingClientRect();
            const lines = Array.from(el.querySelectorAll('[class*="_title_"], [class*="_supporting_"]'));
            return {
              height: box.height,
              dividerBottom: divider.bottom - box.top,
              tops: lines.map(line => line.getBoundingClientRect().top - box.top),
            };
          });
          const height = compact ? 72 : 92;
          const title = compact ? (rubik ? 8.5 : 7.5) : (rubik && !hasTouch ? 12 : 11.5);
          const detail = hasTouch ? (rubik ? 37.5 : 38) : (rubik ? 38.5 : 37.5);
          expect(metrics).toEqual({
            height,
            dividerBottom: height,
            tops: compact ? [title, 30, 48] : [title, detail, detail + 22],
          });
        }
      });
    }
  });
}

test.describe("touch", () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 812 } });
  test("mmt List promotes compact controls and rows to Comfortable", async ({ page }) => {
    const root = await openStory(page, "list--compact", "mmt");
    await expect(root.getByRole("list")).toHaveAttribute("data-density", "comfortable");
    await expect(root.getByRole("switch").first()).toHaveAttribute("data-size", "medium");
    expect(await root.locator("li").evaluateAll(rows => rows.every(row => row.clientHeight >= 48))).toBe(true);
  });
});

for (const brand of Object.keys(brands)) {
  test(brand + " List names a status once and reserves room for the title", async ({ page }) => {
    for (const density of ["comfortable", "compact"]) {
      const root = await openStory(page, "list--mixed-rows", brand, "density:" + density);
      const link = (name: string) => root.getByRole("link", { name, exact: true });
      await expect(link("Flights new")).toBeVisible();
      await expect(link("Saved trips New")).toBeVisible();
      await expect(link("Messages 120 new").locator('[data-type="count"]')).toHaveText("99+");
      await expect(link("Alerts").locator("[data-type]")).toHaveCount(0);
      const urgent = link("Travel documents Expired").locator('[data-type="text"]');
      await expect(urgent).toHaveAttribute("data-emphasis", "strong");
      await expect(urgent).toHaveAttribute("data-intent", "danger");
      const disabled = root.getByRole("button", { name: "Rewards", exact: true });
      await expect(disabled).toBeDisabled();
      await expect(disabled.locator("[data-type]")).toHaveCount(0);
      await disabled.hover();
      await paint(disabled, color.canvas, "backgroundColor", color.canvas);
      for (const width of [280, 343, 480]) {
        const list = root.getByRole("list");
        await list.evaluate((el, width) => { el.style.width = width + "px"; }, width);
        const geometry = await list.evaluate(el => {
          const titles = [...el.querySelectorAll('[class*="_title_"]')].map(t => t.getBoundingClientRect());
          const last = titles[titles.length - 1];
          const trail = [...el.querySelectorAll('[class*="_trailing_"]')].at(-1)!.getBoundingClientRect();
          return { starts: new Set(titles.map(t => t.left)).size, overflow: el.scrollWidth - el.clientWidth,
            textWidth: last.width, trailingWidth: trail.width, height: last.height };
        });
        expect(geometry.starts).toBe(1);
        expect(geometry.overflow).toBe(0);
        expect(geometry.textWidth).toBeGreaterThanOrEqual(geometry.trailingWidth);
        expect(geometry.height).toBeLessThanOrEqual(density === "compact" ? 40 : 48);
      }
    }
  });
}
