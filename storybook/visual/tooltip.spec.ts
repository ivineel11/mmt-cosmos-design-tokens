import { expect, test, type Locator } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import { openStory } from "./openStory";

async function caretGeometry(bubble: Locator) {
  return bubble.evaluate(node => {
    const box = node.getBoundingClientRect();
    const arrow = node.querySelector('[aria-hidden="true"]')!.getBoundingClientRect();
    const x = arrow.left + arrow.width / 2;
    const y = arrow.top + arrow.height / 2;
    const horizontal = ["top", "bottom"].includes(node.dataset.side!);
    return {
      offset: horizontal ? x - box.left : y - box.top,
      length: horizontal ? box.width : box.height,
      x, y,
    };
  });
}

for (const brand of Object.keys(brands)) {
  test(`${brand} · Start and End stay ordered on all four Tooltip edges`, async ({ page }) => {
    const root = await openStory(page, "tooltip--side-and-caret", brand);
    for (const side of ["left", "right", "top", "bottom"]) {
      const row = root.locator(`[data-side="${side}"]`);
      for (const caret of ["start", "center", "end"]) {
        const { offset, length } = await caretGeometry(row.and(page.locator(`[data-caret="${caret}"]`)));
        const start = side === "left" || side === "right" ? 14 : 18;
        expect(offset).toBeCloseTo(caret === "start" ? start : caret === "end" ? length - start : length / 2, 1);
      }
      await expect(row.and(page.locator('[data-caret="none"]')).locator('[aria-hidden="true"]')).toBeHidden();
    }
  });

  test(`${brand} · floating Tooltip tracks the trigger on resize and scroll`, async ({ page }) => {
    const root = await openStory(page, "tooltip--placement", brand, "caret:end");
    const trigger = root.getByRole("button");
    await trigger.focus();
    const bubble = page.getByRole("tooltip");
    await expect(bubble).toBeVisible();
    const check = async () => {
      const box = (await trigger.boundingBox())!;
      await expect.poll(async () => {
        const { offset, x, y } = await caretGeometry(bubble);
        return Math.max(Math.abs(offset - 18), Math.abs(y - box.y - box.height / 2), Math.abs(x - box.x + 10));
      }).toBeLessThan(0.1);
    };
    await check();
    await page.setViewportSize({ width: 343, height: 640 });
    await check();
    await page.evaluate(() => { document.body.style.paddingBottom = "120vh"; window.scrollBy(0, 40); });
    await check();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(bubble).toBeHidden();
  });

  test(`${brand} · the action-only footer wraps only when necessary and keeps focus visible`, async ({ page }) => {
    const root = await openStory(page, "tooltip--long-actions", brand);
    const bubble = root.getByRole("dialog");
    for (const width of [1440, 343, 260]) {
      await page.setViewportSize({ width, height: 720 });
      const box = (await bubble.boundingBox())!;
      expect(box.width).toBeLessThanOrEqual(Math.min(320, width - 16));
      const secondary = (await bubble.getByRole("button", { name: "Continue without alerts" }).boundingBox())!;
      const primary = (await bubble.getByRole("button", { name: "Turn on price alerts" }).boundingBox())!;
      expect(box.x + box.width - primary.x - primary.width).toBeCloseTo(8, 1);
      if (width === 260) {
        expect(primary.y - secondary.y).toBeGreaterThanOrEqual(48);
      } else {
        expect(primary.y).toBe(secondary.y);
        expect(primary.x - secondary.x - secondary.width).toBeCloseTo(8, 1);
      }
      for (const button of await bubble.getByRole("button").all()) {
        await button.focus();
        await expect(button).toHaveCSS("outline-width", "2px");
        const b = (await button.boundingBox())!;
        expect(Math.min(b.x - box.x, b.y - box.y, box.x + box.width - b.x - b.width, box.y + box.height - b.y - b.height)).toBeGreaterThanOrEqual(4);
        // The 48 px hit area intentionally extends beyond Close. Measure its visible content.
        const content = (await button.locator(":scope > *").first().boundingBox())!;
        expect(content.x).toBeGreaterThanOrEqual(b.x);
        expect(content.x + content.width).toBeLessThanOrEqual(b.x + b.width);
      }
    }
  });

  test(`${brand} · a controlled tour keeps focus through Next and restores it on dismissal`, async ({ page }) => {
    const root = await openStory(page, "tooltip--examples", brand);
    const trigger = root.getByRole("button", { name: "Airlines" });
    const dialog = page.getByRole("dialog");
    await expect(root.getByRole("status")).toHaveCount(0);
    await trigger.press("Enter");
    await expect(dialog).toBeFocused();
    await expect(dialog).toHaveAccessibleName("New: Filter by airline");
    await expect(dialog).not.toContainText(/\d+ of \d+/);
    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("button", { name: "Skip" })).toBeFocused();
    await page.keyboard.press("Tab");
    for (const title of ["Sort your way", "Save a search"]) {
      await expect(dialog.getByRole("button", { name: "Next" })).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(dialog).toHaveAccessibleName(title);
      await expect(root.getByRole("status")).toContainText(title);
    }
    await expect(dialog.getByRole("button", { name: "Done" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(dialog).toBeHidden();
    await expect(root.getByRole("status")).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await trigger.click();
    await dialog.getByRole("button", { name: "Skip" }).click();
    await expect(trigger).toBeFocused();
    await trigger.press("Space");
    await expect(dialog).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await expect(dialog).toBeHidden();
  });
}

test("one Rich action stays at the trailing edge and omitting both removes the footer gap", async ({ page }) => {
  const root = await openStory(page, "tooltip--examples", "mybiz");
  const dialog = page.getByRole("dialog");
  await root.getByRole("button", { name: "About zero cancellation" }).click();
  const onlyAction = dialog.getByRole("button", { name: "Got it" });
  const frame = (await dialog.boundingBox())!;
  const action = (await onlyAction.boundingBox())!;
  expect(frame.x + frame.width - action.x - action.width).toBeCloseTo(8, 1);
  await onlyAction.click();
  await root.getByRole("button", { name: "Saved travellers" }).click();
  await expect(dialog.getByRole("button")).toHaveCount(1);
  await expect(dialog.getByRole("button", { name: "Close" })).toBeVisible();
  const message = (await dialog.getByText(/Pick a traveller/).boundingBox())!;
  const box = (await dialog.boundingBox())!;
  // The message has a 0.5 px optical shift within its 12 px bottom inset.
  expect(box.y + box.height - message.y - message.height).toBeCloseTo(11.5, 1);
});

test("a floating Tooltip mirrors a short edge and follows nested brand changes", async ({ page }) => {
  const root = await openStory(page, "tooltip--placement", "mmt", "side:top;caret:start;label:I");
  await root.getByRole("button").focus();
  const bubble = page.getByRole("tooltip");
  const delta = async () => {
    const { offset, length } = await caretGeometry(bubble);
    return offset - length / 2;
  };
  await expect.poll(delta).toBeCloseTo(-2, 1);
  await root.evaluate(async node => {
    // Switch just after layout so Rubik can replace the fallback between two
    // ResizeObserver deliveries. Both final fonts render "I" at the same width on Linux.
    await new Promise<void>(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
    node.setAttribute("dir", "rtl");
    node.dataset.brand = "goibibo";
  });
  await expect(bubble).toHaveCSS("font-family", /Rubik/);
  await page.evaluate(async () => { await document.fonts.ready; });
  await expect.poll(delta).toBeCloseTo(2, 1);
  await root.evaluate(node => {
    node.setAttribute("dir", "ltr");
    node.dataset.brand = "mybiz";
  });
  await expect(bubble).toHaveCSS("font-family", /Lato/);
  await expect.poll(delta).toBeCloseTo(-2, 1);
});

test("a Rich Tooltip uses a free edge on mobile and closes with its own control", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  const root = await openStory(page, "tooltip--examples", "goibibo");
  const trigger = root.getByRole("button", { name: "About zero cancellation" });
  await trigger.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeFocused();
  await expect(dialog).toHaveAttribute("data-side", /^(top|bottom)$/);
  const box = (await dialog.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(8);
  expect(box.x + box.width).toBeLessThanOrEqual(312);
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(trigger).toBeFocused();
  await expect(dialog).toBeHidden();
});
