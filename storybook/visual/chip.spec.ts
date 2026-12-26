import { expect, test } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import { ICON_PATHS_500 } from "../src/components/Icon/paths";
import { openStory } from "./openStory";

test("standalone vertical chips toggle, grouped choices keep a single keyboard selection", async ({ page }) => {
  const root = await openStory(page, "chip-vertical--playground", "mmt");
  const button = root.getByRole("button", { name: "Label" });
  await expect(button).toHaveAttribute("aria-pressed", "false");
  await button.press("Space");
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await button.press("Enter");
  await expect(button).toHaveAttribute("aria-pressed", "false");

  const examples = await openStory(page, "chip-vertical--examples", "mmt");
  const group = examples.getByRole("radiogroup", { name: "Trip type" });
  await group.getByRole("radio", { checked: true }).press("ArrowRight");
  const next = group.getByRole("radio", { name: "Round trip" });
  await expect(next).toBeFocused();
  await next.press("Space");
  await expect(group.getByRole("radio", { checked: true })).toHaveAccessibleName("Round trip");
});

test("disabled chips do not take hover colours", async ({ page }) => {
  const root = await openStory(page, "chip--selection", "mmt");
  const disabled = root.getByRole("button", { disabled: true }).last();
  const surface = disabled.locator("..");
  const fill = () => surface.evaluate(node => getComputedStyle(node).backgroundColor);
  const before = await fill();
  await disabled.hover();
  expect(await fill()).toBe(before);
});

for (const brand of Object.keys(brands)) {
  test(`${brand} chip labels align independently of the leading icon`, async ({ page }) => {
    const root = await openStory(page, "chip--slots", brand);
    const labels = root.locator("button[aria-pressed]").filter({ has: page.locator("svg:first-child") });
    for (const [index, size] of ["large", "medium", "small"].entries()) {
      const button = labels.nth(index);
      const icon = await button.locator("svg").boundingBox();
      const label = await button.getByText("Label", { exact: true }).first().boundingBox();
      const offset = size === "small" || brand === "goibibo" ? 0 : -1;
      expect(label!.y + label!.height / 2 - icon!.y - icon!.height / 2).toBe(offset);
    }
  });

  test(`${brand} mixed media aligns both lines without scaling the icon`, async ({ page }) => {
    const root = await openStory(page, "chip-vertical--mixed-media", brand);
    for (const width of [343, 480]) {
      for (const size of ["small", "medium"]) {
        const row = root.getByRole("group", { name: size });
        await row.evaluate((node, width) => { node.style.width = width + "px"; }, width);
        const [icon, photo] = await Promise.all([row.locator("svg").boundingBox(), row.locator("img").boundingBox()]);
        expect(icon!.height).toBe(size === "small" ? 20 : 24);
        expect(photo!.height).toBe(size === "small" ? 24 : 32);
        expect(icon!.y + icon!.height / 2).toBe(photo!.y + photo!.height / 2);
        for (const [a, b] of [["Flights", "Goa"], ["Rs 4,532", "Rs 3,899"]]) {
          expect((await row.getByText(a).boundingBox())!.y).toBe((await row.getByText(b).boundingBox())!.y);
        }
      }
    }
  });

  test(`${brand} a borderless chip keeps its leading artwork on selection`, async ({ page }) => {
    const root = await openStory(page, "chip--playground", brand, "bordered:false;leadingIcon:flight");
    const button = root.getByRole("button", { name: "Label" });
    const surface = button.locator("..");
    const border = () => surface.evaluate(node => getComputedStyle(node).boxShadow);
    const off = await border();
    await button.press("Space");
    await expect(button.locator("path")).toHaveAttribute("d", ICON_PATHS_500.flight);
    expect(await border()).not.toBe(off);
    await button.press("Space");
    expect(await border()).toBe(off);
  });

  test(`${brand} borderless selection keeps its width and shows a bold check`, async ({ page }) => {
    const root = await openStory(page, "chip--playground", brand, "bordered:false;label:International flights");
    const chip = root.getByRole("button", { name: "International flights" });
    const box = chip.locator("..");
    const width = () => box.evaluate(el => el.getBoundingClientRect().width);
    const before = await width();
    await chip.press("Space");
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(chip.locator("svg")).toBeVisible();
    await expect(chip.locator("path")).toHaveAttribute("d", ICON_PATHS_500.check);
    expect(await width()).toBe(before);
    await chip.click();
    await expect(chip.locator("svg")).toBeHidden();
    expect(await width()).toBe(before);
  });
}
