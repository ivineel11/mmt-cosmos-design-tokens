import { expect, test, type Locator } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import { openStory } from "./openStory";

async function checkBubble(thumb: Locator, caret = true) {
  const bubble = thumb.locator("+ [data-caret]");
  await expect(bubble).toBeVisible();
  const offsets = await bubble.evaluate((node) => {
    const box = node.getBoundingClientRect();
    const row = node.parentElement!.parentElement!.getBoundingClientRect();
    const thumbBox = node.previousElementSibling!.getBoundingClientRect();
    const center = thumbBox.left + thumbBox.width / 2;
    const arrow = getComputedStyle(node, "::after");
    return {
      left: box.left - row.left,
      right: row.right - box.right,
      offset: box.left - Math.max(row.left, Math.min(center - box.width / 2, row.right - box.width)),
      caret: arrow.content === "none" ? null : box.left + parseFloat(arrow.left) - center,
    };
  });
  expect(offsets.left).toBeGreaterThanOrEqual(-0.1);
  expect(offsets.right).toBeGreaterThanOrEqual(-0.1);
  expect(offsets.offset).toBeCloseTo(0, 1);
  if (caret) expect(offsets.caret).toBeCloseTo(0, 1);
  else expect(offsets.caret).toBeNull();
}

for (const brand of Object.keys(brands)) {
  test(`${brand} · segment icons yield to labels and return when the group grows`, async ({ page }) => {
    const root = await openStory(page, "segmented-control--availability", brand);
    const group = root.getByRole("radiogroup");
    for (const width of [480, 343, 480]) {
      await group.evaluate((el, width) => { el.style.width = `${width}px`; }, width);
      await expect(group.locator("svg:visible")).toHaveCount(width === 343 ? 0 : 4);
      const clipped = await group.getByRole("radio").evaluateAll(buttons =>
        buttons.some(button => button.lastElementChild!.scrollWidth > button.lastElementChild!.clientWidth));
      expect(clipped).toBe(false);
      await expect(group.getByRole("radio", { name: "Hotels" })).toBeChecked();
    }
  });

  test(`${brand} · the price bubble stays on the track and points to the thumb`, async ({ page }) => {
    const root = await openStory(page, "slider--budget", brand);
    const thumb = root.getByRole("slider");
    for (const width of [343, 480]) {
      await root.getByRole("group").evaluate((el, width) => { el.style.width = `${width}px`; }, width);
      for (const key of ["Home", "ArrowRight", "End", "ArrowLeft"]) {
        await thumb.press(key);
        await checkBubble(thumb);
      }
    }
  });
}

test("small segments remeasure when a new brand font loads at the same width", async ({ page }) => {
  const root = await openStory(page, "segmented-control--availability", "mmt", "size:small");
  const group = root.getByRole("radiogroup");
  await group.evaluate(el => { el.style.width = "343px"; });
  await expect(group.locator("svg:visible")).toHaveCount(4);
  await page.evaluate(async () => {
    document.documentElement.dataset.brand = "goibibo";
    await document.fonts.load("600 12px Rubik");
  });
  await expect(group.locator("svg:visible")).toHaveCount(0);
  await page.evaluate(() => { document.documentElement.dataset.brand = "mmt"; });
  await expect(group.locator("svg:visible")).toHaveCount(4);
});

test("uncontrolled segments recover from disabled, removed and empty choices", async ({ page }) => {
  const root = await openStory(page, "segmented-control--availability", "mmt");
  const availability = root.getByRole("combobox");
  const enabledStops = root.locator('[role="radio"]:enabled[tabindex="0"]');
  await availability.selectOption("limited");
  await expect(enabledStops).toHaveText("Flights");
  await availability.press("Tab");
  await expect(enabledStops).toBeFocused();
  await enabledStops.press("ArrowRight");
  await expect(enabledStops).toHaveText("Trains");
  await availability.selectOption("all");
  await root.getByRole("radio", { name: "Hotels" }).click();
  await availability.selectOption("removed");
  await expect(enabledStops).toBeChecked();
  for (const state of ["none", "loading", "all"]) {
    await availability.selectOption(state);
    await expect(enabledStops).toHaveCount(state === "all" ? 1 : 0);
  }
  await expect(enabledStops).toBeChecked();
});

test("controlled segments retain the supplied choice and expose an enabled tab stop", async ({ page }) => {
  const root = await openStory(page, "segmented-control--availability", "mmt", "value:hotels");
  const availability = root.getByRole("combobox");
  await availability.selectOption("limited");
  await expect(root.getByRole("radio", { name: "Hotels" })).toBeChecked();
  await availability.press("Tab");
  await expect(root.getByRole("radio", { name: "Flights" })).toBeFocused();
  await availability.selectOption("removed");
  await expect(root.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect(root.locator('[role="radio"]:enabled[tabindex="0"]')).toHaveCount(1);
});

test("a partial step reaches max and returns to the preceding grid stop", async ({ page }) => {
  const root = await openStory(page, "slider--playground", "mmt", "step:60;showTicks:true;size:small;tooltipCaret:false");
  const thumb = root.getByRole("slider");
  await thumb.press("End");
  await expect(thumb).toHaveAttribute("aria-valuenow", "100");
  await checkBubble(thumb, false);
  await thumb.press("ArrowLeft");
  await expect(thumb).toHaveAttribute("aria-valuenow", "60");
  await checkBubble(thumb, false);
  await thumb.press("ArrowRight");
  await expect(thumb).toHaveAttribute("aria-valuetext", "100");
});

test("fractional steps stay precise in both the value and its announcement", async ({ page }) => {
  const root = await openStory(page, "slider--examples", "mmt");
  const thumb = root.getByRole("slider", { name: "Distance from centre" });
  await thumb.press("Home");
  await thumb.press("ArrowRight");
  await thumb.press("ArrowRight");
  await expect(thumb).toHaveAttribute("aria-valuenow", "0.2");
  await thumb.press("ArrowRight");
  await expect(thumb).toHaveAttribute("aria-valuenow", "0.3");
  await expect(thumb).toHaveAttribute("aria-valuetext", "0.3 km");
});

test("range endpoints respect the other thumb and keep their bubbles inside", async ({ page }) => {
  const root = await openStory(page, "slider--examples", "goibibo");
  const group = root.getByRole("group", { name: "Price per night" });
  const lower = group.getByRole("slider").first();
  const upper = group.getByRole("slider").last();
  await lower.press("Home");
  await checkBubble(lower);
  await upper.press("End");
  await checkBubble(upper);
  await lower.press("End");
  await expect(lower).toHaveAttribute("aria-valuenow", "19500");
  await lower.press("Home");
  await upper.press("Home");
  await expect(upper).toHaveAttribute("aria-valuenow", "1000");
});

test("cancelled drags restore the preview, vertical scroll leaves it alone and a tap applies", async ({ page }) => {
  const root = await openStory(page, "slider--budget", "mmt");
  const thumb = root.getByRole("slider");
  const box = (await thumb.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 80, y);
  await expect(thumb).not.toHaveAttribute("aria-valuenow", "63000");
  await checkBubble(thumb);
  await thumb.dispatchEvent("pointercancel", { pointerId: 1, pointerType: "mouse" });
  await page.mouse.up();
  await expect(thumb).toHaveAttribute("aria-valuenow", "63000");
  await expect(root.getByRole("status")).toContainText("₹63,000");
  await page.mouse.move(x - 80, y);
  await page.mouse.down();
  await page.mouse.move(x - 80, y + 30);
  await page.mouse.up();
  await expect(thumb).toHaveAttribute("aria-valuenow", "63000");
  await page.mouse.click(x + 80, y);
  await expect(root.getByRole("status")).not.toContainText("₹63,000");
});
