import { expect, test, type Locator } from "@playwright/test";
import { contrast, formatRatio } from "../../scripts/lib/color.mjs";
import { openStory } from "./openStory";

const cell = (root: Locator, state: string) => root.locator(`td[data-state="${state}"]`);
const slider = (root: Locator, state: string) => root.getByRole("slider", { name: state + " opacity" });

// Read the painted layers independently of the swatch and ratio tooltips.
async function verify(target: Locator, index = 0) {
  const { halo, pairs, mask } = await target.locator("[data-selection]").nth(index).evaluate(option => {
    const hex = (rgb: string) => "#" + rgb.match(/\d+/g)!.slice(0, 3).map(n =>
      Number(n).toString(16).padStart(2, "0")).join("").toUpperCase();
    const control = option.querySelector("input + span")!;
    const shape = getComputedStyle(control, "::after");
    const plate = hex(getComputedStyle(control, "::before").backgroundColor);
    const glyph = hex(shape.backgroundColor);
    const layer = getComputedStyle(option.querySelector("label")!, "::before");
    const halo = hex(layer.backgroundColor);
    const pairs: Record<string, string[]> = { Glyph: [glyph, halo] };
    const mark = { Checked: "Tick", Indeterminate: "Dash", Selected: "Dot" }[option.getAttribute("data-selection")!];
    if (mark) pairs[mark] = [glyph, plate];
    if (layer.boxShadow !== "none") {
      pairs.Focus = [hex(layer.boxShadow), hex(getComputedStyle(option.closest("table")!.parentElement!).backgroundColor)];
    }
    return { halo, pairs, mask: shape.maskImage };
  });
  expect(mask).toContain("svg");
  await expect(target.locator("bdi")).toContainText(halo);
  await expect(target.locator("[data-pair]")).toHaveCount(Object.keys(pairs).length);
  for (const [label, [fg, bg]] of Object.entries(pairs)) {
    const ratio = contrast(fg, bg);
    const value = target.locator(`[data-pair="${label}"] [data-low]`);
    await expect(value).toContainText(formatRatio(ratio));
    await expect(value).toHaveAttribute("data-low", String(ratio < 3));
  }
}

test("the Material choice previews match Figma across brands", async ({ page }) => {
  for (const kind of ["checkbox", "radio"]) {
    const root = await openStory(page, kind + "--state-layers", "goibibo");
    await expect(root.getByRole("rowheader")).toHaveText(["MakeMyTrip", "myBiz", "Goibibo"]);
    for (const [state, ratios] of [
      ["Default", ["3.52:1", "3.36:1", "3.34:1"]],
      ["Hover", ["3.67:1", "3.51:1", "3.51:1"]],
      ["Pressed", ["3.73:1", "3.54:1", "3.53:1"]],
      ["Focus", ["3.73:1", "3.54:1", "3.53:1"]],
    ] as const) {
      await expect(cell(root, state).locator('[data-pair="Glyph"] [data-low]')).toHaveText([...ratios]);
      for (const td of await cell(root, state).all()) await verify(td);
    }
    await expect(cell(root, "Focus").locator('[data-pair="Focus"] [data-low]')).toHaveText(Array(3).fill("3.52:1"));
    for (const [size, slot, halo] of [["small", 20, 28], ["medium", 24, 32], ["large", 32, 40]] as const) {
      await root.getByLabel("Size").selectOption(size);
      const geometry = await cell(root, "Focus").first().locator("[data-selection]").evaluate(option => {
        const layer = getComputedStyle(option.querySelector("label")!, "::before");
        const control = option.querySelector("input + span")!.getBoundingClientRect();
        const label = option.querySelector("label > span:last-child")!.getBoundingClientRect();
        return [control.width, parseFloat(layer.width), label.left - control.right, layer.boxShadow];
      });
      expect(geometry).toEqual([slot, halo, 8, expect.stringContaining("2px")]);
    }
  }
});

test("live mixed checkbox, pointer press, keyboard focus, errors and disabled", async ({ page }) => {
  const root = await openStory(page, "checkbox--state-layers", "mmt");
  const live = cell(root, "Live").first();
  const input = live.getByRole("checkbox");
  await root.getByLabel("Selection").selectOption("Indeterminate");
  await expect(input).toHaveJSProperty("indeterminate", true);
  await input.hover();
  await expect(live).toHaveAttribute("data-phase", "Hover");
  await verify(live);
  await page.mouse.down();
  await expect(live).toHaveAttribute("data-phase", "Pressed");
  await verify(live);
  await page.mouse.up();
  await expect(root.locator("td input:checked")).toHaveCount(15);
  await page.mouse.move(0, 0);
  await root.getByRole("button", { name: "Reset opacities" }).press("Tab");
  await expect(input).toBeFocused();
  await expect(live).toHaveAttribute("data-phase", "Focus");
  await page.keyboard.down("Space");
  await expect(live).toHaveAttribute("data-phase", "Pressed");
  await verify(live);
  await page.keyboard.up("Space");
  await expect(live).toHaveAttribute("data-phase", "Focus");
  await expect(root.locator("td input:checked")).toHaveCount(0);
  await root.getByLabel("Appearance").selectOption("Error");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(cell(root, "Focus").first()).toContainText("Focus 6.42:1");
  await root.getByLabel("Appearance").selectOption("Disabled");
  await input.hover();
  await expect(input).toBeDisabled();
  await expect(root.locator("[data-ring=true]")).toHaveCount(0);
  await expect(root.locator('td[data-phase="Disabled"]')).toHaveCount(15);
});

test("native radio groups support arrows, exclusive selection and per-option measurements", async ({ page }) => {
  const root = await openStory(page, "radio--state-layers", "mmt");
  const live = cell(root, "Live").first();
  const [window, aisle] = await live.getByRole("radio").all();
  await root.getByRole("button", { name: "Reset opacities" }).press("Tab");
  await expect(window).toBeFocused();
  await verify(live);
  await window.press("ArrowRight");
  await expect(aisle).toBeFocused();
  await expect(root.locator('input[value="Aisle"]:checked')).toHaveCount(3);
  await expect(root.locator('input[value="Window"]:checked')).toHaveCount(0);
  await verify(live, 1);
  await aisle.click();
  await expect(aisle).toBeChecked();
  await window.click();
  await expect(root.locator('input[value="Window"]:checked')).toHaveCount(15);
  await expect(aisle).not.toBeChecked();
});

test("opacity sliders tune only their own phase and preserve the Figma reference", async ({ page }) => {
  const root = await openStory(page, "checkbox--state-layers", "mmt");
  await root.getByLabel("Brand").selectOption("mybiz");
  const reference = root.locator('[data-recipe="palette"] small');
  const original = await reference.allTextContents();
  await expect(cell(root, "Pressed").nth(1)).toContainText("↓ 2.97:1");
  await slider(root, "Hover").press("End");
  await slider(root, "Focus").press("Home");
  await expect(cell(root, "Focus").last()).toContainText("#FFFFFF");
  await expect(cell(root, "Focus").last()).toContainText("Focus 3.52:1");
  await expect(cell(root, "Hover").nth(1)).toContainText("↓ 1.00:1");
  await expect(cell(root, "Pressed").last()).toContainText("3.54:1");
  await slider(root, "Pressed").press("ArrowRight");
  await expect(reference).toHaveText(original);
  await root.getByRole("radio", { name: "Radio button" }).click();
  await expect(slider(root, "Pressed")).toHaveAttribute("aria-valuetext", "11%");
  await verify(cell(root, "Pressed").last());
  await root.getByRole("button", { name: "Reset opacities" }).click();
  for (const label of ["Hover", "Pressed", "Focus"])
    await expect(slider(root, label)).toHaveAttribute("aria-valuetext", label === "Hover" ? "8%" : "10%");
});

test("no clipping in either choice preview at mobile and tablet widths", async ({ page }) => {
  for (const kind of ["radio", "checkbox"]) {
    const root = await openStory(page, kind + "--state-layers", "mybiz");
    await root.getByLabel("Size").selectOption("large");
    await root.getByLabel("Text", { exact: true }).selectOption("With description");
    for (const width of [320, 420, 600, 768, 900, 960, 1024, 1100, 1280]) {
      await page.setViewportSize({ width, height: 850 });
      if (width >= 1024) {
        const tops = await root.locator("tbody tr").first().locator("td").evaluateAll(cells =>
          cells.map(td => td.getBoundingClientRect().top));
        expect(new Set(tops).size).toBe(1);
      }
      expect(await root.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      expect(await root.locator('td, small, [role="group"], label').evaluateAll(nodes =>
        nodes.filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.textContent?.slice(0, 55))
      ), kind + " at " + width).toEqual([]);
    }
  }
});
