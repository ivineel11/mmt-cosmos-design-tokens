import { expect, test, type Locator, type Page } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import { openStory, withoutCalcSize } from "./openStory";

test.use({ deviceScaleFactor: 2 });

// Exercise WebKit's CSS branch in Chromium. Each test supplies the result
// of the baseline measurement, which varies between iOS versions.
async function useTouchWebKitStyles(page: Page) {
  await page.route("**/*.css", async route => {
    const response = await route.fetch();
    const body = (await response.text()).replaceAll("-webkit-touch-callout:", "touch-action:");
    await route.fulfill({ response, body });
  });
}

async function centreOffset(label: Locator) {
  return label.evaluate(node => {
    const text = node.getBoundingClientRect();
    const box = node.parentElement!.getBoundingClientRect();
    return text.top + text.height / 2 - (box.top + box.height / 2);
  });
}

test.describe("Badge widths at 1×", () => {
  test.use({ deviceScaleFactor: 1 });
  for (const brand of Object.keys(brands)) {
    test(`${brand} · standalone text badges match the Figma label widths`, async ({ page }) => {
      // Figma 683:51 and 683:53. At 1× Linux can round individual glyphs before layout.
      const rubik = brand === "goibibo";
      for (const [size, width] of [["small", rubik ? 40 : 37], ["medium", rubik ? 54 : 50]] as const) {
        const root = await openStory(page, "badge--playground", brand, `type:text;size:${size}`);
        await expect(root.locator('[data-type="text"]')).toHaveCSS("width", width + "px");
      }
    });
  }
});

for (const brand of Object.keys(brands)) {
  test(`${brand} · Material choices align the icon, target, halo and first line`, async ({ page }) => {
    const smallShift = brand === "goibibo" ? 0 : 0.5;
    const mediumShift = brand === "goibibo" ? 0.5 : -0.5;
    for (const story of ["checkbox--invalid", "radio--invalid"]) {
      const root = await openStory(page, story, brand);
      for (const [size, frame, height, labelShift, descriptionShift] of [
        ["small", 20, 38, smallShift, smallShift],
        ["medium", 24, 42, mediumShift, smallShift],
        ["large", 32, 52, 0, mediumShift],
      ] as const) {
        const row = root.locator(`label[data-size="${size}"]`).first();
        const geometry = await row.evaluate(node => {
          const [input, control, text] = Array.from(node.children);
          const target = input.getBoundingClientRect();
          const icon = control.getBoundingClientRect();
          const [label, description] = Array.from(text.children, el => el.getBoundingClientRect());
          const halo = getComputedStyle(node, "::before");
          return {
            height: node.getBoundingClientRect().height,
            frame: [icon.width, icon.height],
            target: [target.width, target.height, target.x - icon.x, target.y - icon.y],
            halo: [halo.width, halo.height, halo.left, halo.top],
            gap: label.left - icon.right,
            labelOffset: label.top + label.height / 2 - icon.top - icon.height / 2,
            descriptionGap: description.top - label.bottom,
          };
        });
        const inset = (frame - 48) / 2;
        expect(geometry, `${story} · ${size}`).toEqual({
          height, frame: [frame, frame], target: [48, 48, inset, inset],
          halo: [`${frame + 8}px`, `${frame + 8}px`, "-4px", "-4px"],
          gap: 8, labelOffset: labelShift, descriptionGap: 4 + descriptionShift - labelShift,
        });
      }
    }
  });

  test(`${brand} · only the floating field label gets the font correction`, async ({ page }) => {
    for (const story of ["input--playground", "phone-input--playground"]) {
      const root = await openStory(page, story, brand);
      const input = root.getByRole("textbox");
      const label = root.locator("label > span");
      await expect(label).toHaveCSS("top", "0px");
      await input.focus();
      const offset = brand === "goibibo" ? "0px" : "0.5px";
      await expect(label).toHaveCSS("top", offset);
      await input.fill("9876543210");
      await input.blur();
      await expect(label).toHaveCSS("top", offset);
      await input.fill("");
      await input.blur();
      await expect(label).toHaveCSS("top", "0px");
    }
  });

  test(`${brand} · Snackbar aligns title, message and action without moving the button`, async ({ page }) => {
    const root = await openStory(page, "snackbar--playground", brand, "layout:stacked;title:Title");
    const action = root.getByRole("button", { name: "Action" });
    const label = action.getByText("Action");
    const shift = brand === "goibibo" ? 0.5 : -0.5;
    await expect(root.getByText("Title")).toHaveCSS("top", shift + "px");
    await expect(root.getByText("Message")).toHaveCSS("top", shift + "px");
    expect(await centreOffset(label)).toBe(shift);
    const box = (await action.boundingBox())!;
    const text = (await label.boundingBox())!;
    expect(box.height).toBe(32);
    expect(text.x - box.x).toBeCloseTo(brand === "goibibo" ? 8 : (box.width - text.width) / 2, 1);
  });

  test(`${brand} · single digits stay circular and longer counts grow to whole pixels`, async ({ page }) => {
    const root = await openStory(page, "badge--count-overflow", brand);
    const counts = root.locator('[data-type="count"]');
    await expect(counts).toHaveText(["3", "12", "99", "99+", "3", "12", "99", "99+"]);
    const boxes = await counts.evaluateAll(nodes => nodes.map(node => {
      const rect = node.getBoundingClientRect();
      return { width: rect.width, height: rect.height, clipped: node.scrollWidth > node.clientWidth };
    }));
    for (const [i, box] of boxes.entries()) {
      expect(box.height).toBe(i < 4 ? 16 : 24);
      expect(Number.isInteger(box.width)).toBe(true);
      expect(box.clipped).toBe(false);
      if (i % 4 === 0) expect(box.width).toBe(box.height);
      if (i % 4 === 3) expect(box.width).toBeGreaterThan(box.height);
      expect(await centreOffset(counts.nth(i).locator("span"))).toBe(brand === "goibibo" ? (i < 4 ? 0 : 0.5) : -0.5);
    }
  });

  test(`${brand} · text badges follow the closest font and round the label frame`, async ({ page }) => {
    for (const size of ["small", "medium"]) {
      const root = await openStory(page, "badge--playground", brand, `type:text;size:${size}`);
      const badge = root.locator('[data-type="text"]');
      const label = badge.getByText("Label", { exact: true });
      const small = size === "small";
      const rubik = brand === "goibibo";
      await expect(badge).toHaveCSS("height", small ? "16px" : "24px");
      // Round the complete run once, even when the font uses fractional advances.
      const advance = await label.evaluate(node => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getBoundingClientRect().width;
      });
      const frame = Math.ceil(advance);
      expect((await label.boundingBox())!.width).toBe(frame);
      expect((await badge.boundingBox())!.width).toBe(frame + (small ? 8 : 16));
      expect(await centreOffset(label)).toBe(rubik ? (small ? 0 : 0.5) : -0.5);
      await root.evaluate(node => { node.dataset.brand = "mmt"; });
      expect(await centreOffset(label)).toBe(-0.5);
    }
  });

  test(`${brand} · text badges retain the optical inset and List wrapping without calc-size`, async ({ page }) => {
    await withoutCalcSize(page);
    for (const size of ["small", "medium"]) {
      const root = await openStory(page, "badge--playground", brand, `type:text;size:${size}`);
      const badge = root.locator('[data-type="text"]');
      const label = badge.getByText("Label", { exact: true });
      const small = size === "small";
      const box = (await badge.boundingBox())!;
      expect(box.height).toBe(small ? 16 : 24);
      expect(Number.isInteger(box.width)).toBe(true);
      expect((await label.boundingBox())!.width).toBe(box.width - (small ? 8 : 16));
      expect(await centreOffset(label)).toBe(brand === "goibibo" ? (small ? 0 : 0.5) : -0.5);
    }
    const slots = await openStory(page, "list--slot-states", brand, "density:compact");
    const status = slots.locator('[data-type="text"]').first();
    await expect(status).toHaveCSS("height", "16px");
    await status.locator("span").evaluate(node => { node.textContent = "International booking has been confirmed"; });
    expect((await status.boundingBox())!.height).toBeGreaterThan(16);
    expect(await status.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
  });

  test(`${brand} · plain Tooltip keeps its vertical insets when text wraps`, async ({ page }) => {
    const root = await openStory(page, "tooltip--playground", brand, "label:Flights%20and%20hotels");
    const bubble = root.getByRole("tooltip");
    const label = bubble.getByText("Flights and hotels");
    await expect(bubble).toHaveCSS("height", "32px");
    expect(await centreOffset(label)).toBe(0);

    await bubble.evaluate(node => { node.style.width = "80px"; });
    const height = (await label.boundingBox())!.height;
    expect(height).toBeGreaterThan(16);
    expect((await bubble.boundingBox())!.height).toBe(height + 16);
    expect(await centreOffset(label)).toBe(0);
  });

  test(`${brand} · rich Tooltip aligns footer text without moving the buttons`, async ({ page }) => {
    const root = await openStory(page, "tooltip--surfaces", brand);
    const bubbles = root.getByRole("dialog");
    await expect(bubbles).toHaveCount(3);
    for (const bubble of await bubbles.all()) {
      await expect(bubble).toHaveAccessibleName("Title");
      await expect(bubble).toHaveAccessibleDescription("Message");
      const skip = bubble.getByRole("button", { name: "Skip" });
      const next = bubble.getByRole("button", { name: "Next" });
      const footer = next.locator("..");
      await expect(footer.locator(":scope > *")).toHaveCount(2);
      const [a, b, frame] = await Promise.all([skip.boundingBox(), next.boundingBox(), bubble.boundingBox()]);
      expect(b!.x - a!.x - a!.width).toBeCloseTo(8, 1);
      expect(frame!.x + frame!.width - b!.x - b!.width).toBeCloseTo(8, 1);
      for (const name of ["Skip", "Next"]) {
        const action = bubble.getByRole("button", { name });
        await expect(action).toHaveCSS("height", "32px");
        expect(await centreOffset(action)).toBe(0);
        const label = action.getByText(name);
        expect(await centreOffset(label)).toBe(0);
        const offset = await label.evaluate(el => {
          const button = el.parentElement!;
          return el.getBoundingClientRect().left - button.getBoundingClientRect().left - parseFloat(getComputedStyle(button).paddingLeft);
        });
        expect(offset).toBeCloseTo(0, 2);
      }
    }
  });

  for (const size of ["small", "medium"]) {
    test(`${brand} · ${size} segment aligns the label independently of its icon`, async ({ page }) => {
      const root = await openStory(page, "segmented-control--availability", brand, `size:${size}`);
      const group = root.getByRole("radiogroup");
      const small = size === "small";
      const rubik = brand === "goibibo";
      const offset = small ? (rubik ? -0.5 : 0) : (rubik ? 0 : -1);
      for (const width of [480, 343]) {
        await group.evaluate((el, px) => { el.style.width = `${px}px`; }, width);
        // Wait for the resize observer to make room for the label before measuring it.
        const iconsFit = width === 480 || (small && !rubik);
        await expect(group.locator("svg:visible")).toHaveCount(iconsFit ? 4 : 0);
        for (const name of ["Hotels", "Flights"]) {
          const segment = group.getByRole("radio", { name });
          await expect(segment).toHaveCSS("height", small ? "24px" : "32px");
          const text = segment.getByText(name);
          expect(await centreOffset(text)).toBe(offset);
          expect(Number.isInteger((await text.boundingBox())!.width)).toBe(true);
          if (iconsFit) {
            await expect(segment.locator("svg")).toBeVisible();
            expect(await centreOffset(segment.locator("svg"))).toBe(0);
          }
        }
      }
    });

    test(`${brand} · ${size} slider keeps the range on one line with aligned endpoints`, async ({ page }) => {
      const root = await openStory(page, "slider--types", brand, `size:${size}`);
      const slider = root.getByRole("group").filter({ hasText: "25% – 75%" }).first();
      const range = slider.getByText("25% – 75%", { exact: true });
      const maximum = slider.getByText("100%", { exact: true });
      const rubik = brand === "goibibo";
      const small = size === "small";
      const shift12 = rubik ? 0 : 0.5;
      const shift14 = rubik ? 0.5 : -0.5;
      await expect(range).toHaveCSS("height", small ? "16px" : "20px");
      await expect(range).toHaveCSS("top", (small ? shift12 : shift14) + "px");
      await expect(slider.getByText("Label", { exact: true })).toHaveCSS("top", (small ? shift12 : shift14) + "px");
      await expect(maximum).toHaveCSS("top", shift12 + "px");
      const box = (await slider.boundingBox())!;
      for (const value of [range, maximum]) {
        const text = (await value.boundingBox())!;
        expect(Number.isInteger(text.width)).toBe(true);
        expect(text.x + text.width).toBeCloseTo(box.x + box.width, 2);
      }
    });
  }
}

test("a nested Lato preview resets the surrounding Goibibo alignment", async ({ page }) => {
  const root = await openStory(page, "segmented-control--availability", "goibibo");
  const label = root.getByRole("radio", { name: "Hotels" }).getByText("Hotels");
  for (const brand of ["mmt", "mybiz"]) {
    await root.evaluate((node, brand) => { node.dataset.brand = brand; }, brand);
    expect(await centreOffset(label)).toBe(-1);
  }
  await root.evaluate(node => { delete node.dataset.brand; });
  expect(await centreOffset(label)).toBe(0);
});

test("a nested tooltip follows the closest brand when the preview switches fonts", async ({ page }) => {
  const root = await openStory(page, "tooltip--surfaces", "goibibo");
  const dialog = root.getByRole("dialog").first();
  const label = dialog.getByRole("button", { name: "Next" }).getByText("Next");
  for (const brand of ["mmt", "goibibo", "mybiz", "goibibo"]) {
    await root.evaluate((node, brand) => { node.dataset.brand = brand; }, brand);
    await expect(dialog.getByText("Title")).toHaveCSS("top", brand === "goibibo" ? "0.5px" : "-0.5px");
    await expect(dialog.getByText("Message")).toHaveCSS("top", brand === "goibibo" ? "0px" : "0.5px");
    expect(await centreOffset(label)).toBe(0);
  }
});

test.describe("high-density touch alignment", () => {
  test.use({ hasTouch: true, deviceScaleFactor: 3, viewport: { width: 390, height: 844 } });

  test("touch Button rounds changing copy without calc-size and still stretches", async ({ page }) => {
    await withoutCalcSize(page);
    const root = await openStory(page, "button--playground", "mmt", "size:large;label:Pending");
    const button = root.getByRole("button");
    const label = button.locator("span").first();
    for (const brand of ["mmt", "goibibo", "mybiz"]) {
      await root.evaluate((el, name) => { el.dataset.brand = name; }, brand);
      for (const copy of ["Pending", "₹2,450", "DEL"]) {
        await label.evaluate((el, text) => { el.textContent = text; }, copy);
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        await expect.poll(() => button.evaluate(el => {
          const style = getComputedStyle(el);
          const width = el.getBoundingClientRect().width;
          const content = el.querySelector("span")!.getBoundingClientRect().width;
          return width - Math.max(parseFloat(style.minWidth), Math.ceil(content) + 2 * parseFloat(style.paddingLeft));
        })).toBe(0);
      }
    }
    await button.evaluate(el => { el.style.width = "280px"; });
    await expect(button).toHaveCSS("width", "280px");
    await expect(button).toHaveCSS("height", "48px");
  });

  test("3× touch List and Menu keep their row heights while aligning text", async ({ page }) => {
    for (const brand of Object.keys(brands)) {
      const list = await openStory(page, "list--item-states", brand);
      const row = list.locator('[data-lines="3"]').first();
      await expect(row).toHaveCSS("height", "92px");
      const top = (el: Locator, parent: Locator) => Promise.all([el.boundingBox(), parent.boundingBox()])
        .then(([text, box]) => text!.y - box!.y);
      const detail = await top(row.getByText("Supporting text"), row);
      expect(detail).toBeCloseTo(38 - 1 / 3);
      expect(await top(row.getByText("Third line"), row)).toBeCloseTo(detail + 22);
      await openStory(page, "menu--comfortable", brand);
      const menu = page.getByRole("menu");
      const header = menu.getByText("Section header");
      expect((await header.boundingBox())!.height).toBe(28);
      const item = menu.getByRole("menuitem").first();
      expect((await item.boundingBox())!.height).toBe(48);
      expect(await top(item.getByText("Label"), item)).toBeCloseTo(12 - (brand === "goibibo" ? 1 / 3 : 1 / 6));
    }
  });

  test("3× touch WebKit keeps List headers, meta values and dividers in place as leading changes", async ({ page }) => {
    await useTouchWebKitStyles(page);
    for (const brand of Object.keys(brands)) {
      const root = await openStory(page, "list--slot-states", brand);
      const header = root.getByRole("heading", { name: "Enabled" });
      const row = root.locator("li").nth(1);
      const meta = row.locator('[class*="_meta_"]');
      const before = await Promise.all([header.boundingBox(), row.boundingBox(), meta.boundingBox()]);
      const padding = () => header.evaluate(el => parseFloat(getComputedStyle(el).paddingTop));
      const start = await padding();
      await page.evaluate(() => document.documentElement.style.setProperty("--cosmos-split-leading", "1"));
      expect(await padding()).toBe(start - 0.5);
      expect(await header.boundingBox()).toEqual(before[0]);
      expect(await row.boundingBox()).toEqual(before[1]);
      const dy = (await meta.boundingBox())!.y - before[2]!.y;
      expect(dy).toBeCloseTo(brand === "goibibo" ? 0 : -2 / 3);
    }
  });

  test("touch List rounds the meta frame without calc-size and keeps a long value beside its chevron", async ({ page }) => {
    await withoutCalcSize(page);
    for (const brand of Object.keys(brands)) {
      const root = await openStory(page, "list--slot-states", brand);
      const meta = root.locator('[class*="_meta_"]');
      for (const index of [0, 1]) {
        const value = meta.nth(index);
        expect((await value.boundingBox())!.width).toBe(33);
        const before = await value.boundingBox();
        await value.evaluate(el => { el.textContent = "Long value ".repeat(10); });
        const after = (await value.boundingBox())!;
        expect(after.x + after.width).toBeCloseTo(before!.x + before!.width);
        expect(after.height).toBe(before!.height);
        expect(after.width).toBeLessThan(180);
      }
    }
  });

  test("3× touch Badge and Chip offsets follow the nearest brand", async ({ page }) => {
    const cases = [
      ["badge--playground", "size:small;type:text", 0.5, 0.5],
      ["badge--playground", "size:medium;type:text", 0.5, 2 / 3],
      ["chip--removable", "size:medium", -1 / 6, -1],
      ["chip--playground", "size:large", -2 / 3, -1 / 3],
      ["button--playground", "size:large", 1 / 3, -1 / 3],
    ] as const;
    for (const [story, args, lato, rubik] of cases) {
      const root = await openStory(page, story, "goibibo", args);
      const label = root.getByText("Label", { exact: true }).first();
      for (const brand of ["mmt", "goibibo", "mybiz"]) {
        await root.evaluate((el, name) => { el.dataset.brand = name; }, brand);
        const top = await label.evaluate(el => parseFloat(getComputedStyle(el).top));
        expect(top).toBeCloseTo(brand === "goibibo" ? rubik : lato);
      }
    }
  });

  test("small segments follow split leading without moving the icon or target", async ({ page }) => {
    const root = await openStory(page, "segmented-control--small", "goibibo");
    const segment = root.getByRole("radio").filter({ has: page.locator("svg") }).first();
    const icon = segment.locator("svg");
    const label = segment.getByText("Label");
    for (const brand of ["mmt", "mybiz", "goibibo"]) {
      await root.evaluate((node, name) => { node.dataset.brand = name; }, brand);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const target = await segment.boundingBox();
      const artwork = await icon.boundingBox();
      for (const split of [0, 1, 0]) {
        await page.evaluate(n => document.documentElement.style.setProperty("--cosmos-split-leading", String(n)), split);
        expect(await centreOffset(label)).toBe((brand === "goibibo" ? -0.5 : 0) - split / 2);
        expect(await icon.boundingBox()).toEqual(artwork);
        expect(await segment.boundingBox()).toEqual(target);
      }
    }
  });

  for (const brand of Object.keys(brands)) {
    test(`${brand} · touch segments centre the visible text frame without calc-size`, async ({ page }) => {
      await withoutCalcSize(page);
      const root = await openStory(page, "segmented-control--segments", brand);
      const group = root.getByRole("radiogroup", { name: "5 segments" });
      await group.evaluate(el => { el.style.width = "343px"; });
      for (const dir of ["ltr", "rtl"]) {
        await group.evaluate((el, direction) => el.setAttribute("dir", direction), dir);
        for (const segment of await group.getByRole("radio").all()) {
          const box = (await segment.boundingBox())!;
          const label = segment.getByText("Label");
          const text = (await label.boundingBox())!;
          expect(box.width).toBeCloseTo(67, 1);
          const inset = dir === "rtl" ? box.x + box.width - text.x - text.width : text.x - box.x;
          expect(inset).toBeCloseTo((box.width - Math.ceil(text.width)) / 2, 1);
          expect(await centreOffset(label)).toBe(-0.5);
        }
      }
    });
  }

  test("split leading follows nested brands and keeps a wrapped Tooltip stable", async ({ page }) => {
    await useTouchWebKitStyles(page);
    const root = await openStory(page, "tooltip--surfaces", "goibibo");
    const dialog = root.getByRole("dialog").first();
    const title = dialog.getByText("Title");
    const message = dialog.getByText("Message");
    const action = dialog.getByRole("button", { name: "Next" });
    const label = action.getByText("Next");
    await message.evaluate(node => { node.textContent = "Message about the booking. ".repeat(6); });
    expect((await message.boundingBox())!.height).toBeGreaterThan(16);

    for (const brand of ["mmt", "mybiz", "goibibo"]) {
      await root.evaluate((node, brand) => { node.dataset.brand = brand; }, brand);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const boxes = () => Promise.all([dialog, action].map(el => el.boundingBox()));
      await page.evaluate(() => document.documentElement.style.setProperty("--cosmos-split-leading", "0"));
      const before = await boxes();
      await page.evaluate(() => document.documentElement.style.setProperty("--cosmos-split-leading", "1"));
      const shift = brand === "goibibo" ? 0 : -0.5;
      await expect(title).toHaveCSS("top", shift + "px");
      await expect(message).toHaveCSS("top", brand === "goibibo" ? "-0.5px" : "0.5px");
      expect(await centreOffset(label)).toBe(-0.5);
      expect(await boxes()).toEqual(before);
    }
  });

  test("split leading aligns Small and Large buttons without moving their icons", async ({ page }) => {
    await useTouchWebKitStyles(page);
    for (const size of ["small", "large"]) {
      const root = await openStory(page, "button--playground", "goibibo", `size:${size};leadingIcon:flight`);
      const button = root.getByRole("button", { name: "Label" });
      const icon = button.locator("svg");
      const label = button.getByText("Label");
      await expect(icon).toBeVisible();
      for (const brand of Object.keys(brands)) {
        await root.evaluate((el, brand) => { el.dataset.brand = brand; }, brand);
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        await page.evaluate(() => document.documentElement.style.setProperty("--cosmos-split-leading", "0"));
        const target = await button.boundingBox();
        const artwork = await icon.boundingBox();
        await page.evaluate(() => document.documentElement.style.setProperty("--cosmos-split-leading", "1"));
        const top = brand === "goibibo" ? -0.5 : size === "small" ? 0.5 : 0;
        await expect(label).toHaveCSS("top", top + "px");
        expect(await icon.boundingBox()).toEqual(artwork);
        expect(await button.boundingBox()).toEqual(target);
      }
    }
  });

  test("split leading lifts only the 12 px Rubik slider labels", async ({ page }) => {
    await useTouchWebKitStyles(page);
    for (const size of ["small", "medium"]) {
      const root = await openStory(page, "slider--playground", "goibibo", "size:" + size);
      const thumb = root.getByRole("slider");
      await expect(thumb).toBeVisible();
      const target = await thumb.boundingBox();
      await page.evaluate(() => document.documentElement.style.setProperty("--cosmos-split-leading", "1"));
      await expect(root.getByText("Label", { exact: true })).toHaveCSS("top", size === "small" ? "-0.5px" : "0px");
      await expect(root.getByText("100", { exact: true })).toHaveCSS("top", "-0.5px");
      expect(await thumb.boundingBox()).toEqual(target);
    }
  });

  test("the Lato touch correction keeps the error icon fixed", async ({ page }) => {
    for (const story of ["input--playground", "phone-input--playground"]) {
      const root = await openStory(page, story, "mmt", "supportingText:Long%20message;invalid:true");
      const input = root.getByRole("textbox");
      await input.focus();
      const hint = root.getByText("Long message", { exact: true });
      const icon = root.locator("p svg");
      await expect(icon).toBeVisible();
      const before = await icon.boundingBox();
      await page.evaluate(() => document.documentElement.style.setProperty("--cosmos-split-leading", "1"));
      await expect(hint).toHaveCSS("top", "-0.5px");
      await expect(root.locator("label > span")).toHaveCSS("top", "0.5px");
      expect(await icon.boundingBox()).toEqual(before);
    }
  });

  for (const story of ["input--playground", "phone-input--playground"]) {
    test(`${story} · touch fields align text without moving the field or error icon`, async ({ page }) => {
      const error = "Check the details against the information on your booking confirmation and try again";
      const root = await openStory(page, story, "mmt", "invalid:true;clearable:true;supportingText:" + encodeURIComponent(error));
      const input = root.getByRole("textbox");
      const container = root.locator("[data-invalid] > div").first();
      const label = root.locator("label > span");
      const message = root.locator("p span");
      const icon = root.locator("p svg");
      const code = root.getByText("+91", { exact: true });
      await expect(input).toHaveAccessibleDescription(error);
      const field = await container.boundingBox();
      const glyph = await icon.boundingBox();
      for (const brand of ["mmt", "goibibo", "mybiz"]) {
        const rubik = brand === "goibibo";
        await root.evaluate((node, name) => { node.dataset.brand = name; }, brand);
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        const top = rubik ? -0.5 : 1 / 3;
        expect(await label.evaluate(el => parseFloat(getComputedStyle(el).top))).toBeCloseTo(top);
        if (story.startsWith("phone")) {
          expect(await code.evaluate(el => parseFloat(getComputedStyle(el).top))).toBeCloseTo(top);
          expect((await root.getByRole("combobox").boundingBox())!.height).toBe(48);
        }
        await root.locator("label").click();
        await expect(input).toBeFocused();
        await input.fill("9876543210");
        expect(await input.evaluate(el => parseFloat(getComputedStyle(el).top))).toBeCloseTo(top);
        for (const split of [0, 1, 0]) {
          await page.evaluate(n => document.documentElement.style.setProperty("--cosmos-split-leading", String(n)), split);
          await expect(label).toHaveCSS("top", (Number(!rubik) - split / 2) + "px");
          await expect(message).toHaveCSS("top", ((rubik ? -0.5 : 0) - split / 2) + "px");
          expect((await message.boundingBox())!.height).toBeGreaterThan(16);
          expect(await container.boundingBox()).toEqual(field);
          expect(await icon.boundingBox()).toEqual(glyph);
        }
        await root.getByRole("button", { name: "Clear" }).click();
        await expect(input).toBeFocused();
        await expect(input).toHaveValue("");
        await input.blur();
      }
    });
  }

  for (const brand of Object.keys(brands)) {
    test(`${brand} · touch corrections are limited to the intended labels`, async ({ page }) => {
      const small = brand === "goibibo" ? "0px" : "1px";
      const medium = brand === "goibibo" ? 1 / 3 : 0;
      const top = (label: Locator) => label.evaluate(el => parseFloat(getComputedStyle(el).top));
      const bar = await openStory(page, "snackbar--playground", brand);
      expect(await top(bar.getByText("Message"))).toBeCloseTo(medium);
      expect(await centreOffset(bar.getByRole("button", { name: "Action" }).getByText("Action"))).toBeCloseTo(medium, 1);

      const tooltip = await openStory(page, "tooltip--figma-example", brand);
      expect(await top(tooltip.getByText("Title"))).toBeCloseTo(medium);
      await expect(tooltip.getByText("Message")).toHaveCSS("top", small);

      const slider = await openStory(page, "slider--playground", brand);
      expect(await top(slider.getByText("Label", { exact: true }))).toBeCloseTo(medium);
      await expect(slider.getByText("100", { exact: true })).toHaveCSS("top", small);

      const segments = await openStory(page, "segmented-control--availability", brand);
      const label = segments.getByRole("radio", { name: "Hotels" }).getByText("Hotels");
      expect(await centreOffset(label)).toBe(brand === "goibibo" ? -0.5 : -1);
    });
  }
});
