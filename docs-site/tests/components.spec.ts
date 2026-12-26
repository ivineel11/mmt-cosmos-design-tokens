import { expect, test, type Page } from "@playwright/test";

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
  await expect(page.locator(".cg-frame nav a[aria-current]")).toHaveAttribute(
    "href",
    "#" + slug,
  );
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
    await expect(
      page.getByRole("heading", { name: "Usage guidelines" }),
    ).toBeVisible();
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
    const choices = page.locator(".cg-variants button");
    expect(await choices.count()).toBeGreaterThan(1);
    const field = page.locator(".cg-fields select").first();
    const initial = await field.inputValue();
    await choices.last().click();
    await expect(choices.last()).toHaveAttribute("aria-pressed", "true");
    await expect(field).not.toHaveValue(initial);
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(field).toHaveValue(initial);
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
  }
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
  await page
    .getByRole("combobox", { name: "State", exact: true })
    .selectOption("mixed");
  const checkbox = demo.getByRole("checkbox");
  await expect(checkbox).toBeChecked({ indeterminate: true });
  await checkbox.press("Space");
  await expect(checkbox).toBeChecked();
  await show(page, "switch");
  await demo.getByRole("switch").press("Space");
  await expect(page.getByLabel("Enabled")).not.toBeChecked();
  await show(page, "radio");
  await demo.getByRole("radio").first().press("ArrowDown");
  await expect(demo.getByRole("radio").last()).toBeChecked();
  await show(page, "chip");
  await page.getByLabel("Bordered").uncheck();
  await page.getByRole("combobox", { name: "Leading", exact: true }).selectOption("image");
  const photo = demo.locator("img");
  await expect(photo).toBeVisible();
  await demo.getByRole("button", { name: "Non-stop" }).press("Enter");
  await expect(photo).toBeVisible();
  await page
    .getByRole("combobox", { name: "Mode", exact: true })
    .selectOption("removable");
  await demo.getByLabel("Remove Non-stop").click();
  await demo.getByText("Restore filter").click();
  await expect(demo.getByLabel("Remove Non-stop")).toBeVisible();
  await show(page, "chip-vertical");
  const category = demo.getByRole("button", { name: /Flights/ });
  await category.press("Space");
  await expect(category).toHaveAttribute("aria-pressed", "true");
  await category.press("Enter");
  await expect(category).toHaveAttribute("aria-pressed", "false");
  await show(page, "segmented-control");
  await demo.getByRole("radio").first().press("ArrowRight");
  await expect(demo.getByRole("radio").last()).toBeChecked();
  await page.getByLabel("Disable map").check();
  await expect(demo.getByRole("radio", { name: "List" })).toBeChecked();
  await expect(demo.getByRole("radio", { name: "List" })).toHaveAttribute(
    "tabindex",
    "0",
  );
  await show(page, "slider");
  const lower = demo.getByRole("slider").first();
  await lower.press("ArrowRight");
  await expect(lower).toHaveAttribute("aria-valuenow", "3000");
  await show(page, "tab");
  await demo.getByRole("tab").first().press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(demo.getByRole("tabpanel")).toContainText("Panaji");
});

test("Menu keeps mixed commands aligned and returns focus after a nested action", async ({
  page,
}) => {
  await show(page, "menu");
  await page
    .getByRole("combobox", { name: "Mode", exact: true })
    .selectOption("nested");
  const demo = page.locator(".cg-demo");
  const trigger = demo.getByRole("button", { name: "Trip options" });
  await trigger.press("ArrowDown");
  const menu = page.getByRole("menu");
  // Measure the settled panel, not different frames of its scale transition.
  await expect(menu).toHaveCSS("transform", "none");
  const save = await menu.getByText("Save trip").boundingBox();
  const share = await menu.getByText("Share trip").boundingBox();
  expect(share!.x).toBe(save!.x);
  await page.keyboard.press("s");
  await expect(page.getByRole("menuitem", { name: "Share trip" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("menuitem", { name: "Email" })).toBeFocused();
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
  await page
    .getByRole("combobox", { name: "Type", exact: true })
    .selectOption("rich");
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
  await page
    .getByRole("combobox", { name: "Image shape" })
    .selectOption("square");
  await expect(page.locator(".cg-demo img")).toHaveAttribute(
    "data-shape",
    "square",
  );
  await page.getByRole("button", { name: "Tokens", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Tokens", exact: true, level: 2 }).last(),
  ).toBeFocused();
  await page.getByLabel("Filter tokens").fill("chip.padding-x-sm");
  await page.locator("summary").first().click();
  await expect(page.locator("article code")).toContainText(
    "--chip-padding-x-sm",
  );
  await expect(page.locator(".cg-demo img")).toHaveAttribute(
    "data-shape",
    "square",
  );
});
