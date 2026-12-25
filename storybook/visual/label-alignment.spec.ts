import { expect, test, type Locator } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import { openStory } from "./openStory";

test.use({ deviceScaleFactor: 2 });

async function centreOffset(label: Locator) {
  return label.evaluate(node => {
    const text = node.getBoundingClientRect();
    const box = node.parentElement!.getBoundingClientRect();
    return text.top + text.height / 2 - (box.top + box.height / 2);
  });
}

for (const brand of Object.keys(brands)) {
  test(`${brand} · plain Tooltip keeps its vertical insets when text wraps`, async ({ page }) => {
    const root = await openStory(page, "tooltip--playground", brand, "label:Flights%20and%20hotels");
    const bubble = root.getByRole("tooltip");
    const label = bubble.getByText("Flights and hotels");
    await expect(bubble).toHaveCSS("height", "32px");
    expect(await centreOffset(label)).toBe(0);

    await bubble.evaluate(node => { node.style.width = "80px"; });
    const height = (await label.boundingBox())!.height;
    expect(height).toBeGreaterThan(16);
    expect((await bubble.boundingBox())!.height).toBe(height + 16);
    expect(await centreOffset(label)).toBe(0);
  });

  test(`${brand} · rich Tooltip aligns footer text without moving the buttons`, async ({ page }) => {
    const root = await openStory(page, "tooltip--surfaces", brand);
    const bubbles = root.getByRole("dialog");
    await expect(bubbles).toHaveCount(3);
    for (const bubble of await bubbles.all()) {
      await expect(bubble).toHaveAccessibleName("Title");
      await expect(bubble).toHaveAccessibleDescription("Message");
      const skip = bubble.getByRole("button", { name: "Skip" });
      const next = bubble.getByRole("button", { name: "Next" });
      const footer = next.locator("..");
      await expect(footer.locator(":scope > *")).toHaveCount(2);
      const [a, b, frame] = await Promise.all([skip.boundingBox(), next.boundingBox(), bubble.boundingBox()]);
      expect(b!.x - a!.x - a!.width).toBeCloseTo(8, 1);
      expect(frame!.x + frame!.width - b!.x - b!.width).toBeCloseTo(8, 1);
      for (const name of ["Skip", "Next"]) {
        const action = bubble.getByRole("button", { name });
        await expect(action).toHaveCSS("height", "32px");
        expect(await centreOffset(action)).toBe(0);
        expect(await centreOffset(action.getByText(name))).toBe(brand === "goibibo" ? 0.5 : 0);
      }
    }
  });

  for (const size of ["small", "medium"]) {
    test(`${brand} · ${size} segment aligns the label independently of its icon`, async ({ page }) => {
      const root = await openStory(page, "segmented-control--availability", brand, `size:${size}`);
      const group = root.getByRole("radiogroup");
      const small = size === "small";
      const offset = small || brand === "goibibo" ? 0 : -1;
      for (const width of [480, 343]) {
        await group.evaluate((el, px) => { el.style.width = `${px}px`; }, width);
        for (const name of ["Hotels", "Flights"]) {
          const segment = group.getByRole("radio", { name });
          await expect(segment).toHaveCSS("height", small ? "24px" : "32px");
          expect(await centreOffset(segment.getByText(name))).toBe(offset);
          if (width === 480) {
            await expect(segment.locator("svg")).toBeVisible();
            expect(await centreOffset(segment.locator("svg"))).toBe(0);
          }
        }
      }
    });
  }
}

test("a nested Lato preview resets the surrounding Goibibo alignment", async ({ page }) => {
  const root = await openStory(page, "segmented-control--availability", "goibibo");
  const label = root.getByRole("radio", { name: "Hotels" }).getByText("Hotels");
  for (const brand of ["mmt", "mybiz"]) {
    await root.evaluate((node, brand) => { node.dataset.brand = brand; }, brand);
    expect(await centreOffset(label)).toBe(-1);
  }
  await root.evaluate(node => { delete node.dataset.brand; });
  expect(await centreOffset(label)).toBe(0);
});

test("a nested tooltip follows the closest brand when the preview switches fonts", async ({ page }) => {
  const root = await openStory(page, "tooltip--surfaces", "goibibo");
  const label = root.getByRole("dialog").first().getByRole("button", { name: "Next" }).getByText("Next");
  for (const brand of ["mmt", "goibibo", "mybiz", "goibibo"]) {
    await root.evaluate((node, brand) => { node.dataset.brand = brand; }, brand);
    expect(await centreOffset(label)).toBe(brand === "goibibo" ? 0.5 : 0);
  }
});
