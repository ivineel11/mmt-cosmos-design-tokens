import { expect, test, type Locator } from "@playwright/test";
import { brands, type BrandId } from "../../dist/web/brands";
import tokens from "../../dist/web/tokens";
import { composite, contrast } from "../../scripts/lib/color.mjs";
import { openStory } from "./openStory";
import { paint } from "./paint";

const { color, list, menu, opacity } = tokens;
const hover = Number(opacity["state-layer-hover"]);
const pressed = Number(opacity["state-layer-pressed"]);
const dragged = Number(opacity["state-layer-dragged"]);

async function interact(target: Locator, verify: (amount: number) => Promise<void>) {
  await target.hover();
  await verify(hover);
  await target.page().mouse.down();
  await verify(pressed);
  await target.page().mouse.up();
}

for (const brand of Object.keys(brands) as BrandId[]) {
  const b = brands[brand].tokens;

  test(brand + " keeps a single translucent wash over the resting Button fill", async ({ page }) => {
    for (const args of ["hierarchy:primary", "hierarchy:tertiary", "hierarchy:text;surface:inverse"]) {
      const root = await openStory(page, "button--playground", brand, args);
      const button = root.getByRole("button");
      const rest = await button.evaluate(el => getComputedStyle(el).backgroundColor);
      await interact(button, async amount => {
        await expect(button).toHaveCSS("background-color", rest);
        const wash = await button.evaluate(el => getComputedStyle(el).backgroundImage);
        expect(wash).toContain("linear-gradient");
        expect(wash).toContain(" / " + amount + ")");
        if (args === "hierarchy:tertiary") {
          await paint(button, composite(color["text-primary"], amount, b.buttonLabelTertiaryDefault), "color");
        }
      });
    }
  });

  test(brand + " tints standalone selections and preserves the white backplates", async ({ page }) => {
    for (const kind of ["checkbox", "radio"]) {
      const root = await openStory(page, kind + "--playground", brand, "defaultChecked:true");
      const input = root.locator("input");
      const mark = input.locator("+ span");
      await interact(input, async amount => {
        expect(await mark.evaluate(el => Number(getComputedStyle(el, "::before").opacity))).toBe(amount);
        const ink = kind === "radio" ? b.radioBorderSelectedDefault : b.checkboxBgSelectedDefault;
        const deepened = composite(color["icon-primary"], amount, ink);
        await paint(mark, deepened, "borderTopColor");
        await paint(mark, kind === "radio" ? tokens.radio["bg-default"] : deepened);
        if (kind === "radio") await paint(mark.locator("span"), deepened);
      });
    }
    const root = await openStory(page, "switch--playground", brand, "defaultChecked:true;showIcon:true");
    const toggle = root.getByRole("switch");
    await interact(toggle, async amount => {
      await paint(toggle, composite(color["control-inverse"], amount, b.switchTrackOnDefault));
      await paint(toggle.locator("span"), tokens.switch["thumb-default"]);
      await paint(toggle.locator("svg"), composite(color["icon-primary"], amount, b.switchIconOnDefault), "color");
    });
  });

  test(brand + " layers selected Chip and Vertical Chip from their resting tint", async ({ page }) => {
    for (const kind of ["chip", "chip-vertical"]) {
      const root = await openStory(page, kind + "--playground", brand, "defaultSelected:true");
      const button = root.getByRole("button");
      await interact(button, async amount => {
        const bg = composite(b.chipLabelSelectedDefault, amount, b.chipBgSelectedDefault);
        const fg = composite(color["text-primary"], amount, b.chipLabelSelectedDefault);
        await paint(button.locator(".."), bg);
        await paint(button, fg, "color");
        expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3);
      });
    }
  });

  test(brand + " keeps checked Menu items and selected Tabs legible", async ({ page }) => {
    const root = await openStory(page, "menu--examples", brand);
    await root.getByRole("button", { name: /Sort by/ }).click();
    const item = page.getByRole("menuitemradio", { checked: true });
    await interact(item, async amount => {
      const bg = composite(menu["label-default"], amount, menu.bg);
      const fg = composite(color["icon-primary"], amount, b.menuCheckDefault);
      await paint(item, bg);
      await paint(item.locator("svg"), fg, "color");
      expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3);
    });
    for (const layout of ["fixed", "scrollable"]) {
      const tabs = await openStory(page, "tabs--primary", brand, "layout:" + layout);
      const selected = tabs.getByRole("tab", { selected: true });
      await interact(selected, async amount => {
        const bg = composite(b.tabLabelSelectedDefault, amount, color.canvas);
        const fg = composite(color["text-primary"], amount, b.tabLabelSelectedDefault);
        await paint(selected, bg);
        await paint(selected, fg, "color");
        await paint(tabs.locator('[role="tablist"] > span'), composite(color["control-inverse"], amount, b.tabIndicatorDefault));
        expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3);
      });
    }
  });

  test(brand + " layers the selected thumb and the unselected segment separately", async ({ page }) => {
    for (const thumbStyle of ["neutral", "tinted", "brand"]) {
      const root = await openStory(page, "segmented-control--playground", brand, "thumbStyle:" + thumbStyle);
      const segments = root.getByRole("radio");
      const thumb = root.locator('[role="radiogroup"] > span');
      const segment = tokens["segmented-control"];
      const solid = thumbStyle === "brand";
      const base = solid ? b.segmentedControlBrandThumbDefault : thumbStyle === "neutral"
        ? segment["neutral-thumb-default"] : b.segmentedControlTintedThumbDefault;
      const ink = solid ? color["control-inverse"] : thumbStyle === "neutral"
        ? b.segmentedControlNeutralLabelSelectedDefault : b.segmentedControlTintedLabelSelectedDefault;
      await interact(segments.first(), async amount => {
        await paint(thumb, composite(ink, amount, base));
      });
      await interact(segments.nth(1), async amount => {
        await paint(segments.nth(1), composite(segment["label-unselected-default"], amount, segment.track), "backgroundColor", segment.track);
        await paint(thumb, base);
      });
    }
  });

  test(brand + " replaces Slider hover with press and drag on the active thumb", async ({ page }) => {
    const root = await openStory(page, "slider--under-test-press", brand);
    const group = root.locator('[data-press="halo"]').first();
    const thumb = group.getByRole("slider").first();
    const halos = group.locator('[data-state]:not([role])');
    const rail = group.locator("[data-tooltip] > div > span:nth-child(2)");
    async function check(amount: number) {
      await expect(halos.first()).toHaveCSS("opacity", String(amount));
      await expect(halos.last()).toHaveCSS("opacity", "0");
      await paint(rail, composite(color["control-inverse"], amount, b.sliderTrackActive));
    }
    await thumb.hover();
    await check(hover);
    await page.mouse.down();
    await check(pressed);
    const box = (await thumb.boundingBox())!;
    await page.mouse.move(box.x + box.width + 15, box.y + box.height / 2);
    await check(dragged);
    await page.mouse.up();
    await page.mouse.move(0, 0);
    await check(0);
  });
}

test("List links layer over the container and disabled choices stay at rest", async ({ page }) => {
  const root = await openStory(page, "list--examples", "mmt");
  const link = root.getByRole("link", { name: "My trips" });
  await interact(link, async amount => {
    await paint(link, composite(list["title-default"], amount, color.canvas), "backgroundColor", color.canvas);
  });
  for (const kind of ["checkbox", "radio"]) {
    const sample = await openStory(page, kind + "--selection", "mmt");
    const input = sample.locator("input:checked:disabled").first();
    await expect(input).toBeDisabled();
    const mark = input.locator("+ span");
    const rest = await mark.evaluate(el => getComputedStyle(el).backgroundColor);
    await interact(input, async () => {
      await expect(mark).toHaveCSS("background-color", rest);
      expect(await mark.evaluate(el => getComputedStyle(el, "::before").opacity)).toBe("0");
    });
  }
});
