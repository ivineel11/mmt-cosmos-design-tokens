import { expect, test, type Page } from "@playwright/test";

const route = "/cosmos/motion-lab";
async function open(page: Page) {
  await page.goto(route);
  await expect(page.getByRole("slider", { name: "Press depth" })).toBeVisible();
}
test("compare two editable versions, tune DialKit, and move a preset to a fresh browser", async ({
  page,
  browser,
}) => {
  await open(page);
  await expect(page.getByRole("button", { name: "Show flights" })).toHaveCount(2);
  await page.getByLabel("Brand", { exact: true }).selectOption("goibibo");
  await page.getByText("Add version").click();
  await page.getByLabel("Version name").fill("Faster");
  await page.getByLabel("Version name").press("Enter");
  const slider = page.getByRole("slider", { name: "Press depth" });
  await slider.press("ArrowRight");
  await expect(slider).toHaveAttribute("aria-valuenow", "2.6");
  await page.getByLabel("Easing", { exact: true }).selectOption("Quick settle");
  await page.getByRole("button", { name: "Save preset" }).click();
  await page.getByLabel("Preset name").fill("Flight search");
  await page.getByRole("dialog").getByText("Save preset").last().click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Show flights" })).toHaveCount(3);
  await expect(page.getByTitle("Flight search", { exact: true })).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByLabel("Export JSON").click();
  const file = await (await download).path();
  const other = await browser.newPage();
  try {
    await other.goto(page.url());
    await expect(other.getByRole("slider", { name: "Press depth" })).toBeVisible();
    await other.locator('input[type="file"]').setInputFiles(file);
    await expect(other.getByLabel("Version name")).toHaveValue("Faster");
    await expect(other.getByLabel("Brand", { exact: true })).toHaveValue("goibibo");
    await expect(other.getByRole("slider", { name: "Press depth" })).toHaveAttribute(
      "aria-valuenow",
      "2.6",
    );
    await expect(other.getByRole("button", { name: "Show flights" })).toHaveCount(3);
  } finally {
    await other.close();
  }
});

test("a damaged preset does not erase other presets or drafts on reload", async ({ page }) => {
  await open(page);
  await page.getByLabel("Brand", { exact: true }).selectOption("goibibo");
  await page.getByRole("button", { name: "Save preset" }).click();
  await page.getByLabel("Preset name").fill("Flight search");
  await page.getByLabel("Preset name").press("Enter");
  const preset = page.getByTitle("Flight search", { exact: true });
  await expect(preset).toBeVisible();
  await page.evaluate(() => {
    const key = "cosmos.motion-lab.v1";
    const data = JSON.parse(localStorage.getItem(key)!);
    data.saved.unshift({ ...data.saved[0], name: "Damaged", selected: 42 });
    localStorage.setItem(key, JSON.stringify(data));
  });

  await page.reload();
  await expect(preset).toBeVisible();
  await expect(page.getByTitle("Damaged", { exact: true })).toHaveCount(0);
  await expect(page.getByLabel("Brand", { exact: true })).toHaveValue("goibibo");
  await page.getByLabel("Brand", { exact: true }).selectOption("mybiz");
  await page.reload();
  await expect(page.getByLabel("Brand", { exact: true })).toHaveValue("mybiz");
  await preset.click();
  await expect(page.getByLabel("Brand", { exact: true })).toHaveValue("goibibo");
});

test("a damaged current record and draft leave the other drafts intact", async ({ page }) => {
  await open(page);
  await page.getByLabel("Version name").fill("Fast press");
  await page.getByLabel("Version name").press("Enter");
  await page.getByRole("button", { name: "Switch", exact: true }).click();
  await expect(page.getByRole("switch").first()).toBeVisible();
  const original = await page.evaluate(() => {
    const key = "cosmos.motion-lab.v1";
    const data = JSON.parse(localStorage.getItem(key)!);
    data.current.selected = 42;
    data.work.unshift(null);
    const damaged = JSON.stringify(data);
    localStorage.setItem(key, damaged);
    return damaged;
  });
  await page.reload();
  await expect(page.getByLabel("Version name")).toHaveValue("Fast press");
  expect(await page.evaluate(() => localStorage.getItem("cosmos.motion-lab.v1"))).toBe(original);
});

test("blocked storage warns before the first save", async ({ page }) => {
  await page.addInitScript(() => {
    const get = Storage.prototype.getItem;
    Storage.prototype.getItem = function (key) {
      if (key === "cosmos.motion-lab.v1") throw new DOMException("Blocked", "SecurityError");
      return get.call(this, key);
    };
  });
  await open(page);
  await page.getByRole("button", { name: "Save preset" }).click();
  await expect(page.getByRole("dialog")).toContainText("Only available until you leave");
});

test("repeated saves keep a full confirmation interval", async ({ page }) => {
  await open(page);
  const save = page.getByRole("button", { name: "Save preset" });
  const dialog = page.getByRole("dialog");
  const notice = page.getByText("Preset saved");
  await page.clock.install();
  await save.click();
  await expect(dialog).toHaveCSS("transition-property", "opacity, transform");
  await dialog.getByRole("button", { name: "Save preset" }).click();
  await expect(notice).toBeVisible();
  await page.clock.fastForward(2200);
  await save.press("Enter");
  await expect(dialog).toHaveCSS("transition-duration", "0s");
  await page.getByLabel("Preset name").press("Enter");
  await page.clock.fastForward(1300);
  await expect(notice).toBeVisible();
  await page.clock.fastForward(2100);
  await expect(notice).toBeHidden();
});

test("scrubbing and slow replay leave the actual controls responsive", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Switch", exact: true }).click();
  await page.getByLabel("Replay scenario").selectOption("early");
  await page.getByLabel("Playback speed").selectOption("0.1");
  await page.getByLabel("Play comparison").click();
  await page.getByLabel("Pause").click();
  const timeline = page.getByRole("slider", { name: "Timeline" });
  await timeline.fill("95");
  await expect(page.locator(".ml-example").first()).toHaveAttribute("data-replay", "true");
  const toggle = page.getByRole("switch").last();
  await toggle.press("Tab");
  await expect(timeline).toHaveValue("95");
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await expect(page.getByRole("switch").first()).toBeChecked();
  await toggle.click();
  await expect(toggle).toBeChecked();
  await expect(timeline).toHaveValue("0");
  await page.getByRole("button", { name: "Segmented control", exact: true }).click();
  await page.getByLabel("Replay scenario").selectOption("drag");
  await page.getByRole("radio", { name: "One way" }).last().press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Round trip" }).last()).toBeChecked();
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  const trigger = page.getByRole("button", { name: "Sort by" }).last();
  await timeline.fill("270");
  const replay = page.locator(".ml-ghost").last();
  await expect(replay).toHaveAttribute("inert", "");
  await expect(replay).toHaveCSS("transform-origin", "0px 0px");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await trigger.click();
  await expect(page.locator("[data-cosmos-menu][data-motion-lab]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(page.getByRole("menu")).toHaveCount(0);
});

test("a reduced-motion phone keeps the reference, versions and inspector accessible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await expect(page.getByLabel("Reduced motion")).toBeChecked();
  for (const name of ["Button", "Switch", "Segmented control", "Menu"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await page.getByText("Add version").click();
    await expect(page.locator(".ml-lane")).toHaveCount(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await expect(
      page
        .locator(".ml-example")
        .last()
        .evaluate((el) => getComputedStyle(el).getPropertyValue("--ml-in")),
    ).resolves.toBe("0ms");
  }
  await page.goto("/cosmos");
  await expect(page.locator(".ml-inspector,.dialkit-root")).toHaveCount(0);
});
