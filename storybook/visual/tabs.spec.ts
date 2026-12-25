import { expect, test } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import { openStory } from "./openStory";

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

for (const brand of Object.keys(brands)) {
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
