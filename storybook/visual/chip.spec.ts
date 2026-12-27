import { expect, test } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import { ICON_PATHS_500 } from "../src/components/Icon/paths";
import { openStory, withoutCalcSize } from "./openStory";

test("standalone vertical chips toggle, grouped choices keep a single keyboard selection", async ({ page }) => {
  const root = await openStory(page, "chip-vertical--playground", "mmt");
  const button = root.getByRole("button", { name: "Label" });
  await expect(button).toHaveAttribute("aria-pressed", "false");
  await button.press("Space");
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await button.press("Enter");
  await expect(button).toHaveAttribute("aria-pressed", "false");

  const examples = await openStory(page, "chip-vertical--examples", "mmt");
  const group = examples.getByRole("radiogroup", { name: "Trip type" });
  await group.getByRole("radio", { checked: true }).press("ArrowRight");
  const next = group.getByRole("radio", { name: "Round trip" });
  await expect(next).toBeFocused();
  await next.press("Space");
  await expect(group.getByRole("radio", { checked: true })).toHaveAccessibleName("Round trip");
});

test("disabled chips do not take hover colours", async ({ page }) => {
  const root = await openStory(page, "chip--selection", "mmt");
  const disabled = root.getByRole("button", { disabled: true }).last();
  const surface = disabled.locator("..");
  const fill = () => surface.evaluate(node => getComputedStyle(node).backgroundColor);
  const before = await fill();
  await disabled.hover();
  expect(await fill()).toBe(before);
});

for (const brand of Object.keys(brands)) {
  // Figma's regular and bold frames, before the optional Remove glyph and gap.
  const widths = brand === "goibibo" ? [[47, 48], [60, 62], [73, 75]] : [[45, 45], [57, 58], [70, 71]];
  for (const kind of ["playground", "removable"]) {
    test(`${brand} · ${kind} Chip hugs each label without shifting the slot`, async ({ page }) => {
      for (const [i, size] of ["small", "medium", "large"].entries()) {
        const root = await openStory(page, "chip--" + kind, brand, "size:" + size);
        const main = root.getByRole("button", { name: "Label", exact: true });
        const surface = main.locator("..");
        const offset = kind === "removable" ? [16, 20, 28][i] : 0;
        const [off, on] = widths[i].map(width => width + offset);
        await expect(surface).toHaveCSS("width", off + "px");
        const slot = root.locator("[data-chip-slot]");
        await expect(slot).toHaveCSS("width", Math.max(off, on) + "px");
        await expect(slot).toHaveCSS("height", [28, 32, 40][i] + "px");
        const before = await slot.boundingBox();
        const start = (await surface.boundingBox())!.x - before!.x;
        expect(start).toBe(Math.floor((before!.width - off) / 2));
        await main.press("Space");
        await expect(main).toHaveAttribute("aria-pressed", "true");
        await expect(surface).toHaveCSS("width", on + "px");
        expect(await slot.boundingBox()).toEqual(before);
        await main.press("Space");
        await expect(surface).toHaveCSS("width", off + "px");
        expect(await slot.boundingBox()).toEqual(before);
      }
    });
  }

  test(`${brand} · Chip keeps the surface inside a stable slot without calc-size`, async ({ page }) => {
    await withoutCalcSize(page);
    for (const [i, size] of ["small", "medium", "large"].entries()) {
      const root = await openStory(page, "chip--removable", brand, "size:" + size);
      const slot = root.locator("[data-chip-slot]");
      const main = root.getByRole("button", { name: "Label", exact: true });
      const remove = root.getByRole("button", { name: "Remove Label" });
      const before = (await slot.boundingBox())!;
      const [off, on] = widths[i].map(width => width + [16, 20, 28][i]);
      expect(before.width).toBeGreaterThanOrEqual(Math.max(off, on));
      expect(before.width).toBeLessThanOrEqual(Math.max(off, on) + 1);
      for (const [step, selected] of [false, true, false].entries()) {
        if (step > 0) await main.press("Space");
        await expect(main).toHaveAttribute("aria-pressed", String(selected));
        const surface = (await main.locator("..").boundingBox())!;
        expect(surface.width).toBe(selected ? on : off);
        expect(await slot.boundingBox()).toEqual(before);
        expect(Math.abs(surface.x - before.x - (before.width - surface.width) / 2)).toBeLessThanOrEqual(1 / 64);
        const close = (await remove.boundingBox())!;
        expect(surface.x + surface.width - close.x - close.width).toBe([4, 8, 12][i]);
      }
      await remove.click();
      await expect(root.getByRole("button", { name: "Undo removal" })).toBeVisible();
    }

    // In Goibibo the three dates just fit at 311 px. Counting a whole
    // extra pixel per chip instead of sharing the gap wraps the last date.
    const examples = await openStory(page, "chip--examples", brand);
    const row = examples.getByRole("radiogroup", { name: "Departure date" });
    const dates = row.locator("[data-chip-slot]");
    for (const dir of ["ltr", "rtl"]) {
      await row.evaluate((node, direction) => {
        node.setAttribute("dir", direction);
        node.style.width = "311px";
      }, dir);
      const positions = () => dates.evaluateAll(nodes => nodes.map(node => {
        const { x, y, width } = node.getBoundingClientRect();
        return { x, y, width };
      }));
      const before = await positions();
      expect(before).toHaveLength(3);
      expect(new Set(before.map(p => p.y)).size).toBe(1);
      expect(await row.evaluate(node => node.scrollWidth)).toBeLessThanOrEqual(311);
      const pick = row.getByRole("radio").nth(dir === "ltr" ? 0 : 1);
      await pick.click();
      await expect(pick).toBeChecked();
      expect(await positions()).toEqual(before);
    }
  });

  test(`${brand} the full reserved slot is clickable and Remove stays independent`, async ({ page }) => {
    const root = await openStory(page, "chip--removable", brand, "size:medium;label:International flights;leadingIcon:flight");
    const main = root.getByRole("button", { name: "International flights", exact: true });
    const slot = root.locator("[data-chip-slot]");
    const before = await slot.boundingBox();
    const visible = (await main.locator("..").boundingBox())!;
    const inset = visible.x - before!.x;
    expect(Number.isInteger(inset)).toBe(true);
    expect(Math.abs(inset - (before!.width - visible.width) / 2)).toBeLessThanOrEqual(0.5);
    await page.mouse.click(before!.x + 0.5, before!.y + before!.height / 2);
    await expect(main).toHaveAttribute("aria-pressed", "true");
    expect(await slot.boundingBox()).toEqual(before);
    await main.focus();
    await page.keyboard.press("Tab");
    const remove = root.getByRole("button", { name: "Remove International flights" });
    await expect(remove).toBeFocused();
    await remove.press("Enter");
    await expect(main).toHaveCount(0);
    await root.getByRole("button", { name: "Undo removal" }).click();
    await expect(main).toBeVisible();
  });

  test(`${brand} selecting a two-line Chip leaves all dates in place`, async ({ page }) => {
    const root = await openStory(page, "chip--examples", brand);
    const dates = root.getByRole("radiogroup", { name: "Departure date" }).getByRole("radio");
    const slots = () => dates.evaluateAll(items => items.map(item => {
      const { x, y, width, height } = item.closest("[data-chip-slot]")!.getBoundingClientRect();
      return { x, y, width, height };
    }));
    const before = await slots();
    await dates.first().click();
    await expect(dates.first()).toBeChecked();
    expect(await slots()).toEqual(before);
  });

  test(`${brand} chip labels align independently of the leading icon`, async ({ page }) => {
    const root = await openStory(page, "chip--slots", brand);
    const labels = root.locator("button[aria-pressed]").filter({ has: page.locator("svg:first-child") });
    for (const [index, size] of ["large", "medium", "small"].entries()) {
      const button = labels.nth(index);
      const icon = await button.locator("svg").boundingBox();
      const label = await button.getByText("Label", { exact: true }).first().boundingBox();
      const offset = size === "small" || brand === "goibibo" ? 0 : -1;
      expect(label!.y + label!.height / 2 - icon!.y - icon!.height / 2).toBe(offset);
    }
  });

  test(`${brand} · Vertical Chip rounds only intrinsic widths without calc-size`, async ({ page }) => {
    await withoutCalcSize(page);
    for (const [i, size] of ["small", "medium"].entries()) {
      const root = await openStory(page, "chip-vertical--playground", brand, "size:" + size);
      const surface = root.locator("[data-selected]");
      const button = root.getByRole("button", { name: "Label" });
      const box = (await surface.boundingBox())!;
      expect(box.width).toBe(widths[i][1]);
      expect(box.height).toBe(i === 0 ? 56 : 72);
      await button.press("Space");
      await expect(button).toBeFocused();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      expect(await surface.boundingBox()).toEqual(box);
    }
    const examples = await openStory(page, "chip-vertical--examples", brand);
    const row = examples.getByRole("radiogroup", { name: "Trip type" });
    // Three equal fractional tracks must still fit the row, including both gaps.
    const occupied = await row.evaluate(node => {
      const widths = Array.from(node.querySelectorAll("[data-selected]"), chip => chip.getBoundingClientRect().width);
      return widths.reduce((a, b) => a + b, 0) + 2 * parseFloat(getComputedStyle(node).columnGap);
    });
    expect(occupied).toBe((await row.boundingBox())!.width);
    await row.getByRole("radio", { checked: true }).press("ArrowRight");
    await expect(row.getByRole("radio", { name: "Round trip" })).toBeFocused();

    // The three Lato chips measure 102 + 92 + 101 px with two 8 px gaps.
    const trip = examples.getByRole("group", { name: "Trip details" });
    for (const dir of ["ltr", "rtl"]) {
      const lines = await trip.evaluate((node, dir) => {
        node.setAttribute("dir", dir);
        node.style.width = "311px";
        return Array.from(node.querySelectorAll("[data-selected]"), chip => chip.getBoundingClientRect().top);
      }, dir);
      expect(lines).toHaveLength(3);
      expect(new Set(lines).size).toBe(brand === "goibibo" ? 2 : 1);
    }
  });

  test(`${brand} mixed media aligns both lines without scaling the icon`, async ({ page }) => {
    const root = await openStory(page, "chip-vertical--mixed-media", brand);
    for (const width of [343, 480]) {
      for (const size of ["small", "medium"]) {
        const row = root.getByRole("group", { name: size });
        await row.evaluate((node, width) => { node.style.width = width + "px"; }, width);
        const widths = await row.evaluate(node => {
          const gap = parseFloat(getComputedStyle(node).columnGap);
          return Array.from(node.querySelectorAll("[data-selected]"), chip => chip.getBoundingClientRect().width * 2 + gap);
        });
        expect(widths).toEqual([width, width]);
        const [icon, photo] = await Promise.all([row.locator("svg").boundingBox(), row.locator("img").boundingBox()]);
        expect(icon!.height).toBe(size === "small" ? 20 : 24);
        expect(photo!.height).toBe(size === "small" ? 24 : 32);
        expect(icon!.y + icon!.height / 2).toBe(photo!.y + photo!.height / 2);
        for (const [a, b] of [["Flights", "Goa"], ["Rs 4,532", "Rs 3,899"]]) {
          expect((await row.getByText(a).boundingBox())!.y).toBe((await row.getByText(b).boundingBox())!.y);
        }
      }
    }
  });

  test(`${brand} a borderless chip keeps its leading artwork on selection`, async ({ page }) => {
    const root = await openStory(page, "chip--playground", brand, "bordered:false;leadingIcon:flight");
    const button = root.getByRole("button", { name: "Label" });
    const surface = button.locator("..");
    const border = () => surface.evaluate(node => getComputedStyle(node).boxShadow);
    const off = await border();
    await button.press("Space");
    await expect(button.locator("path")).toHaveAttribute("d", ICON_PATHS_500.flight);
    expect(await border()).not.toBe(off);
    await button.press("Space");
    expect(await border()).toBe(off);
  });

  test(`${brand} borderless selection keeps its width and shows a bold check`, async ({ page }) => {
    const root = await openStory(page, "chip--playground", brand, "bordered:false;label:International flights");
    const chip = root.getByRole("button", { name: "International flights" });
    const slot = root.locator("[data-chip-slot]");
    const before = await slot.boundingBox();
    await chip.press("Space");
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(chip.locator("svg")).toBeVisible();
    await expect(chip.locator("path")).toHaveAttribute("d", ICON_PATHS_500.check);
    expect(await slot.boundingBox()).toEqual(before);
    await chip.click();
    await expect(chip.locator("svg")).toBeHidden();
    expect(await slot.boundingBox()).toEqual(before);
  });
}
