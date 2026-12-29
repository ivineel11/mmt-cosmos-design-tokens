import { test, expect } from "@playwright/test";

test("Compare both pages across all five directions and open a clean preview", async ({
  page,
}) => {
  await page.goto("/cosmos/compare");
  const tray = page.getByRole("region", { name: "Compare covers" });
  const modes = [
    ["Altitude", "/cosmos/altitude", ".altitude"],
    ["Departures", "/cosmos/departures", ".dp-cover"],
    ["Travel tags", "/cosmos/tags", ".tags-colours"],
    ["Typography", "/cosmos/typography", ".cg-colour-hero"],
    ["Live samples", "/cosmos/lab", ".cg-inkwell"],
  ];
  await tray.getByRole("link", { name: "Colours", exact: true }).click();
  for (const [name, path, selector] of modes) {
    await tray.getByRole("button", { name, exact: true }).click();
    await expect(page.locator(selector)).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      "Colours",
    );
    await expect(
      tray.getByRole("link", { name: "Open " + name + " preview" }),
    ).toHaveAttribute("href", path + "#Colours");
  }
  await tray.getByRole("link", { name: "Home" }).click();
  await page.locator("header").getByRole("link", { name: "Tokens" }).click();
  await expect(page.locator("h1")).toHaveText("Token explorer");
  await tray.getByRole("button", { name: "Travel tags" }).click();
  await expect(page.locator(".tags-cover h1")).toHaveText("Cosmos");
  await tray.getByRole("link", { name: "Open Travel tags preview" }).click();
  await expect(page).toHaveURL(/\/cosmos\/tags$/);
  await expect(tray).toHaveCount(0);
  await page
    .locator(".tags-collection")
    .getByRole("link", { name: "Tokens" })
    .click();
  await expect(page.locator("h1")).toHaveText("Token explorer");
});

test("The two lighting choices have distinct token palettes and working shortcuts", async ({
  page,
}) => {
  await page.goto("/cosmos/altitude#Colours");
  const light = page.getByRole("group", { name: "Mountain light" });
  await expect(light.getByRole("button", { name: "Dusk" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".altitude-stops")).toContainText("#FF4929");
  await light.getByRole("button", { name: "Daylight" }).click();
  const colours = page.getByRole("group", { name: "Daylight colours" });
  await expect(colours.getByRole("button")).toHaveCount(6);
  const blue = colours.getByRole("button", { name: "Open Azure 400 palette" });
  await expect(blue).toContainText("#48BBFF");
  await blue.click();
  await expect(page.locator("#ramp-azure")).toBeFocused();
});

test("The departures board flips and resets before navigating to a chapter", async ({
  page,
}) => {
  await page.goto("/cosmos/departures");
  const tile = page
    .getByRole("group", { name: "Chapter board" })
    .getByRole("link", { name: "Typography" });
  const leaf = tile.locator(".dp-leaf");
  const transform = () => leaf.evaluate((el) => getComputedStyle(el).transform);
  await expect(leaf).toHaveCSS("transform", "none");
  await tile.hover();
  await expect.poll(transform).not.toBe("none");
  await page.mouse.move(0, 0);
  await expect(leaf).toHaveCSS("transform", "none");
  await tile.press("Enter");
  await expect(page.locator("h1")).toHaveText("Typography");
});

test("Reduced motion retains colour details and keyboard access", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cosmos/departures#Colours");
  const palette = page.getByRole("button", { name: "Open Orange palette" });
  await palette.focus();
  await expect(palette.locator(".dp-leaf")).toHaveCSS(
    "transition-duration",
    "0s",
  );
  await expect(palette.locator("code").first()).toContainText("#FF8904");
  await palette.press("Enter");
  await expect(page.locator("#ramp-orange")).toBeFocused();
  await page.goto("/cosmos/tags#Colours");
  const tag = page.getByRole("button", { name: "Open Green palette" });
  await tag.scrollIntoViewIfNeeded();
  const before = await tag.locator("svg").boundingBox();
  await tag.hover();
  await expect(tag.locator("svg > path:first-child")).toHaveCSS(
    "stroke-width",
    "5px",
  );
  expect(await tag.locator("svg").boundingBox()).toEqual(before);
});

test.describe("Compact comparison", () => {
  test.use({ viewport: { width: 320, height: 720 }, hasTouch: true });
  test("Home and Colours stay within the screen and tags work by tap", async ({
    page,
  }) => {
    await page.goto("/cosmos/compare");
    const bar = page.getByRole("region", { name: "Compare covers" });
    const picker = bar.getByRole("combobox");
    for (const name of ["Home", "Colours"]) {
      await bar.getByRole("link", { name, exact: true }).tap();
      for (const label of ["Altitude", "Departures", "Travel tags"]) {
        await picker.tap();
        await page.getByRole("option", { name: label, exact: true }).tap();
        await expect(
          page.getByRole("heading", { level: 1 }),
        ).toHaveAccessibleName(name === "Home" ? "Cosmos" : "Colours");
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(320);
      }
    }
    await page.getByRole("button", { name: "Open Yellow palette" }).tap();
    await expect(page.locator("#ramp-yellow")).toBeFocused();
  });
});
