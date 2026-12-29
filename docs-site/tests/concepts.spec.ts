import { test, expect } from "@playwright/test";
import { concepts } from "../app/concepts/concepts";

for (const [i, c] of concepts.entries()) {
  test(c.name, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400 && r.url().startsWith("http://127.0.0.1"))
        errors.push(r.url());
    });
    await page.goto("/concepts/" + c.slug);
    await expect(page.getByTitle("Pause motion")).toBeVisible();
    await page.getByTitle("Pause motion").click();
    for (const width of [1360, 820, 390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await expect(page.locator("h1")).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.body.scrollWidth),
      ).toBeLessThanOrEqual(width);
      const copy = await page.locator(".hero-copy").boundingBox();
      if (i === 0 && width <= 390) {
        const art = await page.locator(".globe").boundingBox();
        expect(art!.y).toBeGreaterThanOrEqual(copy!.y + copy!.height - 1);
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByTitle("Night theme").click();
    await expect(page.locator(".night")).toBeVisible();
    if (i === 0) {
      await page.getByTitle("Next flight").click();
      await expect(page.locator(".route")).toContainText("Tokyo");
      await page.getByTitle("Previous flight").click();
      await expect(page.locator(".route")).toContainText("Paris");
    }
    if (i === 1) {
      await page.getByRole("button", { name: "Inspect Luggage" }).click();
      await expect(page.getByRole("dialog")).toContainText("Shape");
      await page.keyboard.press("Control+k");
      await expect(page.locator(".docs-search-dialog")).toHaveCount(0);
      await page.keyboard.press("Escape");
    }
    await page.getByTitle("Play motion").click();
    await expect(page.locator(".hero-copy")).toHaveCSS("animation-name", "none");
    await page.getByTitle("Navigation").press("Enter");
    await expect(page.getByRole("navigation").getByText("Get started")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByTitle("Navigation")).toBeFocused();
    await page.getByTitle("Pause motion").click();
    await page.getByTitle("Navigation").click();
    await page.getByRole("navigation").getByText("Tokens").click();
    await page.getByRole("button", { name: "Goibibo" }).click();
    await expect(page.locator(".chain")).toContainText("color.thunderbird.600");
    await page.getByRole("button", { name: "Secondary" }).click();
    await page.getByText("Duplicate trip").click();
    await expect(page.getByText("Trip duplicated")).toBeVisible();
    await page.keyboard.press("Control+k");
    await page.getByRole("dialog").getByRole("combobox").fill("contrast");
    await expect(page.getByRole("dialog").getByRole("option")).toHaveAttribute(
      "href",
      "/#contrast",
    );
    await page.keyboard.press("Escape");
    expect(errors).toEqual([]);
  });
}
test("Compare, resize and replay in reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/concepts");
  await page.getByRole("button", { name: "The visual playbook" }).click();
  const concept = page.frameLocator("iframe");
  await expect(concept.locator(".landscape")).toBeVisible();
  await expect(concept.locator(".train")).toHaveCSS("animation-name", "none");
  await page.getByTitle("Phone").click();
  await expect(page.locator("iframe")).toHaveCSS("width", "390px");
  await page.getByTitle("Toggle theme").click();
  await expect(concept.locator(".night")).toBeVisible();
  await page.getByTitle("Replay").click();
  await expect(concept.getByTitle("Day theme")).toBeVisible();
});

test("Copying the same colour renews feedback and a failed retry stays in place", async ({ page }) => {
  await page.addInitScript(() => {
    let writes = 0;
    Object.defineProperty(navigator, "clipboard", { value: {
      async writeText() {
        if (++writes === 3) throw new Error("Denied");
      },
    } });
  });
  await page.goto("/concepts/visual-playbook");
  const copy = page.getByTitle("Copy colour", { exact: true });
  await copy.scrollIntoViewIfNeeded();
  const position = await page.locator(".chain-row").first().boundingBox();
  const value = await copy.innerText();
  await page.clock.install();
  await copy.click();
  await page.clock.fastForward(1000);
  await copy.click();
  await page.clock.fastForward(800);
  await expect(copy).toHaveText("Copied");
  await copy.click();
  const manual = page.getByLabel("Copy colour manually");
  await expect(manual).toBeFocused();
  await expect(manual).toHaveValue(value);
  expect(await page.locator(".chain-row").first().boundingBox()).toEqual(position);
});

test("3D objects remain usable without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (...args: unknown[]) {
        if (args[0] === "webgl2") return null;
        return Reflect.apply(original, this, args);
      },
    });
  });
  await page.goto("/concepts/objects-of-travel");
  await expect(page.locator(".item-1 svg")).toBeVisible();
  await page.getByTitle("Inspect Camera").click();
  await expect(page.getByRole("dialog")).toContainText("Focus");
});

test("Footer navigation keeps the review toolbar in sync", async ({ page }) => {
  await page.goto("/concepts");
  const preview = page.frameLocator("iframe");
  await expect(preview.getByTitle("Pause motion")).toBeVisible();
  await preview.getByText("Next concept").click();
  await expect(
    page.getByRole("button", { name: "Objects of travel" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(preview.getByTitle("Inspect Passport")).toBeVisible();
});
