import { expect, test, type Locator } from "@playwright/test";
import { contrast, formatRatio } from "../../scripts/lib/color.mjs";
import { openStory } from "./openStory";

const cell = (root: Locator, state: string) => root.locator(`td[data-state="${state}"]`);
const ratio = (root: Locator, label: string) => root.locator(`[data-pair="${label}"]`);

// Read actual rendered colors independently of the Storybook paint functions.
async function verifyPaint(target: Locator, label: string) {
  const { fg, bg, icon } = await target.evaluate((td, label) => {
    const hex = (value: string) => "#" + value.match(/\d+/g)!.map(n => Number(n).toString(16).padStart(2, "0")).join("").toUpperCase();
    const buttons = td.querySelectorAll("button");
    const selected = td.querySelector('[data-selected="true"]');
    const button = label === "Label" ? td.querySelector(`button[data-active="${!!selected}"]`)!
      : label === "Close" ? buttons[buttons.length - 1] : label === "Primary" ? buttons[1] : buttons[0];
    const fill = selected ? td.querySelector('[role="radiogroup"] > span')! : button;
    const style = selected && fill.parentElement?.getAttribute("data-style");
    const layer = style === "brand" ? "::before" : style === "tinted" ? "::after" : undefined;
    const svg = button.querySelector("svg");
    return {
      fg: hex(getComputedStyle(button).color), bg: hex(getComputedStyle(fill, layer).backgroundColor),
      icon: svg ? hex(getComputedStyle(svg).color) : undefined,
    };
  }, label);
  await expect(target.locator("bdi")).toContainText(bg);
  await expect(ratio(target, label)).toContainText(formatRatio(contrast(fg, bg)));
  if (label === "Label" && icon) await expect(ratio(target, "Icon")).toContainText(formatRatio(contrast(icon, bg)));
}

for (const example of [
  { story: "snackbar", picker: "Snackbar tone", tones: ["inverse", "neutral", "info", "success", "caution", "danger"],
    actions: { Action: "Retry", Close: "Dismiss notification" } },
  { story: "tooltip", picker: "Tooltip surface", tones: ["light", "dark", "info"],
    actions: { Primary: "Track", Secondary: "Skip", Close: "Close" } },
]) {
  test(example.story + " actions match each fixed sample and stay open", async ({ page }) => {
    const root = await openStory(page, example.story + "--state-layers", "goibibo");
    await expect(root.getByRole("rowheader")).toHaveText(["MakeMyTrip", "myBiz", "Goibibo"]);
    await expect(root.getByRole("slider", { name: "Hover opacity" })).toHaveAttribute("aria-valuetext", "8%");
    await expect(root.getByRole("slider", { name: "Pressed opacity" })).toHaveAttribute("aria-valuetext", "10%");
    for (const [label, name] of Object.entries(example.actions)) {
      await root.getByLabel("Fixed control").selectOption(label);
      for (const tone of example.tones) {
        await root.getByLabel(example.picker).selectOption(tone);
        for (const sample of await cell(root, "Pressed").all()) await verifyPaint(sample, label);
      }
      for (const row of await root.locator("tbody tr").all()) {
        const live = cell(row, "Live");
        const button = live.getByRole("button", { name, exact: true });
        const check = async (phase: string) => {
          await expect(live).toHaveAttribute("data-phase", phase);
          await expect(live.locator("small")).toHaveText(await cell(row, phase).locator("small").allTextContents());
          await verifyPaint(live, label);
        };
        await button.hover();
        await check("Hover");
        await page.mouse.down();
        await check("Pressed");
        await page.mouse.up();
        await page.mouse.move(0, 0);
        await button.focus();
        await page.keyboard.down("Space");
        await check("Pressed");
        await page.keyboard.up("Space");
        await check("Default");
      }
    }
  });
}

test("the live target follows the pointer and opacity changes carry across Pilot 3", async ({ page }) => {
  const root = await openStory(page, "tooltip--state-layers", "mmt");
  const hover = root.getByRole("slider", { name: "Hover opacity" });
  const press = root.getByRole("slider", { name: "Pressed opacity" });
  const live = cell(root, "Live").first();
  await live.getByRole("button", { name: "Skip" }).hover();
  await expect(live).toHaveAttribute("data-target", "Secondary");
  await verifyPaint(live, "Secondary");
  await live.getByRole("button", { name: "Skip" }).click();
  await live.getByRole("button", { name: "Track" }).hover();
  await page.mouse.down();
  await expect(live).toHaveAttribute("data-phase", "Pressed");
  await verifyPaint(live, "Primary");
  await page.mouse.up();
  await expect(cell(root, "Pressed").first()).toHaveAttribute("data-target", "Primary");
  // Switching brands replaces the rows. Keep the pointer off the new Live sample.
  await page.mouse.move(0, 0);
  await expect(live).toHaveAttribute("data-phase", "Default");
  await root.getByLabel("Brand").selectOption("mybiz");
  const palette = root.locator('[data-recipe="palette"] small');
  const before = await palette.allTextContents();
  const fixedPress = await cell(root, "Pressed").locator("small").allTextContents();
  await hover.press("Home");
  await expect(cell(root, "Pressed").locator("small")).toHaveText(fixedPress);
  await expect(ratio(cell(root, "Hover").last(), "Primary")).toHaveText("Primary 3.36:1");
  await press.press("End");
  await expect(palette).toHaveText(before);
  await expect(ratio(cell(root, "Pressed").nth(1), "Primary")).toHaveText("Primary ↓ 1.00:1");
  await root.getByRole("radio", { name: "Snackbar" }).click();
  await expect(ratio(cell(root, "Pressed").nth(1), "Action")).toHaveText("Action ↓ 1.00:1");
  await root.getByRole("button", { name: "Reset opacities" }).click();
  await expect(ratio(cell(root, "Pressed").last(), "Action")).toHaveText("Action 3.54:1");
  await expect(hover).toHaveAttribute("aria-valuetext", "8%");
  await expect(press).toHaveAttribute("aria-valuetext", "10%");
});

test("the press-only comparison measures the selected thumb and the unselected track independently", async ({ page }) => {
  const root = await openStory(page, "segmented-control--state-layers", "mybiz");
  await expect(root.getByRole("slider")).toHaveCount(1);
  const live = cell(root, "Live").last();
  const flights = live.getByRole("radio", { name: "Flights" });
  const trains = live.getByRole("radio", { name: "Trains" });
  for (const thumb of ["neutral", "brand", "tinted"]) {
    await root.getByLabel("Thumb style").selectOption(thumb);
    for (const sample of await root.locator('td[data-phase="Pressed"]').all()) await verifyPaint(sample, "Label");
    await flights.hover();
    await expect(live).toHaveAttribute("data-phase", "Default");
    await page.mouse.down();
    await expect(live.locator("small")).toHaveText(await cell(root, "Selected press").last().locator("small").allTextContents());
    await verifyPaint(live, "Label");
    await page.mouse.up();
    await trains.hover();
    await page.mouse.down();
    await expect(live.locator("small")).toHaveText(await cell(root, "Unselected press").last().locator("small").allTextContents());
    await verifyPaint(live, "Label");
    await page.mouse.up();
    await expect(trains).toHaveAttribute("aria-checked", "true");
    await trains.press("ArrowLeft");
    await expect(flights).toHaveAttribute("aria-checked", "true");
  }
  await root.getByLabel("Shape").selectOption("pill");
  await root.getByLabel("Size").selectOption("small");
  await flights.dragTo(trains);
  for (const row of await cell(root, "Live").all())
    await expect(row.getByRole("radio", { name: "Trains" })).toHaveAttribute("aria-checked", "true");
  await root.getByRole("slider").press("Home");
  await expect(cell(root, "Unselected press").last()).toContainText("#F5F5F5");
  await expect(cell(root, "Selected press").last()).toContainText("#FFF7EC");
});

test("Pilot 3 wraps without clipping point values, labels or controls", async ({ page }) => {
  const root = await openStory(page, "snackbar--state-layers", "goibibo");
  for (const width of [320, 768, 960]) {
    await page.setViewportSize({ width, height: 840 });
    for (const name of ["Snackbar", "Tooltip", "Segmented Control"]) {
      await root.getByRole("combobox", { name: "Component" }).selectOption(name);
      await expect(root.getByRole("heading")).toHaveText(name + " state layers");
      expect(await root.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      expect(await root.locator('td, small, [role="radio"] > span').evaluateAll(nodes =>
        nodes.every(el => el.scrollWidth <= el.clientWidth + 1)
      )).toBe(true);
    }
  }
});
