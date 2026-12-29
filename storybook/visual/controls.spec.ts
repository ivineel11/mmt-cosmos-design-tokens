import { expect, test, type Locator } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import { openStory } from "./openStory";

test("Material choices keep native selection, keyboard focus and separate descriptions", async ({ page }) => {
  const boxes = await openStory(page, "checkbox--examples", "mmt");
  const all = boxes.getByRole("checkbox", { name: "Select all" });
  await expect(all).toHaveJSProperty("indeterminate", true);
  await all.press("Space");
  await expect(all).toBeChecked();
  await expect(all).toHaveJSProperty("indeterminate", false);
  await expect(boxes.getByRole("checkbox", { name: "Breakfast included" })).toBeChecked();
  const terms = boxes.getByRole("checkbox", { name: "I accept the terms", exact: true });
  await expect(terms).toHaveAccessibleDescription("This field is required.");
  await expect(terms).toHaveAttribute("aria-invalid", "true");

  const radios = await openStory(page, "radio--examples", "mmt");
  const economy = radios.getByRole("radio", { name: "Economy" });
  const business = radios.getByRole("radio", { name: "Business", exact: true });
  await expect(business).toHaveAccessibleDescription("Extra baggage included");
  await economy.press("ArrowDown");
  await expect(economy).not.toBeChecked();
  await expect(business).toBeChecked();
  await expect(business).toBeFocused();
  expect(await business.evaluate(el => getComputedStyle(el.parentElement!, "::before").boxShadow)).toContain("inset");
  await business.press("ArrowDown");
  await expect(economy).toBeChecked();
});

async function checkBubble(thumb: Locator, caret = true) {
  const bubble = thumb.locator("+ [data-caret]");
  await expect(bubble).toBeVisible();
  const offsets = await bubble.evaluate((node) => {
    const box = node.getBoundingClientRect();
    const row = node.parentElement!.parentElement!.getBoundingClientRect();
    const thumbBox = node.previousElementSibling!.getBoundingClientRect();
    const center = thumbBox.left + thumbBox.width / 2;
    const arrow = getComputedStyle(node, "::after");
    const ideal = center - row.left - box.width / 2;
    const start = CSS.supports("width", "calc-size(max-content, round(up, size, 1%))") ? Math.round(ideal) : ideal;
    return {
      left: box.left - row.left,
      right: row.right - box.right,
      offset: box.left - row.left - Math.max(0, Math.min(start, row.width - box.width)),
      caret: arrow.content === "none" ? null : box.left + parseFloat(arrow.left) - center,
    };
  });
  expect(offsets.left).toBeGreaterThanOrEqual(-0.1);
  expect(offsets.right).toBeGreaterThanOrEqual(-0.1);
  expect(offsets.offset).toBeCloseTo(0, 1);
  if (caret) expect(offsets.caret).toBeCloseTo(0, 1);
  else expect(offsets.caret).toBeNull();
}

test("grabbing a settling thumb retains its position in either direction", async ({ page }) => {
  const root = await openStory(page, "segmented-control--availability", "mmt");
  const group = root.getByRole("radiogroup");
  const thumb = group.locator(":scope > span");
  for (const dir of ["ltr", "rtl"]) {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await group.evaluate((el, dir) => el.setAttribute("dir", dir), dir);
    await thumb.boundingBox();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await group.getByRole("radio", { name: "Flights" }).click();
    const start = await thumb.evaluate((el) => {
      const slide = el.getAnimations().find((a) =>
        a instanceof CSSTransition && a.transitionProperty === "translate",
      )!;
      slide.pause();
      slide.currentTime = 30;
      const box = el.getBoundingClientRect();
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    });
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    const dx = dir === "ltr" ? -9 : 9;
    await page.mouse.move(start.x + dx, start.y);
    await expect(group).toHaveAttribute("data-dragging", "true");
    const held = (await thumb.boundingBox())!;
    expect(held.x + held.width / 2).toBeCloseTo(start.x + dx, 0);
    await page.mouse.up();
    await expect(group.getByRole("radio", { name: "Hotels" })).toBeChecked();
    await thumb.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished.then(() => true))));
  }
});

for (const brand of Object.keys(brands)) {
  test(`${brand} · the segmented thumb follows taps, drags and arrows in both directions`, async ({ page }) => {
    const root = await openStory(page, "segmented-control--availability", brand, "thumbStyle:tinted");
    const group = root.getByRole("radiogroup");
    const option = (name: string) => group.getByRole("radio", { name });
    const thumb = group.locator(":scope > span");
    const aligned = async (name: string) => {
      await expect(option(name)).toBeChecked();
      const slot = (await option(name).boundingBox())!;
      const fill = (await thumb.boundingBox())!;
      expect(Math.abs(fill.x - slot.x)).toBeLessThan(0.1);
      expect(Math.abs(fill.width - slot.width)).toBeLessThan(0.1);
    };

    for (const dir of ["rtl", "ltr"]) {
      await group.evaluate((node, dir) => {
        node.parentElement!.dir = dir === "rtl" ? "ltr" : "rtl";
        node.setAttribute("dir", dir);
        node.setAttribute("lang", dir === "rtl" ? "en" : "ar");
        node.style.width = "343px";
      }, dir);
      await aligned("Hotels");
      await option("Flights").click();
      await aligned("Flights");
      const start = (await thumb.boundingBox())!;
      const end = (await option("Buses").boundingBox())!;
      await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
      await page.mouse.down();
      await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 6 });
      await expect(option("Buses")).toHaveAttribute("data-active", "true");
      await expect(option("Flights")).toBeChecked();
      await page.mouse.up();
      await aligned("Buses");
      const forward = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
      await option("Buses").press(forward);
      await aligned("Flights");
      await root.getByRole("combobox").selectOption("limited");
      await option("Flights").press(forward);
      await aligned("Trains");
      await option("Trains").press(dir === "rtl" ? "ArrowRight" : "ArrowLeft");
      await aligned("Flights");
      await root.getByRole("combobox").selectOption("all");
      await option("Flights").press("ArrowDown");
      await aligned("Hotels");
    }
  });

  test(`${brand} · every segment count shares the same available width`, async ({ page }) => {
    const root = await openStory(page, "segmented-control--segments", brand);
    const examples = root.locator(":scope > div").first();
    const groups = root.getByRole("radiogroup");
    await expect(groups).toHaveCount(6);
    for (const width of [343, 320]) {
      await examples.evaluate((host, px) => { host.style.width = px + "px"; }, width);
      for (const group of await groups.all()) {
        await expect(group).toHaveCSS("width", width + "px");
        const segments = await group.getByRole("radio").evaluateAll(items =>
          items.map(item => {
            const label = item.querySelector("span")!;
            return { width: item.getBoundingClientRect().width, clipped: label.scrollWidth > label.clientWidth };
          }));
        for (const segment of segments) {
          expect(segment.width).toBeCloseTo((width - 8) / segments.length, 1);
          expect(segment.clipped).toBe(false);
        }
      }
    }
  });

  for (const size of ["small", "medium"]) {
    test(`${brand} · ${size} slider Figma examples use the master frames and values`, async ({ page }) => {
      const root = await openStory(page, "slider--figma-examples", brand, `size:${size}`);
      const groups = root.getByRole("group", { name: "Label", exact: true });
      await expect(groups).toHaveCount(4);
      const small = size === "small";
      for (const [index, group] of (await groups.all()).entries()) {
        await expect(group).toHaveCSS("width", small ? "280px" : "320px");
        await expect(group).toHaveCSS("height", small ? "60px" : "88px");
        await expect(group.getByText(["60", "25 – 75", "75", "25 – 75"][index], { exact: true })).toBeVisible();
        await expect(group.getByText("100", { exact: true })).toBeVisible();
        await expect(group.getByRole("slider")).toHaveCount(index % 2 ? 2 : 1);
      }
    });

    test(`${brand} · ${size} slider leaves a gap only below the header`, async ({ page }) => {
      const root = await openStory(page, "slider--playground", brand, `size:${size};showTooltip:false`);
      const group = root.getByRole("group", { name: "Label" });
      const small = size === "small";
      // Figma 810:113 and 810:18. Header + 4 + track row + limits.
      await expect(group).toHaveCSS("height", small ? "60px" : "88px");
      const box = (await group.boundingBox())!;
      const thumb = (await group.getByRole("slider").boundingBox())!;
      expect(thumb.y + thumb.height / 2 - box.y).toBe(small ? 32 : 48);
    });

    test(`${brand} · ${size} slider accepts consecutive drags in both directions`, async ({ page }) => {
      const root = await openStory(page, "slider--playground", brand, `size:${size};showTooltip:false`);
      const thumb = root.getByRole("slider");
      // Keep the same page and selection. A native text drag can cancel the next gesture.
      for (const dx of [42, -74, 31]) {
        const before = Number(await thumb.getAttribute("aria-valuenow"));
        const box = (await thumb.boundingBox())!;
        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + dx, y, { steps: 4 });
        await expect(thumb).toHaveAttribute("data-state", "dragged");
        await page.mouse.up();
        await expect(thumb).not.toHaveAttribute("data-state", "dragged");
        const after = Number(await thumb.getAttribute("aria-valuenow"));
        if (dx > 0) expect(after).toBeGreaterThan(before);
        else expect(after).toBeLessThan(before);
      }
    });

    test(`${brand} · ${size} slider paints subpixel steps under keyboard focus`, async ({ page }) => {
      const root = await openStory(page, "slider--playground", brand, `size:${size};step:0.1;showTooltip:false`);
      const group = root.getByRole("group");
      const thumb = group.getByRole("slider");
      await group.evaluate((el, width) => { el.style.width = width + "px"; }, size === "small" ? 280 : 320);
      await page.keyboard.press("Tab");
      await thumb.focus();
      await thumb.press("ArrowRight");
      await expect(thumb).toHaveAttribute("aria-valuenow", "60.1");
      await expect(thumb).toHaveAttribute("data-focus-visible", "true");
      const box = (await thumb.boundingBox())!;
      // These consecutive centres round to the same pixel. Compare the top arc
      // in a fixed crop above the rail, away from the changing value label.
      const clip = { x: Math.floor(box.x) - 4, y: Math.floor(box.y) - 4, width: box.width + 8, height: 5 };
      const before = await page.screenshot({ clip });
      await thumb.press("ArrowRight");
      await expect(thumb).toHaveAttribute("aria-valuenow", "60.2");
      await expect(thumb).toHaveCSS("outline-width", "2px");
      expect((await page.screenshot({ clip })).equals(before)).toBe(false);
    });
  }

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

  test(`${brand} · the value bubble aligns to the pixel grid without moving its caret`, async ({ page }) => {
    const root = await openStory(page, "slider--playground", brand, "defaultValue:60");
    const thumb = root.getByRole("slider");
    await page.keyboard.press("Tab");
    await thumb.focus();
    await expect(thumb).toHaveAttribute("aria-valuenow", "60");
    for (const width of [320, 343]) {
      await root.getByRole("group").evaluate((el, width) => { el.style.width = `${width}px`; }, width);
      await checkBubble(thumb);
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
