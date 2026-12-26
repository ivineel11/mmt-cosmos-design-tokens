import { expect, test, type Locator } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import { openStory } from "./openStory";

function paints(button: Locator) {
  return button.evaluate(node => {
    const css = getComputedStyle(node);
    const icon = node.querySelector("svg");
    return [css.backgroundColor, css.backgroundImage, css.boxShadow, css.color, icon && getComputedStyle(icon).color];
  });
}

for (const brand of Object.keys(brands)) {
  test(`Button state layers · ${brand}`, async ({ page }) => {
    const root = await openStory(page, "button--state-layers", brand);
    const rows = root.locator("tbody tr");
    const pilot = rows.last();
    const live = pilot.locator('[data-state="Live"] button');
    const hover = pilot.locator('[data-preview="Hover"]');
    const pressed = pilot.locator('[data-preview="Pressed"]');

    // Distinguish the kit's identical tints from the pilot's stronger press.
    const kit = rows.nth(1);
    const resting = await rows.first().locator('[data-state="Default"] small').innerText();
    await expect(kit.locator('[data-state="Default"] small')).toHaveText(resting);
    await expect(pilot.locator('[data-state="Default"] small')).toHaveText(resting);
    expect(await paints(kit.locator('[data-preview="Hover"]'))).toEqual(await paints(kit.locator('[data-preview="Pressed"]')));
    expect(await paints(hover)).not.toEqual(await paints(pressed));
    await kit.locator('[data-state="Live"] button').focus();
    await page.keyboard.press("Tab");
    await expect(live).toBeFocused();
    await expect(live).toHaveCSS("outline-style", "solid");
    await live.blur();
    const size = root.getByLabel("Button size");
    await size.selectOption("small");
    const labels = root.locator("tbody button > span");
    const offsets = await labels.evaluateAll(nodes => nodes.map(node => {
      const text = node.getBoundingClientRect();
      const box = node.parentElement!.getBoundingClientRect();
      return text.top + text.height / 2 - (box.top + box.height / 2);
    }));
    expect(offsets).toEqual(Array(12).fill(0));
    await size.selectOption("medium");
    await live.hover();
    expect(await paints(live)).toEqual(await paints(hover));
    expect(await live.evaluate(el => Number(getComputedStyle(el).getPropertyValue("--_alpha")))).toBe(0.08);
    await page.mouse.down();
    expect(await paints(live)).toEqual(await paints(pressed));
    expect(await live.evaluate(el => Number(getComputedStyle(el).getPropertyValue("--_alpha")))).toBe(0.14);
    await page.mouse.up();
    expect(await paints(live)).toEqual(await paints(hover));

    // Check all four hierarchies on each surface, including the translucent base.
    for (const intent of [false, true]) {
      await root.getByLabel("Destructive").setChecked(intent);
      for (const inverse of [false, true]) {
        await root.getByLabel("Inverse").setChecked(inverse);
        for (const name of ["Primary", "Secondary", "Tertiary", "Text"]) {
          await root.getByRole("radio", { name, exact: true }).click();
          await expect(root.locator("td small")).toHaveText(Array(9).fill(/^#[0-9A-F]{6} · (↓ )?\d+\.\d{2}:1$/));
          await expect(pilot.locator('[data-low="true"]')).toHaveCount(0);
        }
      }
    }

    await root.getByLabel("Icon", { exact: true }).uncheck();
    await live.hover();
    expect(await paints(live)).toEqual(await paints(hover));
    await root.getByLabel("Disable live buttons").check();
    await expect(live).toBeDisabled();
    expect(await paints(live)).toEqual(await paints(rows.first().locator('[data-state="Live"] button')));
  });
}

test("Pilot opacity changes during drag and keyboard input stay independent", async ({ page }) => {
  const root = await openStory(page, "button--state-layers", "mmt");
  const hover = root.getByRole("slider", { name: "Hover opacity" });
  const press = root.getByRole("slider", { name: "Pressed opacity" });
  const fixed = root.locator("tbody tr:not(:last-child) td small");
  const baseline = await fixed.allTextContents();
  const pilot = root.locator("tbody tr").last();
  const live = pilot.locator('[data-state="Live"] button');
  const hoverValue = pilot.locator('[data-state="Hover"] small');
  const pressValue = pilot.locator('[data-state="Pressed"] small');
  await expect(hoverValue).toHaveText("#017EEB · 4.04:1");
  await expect(pressValue).toHaveText("#0176DD · 4.52:1");

  const thumb = (await press.boundingBox())!;
  await page.mouse.move(thumb.x + thumb.width / 2, thumb.y + thumb.height / 2);
  await page.mouse.down();
  await page.mouse.move(thumb.x + 100, thumb.y + thumb.height / 2, { steps: 5 });
  await expect(pressValue).not.toHaveText("#0176DD · 4.52:1");
  await expect(hoverValue).toHaveText("#017EEB · 4.04:1");
  await page.mouse.up();

  await hover.press("Home");
  await expect(hoverValue).toHaveText("#0088FF · 3.52:1");
  await press.press("End");
  await expect(pressValue).toHaveText("#0A0A0A · 19.79:1");
  await live.hover();
  expect(await paints(live)).toEqual(await paints(pilot.locator('[data-preview="Hover"]')));
  await page.mouse.down();
  expect(await paints(live)).toEqual(await paints(pilot.locator('[data-preview="Pressed"]')));
  await page.mouse.up();
  await expect(fixed).toHaveText(baseline);

  await root.getByRole("button", { name: "Reset opacities" }).click();
  await expect(hover).toHaveAttribute("aria-valuetext", "8%");
  await expect(press).toHaveAttribute("aria-valuetext", "14%");
  await root.getByRole("radio", { name: "Tertiary" }).click();
  await root.getByLabel("Destructive").check();
  await expect(pressValue).toHaveText("#F5D0D1 · 4.53:1");
  await press.press("ArrowRight");
  await expect(pressValue).toHaveText("#F5CECF · ↓ 4.46:1");
});
