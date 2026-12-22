import { expect, test } from "@playwright/test";

test("Cover uses Timeless Sans and the pinned chapter changes with scroll", async ({
  page,
}) => {
  await page.goto("/cosmos");
  await expect(page).toHaveTitle("Cosmos · MakeMyTrip");
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "Cosmos",
  );
  await expect(page.locator("header > a")).toHaveAccessibleName("Cosmos");
  await expect(page.locator("h1")).toHaveCSS("font-family", /Timeless Sans/i);
  await page.evaluate(() => document.fonts.ready);
  const statement = page.locator(".cg-statement");
  const read = () =>
    statement.evaluate((el) => [
      getComputedStyle(el).backgroundColor,
      getComputedStyle(el.querySelector("span:last-child")!)
        .webkitTextFillColor,
    ]);
  const before = await read();
  await page.locator(".cg-story").evaluate((el) =>
    window.scrollTo({
      top: el.getBoundingClientRect().bottom - innerHeight,
      behavior: "instant",
    }),
  );
  await expect.poll(read).not.toEqual(before);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      ),
    )
    .toBe(0);
  await page
    .getByRole("link", { name: "Colours", exact: true })
    .first()
    .click();
  await expect(page.locator(".cg-ramp")).toHaveCount(16);
  expect(
    await page
      .locator("h1,h2,h3")
      .evaluateAll((nodes) =>
        nodes.every(
          (el) => (parseFloat(getComputedStyle(el).letterSpacing) || 0) >= 0,
        ),
      ),
  ).toBe(true);
});

test("Each chapter previews its own subject and resets on pointer exit", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1200, height: 1050 });
  await page.goto("/cosmos");
  await page
    .locator(".cg-panels")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  const previews = [
    [
      ".cg-mixture circle:first-child",
      "transform",
      "matrix(1, 0, 0, 1, 0, -32)",
    ],
    [".cg-aa", "font-weight", "790"],
    [".cg-layer:last-of-type", "transform", "matrix(1, 0, 0, 1, 0, -50)"],
    [".cg-knob", "transform", "matrix(1, 0, 0, 1, 96, 0)"],
  ];
  for (const [selector, property, target] of previews) {
    const art = page.locator(selector);
    const card = page.locator(".cg-cell").filter({ has: art });
    const rest = await art.evaluate(
      (el, key) => getComputedStyle(el).getPropertyValue(key),
      property,
    );
    expect(rest).not.toEqual(target);
    await card.hover();
    await expect(art).toHaveCSS(property, target);
    await page.mouse.move(2, 2);
    await expect(art).toHaveCSS(property, rest);
  }
});

test("Keyboard previews stay usable with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cosmos/typography");
  await expect(page.locator(".cg-aircraft")).toHaveCSS(
    "animation-name",
    "none",
  );
  await page.locator("#cg-index").focus();
  await page.keyboard.press("Tab");
  await expect(page.locator(".cg-cell").first()).toBeFocused();
  const disc = page.locator(".cg-mixture circle:first-child");
  await expect(disc).toHaveCSS("transition-duration", "0s");
  await expect(disc).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, -32)");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "Colours",
  );
  const palettes = page.getByRole("button", { name: "Palettes", exact: true });
  await palettes.press("Enter");
  await expect(page.locator("#cg-palettes")).toBeFocused();
  const jump = page.getByRole("combobox", { name: "Jump to palette" });
  await expect(jump).toHaveText("Jump to palette");
  await jump.press("Space");
  const menu = page.getByRole("listbox");
  await expect(menu).toBeInViewport({ ratio: 1 });
  await expect(menu.getByRole("option")).toHaveCount(16);
  await page.keyboard.press("End");
  await expect(menu.getByRole("option", { name: "Thunderbird" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(jump).toBeFocused();
  await jump.press("Enter");
  await page.keyboard.press("v");
  await expect(menu.getByRole("option", { name: "Violet" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#ramp-violet")).toBeFocused();
  await expect(page.locator("#ramp-violet")).toBeInViewport();
  await expect(jump).toHaveText("Jump to palette");
});

test("Interactive cover cycles live components, retains state and links to the measured token", async ({
  page,
}) => {
  await page.goto("/cosmos/lab");
  const sample = page.getByRole("group", { name: "Component samples" });
  const next = sample.getByRole("button", { name: "Next component" });
  await sample.getByRole("button", { name: "Add a trip" }).click();
  await expect(
    sample.getByRole("button", { name: "Trip added" }),
  ).toHaveAttribute("aria-pressed", "true");
  await next.click();
  const alerts = sample.getByRole("switch");
  await alerts.click();
  await expect(alerts).not.toBeChecked();
  await next.click();
  const filter = sample.getByRole("button", { name: "Non-stop" });
  await filter.click();
  await expect(filter).toHaveAttribute("aria-pressed", "false");
  await next.click();
  await expect(
    sample.getByRole("button", { name: "Trip added" }),
  ).toBeVisible();
  await sample.getByRole("link", { name: /button.radius-lg/ }).click();
  await expect(page.locator("h1")).toHaveText("button.radius-lg");
  await expect(page.locator("header > a")).toHaveAccessibleName("Cosmos");
});

test("Interactive colour sample copies its primitive and links to its palette", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/cosmos/lab#Colours");
  await page
    .getByRole("group", { name: "Colour samples" })
    .getByRole("button", { name: "Orange 500" })
    .click();
  await page.getByRole("button", { name: "Copy #FF6900" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "#FF6900",
  );
  await page
    .locator(".cg-ink-detail")
    .getByRole("button", { name: "Orange 500" })
    .click();
  await expect(page.locator("#ramp-orange")).toBeFocused();
});

test("The palette fans asymmetrically, resets and exposes real token data", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/cosmos#Colours");
  const deck = page.getByRole("group", { name: "Azure palette" });
  const active = deck.getByRole("button", { name: /Azure 400,/ });
  const positions = () =>
    deck
      .locator(".cg-tile")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
  await expect(active).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await deck.scrollIntoViewIfNeeded();
  const rest = await positions();
  await active.hover();
  await expect
    .poll(async () => rest[4] - (await positions())[4])
    .toBeGreaterThan(96);
  const raised = await positions();
  expect(raised[4]).toBeLessThan(raised[3]);
  expect(raised[3]).toBeLessThan(raised[2]);
  expect(raised[2]).toBeLessThan(raised[1]);
  expect(raised[3]).toBeLessThan(raised[5]);
  expect(raised[5]).toBeLessThan(raised[6]);
  await expect(active.locator(".cg-tile-info")).toHaveCSS("opacity", "1");
  await page.mouse.move(4, 4);
  await expect.poll(positions).toEqual(rest);
  const below = page.getByRole("group", { name: "Neutral palette" });
  const before = await below.boundingBox();
  await active.click();
  const panel = page.getByRole("dialog", { name: "color.azure.400" });
  await expect(panel).toBeVisible();
  expect((await panel.boundingBox())!.x).toBeGreaterThan(
    page.viewportSize()!.width / 2,
  );
  expect(await below.boundingBox()).toEqual(before);
  await expect(panel).toContainText("Azure ramp, step 400");
  await deck.getByRole("button", { name: /Azure 500,/ }).click();
  await expect(
    page.getByRole("dialog", { name: "color.azure.500" }),
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(1);
  await active.click();
  await panel.getByRole("button", { name: "Copy #48BBFF" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "#48BBFF",
  );
  await panel.getByRole("link", { name: "View token" }).click();
  await expect(page.locator("h1")).toHaveText("color.azure.400");
});

test("The palette follows movement within a shade and across the wide end card", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/cosmos#Colours");
  const deck = page.getByRole("group", { name: "Pomegranate palette" });
  await deck.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  const buttons = deck.getByRole("button");
  const card = buttons.nth(4);
  const tile = card.locator(".cg-tile");
  const strip = (await card.boundingBox())!;
  const row = (await deck.boundingBox())!;
  const end = (await buttons.last().boundingBox())!;
  expect(strip.height).toBe(70);
  expect(end.width).toBeCloseTo(row.width / 4, 0);
  expect((await tile.boundingBox())!.width).toBeCloseTo(end.width, 0);
  await expect(tile).toHaveCSS("transition-duration", "0.22s");
  await expect(card.locator(".cg-tile-info")).toHaveCSS(
    "transition-duration",
    "0.1s",
  );
  const y = strip.y + 35;
  const motion = (i: number) =>
    buttons
      .nth(i)
      .locator(".cg-tile")
      .evaluate((el) => {
        const matrix = new DOMMatrix(getComputedStyle(el).transform);
        return {
          rise: -matrix.f,
          tilt: (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI,
        };
      });
  await page.mouse.move(strip.x + strip.width * 0.5, y);
  await expect(tile).toHaveCSS("transition-duration", "0.12s");
  await expect.poll(async () => (await motion(4)).rise).toBeCloseTo(94, 0);
  const previous = (await page
    .getByRole("group", { name: "Red palette" })
    .boundingBox())!;
  const clearance =
    (await tile.boundingBox())!.y - previous.y - previous.height;
  expect(clearance).toBeGreaterThanOrEqual(40);
  expect((await motion(4)).tilt).toBeCloseTo(-1.5, 1);
  expect((await motion(3)).rise).toBeCloseTo(61, -1);
  expect((await motion(5)).rise).toBeCloseTo(8, -1);
  await page.mouse.move(strip.x + strip.width * 0.82, y);
  await expect.poll(async () => (await motion(5)).rise).toBeGreaterThan(30);
  await expect(card).toHaveAttribute("data-raised", "true");
  await page.mouse.move(strip.x + strip.width * 0.82, strip.y - 40);
  await expect(card).toHaveAttribute("data-raised", "true");
  await page.mouse.move(strip.x + strip.width * 0.25, y, { steps: 5 });
  await page.mouse.move(end.x + end.width - 10, y, { steps: 14 });
  await expect.poll(async () => (await motion(10)).rise).toBeCloseTo(94, 0);
  await expect.poll(async () => (await motion(9)).rise).toBeLessThan(0.5);
  await expect(buttons.last().locator(".cg-tile-info")).toHaveCSS(
    "opacity",
    "1",
  );
  expect(await card.boundingBox()).toEqual(strip);
  await page.mouse.move(row.x + 100, row.y + 2);
  await expect(deck.locator('[data-raised="true"]')).toHaveCount(0);
  await expect.poll(async () => (await motion(10)).rise).toBeCloseTo(0, 1);
});

test("Keyboard preview and reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cosmos#Colours");
  const deck = page.getByRole("group", { name: "Neutral palette" });
  await deck.getByRole("button").first().press("ArrowRight");
  const next = deck.getByRole("button").nth(1);
  await expect(next).toBeFocused();
  await expect(next.locator(".cg-tile-info")).toHaveCSS("opacity", "1");
  await expect(next.locator(".cg-tile")).toHaveCSS("transition-duration", "0s");
  await next.press("Enter");
  const panel = page.getByRole("dialog", { name: "color.neutral.50" });
  await expect(
    panel.getByRole("button", { name: "Close token details" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(next).toBeFocused();
  await expect(next).toHaveAttribute("aria-expanded", "false");
});

test.describe("Narrow touch palette", () => {
  test.use({ viewport: { width: 320, height: 740 }, hasTouch: true });
  test("Both cover directions fit and can be used by touch", async ({
    page,
  }) => {
    await page.goto("/cosmos#Colours");
    await page.getByRole("button", { name: "Palettes", exact: true }).tap();
    await page.getByRole("combobox", { name: "Jump to palette" }).tap();
    await page.getByRole("option", { name: "Pomegranate" }).tap();
    await expect(page.locator("#ramp-pomegranate")).toBeFocused();
    await page.goto("/cosmos/lab");
    const fit = async () =>
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(320);
    await page.getByRole("button", { name: "Add a trip" }).tap();
    await fit();
    for (let i = 0; i < 2; i++) {
      await page.getByRole("button", { name: "Next component" }).tap();
      await fit();
    }
    await page.goto("/cosmos/lab#Colours");
    await page
      .getByRole("group", { name: "Colour samples" })
      .getByRole("button", { name: "Green 500" })
      .tap();
    await expect(page.locator(".cg-ink-detail strong")).toHaveText("#00C950");
    await fit();
  });
  test("Tap, jump and read both ends of the palette", async ({ page }) => {
    await page.goto("/cosmos#Colours");
    await page.getByRole("combobox", { name: "Jump to palette" }).tap();
    await page.getByRole("option", { name: "Pomegranate" }).tap();
    const choices = page
      .getByRole("group", { name: "Pomegranate palette" })
      .getByRole("button");
    for (const step of [choices.first(), choices.last()]) {
      await step.tap();
      await expect(step).toHaveAttribute("aria-expanded", "true");
      await expect(step.locator(".cg-tile-info")).toHaveCSS("opacity", "1");
      expect(
        await step
          .locator(".cg-tile-info")
          .evaluate(
            (el) =>
              el.scrollWidth <= el.clientWidth &&
              el.getBoundingClientRect().left >= 0 &&
              el.getBoundingClientRect().right <= innerWidth,
          ),
      ).toBeTruthy();
      const details = page.getByRole("dialog");
      await expect(details).toContainText("color.pomegranate.");
      await expect(details).toBeInViewport({ ratio: 1 });
      expect(
        await details.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
      await details.getByRole("button", { name: "Close token details" }).tap();
      await expect(details).toBeHidden();
      await expect(step).toHaveAttribute("aria-expanded", "false");
    }
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(320);
  });
});

test("Cosmos stays readable while Timeless Sans loads", async ({ page }) => {
  let release!: () => void;
  const delay = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/fonts/timeless.css", async (route) => {
    await delay;
    await route.continue();
  });
  const request = page.waitForRequest("**/fonts/timeless.css");
  await page.goto("/cosmos", { waitUntil: "domcontentloaded" });
  await request;
  await expect(page.locator("h1")).toBeVisible();
  const loaded = () => page.evaluate(() =>
    Array.from(document.fonts).some(
      (font) => font.family.includes("Timeless Sans") && font.status === "loaded",
    ),
  );
  expect(await loaded()).toBe(false);
  release();
  await expect.poll(loaded).toBe(true);
});
