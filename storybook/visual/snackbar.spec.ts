import { expect, test } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import { openStory } from "./openStory";

for (const brand of Object.keys(brands)) {
  test(brand + " Snackbar rounds action widths without splitting a short stacked label", async ({ page }) => {
    const root = await openStory(page, "snackbar--playground", brand, "layout:stacked");
    const action = root.getByRole("button", { name: "Action" });
    await expect(action).toHaveCSS("height", "32px");
    await expect(root.locator("[data-layout]")).toHaveCSS("height", "84px");
    const long = await openStory(page, "snackbar--playground", brand, "layout:stacked;action.label:" + "A".repeat(90));
    const button = long.getByRole("button", { name: /^A{90}$/ });
    expect((await button.boundingBox())!.height).toBeGreaterThan(32);
    expect(await button.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
}

test("Undo stays available while either focus or hover remains, then restarts the full timer", async ({ page }) => {
  const root = await openStory(page, "snackbar--queue", "mmt");
  await page.clock.install();
  const remove = root.getByRole("button", { name: "Remove item" });
  const undo = root.getByRole("button", { name: "Undo" });
  await remove.click();
  await expect(remove).toBeFocused();
  await undo.hover();
  await undo.focus();
  await page.mouse.move(0, 0);
  await page.clock.fastForward(8000);
  await page.clock.runFor(300);
  await expect(undo).toBeFocused();
  await undo.hover();
  await remove.focus();
  await page.clock.fastForward(8000);
  await expect(undo).toBeVisible();
  await page.mouse.move(0, 0);
  await page.clock.fastForward(6000);
  await expect(undo).toBeVisible();
  await page.clock.fastForward(1500);
  await expect(undo).toHaveCount(0);
});

test("dismissal returns focus only when the user entered the snackbar", async ({ page }) => {
  const root = await openStory(page, "snackbar--queue", "mmt");
  const remove = root.getByRole("button", { name: "Remove item" });
  const undo = root.getByRole("button", { name: "Undo" });
  await remove.click();
  await undo.focus();
  await undo.press("Escape");
  await expect(undo).toHaveCount(0);
  await expect(remove).toBeFocused();
  await remove.click();
  await undo.click();
  await expect(undo).toHaveCount(0);
  await expect(remove).toBeFocused();
  const confirm = root.getByRole("button", { name: "Confirm booking" });
  await confirm.click();
  await root.getByRole("button", { name: "Dismiss notification" }).click();
  await expect(confirm).toBeFocused();
  await remove.click();
  await confirm.focus();
  await page.keyboard.press("Escape");
  await expect(undo).toHaveCount(0);
  await expect(confirm).toBeFocused();
});

test("a replacement dismisses once and gives a long message seven seconds", async ({ page }) => {
  const root = await openStory(page, "snackbar--queue", "mmt");
  await page.clock.install();
  await root.getByRole("button", { name: "Remove item" }).click();
  await root.getByRole("button", { name: "Replace with update" }).click();
  const message = root.getByText(/Your driver/);
  await expect(message).toBeVisible();
  await expect(root.getByText("Recent dismissals · replaced", { exact: true })).toBeVisible();
  await page.clock.fastForward(5500);
  await page.clock.runFor(300);
  await expect(message).toBeVisible();
  await page.clock.fastForward(1500);
  await expect(message).toHaveCount(0);
  await expect(root.getByText("Recent dismissals · replaced, timeout", { exact: true })).toBeVisible();
});

test("Retry keeps queued notices in order and dismisses each action once", async ({ page }) => {
  const root = await openStory(page, "snackbar--queue", "mmt");
  await root.getByRole("button", { name: "Fail payment" }).click();
  await root.getByRole("button", { name: "Remove item" }).click();
  await root.getByRole("button", { name: "Retry", exact: true }).click();
  await root.getByRole("button", { name: "Undo" }).click();
  await expect(root.getByRole("status")).toHaveText("Retrying payment…");
  await expect(root.getByText("Recent dismissals · action, action", { exact: true })).toBeVisible();
});

for (const brand of Object.keys(brands)) {
  test(`${brand} · Snackbar reflows without losing focus or squeezing the message`, async ({ page }) => {
    const root = await openStory(page, "snackbar--booking-change", brand);
    const bar = root.locator("[data-intent=success]");
    const action = bar.getByRole("button", { name: "View details" });
    const message = bar.getByText(/Your booking/);
    await action.focus();
    for (const width of [480, 343, 480]) {
      await bar.evaluate((node, w) => { node.style.width = w + "px"; }, width);
      await expect(bar).toHaveAttribute("data-layout", width === 343 ? "stacked" : "inline");
      await expect(action).toBeFocused();
      await expect(message).toHaveCSS("height", "40px");
      await expect(bar).toHaveCSS("height", width === 343 ? "100px" : "56px");
      const text = (await message.boundingBox())!;
      const button = (await action.boundingBox())!;
      expect(button.y > text.y + text.height).toBe(width === 343);
      expect(await bar.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    }
  });
}

test("only the active announcement occupies space on mobile and desktop", async ({ page }) => {
  const root = await openStory(page, "snackbar--queue", "goibibo");
  for (const [role, name] of [["status", "Remove item"], ["alert", "Fail payment"]] as const) {
    await root.getByRole("button", { name }).click();
    const region = root.getByRole(role);
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await expect.poll(() => region.evaluate(node => {
        const { x, width } = node.getBoundingClientRect();
        const host = node.parentElement!.getBoundingClientRect();
        return Math.abs(x + width / 2 - host.x - host.width / 2);
      })).toBeLessThan(0.1);
      if (width === 375) await expect(region).toHaveCSS("width", "343px");
    }
    await page.keyboard.press("Escape");
    await expect(region.getByRole("button")).toHaveCount(0);
  }
});
