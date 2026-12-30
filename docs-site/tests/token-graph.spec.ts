import { test, expect, type Page } from "@playwright/test";
import {
  azureCount,
  azure700AliasCount,
  buttonCount,
  semanticColourCount,
  textColourCount,
} from "./token-counts";

const semanticColours = `Semantic Colours (${semanticColourCount})`;
const semanticText = `Semantic Text (${textColourCount})`;
const componentButton = `Component Button (${buttonCount})`;
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const canvas = (page: Page) =>
  page.getByRole("region", { name: "Token graph" });
const search = (page: Page) => page.getByLabel("Filter tokens");
const edge = (page: Page, from: string, to: string) =>
  canvas(page).locator(`.tg-wires path[data-from="${from}"][data-to="${to}"]`);

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 860 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cosmos#TokenExplorer");
  await button(page, "Graph").click();
  await expect(button(page, "Overview")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(canvas(page).locator(".tg-node")).toHaveCount(30);
});

test("Overview distinguishes aliases and direct usage even between the same groups", async ({
  page,
}) => {
  const legend = page.getByRole("group", { name: "Connection legend" });
  await expect(legend).toContainText("Token reference");
  await expect(legend).toContainText("Direct component use");
  const pair = edge(page, "semantic/Spacing", "component/Button");
  await expect(pair).toHaveCount(2);
  const solid = pair.and(page.locator('[data-kind="reference"]'));
  const dashed = pair.and(page.locator('[data-kind="usage"]'));
  await expect(solid).toHaveCSS("stroke-dasharray", "none");
  await expect(dashed).not.toHaveCSS("stroke-dasharray", "none");
  expect(await solid.getAttribute("d")).not.toEqual(
    await dashed.getAttribute("d"),
  );
  await button(page, "Semantic Spacing (14)").hover();
  await expect(
    canvas(page).locator(
      '.tg-wires [data-to="component/Button"][data-hot="true"]',
    ),
  ).toHaveCount(2);
  await button(page, "Table").click();
  await expect(legend).toHaveCount(0);
});

test("Typography usage follows real component code through groups and Focus", async ({
  page,
}) => {
  const buttonGroup = "component/Button";
  await expect(edge(page, "semantic/Typography", buttonGroup)).toHaveAttribute(
    "data-kind",
    "usage",
  );
  await button(page, "Semantic Typography (41)").click();
  await expect(
    edge(page, "semantic/Typography/Label", buttonGroup),
  ).toHaveAttribute("data-kind", "usage");
  await expect(
    edge(page, "semantic/Typography/Headline", buttonGroup),
  ).toHaveCount(0);
  await button(page, "Semantic Label (9)").click();
  const used = edge(page, "label.medium.bold", buttonGroup);
  await expect(used).toHaveCount(1);
  await expect(edge(page, "label.medium.heavy", buttonGroup)).toHaveCount(0);
  await button(page, componentButton).click();
  await expect(used).toHaveAttribute("data-kind", "usage");
  await search(page).fill("label.medium.bold");
  await search(page).press("Enter");
  const components = canvas(page).getByRole("link", {
    name: /^Web component /,
  });
  await expect(components).toHaveCount(8);
  await expect(edge(page, "weight.bold", "label.medium.bold")).toHaveCSS(
    "stroke-dasharray",
    "none",
  );
  await expect(edge(page, "label.medium.bold", "web/button")).toHaveAttribute(
    "data-kind",
    "usage",
  );
  await expect(edge(page, "label.medium.bold", "web/badge")).toHaveAttribute(
    "data-kind",
    "usage",
  );
  await expect(button(page, "fontFamily.lato")).toBeInViewport({ ratio: 1 });
  const destination = canvas(page).getByRole("link", {
    name: "Web component Button",
    exact: true,
  });
  await expect(destination).toBeInViewport({ ratio: 1 });
  await expect(destination).toHaveAttribute("href", "#button");
  await page.getByRole("combobox", { name: "Brand" }).click();
  await page.getByRole("option", { name: "Goibibo" }).click();
  await expect(button(page, "fontFamily.rubik")).toBeAttached();
  await expect(components).toHaveCount(8);
  await destination.click();
  await expect(page).toHaveURL(/#button$/);
});

test("direct usage remains separate from component token references on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await search(page).fill("button.bg-primary-default");
  await search(page).press("Enter");
  await expect(
    page.getByRole("group", { name: "Connection legend" }),
  ).toBeInViewport({ ratio: 1 });
  await expect(
    edge(page, "color.control-brand", "button.bg-primary-default"),
  ).toHaveAttribute("data-kind", "reference");
  await expect(
    edge(page, "button.bg-primary-default", "web/button"),
  ).toHaveAttribute("data-kind", "usage");
  await expect(edge(page, "color.control-brand", "web/button")).toHaveCount(0);
  await button(page, "Fit view").click();
  await expect(
    canvas(page).getByRole("link", { name: "Web component Button" }),
  ).toBeInViewport();
});

test("expand categories in place, with every member of a role on the same canvas", async ({
  page,
}) => {
  const colours = button(page, semanticColours);
  const spacing = button(page, "Semantic Spacing (14)");
  const text = button(page, semanticText);
  const tokens = canvas(page).locator(".tg-token");
  await spacing.hover();
  await expect(
    canvas(page).locator("path[data-hot=true]").first(),
  ).toBeAttached();
  await colours.click();
  await expect(colours).toHaveAttribute("aria-expanded", "true");
  await expect(text).toBeInViewport();
  await expect(tokens).toHaveCount(0);
  await expect(spacing).toBeAttached();
  await text.click();
  await expect(tokens).toHaveCount(textColourCount);
  await expect(
    new Set(
      await tokens.evaluateAll((nodes) =>
        nodes.map((n) => n.getAttribute("aria-label")),
      ),
    ).size,
  ).toBe(textColourCount);
  await expect(page.getByRole("status")).toContainText(
    `${textColourCount} tokens`,
  );
  await expect(button(page, "Next tokens")).toHaveCount(0);
  await expect(page.getByRole("combobox", { name: "Token group" })).toHaveCount(
    0,
  );
  await button(page, "color.text-primary").click();
  await expect(button(page, "Focus")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("article h2")).toHaveText("color.text-primary");
  await button(page, "Close token details").click();
  await expect(button(page, "color.neutral.950")).toBeInViewport();
  await button(page, "Overview").click();
  await expect(tokens).toHaveCount(textColourCount);
  await button(page, "Fit view").click();
  await expect(tokens.last()).toBeInViewport();
  await expect(tokens.first()).toBeInViewport();
  await expect(tokens).toHaveCount(textColourCount);
  await text.click();
  await expect(tokens).toHaveCount(0);
  await expect(colours).toHaveAttribute("aria-expanded", "true");
  await button(page, "Collapse all groups").click();
  await expect(canvas(page).locator(".tg-node")).toHaveCount(30);
});

test("multiple branches can stay open and collapse independently", async ({
  page,
}) => {
  const text = button(page, semanticText);
  const primitive = button(page, "Primitive Colours (172)");
  await primitive.click();
  await button(page, `Primitive Azure (${azureCount})`).click();
  await expect(button(page, "color.azure.700")).toBeAttached();
  await button(page, semanticColours).click();
  await text.click();
  await expect(canvas(page).locator(".tg-token")).toHaveCount(
    textColourCount + azureCount,
  );
  await page.reload();
  await expect(canvas(page).locator(".tg-token")).toHaveCount(
    textColourCount + azureCount,
  );
  await button(page, "Fit view").click();
  await primitive.click();
  await expect(canvas(page).locator(".tg-token")).toHaveCount(textColourCount);
  await expect(text).toHaveAttribute("aria-expanded", "true");
});

test("large component groups open one level at a time and keep the full branch", async ({
  page,
}) => {
  const tokens = canvas(page).locator(".tg-token");
  await button(page, componentButton).click();
  await button(page, "Component Colours (260)").click();
  await expect(tokens).toHaveCount(0);
  await button(page, "Component Background (64)").click();
  await expect(tokens).toHaveCount(64);
  await expect(button(page, "button.bg-primary-default")).toBeInViewport();
  await button(page, "Fit view").click();
  await expect(tokens.last()).toBeInViewport();
  await page.goBack();
  await expect(tokens).toHaveCount(0);
  await expect(button(page, "Component Colours (260)")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
});

test("trace a brand change through the graph, expand a branch and follow a shared link", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await button(page, "Focus").click();
  await expect(button(page, "color.control-brand")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(button(page, "color.azure.700")).toBeInViewport();
  await expect(button(page, "checkbox.bg-selected-default")).toBeAttached();
  await expect(button(page, "checkbox.state-layer-selected")).toBeAttached();
  await expect(button(page, "slider.track-active")).toBeAttached();
  await expect(button(page, "button.bg-primary-default")).toBeAttached();
  await expect(
    page.getByRole("button", {
      name: /^Show \d+ more uses of color\.control-brand$/,
    }),
  ).toHaveCount(0);
  // The selected role, its source and ten component aliases.
  const initialNodes = 12;
  const nodes = canvas(page).locator(".tg-node");
  await expect(nodes).toHaveCount(initialNodes);
  // At fractional zoom, IntersectionObserver can report 0.9999997 for a
  // fully visible card. Check all four edges against the actual graph viewport.
  await expect
    .poll(() =>
      canvas(page).evaluate((stage) => {
        const view = stage.getBoundingClientRect();
        return Array.from(stage.querySelectorAll(".tg-token"))
          .filter((token) => {
            const box = token.getBoundingClientRect();
            return (
              box.top < view.top ||
              box.bottom > view.bottom ||
              box.left < view.left ||
              box.right > view.right
            );
          })
          .map((token) => token.getAttribute("aria-label"));
      }),
    )
    .toEqual([]);
  // The selected control-brand alias is already visible.
  const moreAzure = azure700AliasCount - 1;
  await button(
    page,
    `Show ${moreAzure} more connections of color.azure.700`,
  ).click();
  await expect(nodes).toHaveCount(initialNodes + moreAzure);
  await expect(
    edge(page, "color.azure.700", "color.control-brand-secondary"),
  ).toHaveCount(1);
  const textBrandUses = 12;
  await button(
    page,
    `Show ${textBrandUses} more connections of color.text-brand`,
  ).click();
  await expect(nodes).toHaveCount(initialNodes + moreAzure + textBrandUses);
  await expect(button(page, "button.label-secondary-default")).toBeInViewport();
  await button(page, "Collapse connections of color.text-brand").click();
  await button(page, "Collapse connections of color.azure.700").click();
  await expect(nodes).toHaveCount(initialNodes);
  await page.getByRole("combobox", { name: "Brand" }).click();
  await page.getByRole("option", { name: "Goibibo" }).click();
  await expect(button(page, "color.thunderbird.600")).toContainText("#F45900");
  await expect(button(page, "color.azure.700")).toHaveCount(0);
  await button(page, "Fit view").click();
  await button(page, "button.bg-primary-default").click();
  const detail = page.locator("article");
  await expect(detail.locator("h2")).toHaveText("button.bg-primary-default");
  await detail
    .getByRole("link", { name: "color.control-brand", exact: true })
    .click();
  await expect(button(page, "color.control-brand")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByRole("combobox", { name: "Platform" }).click();
  await page.getByRole("option", { name: "Figma" }).click();
  await button(page, "Copy link to token").click();
  const url = await page.evaluate(() => navigator.clipboard.readText());
  await page.goto(url);
  await page.reload();
  await expect(button(page, "Graph")).toHaveAttribute("aria-pressed", "true");
  await expect(button(page, "color.thunderbird.600")).toBeVisible();
  await expect(detail.locator("code")).toHaveText("color/control-brand");
});

test("a heavily referenced token reveals all direct uses immediately", async ({
  page,
}) => {
  await search(page).fill("color.transparent");
  await search(page).press("Enter");
  await expect(button(page, "color.transparent")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(button(page, "color.alpha.transparent")).toBeAttached();
  // The selected token, its source and all 76 consumers.
  const tokens = canvas(page).locator(".tg-token");
  await expect(tokens).toHaveCount(78);
  await button(page, "Fit view").click();
  await expect(tokens.first()).toBeInViewport();
  await expect(tokens.last()).toBeInViewport();
});

test("Graph search exposes its selection and dismisses without leaving the graph", async ({
  page,
}) => {
  const field = search(page);
  await field.fill("button");
  const choices = page.getByRole("listbox", { name: "Matching tokens" });
  await expect(choices).toBeVisible();
  const options = choices.getByRole("option");
  await expect(options.first()).toHaveAttribute("aria-selected", "true");
  await field.press("ArrowDown");
  await expect(options.nth(1)).toHaveAttribute("aria-selected", "true");
  await field.press("Escape");
  await expect(choices).toBeHidden();
  await expect(field).toHaveAttribute("aria-expanded", "false");
  await expect(field).toBeFocused();
  await expect(page).toHaveURL(/view=graph/);
});

test("search and switch views without losing the current token", async ({
  page,
}) => {
  const field = search(page);
  await field.fill("cantfindthis");
  await expect(page.getByText(/No matches/)).toBeVisible();
  await field.fill("button background");
  await field.press("Enter");
  await expect(button(page, "button.bg-primary-default")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await button(page, "Table").click();
  await expect(field).toHaveValue("button background");
  await expect(page.locator(".ex-row a[aria-current]")).toBeInViewport();
  await button(page, "Graph").click();
  await expect(button(page, "button.bg-primary-default")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await field.fill("body.small.regular");
  await page.getByRole("option").first().click();
  await expect(button(page, "typeface.default")).toBeVisible();
  await expect(button(page, "fontSize.12")).toBeVisible();
  await expect(button(page, "weight.regular")).toBeVisible();
  await expect(button(page, "lineHeight.16")).toBeVisible();
  await button(page, "Clear search").click();
  await expect(button(page, "Overview")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("canvas camera pans, fits, zooms, and opens a cluster when zoomed in", async ({
  page,
}) => {
  const world = canvas(page).locator(".tg-world");
  const transform = () => world.evaluate((el) => el.style.transform);
  const initial = await transform();
  const zoom = button(page, "Reset zoom");
  const percent = await zoom.innerText();
  await button(page, "Zoom in").click();
  await expect(zoom).not.toHaveText(percent);
  await button(page, "Zoom out").click();
  await expect(zoom).toHaveText(percent);
  const position = await button(page, "Semantic Spacing (14)").boundingBox();
  const x = position!.x + 60,
    y = position!.y + 12;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 80, y + 35, { steps: 5 });
  await page.mouse.up();
  await expect.poll(transform).not.toBe(initial);
  await expect(page.getByRole("status")).toHaveCount(0);
  await button(page, "Fit view").click();
  await expect.poll(transform).toBe(initial);
  await button(page, "Expand canvas").click();
  await expect(canvas(page)).toBeVisible();
  await button(page, "Exit expanded canvas").click();
  await expect(button(page, "Semantic Spacing (14)")).toBeInViewport();
  await button(page, "Semantic Spacing (14)").hover();
  for (let i = 0; i < 3; i++) await page.mouse.wheel(0, -230);
  await expect(page.getByRole("status")).toContainText("14 tokens");
  await expect(canvas(page).locator(".tg-token")).toHaveCount(14);
  await button(page, "Collapse all groups").click();
  await expect(button(page, "Semantic Spacing (14)")).toBeInViewport();
});

for (const width of [320, 390, 768, 1024]) {
  test("trace a component on a " + width + "px viewport", async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await search(page).fill("button.bg-primary-default");
    await search(page).press("Enter");
    await expect(button(page, "button.bg-primary-default")).toBeInViewport();
    if (width <= 896) {
      await expect(button(page, "color.azure.700")).toBeInViewport();
      await expect(button(page, "color.control-brand")).toBeInViewport();
      await button(page, "Details").click();
      await expect(page.getByRole("dialog")).toBeVisible();
    }
    await expect(page.locator("article h2")).toHaveText(
      "button.bg-primary-default",
    );
    await button(page, "Close token details").click();
    await expect(button(page, "Focus")).toHaveAttribute("aria-pressed", "true");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });
}

test("keyboard navigation returns from details and zooms without a pointer", async ({
  page,
}) => {
  await search(page).fill("gap between fields");
  await search(page).press("Enter");
  await expect(page.locator("article h2")).toHaveText("space.md");
  await page.keyboard.press("Escape");
  await expect(button(page, "space.md")).toBeFocused();
  const percent = await button(page, "Reset zoom").innerText();
  await page.keyboard.press("=");
  await expect(button(page, "Reset zoom")).not.toHaveText(percent);
  await page.keyboard.press("0");
  await page.keyboard.press("Escape");
  await expect(button(page, "Overview")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test.describe("touch controls", () => {
  test.use({ hasTouch: true });
  test("a brand switch leaves unchanged spacing connections painted", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await search(page).fill("space.md");
    await page.getByRole("option").first().tap();
    const wires = canvas(page).locator(".tg-wires");
    await expect(button(page, "space.md")).toHaveAttribute("aria-pressed", "true");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.getByRole("combobox", { name: "Brand" }).tap();
    await page.getByRole("option", { name: "Goibibo" }).tap();
    expect(await wires.evaluate((svg) => svg.getAnimations().length)).toBe(0);
  });
  test("tap a suggestion, inspect and return to the same graph", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await search(page).fill("space.md");
    await page.getByRole("option").first().tap();
    await expect(button(page, "space.md")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await button(page, "space.md").tap();
    await expect(page.getByRole("dialog")).toBeVisible();
    const wires = canvas(page).locator(".tg-wires").first();
    expect(await wires.evaluate((el) => el.getAnimations().length)).toBe(0);
    await button(page, "Close token details").tap();
    await expect(button(page, "space.md")).toBeInViewport();
  });
});

test("Overview remembers its pan, zoom and branches after navigating in Focus", async ({
  page,
}) => {
  const world = canvas(page).locator(".tg-world");
  const transform = () => world.evaluate((el) => el.style.transform);
  await button(page, semanticColours).click();
  await button(page, semanticText).click();
  const primary = button(page, "color.text-primary");
  await expect(primary).toBeInViewport();
  const original = await transform();
  await button(page, "Zoom in").click();
  await canvas(page).press("ArrowLeft");
  await canvas(page).press("ArrowUp");
  const saved = await transform();
  expect(saved).not.toBe(original);
  const position = await primary.boundingBox();

  await primary.click();
  await expect(button(page, "Focus")).toHaveAttribute("aria-pressed", "true");
  expect(await world.evaluate((el) => el.getAnimations().length)).toBe(0);
  await button(page, "Close token details").click();
  await button(page, "color.neutral.950").click();
  await expect(page.locator("article h2")).toHaveText("color.neutral.950");
  await button(page, "Zoom out").click();
  await canvas(page).press("Shift+ArrowRight");
  await button(page, "Overview").click();
  await expect.poll(transform).toBe(saved);
  await expect(button(page, semanticText)).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  expect(await primary.boundingBox()).toEqual(position);
});

test("the camera zooms from the clicked token and returns to its exact position", async ({
  page,
}) => {
  await button(page, semanticColours).click();
  await button(page, semanticText).click();
  const token = button(page, "color.text-primary");
  await expect(token).toBeInViewport();
  // Put the token where the inspector will open.
  await canvas(page).press("Shift+ArrowLeft");
  await canvas(page).press("Shift+ArrowLeft");
  const bounds = await token.boundingBox();
  const initial = {
    x: bounds!.x + bounds!.width / 2,
    y: bounds!.y + bounds!.height / 2,
  };
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const sample = () =>
    canvas(page).evaluate((stage) => {
      const world = stage.querySelector(".tg-world")!;
      const target = world.querySelector('[data-node="color.text-primary"]')!;
      const moves = stage
        .parentElement!.getAnimations({ subtree: true })
        .filter((a) => a.constructor.name === "Animation");
      const duration = Number(
        world.getAnimations()[0].effect!.getTiming().duration,
      );
      const frames = [0, 0.5, 1].map((fraction) => {
        for (const animation of moves) {
          animation.pause();
          animation.currentTime = fraction * duration;
        }
        const box = target.getBoundingClientRect();
        const x = box.left + box.width / 2,
          y = box.top + box.height / 2;
        return {
          x,
          y,
          zoom: new DOMMatrixReadOnly(getComputedStyle(world).transform).a,
          visible: target.contains(document.elementFromPoint(x, y)),
        };
      });
      for (const animation of moves) animation.finish();
      return frames;
    });
  await token.click();
  await expect(button(page, "Focus")).toHaveAttribute("aria-pressed", "true");
  const [start, mid, end] = await sample();
  expect(start.x).toBeCloseTo(initial.x, 1);
  expect(start.y).toBeCloseTo(initial.y, 1);
  expect(start.visible && mid.visible && end.visible).toBe(true);
  expect(mid.zoom).toBeGreaterThan(start.zoom);
  expect(mid.zoom).toBeLessThan(end.zoom);
  expect(mid.x).toBeLessThan(start.x);
  expect(mid.x).toBeGreaterThan(end.x);
  await button(page, "Overview").click();
  await expect(button(page, "Overview")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const [back, halfway, restored] = await sample();
  expect(back.x).toBeCloseTo(end.x, 1);
  expect(back.y).toBeCloseTo(end.y, 1);
  expect(halfway.zoom).toBeLessThan(back.zoom);
  expect(halfway.zoom).toBeGreaterThan(restored.zoom);
  expect(restored.x).toBeCloseTo(initial.x, 1);
  expect(restored.y).toBeCloseTo(initial.y, 1);
  await expect(canvas(page).locator(".tg-exits > *")).toHaveCount(0);
});

test("dragging during the Focus zoom takes over the camera without moving the saved Overview", async ({
  page,
}) => {
  const world = canvas(page).locator(".tg-world");
  await button(page, semanticColours).click();
  await button(page, semanticText).click();
  const primary = button(page, "color.text-primary");
  await expect(primary).toBeInViewport();
  const saved = await world.evaluate((el) => el.style.transform);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await primary.click();
  await expect(button(page, "Focus")).toHaveAttribute("aria-pressed", "true");
  const mid = await world.evaluate((el) => {
    const tween = el.getAnimations()[0];
    tween.pause();
    tween.currentTime = Number(tween.effect!.getTiming().duration) / 2;
    return new DOMMatrixReadOnly(getComputedStyle(el).transform).a;
  });
  const rect = await canvas(page).boundingBox();
  await page.mouse.move(rect!.x + 40, rect!.y + 80);
  await page.mouse.down();
  await page.mouse.move(rect!.x + 100, rect!.y + 110);
  await page.mouse.up();
  const held = await world.evaluate(
    (el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).a,
  );
  expect(held).toBeCloseTo(mid, 3);
  await expect(canvas(page)).not.toHaveAttribute("data-reframing");
  await expect(canvas(page).locator(".tg-exits > *")).toHaveCount(0);
  await button(page, "Overview").click();
  await expect
    .poll(() => world.evaluate((el) => el.style.transform))
    .toBe(saved);
});

test("motion keeps the wires attached while cards move and handles a quick reversal", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const group = button(page, "Semantic Typography (41)");
  const start = await button(page, semanticColours).boundingBox();
  await group.click();
  await expect(group).toHaveAttribute("aria-expanded", "true");
  const sample = await canvas(page).evaluate((stage) => {
    const moves = stage
      .getAnimations({ subtree: true })
      .filter((animation) => animation.constructor.name === "Animation");
    for (const animation of moves) {
      animation.pause();
      animation.currentTime = 100;
    }
    const path = stage.querySelector<SVGPathElement>(
      'path[data-from="primitives/Colours"][data-to="semantic/Colours"]',
    )!;
    const end = path
      .getPointAtLength(path.getTotalLength())
      .matrixTransform(path.getScreenCTM()!);
    const box = stage
      .querySelector('[data-node="semantic/Colours"]')!
      .getBoundingClientRect();
    const card = stage.querySelector('[data-node="semantic/Colours"]')!;
    const duration = card.getAnimations()[0]?.effect?.getTiming().duration;
    return {
      duration,
      x: box.left,
      delta: Math.hypot(end.x - box.left, end.y - box.top - box.height / 2),
    };
  });
  expect(sample.duration).toBe(200);
  expect(sample.x).toBeLessThan(start!.x - 5);
  expect(sample.delta).toBeLessThan(2);
  await group.click();
  await expect(group).toHaveAttribute("aria-expanded", "false");
  await expect(canvas(page).locator(".tg-exits > *")).toHaveCount(0);
  await expect(canvas(page).locator(".tg-node")).toHaveCount(30);
});

test("keyboard navigation and reduced motion skip spatial transitions", async ({
  page,
}) => {
  const group = button(page, "Semantic Typography (41)");
  const layoutAnimations = () =>
    canvas(page).evaluate(
      (el) =>
        el
          .getAnimations({ subtree: true })
          .filter((a) => a.constructor.name === "Animation").length,
    );
  await group.click();
  await expect(group).toHaveAttribute("aria-expanded", "true");
  expect(await layoutAnimations()).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await group.press("Enter");
  await expect(group).toHaveAttribute("aria-expanded", "false");
  expect(await layoutAnimations()).toBe(0);
  await button(page, "Focus").click();
  await expect(button(page, "color.control-brand")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(layoutAnimations).toBe(0);
});

test("a drag takes over a button zoom at the displayed scale", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const world = canvas(page).locator(".tg-world");
  await button(page, "Zoom in").click();
  const { mid, inverse, x, gridX } = await world.evaluate((el) => {
    const stage = el.closest(".tg-stage")!;
    const minimap = document.querySelector(".tg-window")!;
    for (const part of [el, stage, minimap]) {
      if (!part.getAnimations().length)
        throw new Error(
          "Missing camera transition on " + part.getAttribute("class"),
        );
      for (const tween of part.getAnimations()) {
        tween.pause();
        tween.currentTime = 35;
      }
    }
    const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform);
    return {
      mid: matrix.a,
      inverse: Number(getComputedStyle(minimap).scale),
      x: matrix.e,
      gridX: parseFloat(getComputedStyle(stage).backgroundPositionX),
    };
  });
  expect(mid * inverse).toBeCloseTo(1, 4);
  expect(gridX).toBeCloseTo(x, 1);
  const rect = await canvas(page).boundingBox();
  await page.mouse.move(rect!.x + 45, rect!.y + 35);
  await page.mouse.down();
  await page.mouse.move(rect!.x + 70, rect!.y + 50);
  await page.mouse.up();
  await expect(world).toHaveAttribute("data-animate", "false");
  await expect(page.locator(".tg-window")).toHaveAttribute(
    "data-animate",
    "false",
  );
  const held = await world.evaluate(
    (el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).a,
  );
  expect(held).toBeCloseTo(mid, 3);
});
