import { expect, test, type Locator } from "@playwright/test";
import { contrast, formatRatio } from "../../scripts/lib/color.mjs";
import { openStory } from "./openStory";

const cell = (root: Locator, state: string) => root.locator(`td[data-state="${state}"]`);
const pair = (root: Locator, name: string) => root.locator(`[data-pair="${name}"]`);

// Check the browser's paint, independently of the preview's colour recipe.
async function checkPaint(sample: Locator, label: string, extra: string, index = 0) {
  const result = await sample.evaluate((td, { extra, index }) => {
    const button = td.querySelectorAll("button")[index];
    const hex = (css: string) => "#" + css.match(/\d+/g)!.map(c => Number(c).toString(16).padStart(2, "0")).join("").toUpperCase();
    const icons = button.querySelectorAll("svg");
    const accent = extra === "Line"
      ? getComputedStyle(td.querySelector('[role="tablist"] > span')!).backgroundColor
      : getComputedStyle(icons[icons.length - 1]).color;
    const css = getComputedStyle(button);
    return { bg: hex(css.backgroundColor), label: hex(css.color), extra: hex(accent) };
  }, { extra, index });
  await expect(sample).toContainText(result.bg);
  await expect(pair(sample, label)).toContainText(formatRatio(contrast(result.label, result.bg)));
  await expect(pair(sample, extra)).toContainText(formatRatio(contrast(result.extra, result.bg)));
}

for (const [kind, label, accent] of [["List", "Title", "Chevron"], ["Menu", "Label", "Check"], ["Tabs", "Flights", "Line"]]) {
  test(kind + " live colours and ratios match the fixed states for each brand", async ({ page }) => {
    const root = await openStory(page, kind.toLowerCase() + "--state-layers", "goibibo");
    await expect(root.getByRole("heading")).toHaveText(kind + " state layers");
    await expect(root.getByRole("rowheader")).toHaveText(["MakeMyTrip", "myBiz", "Goibibo"]);
    for (const row of await root.locator("tbody tr").all()) {
      const live = cell(row, "Live");
      const target = live.locator("button").first();
      const match = async (state: string) => {
        await expect(live).toHaveAttribute("data-phase", state);
        await expect(live.locator("small")).toHaveText(await cell(row, state).locator("small").allTextContents());
        await checkPaint(live, label, accent);
      };
      await match("Default");
      await target.hover();
      await match("Hover");
      await page.mouse.down();
      await match("Pressed");
      await page.mouse.up();
      await page.mouse.move(0, 0);
      await target.focus();
      await page.keyboard.down("Space");
      await match("Pressed");
      await page.keyboard.up("Space");
      await match("Default");
    }
    await root.getByLabel(/Disable live/).check();
    for (const button of await cell(root, "Live").locator("button").all()) await expect(button).toBeDisabled();
    await expect(cell(root, "Live").locator("small")).toHaveText(["Disabled", "Disabled", "Disabled"]);
  });
}

test("sliders update each phase independently across components and leave the palette fixed", async ({ page }) => {
  const root = await openStory(page, "menu--state-layers", "mmt");
  const hover = root.getByRole("slider", { name: "Hover opacity" });
  const press = root.getByRole("slider", { name: "Pressed opacity" });
  await expect(pair(cell(root, "Pressed"), "Check")).toHaveText(["Check 3.40:1", "Check 3.24:1", "Check 3.23:1"]);
  await root.getByLabel("Brand").selectOption("mybiz");
  const palette = root.locator('[data-recipe="palette"] small');
  const before = await palette.allTextContents();
  const hoverBefore = await cell(root, "Hover").locator("small").allTextContents();
  await expect(pair(cell(root, "Pressed"), "Check")).toHaveText(["Check 3.50:1", "Check ↓ 2.72:1", "Check 3.24:1"]);
  const thumb = (await press.boundingBox())!;
  await page.mouse.move(thumb.x + thumb.width / 2, thumb.y + thumb.height / 2);
  await page.mouse.down();
  await page.mouse.move(thumb.x + 100, thumb.y + thumb.height / 2, { steps: 4 });
  await expect(pair(cell(root, "Pressed"), "Check").last()).not.toHaveText("Check 3.24:1");
  await expect(cell(root, "Hover").locator("small")).toHaveText(hoverBefore);
  await page.mouse.up();
  await hover.press("Home");
  await expect(pair(cell(root, "Hover"), "Check").last()).toHaveText("Check 3.36:1");
  await expect(palette).toHaveText(before);
  await root.getByLabel("Menu item").selectOption("destructive");
  await root.getByRole("button", { name: "Reset opacities" }).click();
  await expect(hover).toHaveAttribute("aria-valuetext", "8%");
  await expect(press).toHaveAttribute("aria-valuetext", "10%");
  await expect(pair(cell(root, "Pressed"), "Label").last()).toHaveText("Label 6.17:1");
  for (const sample of await cell(root, "Pressed").all()) await checkPaint(sample, "Label", "Icon");
  await press.press("End");
  await root.getByRole("radio", { name: "List" }).click();
  await root.getByLabel("Grouped").check();
  await root.getByLabel("Density").selectOption("compact");
  await expect(pair(cell(root, "Pressed"), "Detail").last()).toHaveText("Detail ↓ 1.00:1");
  await expect(cell(root, "Default").last()).toContainText("#FFFFFF");
});

test("either live tab can take the layer and change the shared selection", async ({ page }) => {
  const root = await openStory(page, "tabs--state-layers", "mmt");
  await expect(pair(cell(root, "Pressed"), "Flights")).toHaveText(["Flights 3.73:1", "Flights 3.54:1", "Flights 3.53:1"]);
  const live = cell(root, "Live").last();
  const trains = live.getByRole("tab", { name: "Trains" });
  await trains.click();
  await expect(root.getByLabel("Flights selected")).not.toBeChecked();
  await checkPaint(live, "Trains", "Line", 1);
  await expect(cell(root, "Hover").locator('[aria-selected="true"]')).toHaveText(["Trains", "Trains", "Trains"]);
  await root.getByLabel("Tab type").selectOption("secondary");
  await expect(root.locator("tbody svg")).toHaveCount(0);
  await root.getByLabel("Brand").selectOption("mybiz");
  await root.getByLabel("Flights selected").check();
  await expect(pair(cell(root, "Pressed"), "Line")).toHaveText(["Line ↓ 2.67:1", "Line ↓ 2.97:1", "Line 3.54:1"]);
  for (const sample of await cell(root, "Pressed").all()) await checkPaint(sample, "Flights", "Line");
  await page.setViewportSize({ width: 375, height: 812 });
  await root.getByRole("combobox", { name: "Component" }).selectOption("Menu");
  await root.getByLabel("Menu item").selectOption("standard");
  await expect(root.getByRole("heading")).toHaveText("Menu state layers");
  expect(await root.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test("the comparison uses the wide canvas and keeps controls reachable as states wrap", async ({ page }) => {
  const root = await openStory(page, "tabs--state-layers", "mmt");
  const table = root.getByRole("table");
  const row = root.locator("tbody tr").first();
  const samples = row.locator("td");
  const columns = () => samples.evaluateAll(cells => new Set(cells.map(td => td.getBoundingClientRect().left)).size);
  expect((await table.boundingBox())!.width).toBeGreaterThan(1100);
  expect(await columns()).toBe(4);

  await page.setViewportSize({ width: 768, height: 820 });
  expect(await columns()).toBe(2);
  const live = cell(root, "Live").last().getByRole("tab", { name: "Trains" });
  await live.scrollIntoViewIfNeeded();
  await expect(root.getByRole("slider", { name: "Pressed opacity" })).toBeInViewport({ ratio: 1 });
  await live.click();
  await expect(live).toHaveAttribute("aria-selected", "true");

  await page.setViewportSize({ width: 320, height: 800 });
  expect(await columns()).toBe(1);
  expect(await root.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  // ResizeObserver repositions the selected tab indicator after the columns reflow.
  await expect.poll(() => root.locator('td, small, [role="tablist"]').evaluateAll(items =>
    items.filter(item => item.scrollWidth > item.clientWidth + 1)
      .map(item => [item.getAttribute("role") ?? item.tagName, item.scrollWidth, item.clientWidth])
  )).toEqual([]);
});
