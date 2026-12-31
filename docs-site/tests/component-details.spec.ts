import { expect, test } from "@playwright/test";
import { choose } from "./choose";
import source from "../../tokens/tokens.json";

test.use({ reducedMotion: "reduce" });

const topics = ["checkbox", "radio", "snackbar", "input", "chip"] as const;

test("The role underline fits the active tab after visiting the Tokens guide", async ({
  page,
}) => {
  // Visiting both chapters in one session loads the colour swatch styles.
  await page.goto("/cosmos#Tokens");
  await expect(page.locator(".cg-token-roles dd").first()).toBeVisible();
  await page.goto("/cosmos#checkbox");
  const tokens = page.getByRole("tab", { name: "Tokens", exact: true });
  await expect(tokens).toBeVisible();
  await expect(page.locator(".cg-component-tokens")).toHaveCount(0);
  await tokens.click();
  const tabs = page.getByRole("tablist", { name: "Component token role" });
  const line = tabs.locator(".cg-tab-line");
  const selected = tabs.getByRole("tab", { selected: true });
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 800 });
    if (width === 390) await selected.press("End");
    await expect(line).toHaveCSS("height", "2px");
    await expect
      .poll(async () => {
        const marker = (await line.boundingBox())!;
        const tab = (await selected.boundingBox())!;
        return Math.max(
          Math.abs(marker.x - tab.x),
          Math.abs(marker.width - tab.width),
          Math.abs(marker.y + marker.height - tab.y - tab.height),
        );
      })
      .toBeLessThan(1);
  }
});

test("Component role tabs cover the whole family once and preserve platform and search", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const topic of topics) {
    await page.goto("/cosmos#" + topic);
    await page.getByRole("tab", { name: "Tokens", exact: true }).click();
    const tabs = page.getByRole("tablist", { name: "Component token role" });
    const all = tabs.getByRole("tab", { name: /^All / });
    const expected = Object.keys(source.component[topic])
      .filter(
        (key) => !key.startsWith("vertical-") && !key.startsWith("country-"),
      )
      .map((key) => topic + "." + key);
    await expect(all).toHaveAccessibleName(
      "All " + expected.length + " tokens",
    );
    await all.press("End");
    const last = tabs.getByRole("tab").last();
    await expect(last).toBeFocused();
    await expect(last).toBeInViewport({ ratio: 1 });
    await last.press("ArrowRight");
    await expect(all).toBeFocused();
    const paths: string[] = [];
    const data = page.getByRole("tabpanel", { name: "Tokens", exact: true });
    for (const tab of (await tabs.getByRole("tab").all()).slice(1)) {
      await page.keyboard.press("ArrowRight");
      await expect(tab).toHaveAttribute("aria-selected", "true");
      const tokens = await data.locator("summary code").allTextContents();
      await expect(tab).toHaveAccessibleName(
        new RegExp(" " + tokens.length + " tokens?$"),
      );
      paths.push(...tokens);
    }
    expect(paths.sort()).toEqual(expected.sort());
  }
  await choose(page, "Platform", "Swift");
  const search = page.getByRole("searchbox", { name: "Filter tokens" });
  await search.fill("chip.bg-selected-default");
  const tabs = page.getByRole("tablist", { name: "Component token role" });
  const background = tabs.getByRole("tab", { name: "Background 1 token" });
  await background.click();
  await expect(search).toHaveValue("chip.bg-selected-default");
  const row = page.locator("summary");
  await expect(row).toHaveCount(1);
  await row.click();
  await expect(page.locator("article code")).toContainText(
    "chipBgSelectedDefault",
  );
  await choose(page, "Chip brand", "Goibibo");
  await page.getByRole("tab", { name: "Overview" }).click();
  await page.getByRole("tab", { name: "Tokens", exact: true }).click();
  await expect(search).toHaveValue("chip.bg-selected-default");
  await expect(page.locator("details[open] article")).toBeVisible();
  await expect(page.locator("article a")).toHaveAttribute(
    "href",
    /brand=goibibo$/,
  );
  await expect(background).toHaveAttribute("aria-selected", "true");
});

for (const [topic, variant, prop] of [
  ["badge", "Text", 'label="New"'],
  ["checkbox", "Indeterminate", "indeterminate"],
  ["radio", "Large", 'size="large"'],
  ["snackbar", "Tinted", 'appearance="tinted"'],
  ["input", "Populated", 'defaultValue="Goa"'],
  ["chip", "Removable", "onRemove={removeFilter}"],
  ["chip-vertical", "Image", 'leading="image"'],
  ["phone-input", "Populated", 'defaultValue="9876543210"'],
  ["list", "Grouped", 'variant="grouped"'],
  ["menu", "Nested", "submenu:"],
  ["segmented-control", "Tinted", 'thumbStyle="tinted"'],
  ["slider", "Range", "defaultValue={[2500, 7500]}"],
  ["switch", "Small", 'size="small"'],
  ["tab", "Secondary", 'type="secondary"'],
  ["tooltip", "Rich", 'type="rich"'],
]) {
  test(
    topic + " shares the brand, chosen variant and copyable React props",
    async ({ page, context }) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      const clipboard = () =>
        page.evaluate(() => navigator.clipboard.readText());
      await page.goto("/cosmos#" + topic);
      const sample = page.getByRole("button", { name: variant + " variant" });
      await expect(
        page.locator(
          '.bi-sample[data-variant="' + variant.toLowerCase() + '"]',
        ),
      ).toBeVisible();
      await sample.press("Enter");
      await expect(page.locator("#cg-Playground")).toBeFocused();
      const title = await page.locator("main h1").innerText();
      await choose(page, title + " brand", "myBiz");
      await expect(
        page.locator('.bi-sample:not([data-brand="mybiz"])'),
      ).toHaveCount(0);
      await expect(page.locator(".bi-spec a")).toHaveCount(2);
      const tabs = page.getByRole("tablist", {
        name: title + " documentation",
      });
      await expect(tabs.getByRole("tab")).toHaveText([
        "Overview",
        "Guidelines",
        "Accessibility",
        "Tokens",
      ]);
      await tabs.getByRole("tab", { name: "Overview" }).press("ArrowRight");
      const guide = page.getByRole("tabpanel", { name: "Guidelines" });
      await expect(
        guide.getByRole("heading", { name: "Anatomy and labels" }),
      ).toBeVisible();
      await expect(guide.locator("figure .bi-scene[inert]")).toHaveCount(6);
      await expect(guide.locator('[data-advice="do"]')).not.toHaveCount(0);
      await expect(guide.getByRole("button")).toHaveCount(0);
      await expect(guide.locator(".bi-reading")).toHaveAttribute(
        "data-brand",
        "mybiz",
      );
      await tabs.getByRole("tab", { name: "Guidelines" }).press("ArrowRight");
      await expect(page).toHaveURL(
        new RegExp("#" + topic + "\\?tab=accessibility$"),
      );
      await expect(
        page.locator(".bi-contrast > div:last-child > strong"),
      ).toHaveText(/myBiz · .+ · \d+\.\d{2}:1/);
      await tabs.getByRole("tab", { name: "Accessibility" }).press("Home");
      await expect(sample).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator(".bi-figma")).toHaveAttribute(
        "href",
        /figma.com.*node-id=/,
      );
      await page.getByRole("button", { name: "Show code" }).click();
      const snippet = page.locator("#bi-code code");
      await expect(snippet).toContainText(prop);
      await expect(snippet).toContainText('data-brand="mybiz"');
      const code = await snippet.innerText();
      await page.getByRole("button", { name: "Copy React code" }).click();
      expect(await clipboard()).toBe(code);
      await page.getByRole("button", { name: "Copy link" }).click();
      await page.goto(await clipboard());
      await expect(sample).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator(".cg-demo")).toHaveAttribute(
        "data-brand",
        "mybiz",
      );
      await page.getByRole("button", { name: "Show code" }).click();
      await expect(snippet).toHaveText(code);
      await page.getByRole("button", { name: "Reset", exact: true }).click();
      await expect(sample).toHaveAttribute("aria-pressed", "false");
      await expect(snippet).not.toContainText(prop);
    },
  );
}

test("Selection previews keep names, error descriptions and focus states independent", async ({
  page,
}) => {
  await page.goto("/cosmos#checkbox?State=mixed");
  const fields = page.locator(".cg-fields");
  const demo = page.locator(".cg-demo");
  const control = demo.getByRole("checkbox");
  await choose(page, "State", "Focus");
  await expect
    .poll(() =>
      demo
        .locator("label")
        .evaluate((el) => getComputedStyle(el, "::before").boxShadow),
    )
    .not.toBe("none");
  await fields.getByLabel("Label", { exact: true }).fill('Seats "A" & "B"');
  await fields.getByLabel("Show label").uncheck();
  await expect(control).toHaveAccessibleName('Seats "A" & "B"');
  await page.getByRole("button", { name: "Show code" }).click();
  await expect(page.locator("#bi-code code")).not.toContainText("focus");
  await choose(page, "State", "Disabled");
  await expect(control).toBeDisabled();
  await expect(fields.getByLabel("State")).toHaveText("Disabled");
  await page.goto("/cosmos#radio?Fare=none&Invalid=true");
  const group = demo.getByRole("group", { name: "Fare type" });
  await expect(group).toHaveAccessibleDescription(
    "Review the fare before continuing.",
  );
  await expect(group.getByRole("radio", { checked: true })).toHaveCount(0);
  await group.getByRole("radio").first().press("ArrowRight");
  await expect(fields.getByLabel("Select second")).toBeChecked();
});

test("Input shares its configuration and keeps typed values out of code and links", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/cosmos#input?Content=icon&Value=empty&State=active");
  const field = page.locator(".cg-demo input");
  await expect(field).toHaveValue("");
  await expect(page.locator(".cg-demo label")).toHaveCSS("font-size", "12px");
  await expect(page.locator(".cg-demo input + span")).toBeVisible();
  await field.fill("Private destination");
  await page.getByRole("button", { name: "Show code" }).click();
  const snippet = page.locator("#bi-code code");
  await expect(snippet).toContainText('leadingIcon="search"');
  await expect(snippet).not.toContainText("Private destination");
  await page.getByRole("button", { name: "Copy link" }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toMatch(/#input\?State=active&Show\+Leading\+Icon=true$/);
  await choose(page, "State", "Read-only");
  await expect(field).toHaveValue("Private destination");
  await expect(field).not.toBeEditable();
  await expect(snippet).not.toContainText("clearable");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(field).toHaveValue("");
});

test("Snackbar keeps a dismissal path, including in the code example", async ({
  page,
}) => {
  await page.goto("/cosmos#snackbar?Close=false");
  const fields = page.locator(".cg-fields");
  await choose(page, "Intent", "Danger");
  const alert = page.locator(".cg-demo").getByRole("alert");
  await expect(alert).toContainText("Could not save trip");
  await expect(alert.getByRole("button", { name: "Retry" })).toBeVisible();
  await fields.getByLabel("Message", { exact: true }).fill("Try again later");
  await choose(page, "Intent", "Info");
  await expect(page.locator(".cg-demo")).toContainText("Try again later");
  await fields.getByLabel("Show action", { exact: true }).uncheck();
  await expect(fields.getByLabel("Show close")).toBeDisabled();
  await expect(fields.getByLabel("Show close")).toBeChecked();
  await page.getByRole("button", { name: "Show code" }).click();
  await expect(page.locator("#bi-code code")).toContainText("showClose");
  await page
    .locator(".cg-demo")
    .getByRole("button", { name: "Dismiss notification" })
    .click();
  await expect(page.getByRole("button", { name: "Show again" })).toBeVisible();
});

test("Icon visibility preserves the swap when hidden, restored and shared", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/cosmos#button");
  const fields = page.locator(".cg-fields");
  const toggle = fields.getByLabel("Show Leading Icon");
  await toggle.check();
  await choose(page, "Select Leading Icon", "flight");
  await toggle.uncheck();
  await expect(page.locator(".cg-demo svg")).toHaveCount(0);
  await page.getByRole("button", { name: "Copy link" }).click();
  await page.goto(await page.evaluate(() => navigator.clipboard.readText()));
  await expect(toggle).not.toBeChecked();
  await toggle.check();
  await expect(fields.getByLabel("Select Leading Icon")).toHaveText("flight");
  await expect(page.locator(".cg-demo svg")).toHaveCount(1);
});

test("Typing, country, prefix and supporting text update the field and the snippet together", async ({
  page,
}) => {
  await page.goto("/cosmos#input");
  const fields = page.locator(".cg-fields");
  const demo = page.locator(".cg-demo");
  await choose(page, "State", "Typing");
  await expect(fields.getByLabel("Value", { exact: true })).toHaveText(
    "Populated",
  );
  await expect(demo.getByLabel("Clear")).toBeVisible();
  await fields.getByLabel("Show Country").check();
  await choose(page, "Flag & code", "AE +971");
  await fields.getByLabel("Input text", { exact: true }).fill("501234567");
  await fields
    .getByLabel("Supporting text", { exact: true })
    .fill("Enter 9 digits");
  await expect(demo.getByLabel("Country code")).toHaveValue("AE");
  await expect(demo.locator("input")).toHaveValue("50 123 4567");
  await expect(demo).toContainText("Enter 9 digits");
  await page.getByRole("button", { name: "Show code" }).click();
  const code = page.locator("#bi-code code");
  await expect(code).toContainText("<PhoneInput");
  await expect(code).toContainText('defaultCountry="AE"');
  await expect(code).toContainText("clearable");
  await fields.getByLabel("Show Prefix").check();
  await fields.getByLabel("Prefix", { exact: true }).fill("₹");
  await expect(fields.getByLabel("Show Country")).not.toBeChecked();
  await expect(code).toContainText('prefix="₹"');
  await expect(code).not.toContainText("defaultCountry");
  await choose(page, "Value", "Empty");
  await expect(fields.getByLabel("State")).toHaveText("Active");
});

test("Long React examples scroll from the keyboard on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto("/cosmos#list");
  await page.getByRole("button", { name: "Show code" }).click();
  const example = page.getByRole("region", { name: "List React example" });
  await expect(example).toHaveAttribute("tabindex", "0");
  await page.getByRole("button", { name: "Copy React code" }).focus();
  await page.keyboard.press("Tab");
  await expect(example).toBeFocused();
  await page.keyboard.press("PageDown");
  await expect
    .poll(() => example.evaluate((el) => el.scrollTop))
    .toBeGreaterThan(0);
  const fields = page.locator(".cg-fields");
  for (const n of [1, 2, 3])
    await fields.getByLabel("Show item " + n).uncheck();
  await expect(example).not.toHaveAttribute("tabindex", "0");
});

test("List row properties persist independently through visibility changes and shared links", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/cosmos#list");
  const fields = page.locator(".cg-fields");
  const demo = page.locator(".cg-demo");
  await fields.getByLabel("Show item 4").check();
  await choose(page, "Edit", "Item 4");
  await choose(page, "Lines", "Three");
  await fields.getByLabel("Title", { exact: true }).fill("Your seats");
  await fields.getByLabel("Third line", { exact: true }).fill("Aisle");
  await choose(page, "Leading type", "Checkbox");
  await demo.getByRole("checkbox").check();
  await fields.getByLabel("Show item 4").uncheck();
  await expect(demo).not.toContainText("Your seats");
  await fields.getByLabel("Show item 4").check();
  await page.getByRole("button", { name: "Copy link" }).click();
  await page.goto(await page.evaluate(() => navigator.clipboard.readText()));
  await expect(
    demo.getByRole("checkbox", { name: /Your seats.*Aisle/ }),
  ).toBeChecked();
  await expect(demo.getByText("Flights")).toBeVisible();
});

test("Exposed segment properties follow the active instance and retain one selection", async ({
  page,
}) => {
  await page.goto("/cosmos#segmented-control");
  const fields = page.locator(".cg-fields");
  const demo = page.locator(".cg-demo");
  await choose(page, "Segments", "5");
  await choose(page, "Edit", "Segment 5");
  await fields.getByLabel("Label", { exact: true }).fill("More");
  await fields.getByLabel("Show icon").check();
  await choose(page, "Icon", "map");
  await fields.getByLabel("Selected").check();
  await expect(demo.getByRole("radio", { checked: true })).toHaveText("More");
  await choose(page, "Segments", "2");
  await expect(demo.getByRole("radio")).toHaveCount(2);
  await expect(demo.getByRole("radio", { checked: true })).toHaveText("List");
  await choose(page, "Segments", "5");
  await expect(demo.getByRole("radio").last()).toHaveText("More");
});

test("Slider previews use the configured position and yield to the live value on interaction", async ({
  page,
}) => {
  await page.goto("/cosmos#slider");
  const fields = page.locator(".cg-fields");
  const demo = page.locator(".cg-demo");
  await choose(page, "Thumb position", "40%");
  await expect(demo.getByRole("slider")).toHaveAttribute(
    "aria-valuenow",
    "4000",
  );
  await fields.getByLabel("Show tooltip").check();
  await fields.getByLabel("Tooltip value").fill("Budget");
  await expect(demo.getByText("Budget")).toBeVisible();
  await demo.getByRole("slider").press("ArrowRight");
  await expect(demo.getByText("Budget")).toBeHidden();
  await expect(demo.locator("[data-caret]:visible")).toHaveCount(1);
  await demo.getByRole("slider").blur();
  await expect(demo.getByText("Budget")).toBeVisible();
});

test("Menu item states respect destructive intent and preserve custom labels across modes", async ({
  page,
}) => {
  await page.goto("/cosmos#menu");
  const fields = page.locator(".cg-fields");
  await choose(page, "Edit", "Item 2");
  await fields.getByLabel("Label", { exact: true }).fill("Cancel ticket");
  await choose(page, "State", "Open");
  await expect(fields.getByLabel("Show chevron")).toBeChecked();
  await choose(page, "Intent", "Destructive");
  await expect(fields.getByLabel("State", { exact: true })).toHaveText(
    "Default",
  );
  await expect(fields.getByLabel("Show chevron")).toHaveCount(0);
  await choose(page, "Mode", "Actions");
  await page.locator(".cg-demo button").click();
  const item = page.getByRole("menuitem", { name: "Cancel ticket" });
  await expect(item).toHaveAttribute("data-destructive", "true");
  await expect(item).not.toHaveAttribute("aria-haspopup", "menu");
});

test("Rich Tooltip controls and Snackbar actions preview independent states", async ({
  page,
}) => {
  await page.goto("/cosmos#tooltip?Type=rich");
  const fields = page.locator(".cg-fields");
  await fields.getByLabel("Show media").check();
  await fields.getByLabel("Show secondary action").uncheck();
  await fields.getByLabel("Primary action label").fill("Continue");
  await choose(page, "Primary action state", "Focus");
  await page.locator(".cg-demo button").click();
  const bubble = page.getByRole("dialog");
  await expect(bubble.locator("img")).toBeVisible();
  await expect(bubble.getByRole("button")).toHaveCount(2);
  await expect(bubble.getByRole("button", { name: "Continue" })).toHaveCSS(
    "outline-style",
    "solid",
  );
  await page.keyboard.press("Escape");
  await page.goto("/cosmos#snackbar");
  await fields.getByLabel("Show close").check();
  await choose(page, "Close state", "Focus");
  await choose(page, "Action state", "Pressed");
  await expect(page.locator(".cg-notice [data-action]")).not.toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
  await expect(page.locator(".cg-notice [aria-label]")).toHaveCSS(
    "outline-style",
    "solid",
  );
});

test("Tab variants show only compatible icon and badge settings", async ({
  page,
}) => {
  await page.goto("/cosmos#tab");
  const fields = page.locator(".cg-fields");
  const tab = page.locator("#travel-tab-hotels");
  await fields.getByLabel("Show badge").check();
  await fields.getByLabel("Badge count").fill("9");
  await expect(tab).toContainText("9");
  await choose(page, "Type", "Secondary");
  await expect(page.locator(".bi-figma")).toHaveAttribute(
    "href",
    /node-id=697-59$/,
  );
  await expect(fields.getByLabel("Show icon")).toHaveCount(0);
  await expect(tab).toContainText("9");
  await choose(page, "State", "Disabled");
  await expect(tab).toBeDisabled();
  await expect(tab).not.toContainText("9");
  await expect(fields.getByLabel("Show badge")).toHaveCount(0);
  await page.getByRole("button", { name: "Show code" }).click();
  await page.locator("#travel-tab-trains").click();
  const snippet = page.locator("#bi-code code");
  await expect(snippet).toContainText('React.useState("trains")');
  await expect(snippet).toContainText('aria-labelledby="travel-tab-trains"');
  await expect(snippet).not.toContainText("badge:");
});
