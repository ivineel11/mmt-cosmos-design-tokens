import { expect, test, type Locator } from "@playwright/test";
import { contrast, formatRatio } from "../../scripts/lib/color.mjs";
import { openStory } from "./openStory";

const mode = (root: Locator, name: string) => root.getByRole("radio", { name, exact: true });
const slider = (root: Locator, name: string) => root.getByRole("slider", { name: name + " opacity" });

// Use browser colours, including the real Badge, selection line and ring.
// No dependency on the helper that generated the swatches and ratios.
async function verify(root: Locator) {
  const results = await root.locator("td").evaluateAll(cells => cells.map(cell => {
    const hex = (value: string) => "#" + value.match(/\d+/g)!.slice(0, 3).map(n =>
      Number(n).toString(16).padStart(2, "0")).join("").toUpperCase();
    const bg = (item: Element) => hex(getComputedStyle(item).backgroundColor);
    const fg = (item: Element) => hex(getComputedStyle(item).color);
    const pairs: Record<string, string[]> = {};
    const main = cell.querySelector("[aria-pressed]");
    const parent = cell.querySelector("[aria-expanded]");
    const focus = cell.getAttribute("data-phase") === "Focus";
    const demo = cell.querySelector("[role=group]")!;
    const target = demo.querySelectorAll("button")[Number(demo.getAttribute("data-index"))];
    const secondary = demo.getAttribute("data-secondary") === "true";
    let ring = getComputedStyle(target);
    let fills: string[];
    let ringBg: string;
    if (main) {
      const chip = main.parentElement!;
      const remove = main.nextElementSibling!;
      fills = [bg(chip), bg(remove)];
      pairs.Label = [fg(main), fills[0]];
      pairs.Remove = [fg(remove), fills[1]];
      if (!secondary) ring = getComputedStyle(chip);
      ringBg = secondary ? fills[0] : "#FFFFFF";
    } else if (parent) {
      const checked = cell.querySelector("[aria-checked=true]")!;
      const item = secondary ? target : checked;
      fills = [bg(parent), bg(item)];
      pairs.Parent = [fg(parent), fills[0]];
      pairs.Item = [fg(item), fills[1]];
      pairs.Check = [fg(checked.querySelector("svg")!), bg(checked)];
      ringBg = bg(target);
    } else {
      const selected = cell.querySelector("[aria-selected=true]")!;
      const badge = target.querySelector("[data-type=count]")!;
      fills = [bg(selected)];
      pairs.Selected = [fg(selected), fills[0]];
      if (secondary) {
        fills.push(bg(target));
        pairs.Other = [fg(target), fills[1]];
      }
      pairs.Badge = [fg(badge), bg(badge)];
      pairs.Line = [bg(cell.querySelector("[role=tablist] > span")!), fills[0]];
      ring = getComputedStyle(target, "::after");
      ringBg = bg(target);
    }
    const isTab = target.getAttribute("role") === "tab";
    const width = isTab ? (ring.content === "none" ? "0px" : ring.borderTopWidth)
      : ring.outlineStyle === "none" ? "0px" : ring.outlineWidth;
    if (focus) pairs.Ring = [hex(isTab ? ring.borderTopColor : ring.outlineColor), ringBg];
    const readings = [...cell.querySelectorAll("[data-pair]")].map(item => ({
      name: item.getAttribute("data-pair")!, text: item.lastElementChild!.textContent,
    }));
    return { pairs, fills, readings, width, focus, actual: [...cell.querySelectorAll("bdi")].map(s => s.textContent!.slice(-7)) };
  }));
  expect(results).toHaveLength(9);
  for (const { pairs, fills, readings, width, focus, actual } of results) {
    expect(actual).toEqual(fills);
    expect(width).toBe(focus ? "2px" : "0px");
    expect(readings).toHaveLength(Object.keys(pairs).length);
    for (const { name, text } of readings) {
      const [ink, fill] = pairs[name];
      const ratio = contrast(ink, fill);
      const threshold = ["Ring", "Line", "Check", "Remove"].includes(name) ? 3 : 4.5;
      expect(text, name + " " + ink + " on " + fill).toBe((ratio < threshold ? "↓ " : "") + formatRatio(ratio));
    }
  }
}

for (const story of ["chip", "menu", "tabs"]) {
  test(story + " compares all three treatments and measures rendered paints for each brand", async ({ page }) => {
    const root = await openStory(page, story + "--multi-target-layers", "mmt");
    await expect(root.getByRole("rowheader")).toHaveText(["MakeMyTrip", "myBiz", "Goibibo"]);
    await expect(root.getByRole("columnheader")).toHaveText(["Brand", "Combined", "Independent", "Contextual"]);
    for (const phase of ["Hover", "Pressed", "Focus"]) {
      await expect(slider(root, phase)).toHaveAttribute("aria-valuetext", phase === "Hover" ? "8%" : "10%");
      await mode(root, phase).click();
      await expect(root.locator('td[data-phase="' + phase + '"]')).toHaveCount(9);
      await verify(root);
      const fills = await root.locator("tr[data-brand=mmt] td bdi:first-child").allTextContents();
      expect(new Set(fills).size).toBe(3);
    }
    await root.getByRole("combobox", { name: "Preview target" }).selectOption("0");
    await verify(root);
    await slider(root, "Pressed").press("End");
    await expect(root.locator("td[data-phase=Pressed]")).toHaveCount(9);
    await verify(root);
    await slider(root, "Focus").press("Home");
    await verify(root);
    await root.getByRole("button", { name: "Reset opacities" }).click();
    await expect(slider(root, "Focus")).toHaveAttribute("aria-valuetext", "10%");
    await expect(slider(root, "Pressed")).toHaveAttribute("aria-valuetext", "10%");
    await root.getByRole("combobox", { name: "Brand" }).selectOption("mybiz");
    await expect(root.locator("td")).toHaveCount(3);
    await page.setViewportSize({ width: 360, height: 840 });
    await expect(root.getByRole("combobox", { name: "Component" })).toBeVisible();
    expect(await root.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
}

test("the chip has separate body and remove targets, with reversible removal", async ({ page }) => {
  const root = await openStory(page, "chip--multi-target-layers", "mmt");
  await mode(root, "Live").click();
  const first = root.locator("td").first();
  const main = first.getByRole("button", { name: "Non-stop", exact: true });
  const remove = first.getByRole("button", { name: "Remove Non-stop" });
  await main.hover();
  await expect(first).toHaveAttribute("data-target", "Chip body");
  await main.click();
  await expect(root.locator("td [aria-pressed=false]")).toHaveCount(9);
  await remove.hover();
  await expect(first).toHaveAttribute("data-phase", "Hover");
  await expect(first).toHaveAttribute("data-target", "Remove");
  await page.mouse.down();
  await expect(first).toHaveAttribute("data-phase", "Pressed");
  await page.mouse.up();
  await first.getByRole("button", { name: "Undo removal" }).click();
  await expect(main).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(remove).toBeFocused();
  await expect(first).toHaveAttribute("data-phase", "Focus");
  await expect(remove).toHaveCSS("outline-width", "2px");
});

test("the submenu keeps a single keyboard ring and reopens after Escape", async ({ page }) => {
  const root = await openStory(page, "menu--multi-target-layers", "mmt");
  await mode(root, "Live").click();
  const first = root.locator("td").first();
  const trigger = first.getByRole("button", { name: "Move to" });
  await page.keyboard.press("Tab");
  await expect(trigger).toBeFocused();
  await trigger.press("ArrowRight");
  await expect(first.getByRole("menuitemradio").first()).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(first).toHaveAttribute("data-target", "Delhi");
  await expect(first.locator("button[data-ring=true]")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(trigger).toBeFocused();
  await trigger.press("ArrowRight");
  await expect(root.getByRole("menuitemradio", { name: "Delhi", checked: true })).toHaveCount(9);
});

test("scrollable tabs separate focus from selection and count badges remain passive", async ({ page }) => {
  const root = await openStory(page, "tabs--multi-target-layers", "mmt");
  await mode(root, "Live").click();
  const first = root.locator("td").first();
  await page.keyboard.press("Tab");
  await page.keyboard.press("ArrowRight");
  await expect(first.getByRole("tab", { name: "Stays, 3 new" })).toBeFocused();
  await expect(first.getByRole("tab", { name: "Trips, 2 new" })).toHaveAttribute("aria-selected", "true");
  await expect(first.locator("[data-type=count][tabindex]")).toHaveCount(0);
  await page.keyboard.press("End");
  await expect(first.getByRole("tab").last()).toBeFocused();
  await expect(first).toHaveAttribute("data-target", "Cabs");
  await page.keyboard.press("Space");
  await expect(root.getByRole("tab", { name: "Cabs, 2 new", selected: true })).toHaveCount(9);
  await expect.poll(() => first.getByRole("tablist").evaluate(list => list.scrollLeft)).toBeGreaterThan(0);
  await mode(root, "Focus").click();
  await page.setViewportSize({ width: 960, height: 940 });
  await expect.poll(() => root.locator("[role=tablist]").evaluateAll(lists => lists.every(list => {
    const bounds = list.getBoundingClientRect();
    return [...list.querySelectorAll("button")].slice(-2).every(tab => {
      const rect = tab.getBoundingClientRect();
      return rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1;
    });
  }))).toBe(true);
});
