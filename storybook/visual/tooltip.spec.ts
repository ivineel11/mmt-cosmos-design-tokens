import { expect, test, type Locator } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import tokens from "../../dist/web/tokens";
import { openStory, withoutCalcSize } from "./openStory";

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

test.describe("high-density Tooltip outline", () => {
  test.use({ deviceScaleFactor: 3, viewport: { width: 880, height: 600 } });

  test("Info carets cover the bubble border and keep both diagonal edges", async ({ page }) => {
    const root = await openStory(page, "tooltip--side-and-caret", "mmt", "surface:info");
    const bubbles = root.locator('[data-caret="center"]');
    await expect(bubbles).toHaveCount(4);
    const png = await page.screenshot({ scale: "device" });
    const samples = await bubbles.evaluateAll(async (nodes, data) => {
      const image = new Image();
      image.src = "data:image/png;base64," + data;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(image, 0, 0);
      return nodes.map(node => {
        const side = node.getAttribute("data-side");
        const box = node.getBoundingClientRect();
        const dx = side === "left" ? 1 : side === "right" ? -1 : 0;
        const dy = side === "top" ? 1 : side === "bottom" ? -1 : 0;
        const x = box.left + (1 + dx) * box.width / 2;
        const y = box.top + (1 + dy) * box.height / 2;
        // Sample along the centreline, then across both sides of the triangle.
        const pixel = (depth: number, across: number) => {
          const px = Math.floor((x + depth * dx + across * dy) * devicePixelRatio);
          const py = Math.floor((y + depth * dy + across * dx) * devicePixelRatio);
          const rgb = ctx.getImageData(px, py, 1, 1).data;
          return "#" + Array.from(rgb.slice(0, 3), c => c.toString(16).padStart(2, "0")).join("");
        };
        return {
          side,
          centre: [-1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map(d => pixel(d, 0)),
          outline: [-3.25, 3.25].map(a => pixel(2, a)),
        };
      });
    }, png.toString("base64"));
    for (const { side, centre, outline } of samples) {
      expect(centre, side!).toEqual(Array(6).fill(tokens.tooltip["bg-info"].toLowerCase()));
      expect(outline, side!).toEqual(Array(2).fill(tokens.tooltip["border-info"].toLowerCase()));
    }
  });
});

for (const brand of Object.keys(brands)) {
  test(`${brand} · Plain Tooltip and Rich actions match the Figma label widths`, async ({ page }) => {
    const rubik = brand === "goibibo";
    const plain = await openStory(page, "tooltip--playground", brand, "label:Label");
    await expect(plain.getByRole("tooltip")).toHaveCSS("width", rubik ? "55px" : "53px");
    const rich = await openStory(page, "tooltip--figma-example", brand,
      "primaryAction.label:Action;secondaryAction.label:Action");
    const actions = rich.getByRole("button", { name: "Action", exact: true });
    await expect(actions).toHaveCount(2);
    for (const action of await actions.all()) await expect(action).toHaveCSS("width", rubik ? "55px" : "52px");
  });

  test(`${brand} · Rich actions round independently without calc-size`, async ({ page }) => {
    await withoutCalcSize(page);
    const root = await openStory(page, "tooltip--playground", brand,
      "type:rich;secondaryAction.label:Secondary;primaryAction.label:Primary");
    const bubble = root.getByRole("dialog");
    const buttons = bubble.getByRole("button", { name: /^(Secondary|Primary)$/ });
    await expect(buttons).toHaveCount(2);
    const check = async () => {
      await expect.poll(() => buttons.evaluateAll(nodes => nodes.every(button => {
        const span = button.querySelector("span")!;
        return button.getBoundingClientRect().width === Math.ceil(span.getBoundingClientRect().width) + 16;
      }))).toBe(true);
      const [first, last] = await buttons.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().toJSON()));
      const frame = (await bubble.boundingBox())!;
      expect(first.y).toBe(last.y);
      expect(Math.max(first.left, last.left) - Math.min(first.right, last.right)).toBe(8);
      expect(frame.width).toBe(first.width + last.width + 24);
    };
    await check();
    await root.evaluate(node => {
      node.setAttribute("dir", "rtl");
      node.dataset.brand = node.ownerDocument.documentElement.dataset.brand === "goibibo" ? "mmt" : "goibibo";
    });
    await page.evaluate(async () => { document.body.getBoundingClientRect(); await document.fonts.ready; });
    await check();
  });

  test(`${brand} · short actions and Close have separate 48 px targets`, async ({ page }) => {
    const root = await openStory(page, "tooltip--playground", brand,
      "type:rich;title:;message:Save;secondaryAction.label:No;primaryAction.label:OK");
    const dialog = root.getByRole("dialog");
    const first = dialog.getByRole("button", { name: "No" });
    const last = dialog.getByRole("button", { name: "OK" });
    const close = dialog.getByRole("button", { name: "Close" });
    for (const dir of ["ltr", "rtl"]) {
      await root.evaluate((node, value) => node.setAttribute("dir", value), dir);
      const a = (await first.boundingBox())!, b = (await last.boundingBox())!, c = (await close.boundingBox())!;
      const middle = (a.x + a.width / 2 + b.x + b.width / 2) / 2;
      const direction = dir === "ltr" ? 1 : -1;
      // Test both sides of the seam, including the far edges of the touch extensions.
      for (const [button, side] of [[first, -1], [last, 1]] as const) {
        for (const offset of [1, 47]) {
          const point = { x: middle + direction * side * offset, y: b.y + b.height / 2 };
          expect(await button.evaluate((node, p) => document.elementFromPoint(p.x, p.y)?.closest("button") === node, point)).toBe(true);
        }
      }
      expect(b.y + b.height / 2 - c.y - c.height / 2).toBeGreaterThanOrEqual(48);
      await last.focus();
      await expect(last).toHaveCSS("outline-width", "2px");
    }
  });

  test(`${brand} · Plain Tooltip rounds its visible width and keeps the caret aimed without calc-size`, async ({ page }) => {
    await withoutCalcSize(page);
    const root = await openStory(page, "tooltip--placement", brand, "side:top;caret:center;label:Label");
    const trigger = root.getByRole("button");
    const bubble = page.getByRole("tooltip");
    await trigger.focus();
    await expect(bubble).toBeVisible();
    for (const direction of ["ltr", "rtl"]) {
      await root.evaluate((node, dir) => node.setAttribute("dir", dir), direction);
      await expect(bubble).toHaveCSS("direction", direction);
      await expect.poll(async () => {
        const box = (await bubble.boundingBox())!;
        const anchor = (await trigger.boundingBox())!;
        const { offset } = await caretGeometry(bubble);
        return [Number.isInteger(box.width), Math.abs(box.x + offset - anchor.x - anchor.width / 2) < 0.05];
      }).toEqual([true, true]);
    }
    await trigger.press("Escape");
    await expect(bubble).toBeHidden();
    await expect(trigger).toBeFocused();
    const long = await openStory(page, "tooltip--playground", brand, "label:International%20booking%20with%20two%20connecting%20flights%20and%20extra%20baggage");
    const help = long.getByRole("tooltip");
    await expect(help).toHaveCSS("width", "240px");
    expect((await help.boundingBox())!.height).toBeGreaterThan(32);
  });

  test(`${brand} · the Rich Figma example keeps the design width without changing the Playground`, async ({ page }) => {
    const preview = await openStory(page, "tooltip--figma-example", brand);
    const dialog = preview.getByRole("dialog");
    await expect(dialog).toHaveCSS("width", "320px");
    await expect(dialog.getByRole("button", { name: "Primary" })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Secondary" })).toBeVisible();
    await page.setViewportSize({ width: 260, height: 640 });
    expect((await dialog.boundingBox())!.width).toBeLessThanOrEqual(244);
    await page.setViewportSize({ width: 390, height: 844 });
    const playground = await openStory(page, "tooltip--playground", brand, "type:rich;primaryAction.label:Primary;secondaryAction.label:Secondary");
    expect((await playground.getByRole("dialog").boundingBox())!.width).toBeLessThan(320);
  });

  test(`${brand} · Start and End stay ordered on all four Tooltip edges`, async ({ page }) => {
    const root = await openStory(page, "tooltip--side-and-caret", brand);
    for (const dir of ["ltr", "rtl"]) {
      await root.evaluate((node, direction) => node.setAttribute("dir", direction), dir);
      for (const side of ["left", "right", "top", "bottom"]) {
        const row = root.locator(`[data-side="${side}"]`);
        const horizontal = side === "top" || side === "bottom";
        for (const caret of ["start", "center", "end"]) {
          const { offset, length } = await caretGeometry(row.and(page.locator(`[data-caret="${caret}"]`)));
          const fromStart = horizontal && dir === "rtl" ? length - offset : offset;
          const inset = horizontal ? 18 : 14;
          expect(fromStart).toBeCloseTo(caret === "start" ? inset : caret === "end" ? length - inset : length / 2, 1);
        }
        await expect(row.and(page.locator('[data-caret="none"]')).locator('[aria-hidden="true"]')).toBeHidden();
      }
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

test("a floating Rich footer resizes on brand changes without losing focus", async ({ page }) => {
  await withoutCalcSize(page);
  const root = await openStory(page, "tooltip--placement", "mmt",
    "type:rich;secondaryAction.label:Secondary;primaryAction.label:Primary");
  const trigger = root.getByRole("button");
  const bubble = page.getByRole("dialog");
  await trigger.press("Enter");
  await expect(bubble).toBeFocused();
  const first = bubble.getByRole("button", { name: "Secondary" });
  const last = bubble.getByRole("button", { name: "Primary" });
  await page.keyboard.press("Tab");
  for (const brand of ["mmt", "goibibo", "mybiz"]) {
    await root.evaluate((node, name) => {
      node.dataset.brand = name;
      node.setAttribute("dir", name === "goibibo" ? "rtl" : "ltr");
    }, brand);
    await expect(bubble).toHaveCSS("font-family", brand === "goibibo" ? /^Rubik/ : /^Lato/);
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(async () => {
      const a = (await first.boundingBox())!, b = (await last.boundingBox())!;
      const frame = (await bubble.boundingBox())!;
      return [a.width, b.width].every(Number.isInteger) &&
        Math.abs(frame.width - a.width - b.width - 24) < 0.01 &&
        (brand === "goibibo" ? a.x > b.x : b.x > a.x);
    }).toBe(true);
    await expect(first).toBeFocused();
  }
  await first.press("Enter");
  await expect(bubble).toBeHidden();
  await expect(trigger).toBeFocused();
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
