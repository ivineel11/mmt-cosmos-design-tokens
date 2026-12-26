import { expect, test, type Locator } from "@playwright/test";
import { contrast, formatRatio } from "../../scripts/lib/color.mjs";
import { openStory } from "./openStory";

const cells = (root: Locator, target: string) => root.locator('td[data-state="' + target + '"]');
const mode = (root: Locator, name: string) => root.getByRole("radio", { name, exact: true });
const slider = (root: Locator, name: string) => root.getByRole("slider", { name: name + " opacity" });

// Read painted colours independently of the layer computation, including the
// glyph mask, the rendered track and the country segment behind the code.
async function verify(root: Locator, columns = 3) {
  const results = await root.locator("td").evaluateAll(items => items.map(td => {
    const hex = (rgb: string) => "#" + rgb.match(/\d+/g)!.slice(0, 3).map(n =>
      Number(n).toString(16).padStart(2, "0")).join("").toUpperCase();
    const bg = (node: Element, pseudo?: string) => hex(getComputedStyle(node, pseudo).backgroundColor);
    const fg = (node: Element) => hex(getComputedStyle(node).color);
    const field = td.querySelector("[data-readonly] > div")!;
    const label = td.querySelector("[data-selection=Selected] label") ?? td.querySelector("label")!;
    const parent = bg(field ?? label);
    const pairs: Record<string, string[]> = {};
    const toggle = td.querySelector("[role=switch]");
    const indicator = label.querySelector("input + span");
    const country = td.querySelector("select")?.parentElement;
    let child: string;
    if (indicator) {
      child = bg(indicator.parentElement!, "::before");
      pairs.Glyph = [bg(indicator, "::after"), child];
      if (label.querySelector("input:checked")) {
        pairs[label.querySelector("[type=radio]") ? "Dot" : "Tick"] = [pairs.Glyph[0], bg(indicator, "::before")];
      }
    } else if (toggle) {
      child = bg(toggle);
      pairs.Track = [child, parent];
      pairs.Thumb = [bg(toggle.firstElementChild!), child];
    } else {
      const action = country ?? field.querySelector("button")!;
      child = bg(action);
      pairs.Label = [fg(label), parent];
      pairs.Value = [fg(field.querySelector("input")!), parent];
      if (country) pairs.Code = [fg(country.children[1].firstElementChild!), child];
      pairs[country ? "Chevron" : "Icon"] = [fg(action.querySelector("svg")!), child];
    }
    const combinedFocus = td.getAttribute("data-phase") === "Focus"
      && td.getAttribute("data-state")?.endsWith(" Combined");
    if (combinedFocus) {
      const ring = indicator ? getComputedStyle(indicator.parentElement!, "::before")
        : getComputedStyle(toggle ?? country ?? field.querySelector("button")!);
      const ink = hex(indicator ? ring.boxShadow : ring.outlineColor);
      const twoPixels = indicator ? ring.boxShadow.includes("0px 0px 0px 2px") : ring.outlineWidth === "2px";
      if (!twoPixels) throw new Error("Expected one 2 px ring");
      if (toggle) pairs.Ring = [ink, parent];
      else {
        pairs["Ring outer"] = [ink, parent];
        pairs["Ring inner"] = [ink, child];
      }
    }
    const ratios = Object.fromEntries([...td.querySelectorAll("[data-pair]")].map(node =>
      [node.getAttribute("data-pair"), node.lastElementChild!.textContent]));
    return { parent, child, pairs, ratios, fills: [...td.querySelectorAll("bdi")].map(node => node.textContent) };
  }));
  expect(results).toHaveLength(3 * columns);
  for (const { parent, child, pairs, ratios, fills } of results) {
    expect(fills[0]).toContain(parent);
    expect(fills[1]).toContain(child);
    for (const [label, [fg, bg]] of Object.entries(pairs)) {
      const ratio = contrast(fg, bg);
      const threshold = ["Label", "Value", "Code"].includes(label) ? 4.5 : 3;
      expect(ratios[label]).toBe((ratio < threshold ? "↓ " : "") + formatRatio(ratio));
    }
  }
}

test("all nine treatments respond to opacity and keep a single ring at zero focus opacity", async ({ page }) => {
  const root = await openStory(page, "list--nested-layers", "goibibo");
  await expect(root.getByRole("rowheader")).toHaveText(["MakeMyTrip", "myBiz", "Goibibo"]);
  await expect(root.getByRole("columnheader")).toHaveText(["Brand", "Parent only", "Child only", "Combined"]);
  await verify(root);
  await expect(cells(root, "Combined").locator('[data-pair="Glyph"] [data-low]')).toHaveText(["3.11:1", "↓ 2.98:1", "↓ 2.96:1"]);
  await slider(root, "Pressed").press("ArrowRight");
  await expect(mode(root, "Pressed")).toHaveAttribute("aria-checked", "true");
  await verify(root);
  await slider(root, "Hover").press("Home");
  await expect(root.locator("td bdi").filter({ hasText: "#FFFFFF" })).toHaveCount(18);
  await slider(root, "Focus").press("Home");
  await expect(cells(root, "Parent only").locator('[data-ring="parent"]')).toHaveCount(3);
  await expect(root.locator('[data-ring="child"]')).toHaveCount(6);
  await expect(root.locator('[data-pair="Ring"]')).toHaveCount(9);
  await expect(root.locator("td bdi").filter({ hasText: "#FFFFFF" })).toHaveCount(18);
  await root.getByRole("button", { name: "Reset opacities" }).click();
  for (const [key, value] of [["Hover", "8%"], ["Pressed", "10%"], ["Focus", "10%"]]) {
    await expect(slider(root, key)).toHaveAttribute("aria-valuetext", value);
  }
  await verify(root);
  await expect(cells(root, "Combined").locator('[data-pair="Ring"] [data-low]')).toHaveText(Array(3).fill("↓ 2.84:1"));
  await root.getByRole("combobox", { name: "Brand" }).selectOption("mybiz");
  await expect(root.getByRole("rowheader")).toHaveText(["myBiz"]);
  await expect(root.locator("td")).toHaveCount(3);
});

test("the whole row toggles each control and live keyboard focus survives activation", async ({ page }) => {
  const root = await openStory(page, "list--nested-layers", "mmt");
  const first = cells(root, "Combined").first();
  const select = root.getByRole("combobox", { name: "List control" });
  await first.getByText("Free cancellation").click();
  await expect(root.locator("td input:checked")).toHaveCount(0);
  await verify(root);
  await select.selectOption("Radio button");
  await first.getByText("Aisle seat").click();
  await expect(root.locator('td [data-option="1"] :checked')).toHaveCount(9);
  await verify(root);
  await select.selectOption("Switch");
  await verify(root);
  await first.getByText("Fare alerts").click();
  await expect(root.locator('[role="switch"][aria-checked="false"]')).toHaveCount(9);
  await verify(root);
  await mode(root, "Live").click();
  await first.getByRole("switch").hover();
  await expect(first).toHaveAttribute("data-phase", "Hover");
  await page.mouse.down();
  await expect(first).toHaveAttribute("data-phase", "Pressed");
  await page.mouse.up();
  await mode(root, "Live").focus();
  await page.keyboard.press("Tab");
  const parent = cells(root, "Parent only").first();
  await expect(parent).toHaveAttribute("data-phase", "Focus");
  await page.keyboard.down("Space");
  await expect(parent).toHaveAttribute("data-phase", "Pressed");
  await expect(parent.locator('[data-pair="Ring"]')).toBeVisible();
  await page.keyboard.up("Space");
  await expect(parent).toHaveAttribute("data-phase", "Focus");
});

test("input actions work and hover and press keep the default field border", async ({ page }) => {
  const root = await openStory(page, "input--nested-layers", "mmt");
  const cell = cells(root, "Child only").first();
  const action = root.getByRole("combobox", { name: "Input action" });
  await verify(root);
  await cell.getByRole("button", { name: "Clear" }).click();
  await expect(root.locator("td input:placeholder-shown")).toHaveCount(9);
  await expect(root.locator('[data-pair="Icon"]')).toHaveCount(0);
  await cell.getByRole("textbox").fill("Mumbai");
  await expect(root.locator("td input").last()).toHaveValue("Mumbai");
  await mode(root, "Live").click();
  const field = cell.locator("[data-readonly] > div").first();
  const shadow = () => field.evaluate(el => getComputedStyle(el).boxShadow);
  const resting = await shadow();
  await cell.getByRole("textbox").hover();
  await page.mouse.down();
  await expect(cell).toHaveAttribute("data-phase", "Pressed");
  expect(await shadow()).toBe(resting);
  await page.mouse.up();
  await expect(cell).toHaveAttribute("data-phase", "Focus");
  await action.selectOption("Password");
  await cell.getByRole("button", { name: "Show password" }).click();
  await expect(root.getByRole("button", { name: "Hide password" })).toHaveCount(9);
  await action.selectOption("Trailing icon");
  await mode(root, "Live").click();
  const button = cell.getByRole("button", { name: "Add traveller" });
  await button.hover();
  await expect(cell).toHaveAttribute("data-phase", "Hover");
  expect(await shadow()).toBe(resting);
  await page.mouse.down();
  await expect(cell).toHaveAttribute("data-phase", "Pressed");
  expect(await shadow()).toBe(resting);
  await page.mouse.up();
  await expect(root.locator("td input").last()).toHaveValue("3");
  await mode(root, "Focus").click();
  await expect(button).toHaveCSS("outline-width", "2px");
  await verify(root);
});

test("the country selector moves as a unit, including keyboard focus and narrow screens", async ({ page }) => {
  const root = await openStory(page, "phone-input--nested-layers", "mybiz");
  const first = cells(root, "Combined").first();
  await verify(root);
  await mode(root, "Focus").click();
  await verify(root);
  await first.getByRole("combobox").selectOption("AE");
  await expect(root.locator("td .fi-ae")).toHaveCount(9);
  await mode(root, "Live").click();
  await page.keyboard.press("Tab");
  await expect(cells(root, "Parent only").first().getByRole("combobox")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(cells(root, "Parent only").first().getByRole("textbox")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(cells(root, "Child only").first().locator("span:has(> select)")).toHaveCSS("outline-width", "2px");
  for (const width of [1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await root.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    await expect(root.locator("td")).toHaveCount(9);
  }
});

const current = "Current Combined";
const corrected = "Contrast-corrected Combined";
const pair = (column: Locator, label: string) => column.locator('[data-pair="' + label + '"] [data-low]');

async function checkCombinedStates(root: Locator) {
  for (const phase of ["Hover", "Pressed", "Focus"]) {
    await mode(root, phase).click();
    await verify(root, 2);
    await expect(cells(root, corrected).locator('[data-low="true"]')).toHaveCount(0);
    // Corrections must leave the parent tint and halo untouched.
    for (const label of ["Row", "Field", "Halo"]) {
      const swatches = (target: string) => cells(root, target).locator("bdi").filter({ hasText: label }).allTextContents();
      expect(await swatches(corrected)).toEqual(await swatches(current));
    }
  }
}

test("Pilot 6.1 compares the Combined glyphs and both ring edges without changing the layer strengths", async ({ page }) => {
  const root = await openStory(page, "list--combined-contrast", "goibibo");
  await expect(root.getByRole("columnheader")).toHaveText(["Brand", current, corrected]);
  await expect(root.getByRole("rowheader")).toHaveText(["MakeMyTrip", "myBiz", "Goibibo"]);
  for (const [name, value] of [["Hover", "8%"], ["Pressed", "10%"], ["Focus", "10%"]]) {
    await expect(slider(root, name)).toHaveAttribute("aria-valuetext", value);
  }
  await checkCombinedStates(root);
  await expect(pair(cells(root, current), "Glyph")).toHaveText(["3.06:1", "↓ 2.89:1", "↓ 2.90:1"]);
  await expect(pair(cells(root, corrected), "Glyph")).toHaveText(["3.06:1", "3.23:1", "4.11:1"]);
  await expect(pair(cells(root, current), "Ring outer")).toHaveText(Array(3).fill("↓ 2.84:1"));
  await expect(pair(cells(root, corrected), "Ring outer")).toHaveText(Array(3).fill("4.47:1"));
  await expect(pair(cells(root, corrected), "Ring inner")).toHaveText(["4.03:1", "3.98:1", "4.02:1"]);
  await cells(root, corrected).first().getByText("Free cancellation").click();
  await expect(root.locator("td input:checked")).toHaveCount(0);
  await checkCombinedStates(root);
  await root.getByRole("combobox", { name: "List control" }).selectOption("Radio button");
  await cells(root, current).first().getByText("Aisle seat").click();
  await expect(root.locator('td [data-option="1"] input:checked')).toHaveCount(6);
  await checkCombinedStates(root);
  await slider(root, "Focus").press("End");
  await verify(root, 2);
  await expect(cells(root, corrected).locator('[data-low="true"]').first()).toBeVisible();
  await slider(root, "Hover").press("Home");
  await expect(root.locator('td[data-phase="Hover"]')).toHaveCount(6);
  await expect(root.locator("td bdi").filter({ hasText: "#FFFFFF" })).toHaveCount(12);
  await root.getByRole("button", { name: "Reset opacities" }).click();
  await expect(slider(root, "Focus")).toHaveAttribute("aria-valuetext", "10%");
  await expect(pair(cells(root, current), "Glyph")).toHaveText(["3.11:1", "↓ 2.98:1", "↓ 2.96:1"]);
});

test("Pilot 6.1 off track, thumb and 2 px ring remain distinct in the corrected column", async ({ page }) => {
  const root = await openStory(page, "list--combined-contrast", "mmt");
  await root.getByRole("combobox", { name: "List control" }).selectOption("Switch");
  await checkCombinedStates(root);
  await root.getByRole("switch").first().click();
  await checkCombinedStates(root);
  await expect(pair(cells(root, current), "Track")).toHaveText(Array(3).fill("↓ 1.47:1"));
  await expect(pair(cells(root, corrected), "Track")).toHaveText(Array(3).fill("4.43:1"));
  await expect(pair(cells(root, corrected), "Thumb")).toHaveText(Array(3).fill("5.48:1"));
  await mode(root, "Live").click();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const toggle = cells(root, corrected).first().getByRole("switch");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveCSS("outline-width", "2px");
  await expect(pair(cells(root, corrected).first(), "Ring")).toHaveText("4.47:1");
  await toggle.press("Space");
  await expect(root.locator('[role="switch"][aria-checked="true"]')).toHaveCount(6);
});

test("Pilot 6.1 field and selector use the original fills and border and the corrected action ring", async ({ page }) => {
  for (const kind of ["input", "phone-input"]) {
    const root = await openStory(page, kind + "--combined-contrast", "mybiz");
    const phone = kind === "phone-input";
    if (phone) await cells(root, corrected).first().getByRole("combobox").selectOption("AE");
    for (const action of phone ? ["Country selector"] : ["Clear", "Password", "Trailing icon"]) {
      if (!phone) await root.getByRole("combobox", { name: "Input action" }).selectOption(action);
      await checkCombinedStates(root);
      await expect(pair(cells(root, current), "Ring inner")).toHaveText(Array(3).fill(phone ? "↓ 2.44:1" : "↓ 2.61:1"));
      await expect(pair(cells(root, corrected), "Ring inner")).toHaveText(Array(3).fill(phone ? "3.84:1" : "4.11:1"));
    }
    const cell = cells(root, corrected).first();
    const field = cell.locator("[data-readonly] > div").first();
    await mode(root, "Live").click();
    const resting = await field.evaluate(el => getComputedStyle(el).boxShadow);
    await cell.getByRole("textbox").hover();
    await expect(cell).toHaveAttribute("data-phase", "Hover");
    await expect(field).toHaveCSS("box-shadow", resting);
    await page.mouse.down();
    await expect(cell).toHaveAttribute("data-phase", "Pressed");
    await expect(field).toHaveCSS("box-shadow", resting);
    await page.mouse.up();
    await mode(root, "Focus").click();
    await root.getByRole("combobox", { name: "Brand" }).selectOption("mybiz");
    await expect(root.locator("td")).toHaveCount(2);
    for (const width of [1024, 768, 600, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await root.evaluate(node => [node, ...node.querySelectorAll("td, [data-pair]")].every(
        el => el.scrollWidth <= el.clientWidth + 1))).toBe(true);
    }
    await page.setViewportSize({ width: 1440, height: 1100 });
  }
});
