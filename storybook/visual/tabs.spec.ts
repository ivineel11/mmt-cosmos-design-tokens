import { expect, test } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import { openStory, withoutCalcSize } from "./openStory";

test("Tabs recover keyboard entry when services change and keep activation manual", async ({ page }) => {
  const root = await openStory(page, "tabs--availability", "mmt");
  const availability = root.getByRole("combobox");
  const entry = root.locator('[role="tab"]:enabled[tabindex="0"]');
  const selected = root.getByRole("tab", { selected: true });
  await expect(selected).toHaveAccessibleName("Hotels");
  await availability.selectOption("limited");
  await expect(entry).toHaveAccessibleName("Flights");
  await availability.press("Tab");
  await expect(entry).toBeFocused();
  await entry.press("ArrowRight");
  const next = root.getByRole("tab", { name: "Homestays, new" });
  await expect(next).toBeFocused();
  await expect(selected).toHaveAccessibleName("Flights");
  await next.press("Enter");
  await expect(selected).toHaveAccessibleName("Homestays, new");
  await availability.selectOption("all");
  await root.getByRole("tab", { name: "Hotels" }).click();
  await availability.selectOption("removed");
  await expect(entry).toHaveAttribute("aria-selected", "true");
  for (const state of ["none", "loading", "all"]) {
    await availability.selectOption(state);
    await expect(entry).toHaveCount(state === "all" ? 1 : 0);
  }
  await expect(entry).toHaveAttribute("aria-selected", "true");
});

test("a controlled tab can stay selected while keyboard users reach an enabled tab", async ({ page }) => {
  const root = await openStory(page, "tabs--availability", "mmt", "value:hotels");
  const availability = root.getByRole("combobox");
  await availability.selectOption("limited");
  await expect(root.getByRole("tab", { selected: true })).toBeDisabled();
  await availability.press("Tab");
  await expect(root.getByRole("tab", { name: "Flights" })).toBeFocused();
  await availability.selectOption("removed");
  await expect(root.getByRole("tab", { selected: true })).toHaveCount(0);
  await expect(root.getByRole("tablist").locator(":scope > span")).toHaveCount(0);
  await availability.press("Tab");
  await expect(root.getByRole("tab", { name: "Flights" })).toBeFocused();
});

// The docs reel zooms the controls and rotates the split-screen preview.
const projection = "rotateX(46deg) rotateZ(-28deg)";
for (const [context, zoom, transform, direction] of [
  ["zoomed", 1.56, "none", "ltr"],
  ["projected", 1, projection, "ltr"],
  ["zoomed and projected RTL", 2.35, projection, "rtl"],
] as const) {
  test(`Tabs keep the indicator and scroll insets inside a ${context} parent`, async ({ page }) => {
    const root = await openStory(page, "tabs--booking-status", "goibibo");
    const list = root.getByRole("tablist");
    await root.evaluate((node, styles) => { Object.assign(node.style, styles); }, { zoom: String(zoom), transform, direction });
    await list.evaluate(node => { node.style.width = "190px"; });
    // Let Tabs reveal the selection without Playwright first scrolling the button into view.
    const tab = list.getByRole("tab", { name: "Cancelled" });
    await tab.dispatchEvent("click");
    await expect(tab).toHaveAttribute("aria-selected", "true");
    // Remove only the projection to read the edges along the row. This does not reflow it.
    await root.evaluate(node => { node.style.transform = "none"; });
    const insets = await list.evaluate((node, zoom) => {
      const selected = node.querySelector('[aria-selected="true"]')!.getBoundingClientRect();
      const mark = node.querySelector(":scope > span")!.getBoundingClientRect();
      const row = node.getBoundingClientRect();
      return {
        left: (mark.left - selected.left) / zoom,
        right: (selected.right - mark.right) / zoom,
        scroll: (getComputedStyle(node).direction === "rtl" ? row.right - selected.right : selected.left - row.left) / zoom,
      };
    }, zoom);
    expect(insets.left).toBeCloseTo(16, 1);
    expect(insets.right).toBeCloseTo(16, 1);
    // The browser rounds scrolling to device pixels.
    expect(Math.abs(insets.scroll - 16)).toBeLessThan(0.6);
  });
}

test("an RTL resize keeps the sliding indicator inside the tabs' scroll range", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const root = await openStory(page, "tabs--booking-status", "goibibo", "layout:scrollable");
  const list = root.getByRole("tablist");
  await list.evaluate(node => {
    node.setAttribute("dir", "rtl");
    node.style.width = "191px";
  });
  const first = list.getByRole("tab").first();
  const last = list.getByRole("tab").last();
  await last.dispatchEvent("click");
  await expect.poll(() => list.evaluate(node => {
    const tab = node.querySelector('[role="tab"]:last-of-type')!.getBoundingClientRect();
    const mark = node.querySelector(":scope > span")!.getBoundingClientRect();
    return Math.abs(mark.left - tab.left - 16) < 0.1 && Math.abs(node.getBoundingClientRect().left - tab.left) < 1;
  })).toBe(true);
  const [before, after] = await list.evaluate(node => {
    const before = node.scrollWidth;
    node.style.width = "343px";
    return [before, node.scrollWidth];
  });
  expect(after).toBe(before);
  await first.dispatchEvent("click");
  await expect(first).toHaveAttribute("aria-selected", "true");
  await expect.poll(() => list.evaluate(node => node.scrollLeft)).toBe(0);
});

for (const brand of Object.keys(brands)) {
  test(`${brand} · scrollable Tabs round label frames without adding a leading inset`, async ({ page }) => {
    for (const type of ["primary", "secondary"]) {
      const root = await openStory(page, `tabs--${type}`, brand, "layout:scrollable");
      const widths = await root.getByRole("tab").first().evaluate(tab => {
        const label = Array.from(tab.children).find(el => el.textContent === "Label")!;
        const range = document.createRange();
        range.selectNodeContents(label);
        const text = range.getBoundingClientRect();
        const rect = tab.getBoundingClientRect();
        return { width: rect.width, start: text.left - rect.left, text: text.width, top: label.getBoundingClientRect().top - rect.top };
      });
      expect(widths.width).toBe(Math.ceil(widths.text) + 32);
      expect(widths.start).toBeCloseTo(16, 1);
      expect(widths.top).toBe((type === "primary" ? 36 : 14) + (brand === "goibibo" ? 0.5 : -0.5));
    }
  });

  test(`${brand} · without calc-size scrollable Tabs keep the underline aligned through font changes`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await withoutCalcSize(page);
    for (const type of ["primary", "secondary"]) {
      const root = await openStory(page, `tabs--${type}`, brand, "layout:scrollable");
      const list = root.getByRole("tablist");
      const tab = list.getByRole("tab").nth(1);
      await list.evaluate(node => { node.style.width = "144px"; });
      await list.getByRole("tab").first().press("ArrowRight");
      await expect(tab).toBeFocused();
      await expect(tab).toHaveAttribute("aria-selected", "false");
      await tab.press("Enter");
      await expect(tab).toHaveAttribute("aria-selected", "true");
      for (const value of [brand, brand === "goibibo" ? "mmt" : "goibibo", brand]) {
        await root.evaluate(async (node, value) => {
          node.dataset.brand = value;
          node.getBoundingClientRect();
          await document.fonts.ready;
        }, value);
        await expect.poll(() => list.evaluate(node => {
          const selected = node.querySelector('[aria-selected="true"]')!.getBoundingClientRect();
          const mark = node.querySelector(":scope > span")!.getBoundingClientRect();
          const first = node.querySelector('[role="tab"]')!.getBoundingClientRect();
          return [first.width, mark.left - selected.left, selected.right - mark.right];
        })).toEqual([value === "goibibo" ? 70 : 66, 16, 16]);
        await expect(tab).toBeFocused();
      }
    }
    expect(errors).toEqual([]);
  });

  test(`${brand} · fixed Tabs keep the label and badge insets and scroll only when needed`, async ({ page }) => {
    const root = await openStory(page, "tabs--booking-status", brand);
    const list = root.getByRole("tablist");
    for (const width of [343, 480, 520, 343]) {
      await list.evaluate((node, w) => { node.style.width = w + "px"; }, width);
      const boxes = await list.getByRole("tab").evaluateAll(tabs => tabs.map(tab => {
        const rect = tab.getBoundingClientRect();
        return {
          width: rect.width,
          start: tab.firstElementChild!.getBoundingClientRect().left - rect.left,
          end: rect.right - tab.lastElementChild!.getBoundingClientRect().right,
        };
      }));
      for (const { start, end } of boxes) {
        expect(start).toBeGreaterThanOrEqual(15.98);
        expect(end).toBeGreaterThanOrEqual(15.98);
      }
      if (width === 520) expect(boxes.map(box => box.width)).toEqual([130, 130, 130, 130]);
      expect(await list.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(width === 343);
      const last = list.getByRole("tab", { name: "Refunds" });
      await last.click();
      await expect(last.locator("span").first()).toBeInViewport({ ratio: 1 });
      const indicator = list.locator(":scope > span");
      await expect.poll(() => indicator.evaluate(el => {
        const mark = el.getBoundingClientRect();
        const tab = el.parentElement!.querySelector('[aria-selected="true"]')!.getBoundingClientRect();
        return Math.max(Math.abs(mark.left - tab.left - 16), Math.abs(tab.right - mark.right - 16));
      })).toBeLessThan(0.1);
    }
  });
}

test.describe("High-density touch Tabs", () => {
  test.use({ hasTouch: true, deviceScaleFactor: 3, viewport: { width: 390, height: 844 } });

  test("the label follows the nearest brand without moving the tab", async ({ page }) => {
    const root = await openStory(page, "tabs--secondary", "goibibo", "layout:scrollable");
    const tab = root.getByRole("tab").first();
    for (const brand of ["goibibo", "mybiz", "mmt", "goibibo"]) {
      await root.evaluate((node, value) => node.dataset.brand = value, brand);
      const bounds = await tab.evaluate(node => {
        const box = node.getBoundingClientRect();
        const label = Array.from(node.children).find(el => el.textContent === "Label")!;
        return { height: box.height, top: label.getBoundingClientRect().top - box.top };
      });
      expect(bounds.height).toBe(48);
      expect(bounds.top).toBeCloseTo(brand === "goibibo" ? 14 + 1 / 3 : 13.5 + 1 / 3, 1);
    }
  });
});
