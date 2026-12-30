import { choose } from "./choose";
import { expect, test } from "@playwright/test";
import { directory } from "../app/cosmos/directory";
import { fillRgba } from "./fill-rgba";

test.use({ reducedMotion: "reduce" });

const entries = Object.entries(directory).sort((a, b) =>
  a[1].title.localeCompare(b[1].title),
);

test("Grid and list share the same sorted directory, filter and return link", async ({
  page,
}) => {
  await page.goto("/cosmos#Components");
  const list = page.locator(".cg-list");
  const field = page.getByRole("searchbox", { name: "Find a component" });
  await expect(list).toHaveCSS("padding-top", "16px");
  await expect(list.locator("strong")).toHaveText(
    entries.map(([, item]) => item.title),
  );
  await expect(list.locator(".ci-art")).toHaveCount(entries.length);
  await expect(page).toHaveTitle("All components · Cosmos");
  for (const [id, item] of entries) {
    const link = list.getByRole("link", { name: item.title, exact: true });
    await expect(link).toHaveAttribute("href", "#" + id);
    await link.scrollIntoViewIfNeeded();
    const art = link.locator(".ci-art");
    await expect(art).toHaveAttribute("aria-hidden", "true");
    const subject = art.locator("img");
    await expect(subject).toHaveAttribute(
      "src",
      `/cosmos/components/${id}.webp`,
    );
    const { ratio, width } = await subject.evaluate(
      async (image: HTMLImageElement) => {
        await image.decode();
        return {
          ratio: image.naturalWidth / image.naturalHeight,
          width: image.width,
        };
      },
    );
    expect(ratio).toBe(16 / 9);
    expect(width).toBeGreaterThan(60);
  }
  await field.fill("does not exist");
  await expect(list.locator("li")).toHaveCount(0);
  await page.getByRole("button", { name: "Show all components" }).click();
  await expect(field).toBeFocused();
  await page.getByRole("button", { name: "List", exact: true }).click();
  await expect(list.locator(".ci-art")).toHaveCount(0);
  await expect(list).toHaveCSS("padding-top", "16px");
  await field.fill("phone input");
  await expect(list.locator("a")).toHaveCount(1);
  const phone = list.getByRole("link", { name: "Phone input" });
  await phone.press("Enter");
  await expect(page.locator("h1")).toHaveText("Phone input");
  await page
    .locator("main")
    .getByRole("link", { name: "All components" })
    .click();
  await expect(field).toHaveValue("phone input");
  await expect(phone).toBeFocused();
  await expect(
    page.getByRole("button", { name: "List", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(field).toHaveValue("phone input");
  await page.getByRole("button", { name: "Grid", exact: true }).click();
  await expect(phone.locator(".ci-art")).toBeVisible();
  await page.locator('header a[href="#Components"]').click();
  await expect(field).toHaveValue("");
  await expect(list.locator("li")).toHaveCount(entries.length);
  await field.pressSequentially("button");
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("button");
});

test("Component illustrations keep their gradients when the site theme changes", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/cosmos#Components");
  const art = page.locator(".ci-art");
  await expect(art).toHaveCount(entries.length);
  const backdrops = () =>
    art.evaluateAll((cards) =>
      cards.map((card) => {
        const { backgroundColor, backgroundImage } = getComputedStyle(card);
        return { backgroundColor, backgroundImage };
      }),
    );
  const light = await backdrops();
  for (const card of light) expect(card.backgroundImage).toContain("gradient(");
  await page.getByRole("button", { name: "Dark theme" }).click();
  await expect(page.locator(".cg-surface")).toHaveCSS("color-scheme", "dark");
  expect(await backdrops()).toEqual(light);
});

test("The gradient and glass follow the pointer as the shadow moves away", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/cosmos#Components");
  const art = page.locator('[data-component="button"] .ci-art');
  const light = art.locator(".ci-light");
  const glass = art.locator(".ci-glass");
  const reflection = art.locator(".ci-reflection");
  const bounds = await art.boundingBox();
  if (!bounds) throw new Error("Button artwork is missing");

  const direction = () =>
    art.evaluate((node) => {
      const light = node.querySelector(".ci-light")!;
      const gradient = new DOMMatrix(getComputedStyle(light).transform);
      const surface = node.querySelector(".ci-glass")!;
      const face = new DOMMatrix(getComputedStyle(surface).transform);
      const reflection = node.querySelector(".ci-reflection")!;
      const shine = new DOMMatrix(
        getComputedStyle(reflection, "::before").transform,
      );
      const cast = getComputedStyle(node, "::after");
      const shadow = new DOMMatrix(cast.transform);
      return {
        gradient: [gradient.m41, gradient.m42].map(Math.sign),
        tilt: [face.m31, face.m32].map(Math.sign),
        reflection: [shine.m41, shine.m42].map(Math.sign),
        shadow:
          Number(cast.opacity) > 0
            ? [shadow.m41, shadow.m42].map(Math.sign)
            : null,
      };
    });

  for (const [x, y] of [
    [-1, -1],
    [1, -1],
    [1, 1],
  ]) {
    await page.mouse.move(
      bounds.x + bounds.width * (0.5 + x * 0.4),
      bounds.y + bounds.height * (0.5 + y * 0.4),
    );
    await expect.poll(direction).toEqual({
      gradient: [x, y],
      tilt: [x, y],
      reflection: [x, y],
      shadow: [-x, -y],
    });
    await expect(light).not.toHaveCSS("opacity", "0");
    await expect(reflection).not.toHaveCSS("opacity", "0");
    expect(await art.boundingBox()).toEqual(bounds);
  }
  await page.mouse.move(bounds.x - 8, bounds.y);
  await expect(light).toHaveCSS("opacity", "0");
  await expect(light).toHaveCSS("transform", "none");
  await expect(glass).toHaveCSS("transform", "none");
  await expect(reflection).toHaveCSS("opacity", "0");
  await expect.poll(direction).toMatchObject({ shadow: null });

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(bounds.x + 30, bounds.y + 30);
  await expect(light).toBeHidden();
  await expect(glass).toHaveCSS("transform", "none");
  await expect(reflection).toBeHidden();
  expect(
    await art.evaluate((node) => getComputedStyle(node, "::after").content),
  ).toBe("none");
});

test("View switchers have pill-shaped options and emphasise the selected view", async ({
  page,
}) => {
  for (const [topic, label] of [
    ["Components", "Component view"],
    ["TokenExplorer", "Explorer view"],
  ]) {
    await page.goto("/cosmos#" + topic);
    const group = page.getByRole("group", { name: label });
    await expect(group).toBeVisible();
    const radius = await group.evaluate((node) =>
      getComputedStyle(node)
        .getPropertyValue("--segmented-control-pill-radius")
        .trim(),
    );
    await expect(group).toHaveCSS("border-radius", radius);
    for (const option of await group.getByRole("button").all()) {
      await expect(option).toHaveCSS("border-radius", radius);
    }
    await expect(group.getByRole("button", { pressed: true })).toHaveCSS(
      "font-weight",
      "600",
    );
    await expect(group.getByRole("button", { pressed: false })).toHaveCSS(
      "font-weight",
      "500",
    );
  }
});

test("Inspector fields and menus follow the selected guide theme", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/cosmos#button");
  const picker = page.getByRole("combobox", { name: "Hierarchy" });
  const label = page.getByRole("textbox", { name: "Label", exact: true });
  const menu = page.getByRole("listbox");
  await expect(picker).toHaveText("Primary");
  await page.getByRole("button", { name: "Light theme" }).click();
  const white = "rgb(255, 255, 255)";
  const blue = "rgb(20, 71, 230)";
  await expect(picker).toHaveCSS("background-color", white);
  await expect(label).toHaveCSS("background-color", white);
  await label.focus();
  await expect(label).toHaveCSS("outline-style", "solid");
  await expect(label).toHaveCSS("outline-color", blue);
  await picker.press("Enter");
  await expect(
    page.locator('[data-slot="select-trigger"][data-state="open"]'),
  ).toHaveCSS("border-color", blue);
  await expect(menu).toHaveCSS("background-color", white);
  await expect(menu).not.toHaveCSS("box-shadow", "none");
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Dark theme" }).click();
  await expect(picker).not.toHaveCSS("background-color", white);
  await picker.press("Enter");
  await expect(menu).toHaveCSS("background-color", "rgb(23, 23, 23)");
});

test("Button properties drive the preview, JSX and shared configuration", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/cosmos#button");
  const fields = page.locator(".cg-fields");
  const demo = page.locator(".cg-demo button");
  await choose(page, "Hierarchy", "Secondary");
  await choose(page, "Size", "Large");
  await choose(page, "Intent", "Destructive");
  await expect(demo).toHaveText("Cancel booking");
  const label = 'Cancel "Goa" & return?';
  await fields.getByRole("textbox", { name: "Label" }).fill(label);
  await choose(page, "State", "Focus");
  await choose(page, "Surface", "Inverse");
  await expect(demo).toHaveCSS("outline-style", "solid");
  await fields.getByLabel("Show Leading Icon").check();
  await choose(page, "Select Leading Icon", "delete");
  await fields.getByLabel("Show Trailing Icon").check();
  await choose(page, "Select Trailing Icon", "arrow-right");
  await fields.getByLabel("Loading").check();
  await expect(demo).toHaveAttribute("aria-busy", "true");
  await expect(demo.locator("svg")).toHaveCount(3);
  await choose(page, "State", "Disabled");
  await expect(demo).toBeDisabled();
  await expect(demo).not.toHaveAttribute("aria-busy", "true");
  await choose(page, "Button brand", "Goibibo");
  await page.getByRole("button", { name: "Show code" }).click();
  const snippet = page.locator("#bi-code pre code");
  const code = await snippet.innerText();
  for (const text of [
    'data-brand="goibibo"',
    "label={" + JSON.stringify(label) + "}",
    'hierarchy="secondary"',
    'intent="destructive"',
    'size="large"',
    'surface="inverse"',
    'leadingIcon="delete"',
    'trailingIcon="arrow-right"',
    "isLoading",
    "isDisabled",
  ]) {
    expect(code).toContain(text);
  }
  expect(code).not.toContain("focus");
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  await page.getByRole("button", { name: "Copy React code" }).click();
  expect(await clipboard()).toBe(code);
  await page.getByRole("button", { name: "Copy link" }).click();
  const link = await clipboard();
  expect(link).toContain("#button?");
  await page.goto(link);
  await page.reload();
  await expect(demo).toHaveText(label);
  await expect(demo).toBeDisabled();
  await page.getByRole("button", { name: "Show code" }).click();
  await expect(snippet).toHaveText(code);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(demo).toHaveText("Search flights");
  await expect(demo).toBeEnabled();
  await expect(snippet).not.toContainText("Icon");
  await expect(snippet).not.toContainText("isDisabled");
  await expect(demo.locator("svg")).toHaveCount(0);
});

test("All three brands keep the label and icons centred and resolve the matching token", async ({
  page,
}) => {
  await page.goto("/cosmos#button?Icon=leading");
  const demo = page.locator(".cg-demo button");
  await expect(demo.locator("svg")).toHaveCount(1);
  await page.getByLabel("Filter tokens").fill("button.bg-primary-default");
  for (const [name, hex, rgb] of [
    ["MakeMyTrip", "#0088FF", [0, 136, 255]],
    ["myBiz", "#FF4929", [255, 73, 41]],
    ["Goibibo", "#F45900", [244, 89, 0]],
  ] as const) {
    await choose(page, "Button brand", name);
    await expect.poll(() => fillRgba(demo)).toEqual([...rgb, 255]);
    await expect(page.locator("summary")).toContainText(hex);
    for (const [size, height] of [
      ["small", 32],
      ["medium", 40],
      ["large", 48],
    ] as const) {
      await choose(page, "Size", size[0].toUpperCase() + size.slice(1));
      await expect(demo).toHaveCSS("height", height + "px");
      await expect(page.locator(".bi-spec")).toContainText(
        "Height " + height + "px",
      );
      const delta = await demo.evaluate(async (element) => {
        await document.fonts.ready;
        const centre = (node: Element) => {
          const { top, height } = node.getBoundingClientRect();
          return top + height / 2;
        };
        return ["svg", "span"].map((selector) =>
          Math.abs(centre(element) - centre(element.querySelector(selector)!)),
        );
      });
      expect(delta[0]).toBeLessThan(0.1);
      expect(delta[1]).toBeLessThanOrEqual(1.5);
    }
    for (const state of ["hover", "pressed", "default"]) {
      await choose(page, "State", state[0].toUpperCase() + state.slice(1));
      const current = await fillRgba(demo);
      expect(current.every((v, i) => v === [...rgb, 255][i])).toBe(
        state === "default",
      );
    }
  }
});

test("Narrow touch layouts contain long labels and keep code actions on one line", async ({
  browser,
}) => {
  const page = await browser.newPage({
    viewport: { width: 320, height: 740 },
    hasTouch: true,
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  await page.goto("/cosmos#Components");
  await page.locator('.cg-list a[href="#button"]').tap();
  await page
    .getByRole("textbox", { name: "Label", exact: true })
    .fill("Edit traveller details ".repeat(3));
  await page.getByRole("button", { name: "Show code" }).tap();
  await expect(page.locator("#bi-code")).toBeVisible();
  for (const button of await page
    .locator(".cg-bar button, .bi-tools > button")
    .all()) {
    expect(
      await button.evaluate((el) => el.getBoundingClientRect().height),
    ).toBeLessThanOrEqual(44);
  }
  expect(
    await page.locator("main").evaluate((el) => el.scrollWidth),
  ).toBeLessThanOrEqual(320);
  const value = page
    .locator("summary span")
    .filter({ hasText: "#0088FF" })
    .first();
  await expect(value).toBeVisible();
  expect(
    await value.evaluate((el) => el.getBoundingClientRect().height),
  ).toBeLessThan(28);
  await page.close();
});

test("Tokens highlights the current section and can pause and resume the cover", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/cosmos#Tokens");
  const cover = page.locator(".tc-reel");
  await page.getByRole("button", { name: "Pause token animation" }).click();
  await expect(cover).toHaveAttribute("data-paused", "true");
  await page.getByRole("button", { name: "Play token animation" }).click();
  await expect(cover).toHaveAttribute("data-paused", "false");
  for (const name of ["Token names", "Best practices", "The three tiers"]) {
    const jump = page.getByRole("button", { name, exact: true });
    await jump.click();
    await expect(jump).toHaveAttribute("aria-current", "location");
    await expect(jump).toBeInViewport();
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(
    page.getByRole("button", { name: "What are tokens?" }),
  ).toHaveAttribute("aria-current", "location");
});

test("The selected Button caption stays white on hover and after keyboard changes", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/cosmos#button");
  const caption = page.locator('.cg-variant-copy:has([aria-pressed="true"])');
  await caption.hover();
  await expect(caption).toHaveCSS("background-color", "rgb(255, 255, 255)");
  const picker = page.getByRole("combobox", { name: "Hierarchy" });
  await picker.press("Enter");
  await expect(page.getByRole("option", { name: "Primary" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Secondary" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(picker).toBeFocused();
  await expect(caption).toContainText("Secondary");
  await expect(caption).toHaveCSS("background-color", "rgb(255, 255, 255)");
});
