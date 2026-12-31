import { choose } from "./choose";
import { expect, test, type Page } from "@playwright/test";
import { fillRgba } from "./fill-rgba";

const components = [
  "badge",
  "button",
  "checkbox",
  "chip",
  "chip-vertical",
  "input",
  "list",
  "menu",
  "phone-input",
  "radio",
  "segmented-control",
  "slider",
  "snackbar",
  "switch",
  "tab",
  "tooltip",
];
async function show(page: Page, slug: string) {
  await page.goto("/cosmos#" + slug);
  await expect(
    page.locator(".cg-frame aside nav a[aria-current]"),
  ).toHaveAttribute("href", "#" + slug);
  await expect(page.locator(".cg-demo")).toBeVisible();
}

test("Every component has working variants, guidance and matching token values", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/cosmos#Components");
  await expect(page.locator(".cg-list a")).toHaveCount(components.length);
  for (const slug of components) {
    await show(page, slug);
    await page.getByRole("tab", { name: "Guidelines" }).click();
    await expect(
      page.getByRole("heading", { name: "Usage guidelines" }),
    ).toBeVisible();
    await page.getByRole("tab", { name: "Tokens", exact: true }).click();
    const prefix =
      slug === "chip-vertical"
        ? "chip.vertical-"
        : slug === "phone-input"
          ? "input.country-"
          : slug + ".";
    expect(
      (await page.locator("summary code").first().innerText()).startsWith(
        prefix,
      ),
    ).toBeTruthy();
    await page.getByRole("tab", { name: "Overview" }).click();
    const choices = page.locator(".cg-variant-copy button");
    expect(await choices.count()).toBeGreaterThan(1);
    await expect(page.locator(".bi-sample[inert]")).toHaveCount(
      await choices.count(),
    );
    const field = page.locator(".cg-fields").getByRole("combobox").first();
    const initial = await field.innerText();
    await choices.last().click();
    await expect(choices.last()).toHaveAttribute("aria-pressed", "true");
    await expect(field).not.toHaveText(initial);
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(field).toHaveText(initial);
  }
  expect(errors).toEqual([]);
});

test("All previews fit on a narrow phone, including in dark mode", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  for (const slug of components) {
    await show(page, slug);
    await expect(page.locator(".cg-demo")).toHaveAttribute("data-brand", "mmt");
    await expect(page.getByRole("combobox", { name: / brand$/i })).toHaveText(
      "MakeMyTrip",
    );
    expect(
      await page.evaluate(() => document.body.scrollWidth),
      slug,
    ).toBeLessThanOrEqual(320);
    expect(
      await page
        .locator(".cg-demo")
        .evaluate((el) => el.scrollWidth - el.clientWidth),
      slug,
    ).toBeLessThanOrEqual(1);
    expect(
      await page
        .locator(".bi-sample")
        .evaluateAll((cards) =>
          cards.every((card) => card.scrollWidth <= card.clientWidth + 1),
        ),
      slug,
    ).toBe(true);
    for (const name of ["Guidelines", "Accessibility"]) {
      await page.getByRole("tab", { name, exact: true }).click();
      const panel = page.getByRole("tabpanel", { name, exact: true });
      await expect(panel.locator(".bi-scene").first()).toBeVisible();
      expect(
        await panel
          .locator(".bi-reading, .bi-scene")
          .evaluateAll((items) =>
            items.every((el) => el.scrollWidth <= el.clientWidth + 1),
          ),
        slug + " " + name,
      ).toBe(true);
    }
  }
});

test("Changing the product brand leaves the website theme independent", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/cosmos#checkbox?State=checked");
  const demo = page.locator(".cg-demo");
  const box = demo.locator('input[type="checkbox"] + span');
  const label = demo.getByText("Select all travellers");
  const picker = page.getByRole("combobox", { name: "Checkbox brand" });
  const shell = page.locator(".cg-surface");
  const guideFont = await shell.evaluate(
    (node) => getComputedStyle(node).fontFamily,
  );
  const tokens = page.getByRole("tab", { name: "Tokens", exact: true });
  const overview = page.getByRole("tab", { name: "Overview" });
  await tokens.click();
  await page.getByLabel("Filter tokens").fill("checkbox.bg-selected-default");
  await overview.click();

  for (const [name, hex, rgb, font] of [
    ["MakeMyTrip", "#0088FF", [0, 136, 255], /^Lato/],
    ["myBiz", "#FF4929", [255, 73, 41], /^Lato/],
    ["Goibibo", "#F45900", [244, 89, 0], /^Rubik/],
  ] as const) {
    await choose(page, "Checkbox brand", name);
    await expect.poll(() => fillRgba(box, "::after")).toEqual([...rgb, 255]);
    await expect(label).toHaveCSS("font-family", font);
    await tokens.click();
    await expect(page.locator("summary")).toContainText(hex);
    await overview.click();
    await expect(picker).toHaveCSS("font-family", guideFont);
    await expect(shell).toHaveCSS("background-color", "rgb(255, 255, 255)");
  }

  await page.getByRole("button", { name: "Dark theme" }).click();
  await expect(shell).toHaveCSS("background-color", "rgb(10, 10, 10)");
  await expect(picker).toHaveCSS("background-color", "rgb(23, 23, 23)");
  await expect(demo).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect.poll(() => fillRgba(box, "::after")).toEqual([244, 89, 0, 255]);
  await expect(
    page.evaluate(async () => {
      const faces = await document.fonts.load("400 14px Rubik", "₹500");
      return faces.map((face) => face.status);
    }),
  ).resolves.toEqual(["loaded", "loaded"]);

  await page.getByRole("button", { name: "Copy link" }).click();
  const url = await page.evaluate(() => navigator.clipboard.readText());
  expect(url).toContain("#checkbox?Selection=checked&brand=goibibo");
  await page.goto(url);
  await page.reload();
  await expect(picker).toHaveText("Goibibo");
  await expect(demo.getByRole("checkbox")).toBeChecked();
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(picker).toHaveText("MakeMyTrip");
  await expect(demo.getByRole("checkbox")).not.toBeChecked();
  await expect(shell).toHaveCSS("color-scheme", "dark");
});

test("Phone field handles paste, validation and configuration-only links", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await show(page, "phone-input");
  const demo = page.locator(".cg-demo");
  const phone = demo.locator("input[type=tel]");
  await expect(demo.locator(".fi-in")).toHaveCSS(
    "background-image",
    /in\.?.*svg/,
  );
  await phone.fill("+971501234567");
  await expect(demo.getByLabel("Country code")).toHaveValue("AE");
  await phone.fill("99");
  await phone.blur();
  await expect(demo).toContainText("Check the number");
  await page.locator(".cg-fields").getByLabel("Clearable").uncheck();
  await page.getByRole("button", { name: "Copy link" }).click();
  await expect(page.getByText("Copied", { exact: true })).toBeVisible();
  const url = await page.evaluate(() => navigator.clipboard.readText());
  expect(url).toBe(
    new URL("/cosmos#phone-input?Clearable=false", page.url()).href,
  );
  await page.goto(url);
  await expect(phone).toHaveValue("");
  await expect(page.getByLabel("Clearable")).not.toBeChecked();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByLabel("Clearable")).toBeChecked();
});

test("Choose travel options using the keyboard and interact with the preview", async ({
  page,
}) => {
  const demo = page.locator(".cg-demo");
  await show(page, "checkbox");
  await choose(page, "Selection", "Indeterminate");
  const checkbox = demo.getByRole("checkbox");
  await expect(checkbox).toBeChecked({ indeterminate: true });
  await checkbox.press("Space");
  await expect(checkbox).toBeChecked();
  await show(page, "switch");
  await demo.getByRole("switch").press("Space");
  await expect(page.getByLabel("Selection", { exact: true })).toHaveText("On");
  await show(page, "radio");
  await demo.getByRole("radio").first().press("ArrowDown");
  await expect(demo.getByRole("radio").last()).toBeChecked();
  await show(page, "chip");
  await page.getByLabel("Show border").uncheck();
  await page.getByLabel("Show leading image").check();
  const photo = demo.locator("img");
  await expect(photo).toBeVisible();
  await demo.getByRole("button", { name: "Non-stop" }).press("Enter");
  await expect(photo).toBeVisible();
  await choose(page, "Type", "Removable");
  await demo.getByLabel("Remove Non-stop").press("Enter");
  const restore = demo.getByRole("button", { name: "Restore filter" });
  await expect(restore).toBeFocused();
  await restore.press("Enter");
  await expect(
    demo.getByRole("button", { name: "Non-stop", exact: true }),
  ).toBeFocused();
  await expect(demo.getByLabel("Remove Non-stop")).toBeVisible();
  await show(page, "chip-vertical");
  const category = demo.getByRole("button", { name: /Flights/ });
  await category.press("Space");
  await expect(category).toHaveAttribute("aria-pressed", "true");
  await category.press("Enter");
  await expect(category).toHaveAttribute("aria-pressed", "false");
  await show(page, "segmented-control");
  const track = demo.getByRole("radiogroup");
  await expect(track).toHaveAttribute("data-shape", "rounded");
  await choose(page, "Shape", "Pill");
  await expect(track).toHaveAttribute("data-shape", "pill");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(track).toHaveAttribute("data-shape", "rounded");
  await demo.getByRole("radio").first().press("ArrowRight");
  await expect(demo.getByRole("radio").last()).toBeChecked();
  await choose(page, "Edit", "Segment 2");
  await choose(page, "State", "Disabled");
  await expect(demo.getByRole("radio", { name: "List" })).toBeChecked();
  await expect(demo.getByRole("radio", { name: "List" })).toHaveAttribute(
    "tabindex",
    "0",
  );
  await show(page, "slider");
  await choose(page, "Type", "Range");
  await choose(page, "Steps", "Discrete");
  const lower = demo.getByRole("slider").first();
  await lower.press("ArrowRight");
  await expect(lower).toHaveAttribute("aria-valuenow", "5000");
  await show(page, "tab");
  await demo.getByRole("tab").first().press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(demo.getByRole("tabpanel")).toContainText("Panaji");
});

test("Menu keeps mixed commands aligned and returns focus after a nested action", async ({
  page,
}) => {
  await show(page, "menu");
  await choose(page, "Menu brand", "Goibibo");
  await choose(page, "Mode", "Nested");
  const demo = page.locator(".cg-demo");
  const trigger = demo.getByRole("button", { name: "Trip options" });
  await trigger.press("ArrowDown");
  const menu = page.getByRole("menu");
  // Measure the settled panel, not different frames of its scale transition.
  await expect(menu).toHaveCSS("transform", "none");
  await expect(menu).toHaveCSS("font-family", /^Rubik/);
  const save = await menu.getByText("Save trip").boundingBox();
  const share = await menu.getByText("Share trip").boundingBox();
  expect(share!.x).toBe(save!.x);
  await page.keyboard.press("s");
  await expect(
    page.getByRole("menuitem", { name: "Share trip" }),
  ).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("menuitem", { name: "Email" })).toBeFocused();
  await expect(page.getByRole("menuitem", { name: "Email" })).toHaveCSS(
    "font-family",
    /^Rubik/,
  );
  await page.keyboard.press("Enter");
  await expect(demo.getByRole("status")).toHaveText("Email selected");
  await expect(trigger).toBeFocused();
  await expect(menu).toHaveCount(0);
});

test("Overlay actions return to the example", async ({ page }) => {
  const demo = page.locator(".cg-demo");
  await show(page, "menu");
  const trigger = demo.getByRole("button", { name: "Sort flights" });
  await trigger.click();
  await page.getByRole("menuitemradio", { name: "Shortest flight" }).click();
  await expect(demo.getByRole("status")).toHaveText("Shortest flight");
  await trigger.press("ArrowDown");
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await show(page, "tooltip");
  await demo.getByRole("button").hover();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("Escape");
  await choose(page, "Type", "Rich");
  await demo.getByRole("button").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Got it" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await show(page, "snackbar");
  await demo.getByText("Undo").click();
  await expect(demo).toContainText("Trip restored");
  await demo.getByText("Show again").click();
  await expect(demo.getByText("Undo")).toBeVisible();
});

test("Jump to shared tokens without losing the chosen chip variant", async ({
  page,
}) => {
  await show(page, "chip-vertical");
  await page
    .getByRole("button", { name: "Image variant", exact: true })
    .click();
  await choose(page, "Leading image shape", "Square");
  await expect(page.locator(".cg-demo img")).toHaveAttribute(
    "data-shape",
    "square",
  );
  await page.getByRole("tab", { name: "Tokens", exact: true }).click();
  await expect(
    page.getByRole("tab", { name: "Tokens", exact: true }),
  ).toBeFocused();
  await page.getByLabel("Filter tokens").fill("chip.padding-x-sm");
  await page.locator("summary").first().click();
  await expect(page.locator("article code")).toContainText(
    "--chip-padding-x-sm",
  );
  await page.getByRole("tab", { name: "Overview" }).click();
  await expect(page.locator(".cg-demo img")).toHaveAttribute(
    "data-shape",
    "square",
  );
});
