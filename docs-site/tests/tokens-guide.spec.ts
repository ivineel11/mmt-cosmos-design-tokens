import { test, expect } from "@playwright/test";
import { fillRgba } from "./fill-rgba";

test("The flight example shows the token colour and links to its definition", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/cosmos#Tokens");
  const intro = page.getByRole("region", { name: "What are design tokens?" });
  const value = intro.locator(".cg-ink-example i");
  await expect(value).toBeVisible();
  await expect(intro.getByText("Non-stop · 2h 10m")).toHaveCSS(
    "color",
    await value.evaluate((el) => getComputedStyle(el).backgroundColor),
  );
  await intro.getByRole("link", { name: "color.text-secondary" }).click();
  await expect(page.locator("article h2")).toHaveText("color.text-secondary");
});

test("A brand changes both fills and keeps the checkbox focus ring", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cosmos#Tokens");
  await page.getByRole("button", { name: "Why use tokens?" }).click();
  const example = page.getByRole("region", { name: "Why use tokens?" });
  await expect(example.locator("h2")).toBeFocused();
  const checkbox = example.locator('input[type="checkbox"] + span');
  const button = example.locator("button[data-hierarchy]");
  const roles = example.getByRole("definition");
  await page
    .getByRole("group", { name: "Button state" })
    .getByRole("button", { name: "Default" })
    .click();
  for (const [brand, primitive, rgb] of [
    ["MakeMyTrip", "color.azure.700", [0, 136, 255]],
    ["myBiz", "color.pomegranate.400", [255, 73, 41]],
    ["Goibibo", "color.thunderbird.600", [244, 89, 0]],
  ] as const) {
    const colour = `rgb(${rgb.join(", ")})`;
    await example.getByRole("combobox", { name: "Example brand" }).click();
    await page.getByRole("option", { name: brand }).click();
    await expect(roles.first()).toContainText(primitive);
    await expect(roles.last()).toContainText("color.azure.700");
    await expect(page.locator(".cg-tier-flow")).toContainText(primitive);
    await expect(page.locator(".cg-tier-fill")).toHaveCSS(
      "background-color",
      colour,
    );
    await expect(page.locator(".cg-state-sample button")).toHaveCSS(
      "background-color",
      colour,
    );
    await expect.poll(() => fillRgba(button)).toEqual([...rgb, 255]);
    await expect.poll(() => fillRgba(checkbox, "::after")).toEqual([...rgb, 255]);
    await expect(checkbox.evaluate((node) =>
      getComputedStyle(node.parentElement!, "::before").boxShadow,
    )).resolves.toContain("rgb(0, 136, 255)");
  }
});

test("Colour examples pair text with its surface", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cosmos#Tokens");
  await page.getByRole("button", { name: "Choosing tokens" }).click();
  const message = page.getByText("Booking confirmed", { exact: true });
  const badge = page
    .locator('[data-type="text"][data-intent="success"]')
    .filter({
      hasText: /^Confirmed$/,
    });
  await expect(message).toHaveCSS("color", "rgb(0, 130, 54)");
  await expect(message).toHaveCSS("background-color", "rgb(240, 253, 244)");
  await expect(badge).toHaveCSS("background-color", "rgb(0, 130, 54)");
  await expect(badge.getByText("Confirmed", { exact: true })).toHaveCSS(
    "color",
    "rgb(255, 255, 255)",
  );
});

test("Best practices contrasts an invalid check-out with an advisory and traces the error tokens", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/cosmos#Tokens");
  await page.getByRole("button", { name: "Best practices" }).click();
  const practices = page.getByRole("region", { name: "Best practices" });
  await expect(practices.locator("h2")).toBeFocused();
  const pair = practices.locator(".cg-token-comparison");
  await expect(pair.locator("h3")).toHaveText(["Do", "Don’t"]);
  const dates = pair.locator(".cg-stay-dates");
  await expect(dates).toHaveCount(2);
  for (const example of await dates.all()) {
    await expect(example.getByLabel("Check-in")).toHaveValue("18 June");
    await expect(example.getByLabel("Check-out")).toHaveValue("17 June");
    await expect(example.locator("p")).toHaveText(
      "Choose a date after 18 June.",
    );
  }
  await expect(dates.first().getByLabel("Check-out")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(dates.first().locator("p")).toHaveCSS("color", "rgb(193, 0, 7)");
  await expect(dates.first().locator("p svg")).toBeVisible();
  await expect(dates.last().getByLabel("Check-out")).not.toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(dates.last().locator("p")).toHaveCSS("color", "rgb(166, 95, 0)");
  await expect(practices.getByRole("definition")).toHaveText([
    /input\.supporting-error.*color\.text-danger/,
    /input\.supporting-icon-error.*color\.icon-danger/,
    /input\.border-error-default.*color\.border-danger-strong/,
  ]);
  await practices
    .getByRole("link", { name: "input.supporting-error", exact: true })
    .click();
  await expect(page.locator("article h2")).toHaveText("input.supporting-error");
  await expect(
    page.getByRole("link", { name: "color.text-danger", exact: true }),
  ).toBeVisible();
});

for (const width of [320, 768, 1440]) {
  test(
    "Semantic token names and spacing code are usable at " + width + "px",
    async ({ page, context }) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.setViewportSize({ width, height: 720 });
      await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
      await page.goto("/cosmos#Tokens");
      await page.getByRole("button", { name: "Token names" }).click();
      const name = page.getByRole("region", {
        name: "How to read token names",
      });
      await expect(name.locator("h2")).toBeFocused();
      await expect(name).toContainText("solid palette");
      await expect(name).toContainText("button.state-layer-opacity-pressed");
      const formats = name.locator(".cg-name-formats");
      await expect(formats).toBeHidden();
      await name.getByText("Figma names and CSS variables").press("Enter");
      await expect(formats).toBeVisible();
      await expect(name.locator(".cg-name-parts dt")).toHaveText([
        "Foundation",
        "Property",
        "Role",
        "State",
      ]);
      await page.evaluate(() => document.fonts.ready);
      const origin = () =>
        name
          .locator(".cg-name-parts")
          .evaluate((el) => el.getBoundingClientRect().left);
      const prefix = await origin();
      for (const [state, semantic, reference, colour] of [
        [
          "Hover",
          "color.control-brand-hover",
          "color.azure.800",
          "rgb(8, 104, 197)",
        ],
        [
          "Pressed",
          "color.control-brand-pressed",
          "color.azure.900",
          "rgb(13, 88, 155)",
        ],
        [
          "Default",
          "color.control-brand",
          "color.azure.700",
          "rgb(0, 136, 255)",
        ],
      ]) {
        const option = name.getByRole("button", { name: state });
        await expect(option).toBeVisible();
        await option.press("Enter");
        await expect(option).toHaveAttribute("aria-pressed", "true");
        expect(await origin()).toBeCloseTo(prefix, 1);
        await expect(option).toHaveCSS("font-weight", "600");
        await expect(formats.locator("code")).toHaveText([
          semantic.replace(".", "/"),
          `var(--${semantic.replace(".", "-")})`,
        ]);
        await expect(name.locator(".cg-name-result code")).toHaveText([
          semantic,
          reference,
        ]);
        await expect(name.locator(".cg-name-parts code")).toHaveText(
          state === "Default"
            ? ["color", "control", "brand"]
            : ["color", "control", "brand", state.toLowerCase()],
        );
        await expect(name.locator("button[data-hierarchy]")).toHaveCSS(
          "background-color",
          colour,
        );
      }
      await page.getByRole("button", { name: "Figma and code" }).click();
      await expect(page.locator(".cg-route-fields")).toHaveCSS(
        "row-gap",
        "16px",
      );
      const platform = page.getByRole("group", { name: "Code platform" });
      const code = page.locator("pre code");
      for (const [tool, value] of [
        ["CSS", "gap: var(--space-md)"],
        ["JavaScript", "gap: tokens.space.md"],
        ["Swift", "VStack(spacing: CosmosTokens.spaceMd)"],
        ["Kotlin", "CosmosTokens.spaceMd"],
      ]) {
        const choice = platform.getByRole("button", { name: tool });
        await expect(choice).toBeVisible();
        await choice.click();
        await expect(code).toContainText(value);
        await expect(choice).toHaveAttribute("aria-pressed", "true");
        const form = await page
          .locator(".cg-token-workflows .cg-token-stage")
          .boundingBox();
        const snippet = await page.locator(".cg-snippet").boundingBox();
        if (width === 1440) {
          expect(snippet!.y).toBeCloseTo(form!.y, 0);
          expect(snippet!.height).toBeCloseTo(form!.height, 0);
        } else {
          expect(snippet!.y).toBeGreaterThan(form!.y + form!.height);
        }
        await expect(choice).toHaveCSS("font-weight", "600");
        await expect(
          platform.getByRole("button", { pressed: false }).first(),
        ).toHaveCSS("font-weight", "500");
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }
      await page.getByRole("button", { name: /Copy Column/ }).click();
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        await code.innerText(),
      );
      await page.getByRole("link", { name: "Next Token Explorer" }).click();
      await expect(
        page.getByRole("combobox", { name: "Platform" }),
      ).toContainText("Kotlin");
      await page.goBack();
      await expect(
        platform.getByRole("button", { name: "Kotlin" }),
      ).toHaveAttribute("aria-pressed", "true");
    },
  );
}

test("The Figma gap example links to the matching token in the selected platform", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cosmos#Tokens");
  await page.getByRole("button", { name: "Figma and code" }).click();
  const workflow = page.getByRole("region", {
    name: "Using tokens in Figma and code",
  });
  await expect(workflow.getByRole("list")).toContainText("space/md");
  await workflow.getByRole("button", { name: "Swift" }).click();
  await workflow.getByRole("link", { name: "space.md" }).click();
  await expect(page).toHaveURL("/cosmos#token/space.md");
  await expect(page.locator("article h2")).toHaveText("space.md");
  await expect(page.getByRole("combobox", { name: "Platform" })).toContainText(
    "Swift",
  );
  await expect(page.locator("main")).toContainText("CosmosTokens.spaceMd");
});

test("Global search distinguishes the introduction and the full list", async ({
  page,
}) => {
  await page.goto("/cosmos");
  for (const [query, destination] of [
    ["Tokens", "Tokens"],
    ["Token Explorer", "TokenExplorer"],
  ]) {
    await page.getByRole("button", { name: "Search Cosmos" }).click();
    const search = page.getByRole("dialog").getByRole("combobox");
    await search.fill(query);
    await search.press("Enter");
    await expect(page.locator("main h1")).toHaveText(
      destination === "Tokens" ? "Design Tokens" : query,
    );
    await expect(page).toHaveURL("/cosmos#" + destination);
  }
});
