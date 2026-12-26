import { expect, test } from "@playwright/test";
import { openStory } from "./openStory";

test("Chip layers update all three brands independently of the palette", async ({ page }) => {
  const root = await openStory(page, "chip--state-layers", "mmt");
  const hover = root.getByRole("slider", { name: "Hover opacity" });
  const press = root.getByRole("slider", { name: "Pressed opacity" });
  const results = (state: string) => root.locator(`td[data-state="${state}"] small`);
  await expect(results("Hover")).toHaveText(["#DAF1FF · 3.47:1", "#FFE4DD · 3.22:1", "#FEEAD9 · 3.30:1"]);
  await expect(results("Pressed")).toHaveText(["#CCEAFF · 3.61:1", "#FFDAD2 · 3.35:1", "#FDE1CB · 3.45:1"]);
  await root.getByLabel("Brand").selectOption("mybiz");
  const palette = root.locator("tbody tr").first().locator("small");
  const before = await palette.allTextContents();
  const frozen = await results("Hover").allTextContents();
  await expect(results("Hover").nth(1)).toHaveText("#FFE4DD · ↓ 2.78:1");
  const thumb = (await press.boundingBox())!;
  await page.mouse.move(thumb.x + thumb.width / 2, thumb.y + thumb.height / 2);
  await page.mouse.down();
  await page.mouse.move(thumb.x + 100, thumb.y + thumb.height / 2, { steps: 4 });
  await expect(results("Pressed").last()).not.toHaveText("#FFDAD2 · 3.35:1");
  await expect(results("Hover")).toHaveText(frozen);
  await page.mouse.up();
  await hover.press("Home");
  await expect(results("Hover").last()).toHaveText("#FFF2ED · 3.07:1");
  await expect(palette).toHaveText(before);
  await root.getByRole("button", { name: "Reset opacities" }).click();
  await expect(hover).toHaveAttribute("aria-valuetext", "8%");
  await expect(press).toHaveAttribute("aria-valuetext", "14%");
});

for (const name of ["Chip", "Vertical Chip", "Chip Remove"]) {
  test(name + " live preview matches fixed states and respects its hit area", async ({ page }) => {
    const root = await openStory(page, "chip--state-layers", "mmt");
    await root.getByRole("radio", { name, exact: true }).click();
    await root.getByLabel("Grey canvas").check();
    const row = root.locator("tbody tr").first();
    const live = row.locator('td[data-state="Live"]');
    const chip = live.locator("[data-selected]");
    const target = live.locator("button").last();
    const bg = await chip.evaluate(el => getComputedStyle(el).backgroundColor);
    await target.hover();
    await expect(live.locator("small")).toHaveText("#DAF1FF · 3.47:1");
    await page.mouse.down();
    await expect(live.locator("small")).toHaveText("#CCEAFF · 3.61:1");
    const current = await chip.evaluate(el => getComputedStyle(el).backgroundColor);
    if (name === "Chip Remove") expect(current).toBe(bg);
    else expect(current).not.toBe(bg);
    await page.mouse.up();
    if (name === "Chip Remove") {
      await live.getByRole("button", { name: "Restore Goa chip" }).click();
      await expect(target).toHaveAccessibleName("Remove Goa");
      await root.getByLabel("Selected", { exact: true }).uncheck();
    }
    await expect(root.getByLabel("Selected", { exact: true })).not.toBeChecked();
    await expect(row.locator('td[data-state="Pressed"] small')).toHaveText("#E7E7E7 · 6.31:1");
    await root.getByLabel("Disable live chips").check();
    await expect(target).toBeDisabled();
  });
}
