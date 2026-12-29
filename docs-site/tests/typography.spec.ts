import { test, expect, type Locator } from "@playwright/test";

test("Typography shares the Colours layout and opens the token browser", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const hero = page.locator(".cg-foundation-hero");
  async function layout(width: number) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    return hero.evaluate((el) => {
      const heading = el.querySelector("h1")!,
        lead = el.querySelector("p")!;
      const rect = lead.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      const controls = el.nextElementSibling!.querySelector(
        ".cg-jump, .cg-token-controls",
      )!;
      const control = controls
        .querySelector("input,button")!
        .getBoundingClientRect();
      return {
        top: box.top,
        padding: getComputedStyle(el).padding,
        title: getComputedStyle(heading).fontSize,
        leadSize: getComputedStyle(lead).fontSize,
        left: rect.left,
        leadGap: rect.top - heading.getBoundingClientRect().bottom,
        leadWidth: rect.width,
        gap: Math.round(control.top - box.bottom),
        controlLeft: control.left,
      };
    });
  }
  await page.goto("/cosmos#Colours");
  await expect(hero.locator("h1")).toHaveText("Colours");
  await page.evaluate(() => document.fonts.ready);
  const widths = [320, 390, 640, 641, 768, 1440, 2154];
  const reference = [];
  for (const width of widths) reference.push(await layout(width));
  await page
    .locator("header")
    .getByRole("link", { name: "Typography" })
    .click();
  await expect(page).toHaveURL(/\/cosmos#Typography$/);
  await expect(hero.locator("h1")).toHaveText("Typography");
  await expect(
    page.getByRole("region", { name: "Compare Typography heroes" }),
  ).toHaveCount(0);
  for (const [i, width] of widths.entries()) {
    expect(reference[i].leadGap).toBe(24);
    expect(await layout(width), String(width)).toEqual({
      ...reference[i],
      leadGap: width > 640 ? 40 : 24,
    });
    const lead = (await hero.locator("p").boundingBox())!;
    const art = (await hero.locator("button").boundingBox())!;
    if (width > 544) {
      const heading = (await hero.locator("h1").boundingBox())!;
      const textCenter = (heading.y + lead.y + lead.height) / 2;
      expect(Math.abs(art.y + art.height / 2 - textCenter)).toBeLessThan(1);
    }
    expect(art.x).toBeGreaterThan(lead.x + lead.width);
    expect(art.x + art.width).toBeLessThanOrEqual(width);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  await page
    .getByRole("searchbox", { name: "Filter tokens" })
    .fill("headline.large.heavy");
  await page.getByText("headline.large.heavy", { exact: true }).click();
  await expect(
    page
      .getByRole("dialog", { name: "headline.large.heavy" })
      .getByText("Account settings", { exact: true }),
  ).toBeVisible();
});

// Canvas readback can switch rasterizers. Measure ink coverage with a small
// tolerance for antialiased edges. A pull must change significantly more.
function ink(canvas: Locator) {
  return canvas.evaluate((el: HTMLCanvasElement) => {
    const { data } = el
      .getContext("2d")!
      .getImageData(0, 0, el.width, el.height);
    let sum = 0;
    for (let i = 3; i < data.length; i += 4) sum += data[i];
    return sum;
  });
}

test("Dragging and keyboard activation bend the letter, then restore it", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cosmos#Typography");
  const canvas = page.locator(".cg-curve-editor canvas");
  const button = page.getByRole("button", { name: "Bend the lowercase a" });
  await expect(button).toBeDisabled();
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => ink(canvas)).toBeGreaterThan(0);
  const rest = await ink(canvas);
  const change = async () => Math.abs((await ink(canvas)) / rest - 1);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(button).toBeEnabled();
  const box = (await button.boundingBox())!;
  const x = box.x + box.width / 2,
    y = box.y + box.height * 0.1;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + box.width * 0.7, y + 38, { steps: 5 });
  await expect.poll(change).toBeGreaterThan(0.02);
  await page.mouse.up();
  await expect.poll(change).toBeLessThan(0.01);
  await button.press("Enter");
  await expect.poll(change).toBeGreaterThan(0.02);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(change).toBeLessThan(0.01);
  await page.mouse.move(x, y);
  await page.mouse.click(x, y);
  expect(await change()).toBeLessThan(0.01);
  await page.emulateMedia({ forcedColors: "active" });
  await expect(canvas).toBeHidden();
  await expect(page.locator("h1")).toBeVisible();
});

test.describe("Phone", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  test("Tap to bend in dark mode, without leaving the chapter", async ({
    page,
  }) => {
    await page.goto("/cosmos#Typography");
    const canvas = page.locator(".cg-curve-editor canvas");
    await expect(canvas).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(() => ink(canvas)).toBeGreaterThan(0);
    const rest = await ink(canvas);
    const change = async () => Math.abs((await ink(canvas)) / rest - 1);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.getByRole("button", { name: "Bend the lowercase a" }).tap();
    await expect.poll(change).toBeGreaterThan(0.02);
    await expect.poll(change).toBeLessThan(0.01);
    await expect(page).toHaveURL(/#Typography$/);
  });
});

test("The five roles open the scale, with editable samples, valid weights and brand-specific code", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cosmos#Typography");
  const styles = page.getByRole("region", { name: "Text styles" });
  const scale = page.getByRole("region", { name: "Type scale" });
  const rows = scale.locator(".cg-role-row");
  await expect(styles.locator(".cg-role-row")).toHaveCount(5);
  const weight = scale.getByRole("combobox", { name: "Style weight" });
  await expect(weight).toHaveText("Heavy");
  await weight.click();
  await expect(page.getByRole("option")).toHaveText(["Heavy"]);
  await page.keyboard.press("Escape");
  await styles.getByRole("button", { name: /^Paragraph / }).click();
  await expect(scale.getByRole("heading")).toBeFocused();
  await expect(
    scale.getByRole("button", { name: "Paragraph", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(rows.nth(1)).toContainText("22px");
  await page.getByRole("combobox", { name: "Style weight" }).click();
  await expect(page.getByRole("option")).toHaveText(["Regular", "Bold"]);
  await page.getByRole("option", { name: "Bold" }).click();
  await scale.getByLabel("Preview text").fill("Save your preferences");
  await scale.getByLabel("Show guides").check();
  await expect(scale.locator(".cg-guided-text")).toHaveText(
    Array(3).fill("Save your preferences"),
  );
  await expect(scale.locator(".cg-baseline")).toHaveCount(3);
  const preview = rows.nth(1).locator(".cg-guided-text");
  await expect(preview).toHaveCSS("font-family", /^Lato\b/);
  const weights = await page.evaluate(async () => {
    const faces = await Promise.all(
      [400, 700, 800, 900].map((weight) =>
        document.fonts.load(`${weight} 16px Lato`, "Flights"),
      ),
    );
    return faces.flat().map((face) => face.weight);
  });
  expect(weights).toEqual(["400", "700", "800", "900"]);
  const features = /^(?=.*"liga" (?:0|off))(?=.*"dlig" (?:0|off))/;
  await expect(preview).toHaveCSS("font-feature-settings", features);
  await expect(scale.getByLabel("Preview text")).toHaveCSS("font-feature-settings", features);
  await styles.getByRole("combobox").click();
  await page.getByRole("option", { name: "Goibibo" }).click();
  await expect(page.getByLabel("Typeface brand")).toHaveText("Goibibo");
  await expect(preview).toHaveCSS("font-feature-settings", features);
  await expect(preview).toHaveCSS("font-family", /Rubik/);
  await expect(preview).toHaveCSS("font-weight", "600");
  await expect(preview).toHaveCSS("line-height", "22px");
  await rows.nth(1).press("Enter");
  const panel = page.getByRole("dialog", { name: "paragraph.medium.bold" });
  await expect(panel).toContainText("Save your preferences");
  await expect(panel).toContainText("Rubik");
  await panel.getByRole("button", { name: "JS", exact: true }).click();
  await panel
    .getByRole("button", { name: "Copy tokens.paragraph.medium.bold" })
    .click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "tokens.paragraph.medium.bold",
  );
  await page.keyboard.press("Escape");
  await expect(rows.nth(1)).toBeFocused();
  await expect(page.getByRole("combobox", { name: "Platform" })).toHaveText(
    "JS",
  );
  const usage = page.getByRole("region", { name: "Usage guidelines" });
  const label = usage.getByText("Save changes", { exact: true });
  await expect(label).toHaveCSS("font-weight", "600");
  await usage.getByLabel("Show measurements").check();
  await expect(
    usage.getByText("14px / 22px · 400", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Heavy 700" }).click();
  await page.getByLabel("Typeface preview text").fill("Sample text");
  await expect(page.getByText("Sample text", { exact: true })).toHaveCSS(
    "font-weight",
    "700",
  );
  await page.getByLabel("Typeface brand").click();
  await page.getByRole("option", { name: "myBiz" }).click();
  await expect(styles.getByRole("combobox")).toHaveText("myBiz");
  await expect(preview).toHaveCSS("font-family", /^Lato\b/);
  await expect(label).toHaveCSS("font-weight", "800");
  await expect(preview).toHaveCSS("font-weight", "700");
  await expect(page.getByText("Sample text", { exact: true })).toHaveCSS(
    "font-weight",
    "800",
  );
});

test("All typography tokens are grouped, searchable and inspectable", async ({
  page,
}) => {
  await page.goto("/cosmos#Typography");
  const jump = page.getByRole("group", { name: "On this page" });
  await expect(jump.getByRole("button")).toHaveCount(5);
  await jump.getByRole("button", { name: "Typography tokens" }).click();
  await expect(
    page.getByRole("heading", { name: "Typography tokens" }),
  ).toBeFocused();
  const reference = page.locator(".cg-type-reference");
  await expect(reference.locator(".cg-token-count")).toHaveText([
    "36",
    "3",
    "8",
    "18",
    "19",
  ]);
  await reference.getByRole("button", { name: /Text styles/ }).click();
  await reference.getByRole("button", { name: /Show more/ }).press("Enter");
  await expect(reference.locator(".cg-token-row")).toHaveCount(36);
  await expect(reference.locator(".cg-token-row").last()).toBeFocused();
  const filter = reference.getByRole("searchbox");
  await filter.fill("no-match");
  await expect(reference.getByRole("status")).toBeVisible();
  await filter.fill("weight.heavy");
  await reference.getByRole("button", { name: /^weight.heavy/ }).click();
  await expect(
    page.getByRole("dialog", { name: "weight.heavy" }),
  ).toContainText("fontWeight.heavy");
});

test.describe("Narrow typography guide", () => {
  test.use({
    viewport: { width: 320, height: 720 },
    hasTouch: true,
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  test("The phone menus, guides and inspector support long text", async ({
    page,
  }) => {
    await page.goto("/cosmos#Typography");
    await page
      .getByRole("group", { name: "On this page" })
      .getByRole("button", { name: "Type scale" })
      .tap();
    const scale = page.getByRole("region", { name: "Type scale" });
    await scale.getByRole("combobox", { name: "Text role" }).tap();
    await page.getByRole("option", { name: "Body" }).tap();
    await scale.getByRole("combobox", { name: "Style weight" }).tap();
    await page.getByRole("option", { name: "Heavy" }).tap();
    await scale
      .getByLabel("Preview text")
      .fill("Exploring typography across small screens. ".repeat(2));
    await scale.getByLabel("Show guides").tap();
    const first = scale.locator(".cg-guided-text").first();
    expect(await first.evaluate((el) => el.clientHeight)).toBeGreaterThan(24);
    await first.tap();
    const panel = page.getByRole("dialog", { name: "body.large.heavy" });
    await expect(panel).toBeVisible();
    await panel.getByRole("button", { name: "Swift" }).tap();
    await expect(panel).toContainText("CosmosTokens.bodyLargeHeavyFontFamily");
    expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    );
    await panel.getByRole("button", { name: "Close token details" }).tap();
    await scale.getByRole("combobox", { name: "Text role" }).tap();
    await page.getByRole("option", { name: "Paragraph" }).tap();
    await expect(
      scale.getByRole("combobox", { name: "Style weight" }),
    ).toHaveText("Regular");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
    await expect(page.locator("main h2")).toHaveCount(5);
    expect(
      await page
        .locator("main h2")
        .evaluateAll((nodes) =>
          nodes.map((el) => getComputedStyle(el).fontSize),
        ),
    ).toEqual(Array(5).fill("28px"));
  });
});
