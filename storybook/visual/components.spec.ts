import { test, expect } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import { openStory } from "./openStory";

const stories = [
  "badge--small", "badge--count-overflow",
  "button--hierarchies", "button--icons-and-loading", "button--inverse", "button--destructive",
  "checkbox--selection", "checkbox--invalid",
  "chip--selection", "chip--borderless", "chip--slots", "chip-vertical--leading", "chip-vertical--mixed-media",
  "input--states", "input--slots", "input--long-content", "list--leading-slot", "list--trailing-slot",
  "menu--comfortable", "menu--compact", "phone-input--states", "phone-input--validation",
  "radio--selection", "radio--invalid", "segmented-control--segments",
  "slider--types", "snackbar--appearance-and-intent", "switch--states",
  "tabs--primary", "tabs--secondary", "tooltip--surfaces", "tooltip--side-and-caret",
];

for (const brand of Object.keys(brands)) {
  test.describe(brand, () => {
    for (const story of stories) {
      test(story, async ({ page }) => {
        const root = await openStory(page, story, brand);
        if (story.startsWith("menu--")) {
          // The panel lives outside the story's normal flow.
          await expect(page.getByRole("menu")).toBeVisible();
          await expect(page).toHaveScreenshot([brand, story + ".png"], {
            // The default colour tolerance misses the tint on the inset focus ring.
            threshold: 0.01,
            clip: { x: 0, y: 0, width: 460, height: 520 },
          });
          return;
        }
        if (story === "phone-input--validation") {
          const input = root.getByRole("textbox");
          await input.fill("987");
          await input.blur();
          await expect(root.getByText(/Enter a valid mobile/)).toBeVisible();
        }
        await expect(root).toHaveScreenshot([brand, story + ".png"]);
      });
    }

    test("button interactions", async ({ page }) => {
      const root = await openStory(page, "button--playground", brand);
      const button = root.getByRole("button");
      // Report all three state differences in one run, even if focus already differs.
      const snapshot = expect.soft(root);
      await page.keyboard.press("Tab");
      await expect(button).toBeFocused();
      await snapshot.toHaveScreenshot([brand, "button--focus.png"]);
      await button.blur();
      await button.hover();
      await page.mouse.down();
      // The default colour threshold can miss even a full palette-to-layer change.
      await snapshot.toHaveScreenshot([brand, "button--pressed.png"], { threshold: 0.01 });
      await page.mouse.up();
      await snapshot.toHaveScreenshot([brand, "button--hover.png"], { threshold: 0.01 });
    });
  });
}
