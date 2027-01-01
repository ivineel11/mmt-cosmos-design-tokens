import { expect, test } from "@playwright/test";
import { brands, type BrandId } from "../../dist/web/brands";
import tokens from "../../dist/web/tokens";
import { composite } from "../../scripts/lib/color.mjs";
import { openStory } from "./openStory";
import { paint } from "./paint";

const { color, input, list } = tokens;
const hover = Number(tokens.opacity["state-layer-hover"]);
const press = Number(tokens.opacity["state-layer-pressed"]);
const focus = Number(tokens.opacity["state-layer-focus"]);

// Native colour-mix keeps fractions between layers. Pilot 6 rounds each
// composite to the nearest byte, so the final channel can differ by one.
for (const brand of Object.keys(brands) as BrandId[]) {
  const ink = brands[brand].tokens;
  test(brand + " mirrors Switch thumbs with the nearest direction regardless of language", async ({ page }) => {
    const root = await openStory(page, "switch--states", brand);
    const switches = root.getByRole("switch");
    await expect(switches).toHaveCount(16);
    for (const dir of ["rtl", "ltr"]) {
      await root.evaluate((node, direction) => {
        node.setAttribute("lang", direction === "rtl" ? "en" : "ar");
        node.setAttribute("dir", direction);
      }, dir);
      const insets = await switches.evaluateAll(nodes => nodes.map(node => {
        const track = node.getBoundingClientRect();
        const thumb = node.querySelector("span")!.getBoundingClientRect();
        const on = node.getAttribute("aria-checked") === "true";
        return on === (getComputedStyle(node).direction === "rtl") ? thumb.left - track.left : track.right - thumb.right;
      }));
      for (const inset of insets) expect(inset).toBeCloseTo(2, 1);
    }
  });

  test(brand + " applies Combined on the entire List label and focuses just its control", async ({ page }) => {
    const root = await openStory(page, "list--selection", brand);
    const checkbox = root.getByRole("checkbox", { name: "Free cancellation" });
    const radio = root.getByRole("radio", { name: "Window seat" });
    const toggle = root.getByRole("switch", { name: "Fare alerts" });
    for (const control of [checkbox, radio, toggle]) {
      const row = control.locator("xpath=ancestor::label");
      const isSwitch = control === toggle;
      const glyph = control.locator("xpath=following-sibling::span[1]");
      const base = isSwitch ? ink.switchTrackOnDefault : control === radio ? ink.radioBorderSelectedDefault : ink.checkboxBgSelectedDefault;
      const verify = async (amount: number) => {
        const bg = composite(list["title-default"], amount, color.canvas);
        await paint(row, bg);
        if (isSwitch) await paint(toggle, composite(color["control-inverse"], amount, base));
        else {
          await paint(control.locator(".."), composite(base, amount, bg), "backgroundColor", undefined, "::before");
          await paint(glyph, composite(color["icon-primary"], amount, base), "backgroundColor", undefined, "::after");
        }
      };
      await row.hover({ position: { x: 140, y: 20 } });
      await verify(hover);
      await page.mouse.down();
      await verify(press);
      await page.mouse.move(0, 0);
      await page.mouse.up();
      await page.keyboard.press("Tab");
      await control.focus();
      await expect(control).toBeFocused();
      await verify(focus);
      const ring = composite(color["icon-primary"], focus, list["focus-ring"]);
      if (isSwitch) {
        await expect(control).toHaveCSS("outline-width", "2px");
        await paint(control, ring, "outlineColor");
      } else {
        const shadow = await control.evaluate(el => getComputedStyle(el.parentElement!, "::before").boxShadow);
        expect(shadow).toContain("0px 0px 0px 2px inset");
        await paint(control.locator(".."), ring, "boxShadow", undefined, "::before");
        await expect(glyph).toHaveCSS("outline-style", "none");
      }
      if (control === radio) {
        await page.keyboard.press("ArrowDown");
        await expect(root.getByRole("radio", { name: "Aisle seat" })).toBeChecked();
      } else {
        await page.keyboard.press("Space");
        await expect(control).not.toBeChecked();
        if (isSwitch) await paint(control, composite(color["control-inverse"], focus, tokens.switch["track-off-default"]));
        else await paint(glyph, tokens.checkbox["border-unselected-default"], "backgroundColor", undefined, "::after");
      }
    }
    for (const row of await root.locator('label[data-disabled="true"]').all()) {
      const before = await row.evaluate(el => getComputedStyle(el).backgroundColor);
      await row.hover();
      await expect(row).toHaveCSS("background-color", before);
      await expect(row.locator("input, button")).toBeDisabled();
    }
  });

  for (const phone of [false, true]) {
    test(brand + " keeps the border and layers the " + (phone ? "country selector" : "trailing action") + " over the field", async ({ page }) => {
      const root = await openStory(page, phone ? "phone-input--countries" : "input--slots", brand);
      const action = phone ? root.getByRole("combobox").first() : root.getByRole("button", { name: /^(Show|Hide) password$/ });
      const surface = phone ? action.locator("..") : action;
      const field = action.locator("xpath=ancestor::div[parent::div[@data-readonly]]");
      const resting = await field.evaluate(el => getComputedStyle(el).boxShadow);
      const verify = async (amount: number) => {
        const parent = composite(input["label-default"], amount, input["bg-default"]);
        await paint(field, parent);
        await paint(surface, composite(input[phone ? "country-code" : "icon-default"], amount, parent));
        await expect(field).toHaveCSS("box-shadow", resting);
      };
      await action.hover();
      await verify(hover);
      if (!phone) {
        await page.mouse.down();
        await verify(press);
        await page.mouse.move(0, 0);
        await page.mouse.up();
      }
      await page.mouse.move(0, 0);
      await page.keyboard.press("Tab");
      await action.focus();
      await verify(focus);
      await expect(surface).toHaveCSS("outline-width", "2px");
      await expect(surface).toHaveCSS("outline-color", "rgb(0, 136, 255)");
      if (phone) {
        await action.selectOption("AE");
        await expect(field).toContainText("+971");
      } else {
        await action.press("Space");
        await expect(root.getByRole("button", { name: "Hide password" })).toBeVisible();
        await page.keyboard.press("Shift+Tab");
        const clear = field.getByRole("button", { name: "Clear" });
        await expect(clear).toBeFocused();
        await expect(clear).toHaveCSS("outline-width", "2px");
        await clear.press("Space");
        await expect(field.locator("input")).toBeFocused();
        await expect(field.locator("input")).toHaveValue("");
      }
    });
  }
}

test("compact airline inputs stay inside their own rows", async ({ page }) => {
  const root = await openStory(page, "list--examples", "mmt");
  const boxes = root.getByRole("checkbox");
  await expect(boxes).toHaveCount(4);
  for (const box of await boxes.all()) {
    expect(await box.evaluate(el => {
      const bounds = el.getBoundingClientRect();
      const row = el.closest("label")!.getBoundingClientRect();
      return bounds.top >= row.top && bounds.bottom <= row.bottom;
    })).toBe(true);
  }
  await boxes.first().uncheck();
  await boxes.nth(1).check();
  await expect(boxes.first()).not.toBeChecked();
});

test("an invalid field keeps its resting outline and disabled fields remain inert", async ({ page }) => {
  const root = await openStory(page, "phone-input--states", "mmt");
  for (const selector of ['[data-invalid="true"]', '[data-disabled="true"]']) {
    const field = root.locator('[data-readonly]' + selector + " > div").first();
    const read = () => field.evaluate(el => [getComputedStyle(el).boxShadow, getComputedStyle(el).backgroundColor]);
    const resting = await read();
    await field.hover();
    expect((await read())[0]).toBe(resting[0]);
    await page.mouse.down();
    expect((await read())[0]).toBe(resting[0]);
    if (await field.getByRole("textbox").isDisabled()) expect(await read()).toEqual(resting);
    await page.mouse.up();
    await page.mouse.move(0, 0);
  }
});
