import { expect, test, type Locator } from "@playwright/test";
import { contrast, formatRatio } from "../../scripts/lib/color.mjs";
import { openStory } from "./openStory";

const cell = (root: Locator, state: string) => root.locator(`td[data-state="${state}"]`);
const ratio = (root: Locator, label: string) => root.locator(`[data-pair="${label}"]`);

async function verify(target: Locator) {
  // Check actual styles (including the field's inset outline) independently
  // of the swatch and of the calculation that produced the measurements.
  const { swatch, pairs } = await target.evaluate(td => {
    const hex = (rgb: string) => "#" + rgb.match(/\d+/g)!.slice(0, 3).map(n =>
      Number(n).toString(16).padStart(2, "0")).join("").toUpperCase();
    const bg = (el: Element) => hex(getComputedStyle(el).backgroundColor);
    const fg = (el: Element) => hex(getComputedStyle(el).color);
    const pairs: Record<string, string[]> = {};
    const button = td.querySelector('[role="switch"]');
    const input = td.querySelector("input");
    let swatch;
    if (button) {
      swatch = bg(button);
      const thumb = bg(button.firstElementChild!);
      pairs.Thumb = [thumb, swatch];
      const icon = button.querySelector("svg");
      if (icon) pairs.Icon = [fg(icon), thumb];
    } else if (input) {
      const field = td.querySelector("[data-invalid] > div")!;
      swatch = bg(field);
      pairs.Label = [fg(td.querySelector("label")!), swatch];
      if (input.value) pairs.Value = [fg(input), swatch];
      pairs.Outline = [hex(getComputedStyle(field).boxShadow), swatch];
    } else {
      const track = bg(td.querySelector("[data-tooltip] > div > span:nth-child(2)")!);
      const thumbs = td.querySelectorAll('[role="slider"]');
      const thumb = thumbs[td.querySelector('[data-min="true"]') ? 0 : thumbs.length - 1];
      const halo = thumb.previousElementSibling;
      const surface = halo && getComputedStyle(halo).opacity === "1" ? bg(halo) : bg(td.closest("table")!.parentElement!);
      pairs.Thumb = [bg(thumb), track];
      pairs.Track = [track, surface];
      swatch = halo ? surface : track;
    }
    return { swatch, pairs };
  });
  await expect(target.locator("bdi")).toContainText(swatch);
  await expect(target.locator("[data-pair]")).toHaveCount(Object.keys(pairs).length);
  for (const [name, [a, b]] of Object.entries(pairs)) {
    const value = contrast(a, b);
    await expect(ratio(target, name)).toContainText(formatRatio(value));
    await expect(ratio(target, name).locator("[data-low]")).toHaveAttribute("data-low", String(value < (["Label", "Value"].includes(name) ? 4.5 : 3)));
  }
}

test("switch toggles all brands and measures the white thumb and optional glyph", async ({ page }) => {
  const root = await openStory(page, "switch--state-layers", "goibibo");
  await expect(root.getByRole("rowheader")).toHaveText(["MakeMyTrip", "myBiz", "Goibibo"]);
  for (const row of await root.locator("tbody tr").all()) {
    const live = cell(row, "Live");
    const toggle = live.getByRole("switch");
    await toggle.hover();
    await expect(live).toHaveAttribute("data-phase", "Hover");
    await verify(live);
    await page.mouse.down();
    await expect(live).toHaveAttribute("data-phase", "Pressed");
    await verify(live);
    await page.mouse.up();
    await expect(root.locator('td [role="switch"][aria-checked="false"]')).toHaveCount(12);
    await page.mouse.move(0, 0);
    await toggle.focus();
    await page.keyboard.down("Space");
    await expect(live).toHaveAttribute("data-phase", "Pressed");
    await expect(ratio(live, "Thumb")).toHaveText("Thumb ↓ 1.81:1");
    await verify(live);
    await page.keyboard.up("Space");
    await expect(toggle).toHaveAttribute("aria-checked", "true");
  }
  await root.getByLabel("Switch icon").selectOption("hide");
  await root.getByLabel("Size").selectOption("small");
  await expect(ratio(root, "Icon")).toHaveCount(0);
  await verify(cell(root, "Pressed").first());
});

test("drag replaces press on the active thumb and releases cleanly", async ({ page }) => {
  const root = await openStory(page, "slider--state-layers", "mybiz");
  for (const [type, style] of [["single", "halo"], ["range", "halo"], ["range", "grow"]]) {
    await root.getByLabel("Slider type").selectOption(type);
    await root.getByLabel("Press style").selectOption(style);
    if (style === "grow") await root.getByLabel("Size").selectOption("small");
    for (const row of await root.locator("tbody tr").all()) {
      const live = cell(row, "Live");
      for (const thumb of await live.getByRole("slider").all()) {
        await thumb.hover();
        await expect(live).toHaveAttribute("data-phase", "Hover");
        await verify(live);
        const box = (await thumb.boundingBox())!;
        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;
        const match = async (state: string) => {
          await expect(live).toHaveAttribute("data-phase", state);
          await expect(live.locator("[data-pair]")).toHaveText(await cell(row, state).locator("[data-pair]").allTextContents());
          await verify(live);
        };
        await page.mouse.down();
        await match("Pressed");
        await page.mouse.move(x + 22, y, { steps: 4 });
        await match("Dragged");
        await page.mouse.up();
        await page.mouse.move(0, 0);
        await expect(live).toHaveAttribute("data-phase", "Default");
      }
    }
  }
});

test("opacity levels are independent, carried across components and resettable", async ({ page }) => {
  const root = await openStory(page, "slider--state-layers", "mmt");
  await root.getByLabel("Brand").selectOption("mybiz");
  await expect(root.getByRole("rowheader")).toHaveText(["Current palette", "Layer only", "Cosmos pilot"]);
  const opacity = (name: string) => root.getByRole("slider", { name: name + " opacity" });
  const defaults = async () => {
    for (const [label, value] of [["Hover", "8%"], ["Pressed", "10%"], ["Dragged", "16%"]])
      await expect(opacity(label)).toHaveAttribute("aria-valuetext", value);
  };
  await defaults();
  const palette = root.locator('[data-recipe="palette"] small');
  const reference = await palette.allTextContents();
  const before = await cell(root, "Pressed").locator("small").allTextContents();
  await opacity("Dragged").press("End");
  await expect(cell(root, "Pressed").locator("small")).toHaveText(before);
  await expect(ratio(cell(root, "Dragged").nth(1), "Track")).toHaveText("Track ↓ 1.00:1");
  await opacity("Hover").press("Home");
  await opacity("Pressed").press("ArrowRight");
  await expect(palette).toHaveText(reference);
  await root.getByRole("radio", { name: "Input" }).click();
  await expect(opacity("Dragged")).toHaveCount(0);
  await expect(opacity("Pressed")).toHaveAttribute("aria-valuetext", "11%");
  await expect(cell(root, "Hover").last()).toContainText("#FFFFFF");
  await root.getByRole("radio", { name: "Slider" }).click();
  await expect(opacity("Dragged")).toHaveAttribute("aria-valuetext", "100%");
  await root.getByRole("button", { name: "Reset opacities" }).click();
  await defaults();
});

test("input keeps the resting outline through hover and press, then shows the focus outline", async ({ page }) => {
  const root = await openStory(page, "input--state-layers", "mmt");
  const outline = (sample: Locator) => sample.locator("[data-invalid] > div").evaluate(el => getComputedStyle(el).boxShadow);
  for (const type of ["Filled", "Empty", "Error", "Read-only", "Phone"]) {
    await root.getByLabel("Field type").selectOption(type);
    for (const row of await root.locator("tbody tr").all()) {
      const live = cell(row, "Live");
      const resting = await outline(cell(row, "Default"));
      expect(await outline(cell(row, "Hover"))).toBe(resting);
      expect(await outline(cell(row, "Pressed"))).toBe(resting);
      const field = live.locator("[data-invalid] > div");
      await field.hover();
      await expect(live).toHaveAttribute("data-phase", "Hover");
      expect(await outline(live)).toBe(resting);
      await verify(live);
      await page.mouse.down();
      await expect(live).toHaveAttribute("data-phase", "Pressed");
      expect(await outline(live)).toBe(resting);
      await verify(live);
      await page.mouse.up();
      await live.locator("input").focus();
      await expect(live).toHaveAttribute("data-phase", "Active");
      if (type === "Error") expect(await outline(live)).toBe(resting);
      else expect(await outline(live)).not.toBe(resting);
      await verify(live);
      if (type === "Empty") {
        await live.getByRole("textbox").fill("Meera");
        await verify(live);
        await live.getByRole("button", { name: "Clear" }).click();
        await expect(ratio(live, "Value")).toHaveCount(0);
      }
    }
  }
});

test("Pilot 4 reflows the extra drag column and opacity controls without clipping", async ({ page }) => {
  const root = await openStory(page, "switch--state-layers", "goibibo");
  for (const width of [320, 640, 768, 960, 1100]) {
    await page.setViewportSize({ width, height: 850 });
    for (const kind of ["Slider", "Input", "Switch"]) {
      const select = root.getByRole("combobox", { name: "Component" });
      if (await select.isVisible()) await select.selectOption(kind);
      else await root.getByRole("radio", { name: kind }).click();
      if (kind === "Input") await root.getByLabel("Field type").selectOption("Phone");
      await expect(root.getByRole("heading")).toHaveText(kind + " state layers");
      expect(await root.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      expect(await root.locator('td, small, [role="group"]').evaluateAll(nodes =>
        nodes.filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.textContent?.slice(0, 55))
      ), kind + " at " + width).toEqual([]);
    }
  }
});
