import { expect, test, type Locator, type Page } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import { slug } from "../src/code-connect/helpers";
import { menuEntries } from "../src/components/Menu/menuEntries";
import { openStory } from "./openStory";

async function measureGap(trigger: Locator, menu: Locator) {
  const anchor = await trigger.boundingBox();
  const panel = await menu.boundingBox();
  return panel && anchor ? panel.y - anchor.y - anchor.height : null;
}

async function scrollableMenu(page: Page, brand: string) {
  const root = await openStory(page, "menu--playground", brand);
  await root.evaluate(el => {
    el.style.paddingTop = "200px";
    el.style.minHeight = "1800px";
  });
  const trigger = root.getByRole("button", { name: "Open menu" });
  await trigger.click();
  const menu = page.getByRole("menu");
  await expect.poll(() => measureGap(trigger, menu)).toBe(4);
  return { trigger, menu };
}

for (const brand of Object.keys(brands)) {
  for (const density of ["comfortable", "compact"]) {
    test(brand + " " + density + " menu keeps the meta value on a whole pixel as the label wraps", async ({ page }) => {
      await openStory(page, "menu--" + density, brand);
      const panel = page.getByRole("menu");
      const item = panel.getByRole("menuitem").filter({ hasText: "Meta" });
      const meta = item.getByText("Meta", { exact: true });
      const position = () => meta.evaluate(el => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const rect = el.getBoundingClientRect();
        const text = range.getBoundingClientRect();
        return { width: rect.width, textWidth: text.width, start: text.left - rect.left, right: rect.right };
      });
      const before = await position();
      expect(before.width).toBe(Math.ceil(before.textWidth));
      expect(before.start).toBeCloseTo(0, 2);
      const row = (await item.boundingBox())!;
      await panel.evaluate(el => el.style.width = el.getBoundingClientRect().width + "px");
      const copy = "Change the destination of a multi-city booking";
      await item.getByText("Label", { exact: true }).evaluate((el, value) => el.textContent = value, copy);
      const after = await position();
      expect(after.right).toBeCloseTo(before.right, 2);
      expect(after.width).toBe(before.width);
      expect((await item.boundingBox())!.height).toBeGreaterThan(row.height);
      const text = (await item.getByText(copy).boundingBox())!;
      expect(text.x + text.width).toBeLessThan(after.right - after.width);
    });

    test(brand + " " + density + " menu keeps its section header height and first row position", async ({ page }) => {
      await openStory(page, "menu--" + density, brand);
      const panel = page.getByRole("menu");
      const header = panel.getByText("Section header", { exact: true });
      const compact = density === "compact";
      const shift = brand === "goibibo" ? 0 : 0.5;
      await expect(header).toHaveCSS("padding-top", (compact ? 4 : 8) + shift + "px");
      await expect(header).toHaveCSS("padding-bottom", (compact ? 2 : 4) - shift + "px");
      const bounds = (await header.boundingBox())!;
      expect(bounds.height).toBe(compact ? 22 : 28);
      const first = (await panel.getByRole("menuitem").first().boundingBox())!;
      expect(first.y).toBe(bounds.y + bounds.height);
    });

    test(brand + " " + density + " menu aligns mixed icons within their group", async ({ page }) => {
      const root = await openStory(page, "menu--mixed-icons", brand, "density:" + density);
      await root.getByRole("button", { name: "Trip options" }).click();
      const menu = page.getByRole("menu");
      const start = async (label: string) => (await menu.getByText(label, { exact: true }).boundingBox())!.x;
      const leading = await start("Save trip");
      expect(await start("Share trip")).toBe(leading);
      expect(await start("Send a copy")).toBe(leading);
      expect(leading - await start("Rename")).toBe(density === "compact" ? 24 : 32);
    });
  }

  test(brand + " menu follows scrolling and closes when the trigger leaves view", async ({ page }) => {
    const { trigger, menu } = await scrollableMenu(page, brand);
    await page.evaluate(() => window.scrollBy(0, 100));
    await expect.poll(() => measureGap(trigger, menu), { timeout: 1400 }).toBe(4);
    await page.evaluate(() => window.scrollBy(0, 200));
    await expect(menu).toBeHidden();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(await page.evaluate(() => window.scrollY)).toBe(300);
  });
}

test("a typed letter moves focus, Tab continues from the trigger", async ({ page }) => {
  const root = await openStory(page, "menu--examples", "mmt");
  const trigger = root.getByRole("button", { name: "More options" });
  await trigger.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Share booking" })).toBeFocused();
  await page.keyboard.press("m");
  await expect(page.getByRole("menuitem", { name: "Modify dates" })).toBeFocused({ timeout: 1400 });
  await page.keyboard.press("Tab");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(root.getByRole("button", { name: /Sort by/ })).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(page.getByRole("menuitemradio", { name: "Distance" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(trigger).toBeFocused();
});

test("a narrow desktop keeps both floating panels within the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const root = await openStory(page, "menu--examples", "goibibo");
  await root.getByRole("button", { name: "Goa weekend trip" }).click();
  const parent = page.getByRole("menuitem", { name: "Move to" });
  await parent.press("ArrowRight");
  await expect(page.getByRole("menuitem", { name: "Kerala in March" })).toBeFocused();
  const panels = page.getByRole("menu");
  await expect(panels).toHaveCount(2);
  for (const panel of await panels.all()) {
    const box = (await panel.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(8);
    expect(box.x + box.width).toBeLessThanOrEqual(382);
  }
  await page.keyboard.press("ArrowLeft");
  await expect(parent).toBeFocused();
});

async function pinnedTripMenu(page: Page, brand: string, width: number, edge: "top" | "bottom" = "top") {
  await page.setViewportSize({ width, height: 630 });
  const root = await openStory(page, "menu--examples", brand);
  const trigger = root.getByRole("button", { name: "Goa weekend trip" });
  await trigger.evaluate((node, edge) => { node.style.cssText = `position:fixed;left:12px;${edge}:12px`; }, edge);
  await trigger.click();
  return {
    parent: page.getByRole("menuitem", { name: "Move to" }),
    child: page.getByRole("menuitem", { name: "Kerala in March" }),
    panels: page.getByRole("menu"),
  };
}

for (const brand of Object.keys(brands)) {
  test(brand + " keeps the submenu off its opening row through resize", async ({ page }) => {
    const { parent, child, panels } = await pinnedTripMenu(page, brand, 390);
    const submenu = panels.nth(1);
    await parent.press("ArrowRight");
    await expect(child).toBeFocused();
    await expect(panels).toHaveCount(2);
    await expect.poll(() => measureGap(panels.first(), submenu)).toBe(4);

    // The row is near the bottom in a short window. Allow the panel to
    // scroll above it, then remove the height limit when a side fits.
    await page.setViewportSize({ width: 340, height: 180 });
    await expect.poll(() => measureGap(submenu, parent)).toBe(4);
    await expect(child).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("End");
    const last = page.getByRole("menuitem", { name: "Family visit" });
    await expect(last).toBeFocused();
    await expect(last).toBeInViewport({ ratio: 1 });

    await page.setViewportSize({ width: 768, height: 630 });
    await expect.poll(async () => {
      const row = (await parent.boundingBox())!;
      const panel = (await submenu.boundingBox())!;
      const first = (await child.boundingBox())!;
      return [panel.x - row.x - row.width, first.y - row.y];
    }).toEqual([4, 0]);
    await expect(last).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(parent).toBeFocused();
  });
}

test("hovering the chevron on a narrow desktop keeps the pointer over the parent", async ({ page }) => {
  const { parent, child } = await pinnedTripMenu(page, "mmt", 260);
  await parent.locator("svg").hover();
  await expect(child).toBeVisible();
  await expect(parent).toHaveAttribute("aria-expanded", "true");
  expect(await parent.evaluate(el => el.matches(":hover"))).toBe(true);
  await child.hover();
  await expect(child).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(parent).toBeFocused();
});

test("crossing a sibling and the gap on the way up leaves the submenu open", async ({ page }) => {
  const { parent, child, panels } = await pinnedTripMenu(page, "mmt", 390, "bottom");
  await parent.locator("svg").hover();
  await expect(panels).toHaveCount(2);
  await expect.poll(() => measureGap(panels.nth(1), panels.first())).toBe(4);
  const box = (await panels.first().boundingBox())!;
  const sibling = page.getByRole("menuitem", { name: "Rename" });
  const now = new Date("2026-01-01T00:00:00Z");
  await page.clock.install({ time: now });
  await page.clock.pauseAt(new Date(now.getTime() + 1000));
  await sibling.hover();
  await page.mouse.move(box.x + box.width + 12, box.y - 2);
  await page.clock.fastForward(200);
  await expect(parent).toHaveAttribute("aria-expanded", "true");
  await child.hover();
  await expect(child).toBeFocused();

  await sibling.hover();
  await page.clock.fastForward(200);
  await expect(parent).toHaveAttribute("aria-expanded", "false");
});

test("an open submenu follows its row when the trigger's container scrolls", async ({ page }) => {
  const root = await openStory(page, "menu--examples", "mybiz");
  await root.evaluate(el => {
    el.style.height = "420px";
    el.style.overflow = "auto";
    const examples = el.firstElementChild as HTMLElement;
    examples.style.marginBlock = "160px 600px";
  });
  await root.getByRole("button", { name: "Goa weekend trip" }).click();
  const parent = page.getByRole("menuitem", { name: "Move to" });
  const child = page.getByRole("menuitem", { name: "Kerala in March" });
  await parent.press("ArrowRight");
  const initial = (await parent.boundingBox())!.y;
  await expect(child).toBeFocused();
  await root.evaluate(el => el.scrollTop = 100);
  await expect.poll(async () => (await parent.boundingBox())?.y).toBe(initial - 100);
  await expect.poll(async () => (await child.boundingBox())?.y).toBe(initial - 100);
  await expect(child).toBeFocused();
});

test("Escape backs out of a hovered submenu before it closes the trigger menu", async ({ page }) => {
  const root = await openStory(page, "menu--examples", "mmt");
  const trigger = root.getByRole("button", { name: "Goa weekend trip" });
  await trigger.click();
  const parent = page.getByRole("menuitem", { name: "Move to" });
  await parent.hover();
  await expect(page.getByRole("menu")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(parent).toBeFocused();
  await expect(page.getByRole("menu")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("moving diagonally across a sibling into a submenu keeps it open", async ({ page }) => {
  const root = await openStory(page, "menu--examples", "mmt");
  await root.getByRole("button", { name: "Goa weekend trip" }).click();
  await page.getByRole("menuitem", { name: "Move to" }).hover();
  const child = page.getByRole("menuitem", { name: "Kerala in March" });
  await expect(child).toBeVisible();
  const now = new Date("2026-01-01T00:00:00Z");
  await page.clock.install({ time: now });
  await page.clock.pauseAt(new Date(now.getTime() + 1000));
  await page.getByRole("menuitem", { name: "Rename" }).hover();
  await child.hover();
  await page.clock.fastForward(200);
  await expect(child).toBeFocused();
});

test("a nested brand change follows the trigger into the portal", async ({ page }) => {
  const root = await openStory(page, "menu--playground", "mmt");
  await root.evaluate(el => el.dataset.brand = "goibibo");
  await root.getByRole("button", { name: "Open menu" }).click();
  const panel = page.getByRole("menu");
  await expect(panel).toHaveCSS("font-family", /Rubik/);
  await root.evaluate(el => el.dataset.brand = "mybiz");
  await expect(panel).toHaveCSS("font-family", /Lato/);
});

test("Code Connect preserves the checked row when fixed and additional labels collide", () => {
  const parts = ["दिल्ली", "मुंबई", "Rename", "Rename", "Rename 2"].map((label, index) => ({
    entry: { id: slug(label), label }, checked: index === 3,
  }));
  const { selected, entries } = menuEntries([{ entry: { type: "header", label: "Trips" } }, ...parts]);
  expect(entries.slice(1).map(entry => entry.id)).toEqual(["item", "item-2", "rename", "rename-2", "rename-2-2"]);
  expect(selected).toBe("rename-2");
});

test("keyboard focus leaving the parent row closes its submenu", async ({ page }) => {
  const root = await openStory(page, "menu--examples", "mybiz");
  await root.getByRole("button", { name: "Goa weekend trip" }).click();
  const parent = page.getByRole("menuitem", { name: "Move to" });
  await parent.hover();
  await expect(page.getByRole("menu")).toHaveCount(2);
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Delete trip" })).toBeFocused();
  await expect(page.getByRole("menu")).toHaveCount(1, { timeout: 1400 });
});

test.describe("touch", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("scrolling through the rows keeps the menu open", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 256 });
    const root = await openStory(page, "menu--playground", "mybiz");
    await root.getByRole("button", { name: "Open menu" }).tap();
    const panel = page.getByRole("menu");
    await panel.evaluate(el => el.scrollTop = el.scrollHeight);
    await expect(page.getByRole("menuitem").last()).toBeInViewport();
    await expect(panel).toBeVisible();
  });

  test("use comfortable rows, hide shortcuts and navigate in one panel", async ({ page }) => {
    const root = await openStory(page, "menu--examples", "goibibo");
    const trigger = root.getByRole("button", { name: "Goa weekend trip" });
    await trigger.tap();
    const parent = page.getByRole("menuitem", { name: "Move to" });
    await expect(parent).toBeVisible();
    expect((await parent.boundingBox())!.height).toBeGreaterThanOrEqual(48);
    await expect(page.getByText("⌘D")).toBeHidden();
    await parent.tap();
    await expect(page.getByRole("menu")).toHaveCount(1);
    await expect(page.getByRole("menuitem", { name: "Kerala in March" })).toBeVisible();
    const back = await page.getByText("Back", { exact: true }).boundingBox();
    const first = await page.getByText("Kerala in March", { exact: true }).boundingBox();
    expect(first!.x).toBe(back!.x);
    await page.getByRole("menuitem", { name: /Back/ }).tap();
    await expect(parent).toBeFocused();
    await parent.tap();
    await page.getByRole("menuitem", { name: "Family visit" }).tap();
    await expect(trigger).toBeFocused();
    await trigger.tap();
    await expect(parent).toBeVisible();
  });

  test("page scroll dismisses the menu without resetting the scroll position", async ({ page }) => {
    const { menu } = await scrollableMenu(page, "mmt");
    await page.evaluate(() => window.scrollBy(0, 100));
    await expect(menu).toBeHidden({ timeout: 1400 });
    expect(await page.evaluate(() => window.scrollY)).toBe(100);
  });
});
