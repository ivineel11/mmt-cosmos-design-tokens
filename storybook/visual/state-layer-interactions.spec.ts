import { expect, test, type Locator } from "@playwright/test";
import { brands, type BrandId } from "../../dist/web/brands";
import tokens from "../../dist/web/tokens";
import { composite, contrast, parseHex } from "../../scripts/lib/color.mjs";
import { openStory } from "./openStory";
import { layerColor, layerFill, paint } from "./paint";

const { color, list, menu, opacity } = tokens;
const hover = Number(opacity["state-layer-hover"]);
const pressed = Number(opacity["state-layer-pressed"]);
const dragged = Number(opacity["state-layer-dragged"]);

async function interact(target: Locator, verify: (amount: number) => Promise<void>, pressAmount = pressed) {
  await target.hover();
  await verify(hover);
  await target.page().mouse.down();
  await verify(pressAmount);
  await target.page().mouse.up();
}

async function samplePixels(target: Locator, points: number[][]) {
  const png = await target.screenshot({ scale: "css" });
  return target.evaluate(async (_, { data, points }) => {
    const image = new Image();
    image.src = "data:image/png;base64," + data;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image, 0, 0);
    return points.map(([x, y]) => {
      const rgb = ctx.getImageData(x, y, 1, 1).data;
      return "#" + Array.from(rgb.slice(0, 3), c => c.toString(16).padStart(2, "0")).join("");
    });
  }, { data: png.toString("base64"), points });
}

// Read both halves of a banner above the text. For Secondary, also sample
// the straight part of the inside stroke below the state layer.
async function bannerPixels(button: Locator) {
  const { width, height } = (await button.boundingBox())!;
  const points = [[width / 4, 6], [width * 3 / 4, 6]];
  if (await button.getAttribute("data-hierarchy") === "secondary") points.push([0, height / 2]);
  return samplePixels(button, points);
}

for (const brand of Object.keys(brands) as BrandId[]) {
  const b = brands[brand].tokens;

  test(brand + " Tooltip and Snackbar tint each control with its own resting ink", async ({ page }) => {
    const { tooltip, snackbar } = tokens;
    for (const [story, args, surface, ink, hoverInk, pressedInk, secondary] of [
      ["tooltip--figma-example", "surface:dark", tooltip["bg-dark"], tooltip["primary-label-dark"],
        tooltip["primary-label-dark"], tooltip["primary-label-dark"], tooltip["secondary-label-dark"]],
      ["tooltip--figma-example", "surface:light", tooltip["bg-light"], b.tooltipPrimaryLabelLight,
        b.tooltipPrimaryLabelLightHover, b.tooltipPrimaryLabelLightPressed, tooltip["secondary-label-light"]],
      ["tooltip--figma-example", "surface:info", tooltip["bg-info"], tooltip["primary-label-info"],
        tooltip["primary-label-info-hover"], tooltip["primary-label-info-pressed"], tooltip["secondary-label-info"]],
      ["snackbar--playground", "appearance:inverse;intent:neutral;showClose:true", snackbar["bg-inverse-neutral"],
        snackbar["label-control-inverse-default"], snackbar["label-control-inverse-hover"],
        snackbar["label-control-inverse-pressed"], snackbar["icon-control-inverse-default"]],
      ["snackbar--playground", "appearance:tinted;intent:neutral;showClose:true", snackbar["bg-tinted-neutral"],
        b.snackbarLabelControlTintedNeutralDefault, b.snackbarLabelControlTintedNeutralHover,
        b.snackbarLabelControlTintedNeutralPressed, snackbar["icon-control-tinted-neutral-default"]],
      ["snackbar--playground", "appearance:tinted;intent:success;showClose:true", snackbar["bg-tinted-success"],
        snackbar["label-control-tinted-success-default"], snackbar["label-control-tinted-success-hover"],
        snackbar["label-control-tinted-success-pressed"], snackbar["icon-control-tinted-success-default"]],
    ] as const) {
      const root = await openStory(page, story, brand, args);
      const primary = root.getByRole("button", { name: /^(Primary|Action)$/ });
      await page.mouse.move(0, 0);
      const panel = root.locator(story === "tooltip--figma-example" ? "[data-caret]" : "[data-appearance]");
      await paint(panel, surface);
      // Repainting the surface on each rounded button creates a second antialiased edge.
      for (const control of await panel.getByRole("button").all()) {
        await expect(control).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      }
      await page.keyboard.press("Tab");
      await primary.focus();
      await expect(primary).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await expect(primary).toHaveCSS("outline-style", "solid");
      await interact(primary, async amount => {
        const bg = await layerFill(primary, ink, amount, surface);
        const fg = amount === hover ? hoverInk : pressedInk;
        await paint(primary, fg, "color");
        expect(contrast(fg, bg)).toBeGreaterThanOrEqual(ink === b.tooltipPrimaryLabelLight ? 3 : 4.5);
      });
      for (const button of await root.getByRole("button", { name: /Secondary|Close|Dismiss/ }).all()) {
        await interact(button, async amount => { await layerFill(button, secondary, amount, surface); });
      }
    }
  });

  test(brand + " matches Button tints on solid and transparent surfaces", async ({ page }) => {
    for (const [args, ink, surface] of [
      ["hierarchy:primary", color["control-inverse"], b.buttonBgPrimaryDefault],
      ["hierarchy:tertiary", b.buttonLabelTertiaryDefault, b.buttonBgTertiaryDefault],
      ["hierarchy:secondary", b.buttonLabelSecondaryDefault, null],
    ] as const) {
      const root = await openStory(page, "button--playground", brand, args);
      const button = root.getByRole("button");
      await interact(button, async amount => {
        await expect(button).toHaveCSS("background-image", "none");
        if (surface) {
          await layerFill(button, ink, amount, surface);
        } else {
          // Read the alpha independently of the page colour.
          const alpha = await button.evaluate(el => {
            const ctx = document.createElement("canvas").getContext("2d")!;
            ctx.fillStyle = getComputedStyle(el).backgroundColor;
            ctx.fillRect(0, 0, 1, 1);
            return ctx.getImageData(0, 0, 1, 1).data[3];
          });
          expect(alpha).toBe(Math.round(255 * amount));
          await paint(button, composite(ink, amount, color.canvas), "backgroundColor", color.canvas);
        }
        if (args === "hierarchy:tertiary") {
          await paint(button, composite(color["text-primary"], amount, b.buttonLabelTertiaryDefault), "color");
        }
      }, Number(tokens.button["state-layer-opacity-pressed"]));
    }
  });

  test(brand + " paints inverse Button tints over both sides of a dark banner", async ({ page }) => {
    const banner = [color["surface-inverse"], color.azure[950]];
    const tint = Number(tokens.button["bg-opacity-tertiary-inverse-default"]);
    const danger = Number(tokens.button["bg-opacity-tertiary-inverse-destructive-default"]);
    for (const [args, ink, base, opacity] of [
      ["secondary", b.buttonLabelSecondaryInverseDefault, null, 0],
      ["text", b.buttonLabelTextInverseDefault, null, 0],
      ["tertiary", b.buttonLabelTertiaryInverseDefault, b.buttonBgTertiaryInverseDefault, tint],
      ["tertiary;trailingIcon:chevron-right", b.buttonIconTertiaryInverseDefault, b.buttonBgTertiaryInverseDefault, tint],
      ["tertiary;intent:destructive", tokens.button["label-tertiary-inverse-destructive-default"], tokens.button["bg-tertiary-inverse-destructive-default"], danger],
    ] as const) {
      await page.mouse.move(1, 1);
      const root = await openStory(page, "button--playground", brand, "surface:inverse;hierarchy:" + args);
      await root.evaluate((el, [left, right]) => {
        el.style.width = "max-content";
        el.style.background = `linear-gradient(to right, ${left} 50%, ${right} 50%)`;
      }, banner);
      const button = root.getByRole("button");
      const resting = banner.map(bg => base ? layerColor(base, opacity, bg) : bg.toLowerCase());
      if (args === "secondary") resting.push(b.buttonBorderSecondaryInverseDefault.toLowerCase());
      expect(await bannerPixels(button), args + " at rest").toEqual(resting);
      await interact(button, async amount => {
        expect(await bannerPixels(button), args + " at " + amount).toEqual(resting.map(bg => layerColor(ink, amount, bg)));
      }, Number(tokens.button["state-layer-opacity-pressed"]));
    }
  });

  test(brand + " tints standalone selections and preserves the white backplates", async ({ page }) => {
    for (const kind of ["checkbox", "radio"]) {
      const root = await openStory(page, kind + "--playground", brand, "defaultChecked:true");
      const input = root.locator("input");
      const mark = input.locator("+ span");
      await interact(input, async amount => {
        const ink = kind === "radio" ? b.radioBorderSelectedDefault : b.checkboxBgSelectedDefault;
        const deepened = composite(color["icon-primary"], amount, ink);
        await paint(input.locator(".."), composite(ink, amount, color.canvas), "backgroundColor", color.canvas, "::before");
        await paint(mark, deepened, "backgroundColor", undefined, "::after");
        await paint(mark, color.canvas, "backgroundColor", undefined, "::before");
      });
    }
    for (const checked of [false, true]) {
      const root = await openStory(page, "switch--playground", brand, "defaultChecked:" + checked + ";showIcon:true");
      const toggle = root.getByRole("switch", { checked });
      const track = checked ? b.switchTrackOnDefault : tokens.switch["track-off-default"];
      const icon = checked ? b.switchIconOnDefault : tokens.switch["icon-off-default"];
      await interact(toggle, async amount => {
        await layerFill(toggle, color["control-inverse"], amount, track);
        await paint(toggle.locator("span"), tokens.switch["thumb-default"]);
        await paint(toggle.locator("svg"), composite(color["icon-primary"], amount, icon), "color");
      });
    }
  });

  test(brand + " layers selected Chip and Vertical Chip from their resting tint", async ({ page }) => {
    for (const kind of ["chip", "chip-vertical"]) {
      const root = await openStory(page, kind + "--playground", brand, "defaultSelected:true");
      const button = root.getByRole("button");
      await interact(button, async amount => {
        const bg = await layerFill(button.locator(".."), b.chipLabelSelectedDefault, amount, b.chipBgSelectedDefault);
        const fg = composite(color["text-primary"], amount, b.chipLabelSelectedDefault);
        await paint(button, fg, "color");
        expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3);
      }, Number(tokens.chip["state-layer-opacity-pressed"]));
    }
  });

  test(brand + " keeps keyboard focus on the resting Chip fill", async ({ page }) => {
    for (const kind of ["chip", "chip-vertical"]) {
      const root = await openStory(page, kind + "--playground", brand);
      const main = root.getByRole("button");
      const surface = main.locator("..");
      await main.hover();
      await page.keyboard.press("Tab");
      await expect(main).toBeFocused();
      await expect(surface).toHaveCSS("outline-width", "2px");
      await paint(surface, tokens.chip["bg-unselected-default"]);
      await page.keyboard.down("Space");
      await paint(surface, composite(tokens.chip["label-unselected-default"], 0.14, tokens.chip["bg-unselected-default"]));
      await page.keyboard.up("Space");
      await paint(surface, b.chipBgSelectedDefault);
    }
  });

  test(brand + " matches the exported field fill on hover and press", async ({ page }) => {
    const root = await openStory(page, "input--playground", brand);
    const field = root.locator("[data-invalid] > div").first();
    await interact(field, async amount => {
      await layerFill(field, tokens.input["label-default"], amount, tokens.input["bg-default"]);
    });
  });

  test(brand + " keeps checked Menu items and selected Tabs legible", async ({ page }) => {
    const root = await openStory(page, "menu--examples", brand);
    await root.getByRole("button", { name: /Sort by/ }).click();
    const item = page.getByRole("menuitemradio", { checked: true });
    await interact(item, async amount => {
      const bg = await layerFill(item, menu["label-default"], amount, menu.bg);
      const fg = composite(color["icon-primary"], amount, b.menuCheckDefault);
      await paint(item.locator("svg"), fg, "color");
      expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3);
    });
    for (const layout of ["fixed", "scrollable"]) {
      const tabs = await openStory(page, "tabs--primary", brand, "layout:" + layout);
      const selected = tabs.getByRole("tab", { selected: true });
      await interact(selected, async amount => {
        const bg = await layerFill(selected, b.tabLabelSelectedDefault, amount, color.canvas);
        const fg = composite(color["text-primary"], amount, b.tabLabelSelectedDefault);
        await paint(selected, fg, "color");
        await paint(tabs.locator('[role="tablist"] > span'), composite(color["control-inverse"], amount, b.tabIndicatorDefault));
        expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3);
      });
    }
  });

  test(brand + " keeps the disabled selection grey in each thumb style", async ({ page }) => {
    for (const style of ["neutral", "brand", "tinted"]) {
      const root = await openStory(page, "segmented-control--availability", brand, "value:hotels;thumbStyle:" + style);
      await root.getByRole("combobox").selectOption("limited");
      const selected = root.getByRole("radio", { name: "Hotels", checked: true });
      await expect(selected).toBeDisabled();
      const thumb = root.locator('[role="radiogroup"] > span');
      await expect(thumb).toHaveCSS("box-shadow", "none");
      await expect.poll(() => samplePixels(thumb, [[12, 12]])).toEqual([tokens["segmented-control"]["thumb-disabled"].toLowerCase()]);
    }
  });

  test(brand + " paints a half-pixel edge on both sides of a two-option row", async ({ page }) => {
    const root = await openStory(page, "segmented-control--segments", brand, "thumbStyle:tinted");
    const row = root.getByRole("radiogroup", { name: "2 segments" });
    await row.evaluate(el => { el.style.width = "343px"; });
    const edge = b.segmentedControlTintedThumbBorderDefault;
    const fill = b.segmentedControlTintedThumbDefault;
    const track = tokens["segmented-control"].track;
    // The 1 px inside stroke ends at x = 171.5, so the two adjacent pixels
    // each contain half stroke and half of their own underlying colour.
    for (const index of [0, 1]) {
      await row.getByRole("radio").nth(index).click();
      await page.mouse.move(0, 0);
      const pixels = await samplePixels(row, [[170, 20], [171, 20], [172, 20]]);
      const expected = [fill, track].map(bg => parseHex(composite(edge, 0.5, bg)));
      for (const [i, x] of [index ? 2 : 0, 1].entries()) {
        const pixel = parseHex(pixels[x]);
        for (const channel of ["r", "g", "b"] as const) {
          expect(Math.abs(pixel[channel] - expected[i][channel])).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  test(brand + " layers the selected thumb and the unselected segment separately", async ({ page }) => {
    for (const thumbStyle of ["neutral", "tinted", "brand"]) {
      const root = await openStory(page, "segmented-control--playground", brand, "thumbStyle:" + thumbStyle);
      const segments = root.getByRole("radio");
      const thumb = root.locator('[role="radiogroup"] > span');
      // Colour math and press animation both use a scale. A resting thumb must fit one slot.
      const slot = (await segments.first().boundingBox())!;
      const visible = (await thumb.boundingBox())!;
      expect(visible.width).toBeCloseTo(slot.width, 1);
      expect(visible.height).toBeCloseTo(slot.height, 1);
      const segment = tokens["segmented-control"];
      const solid = thumbStyle === "brand";
      const base = solid ? b.segmentedControlBrandThumbDefault : thumbStyle === "neutral"
        ? segment["neutral-thumb-default"] : b.segmentedControlTintedThumbDefault;
      const ink = solid ? color["control-inverse"] : thumbStyle === "neutral"
        ? b.segmentedControlNeutralLabelSelectedDefault : b.segmentedControlTintedLabelSelectedDefault;
      const fill = solid ? "::before" : thumbStyle === "tinted" ? "::after" : undefined;
      await interact(segments.first(), async amount => {
        await layerFill(thumb, ink, amount, base, fill);
      });
      await interact(segments.nth(1), async amount => {
        await paint(segments.nth(1), composite(segment["label-unselected-default"], amount, segment.track), "backgroundColor", segment.track);
        await paint(thumb, base, "backgroundColor", undefined, fill);
      });
    }
  });

  test(brand + " replaces Slider hover with press and drag on the active thumb", async ({ page }) => {
    const root = await openStory(page, "slider--under-test-press", brand);
    const group = root.locator('[data-press="halo"]').first();
    const thumb = group.getByRole("slider").first();
    const halos = group.locator('[data-state]:not([role])');
    const rail = group.locator("[data-tooltip] > div > span:nth-child(2)");
    async function check(amount: number) {
      await expect(halos.first()).toHaveCSS("opacity", String(amount));
      await expect(halos.last()).toHaveCSS("opacity", "0");
      await layerFill(rail, color["control-inverse"], amount, b.sliderTrackActive);
    }
    await thumb.hover();
    await check(hover);
    await paint(thumb, tokens.slider["thumb-hover"]);
    await page.mouse.down();
    await check(pressed);
    await paint(thumb, tokens.slider["thumb-default"]);
    const box = (await thumb.boundingBox())!;
    await page.mouse.move(box.x + box.width + 15, box.y + box.height / 2);
    await check(dragged);
    await page.mouse.up();
    await page.mouse.move(0, 0);
    await check(0);
  });
}

test("List links layer over the container and disabled choices stay at rest", async ({ page }) => {
  const root = await openStory(page, "list--examples", "mmt");
  const link = root.getByRole("link", { name: "My trips" });
  await interact(link, async amount => {
    await paint(link, composite(list["title-default"], amount, color.canvas), "backgroundColor", color.canvas);
  });
  for (const kind of ["checkbox", "radio"]) {
    const sample = await openStory(page, kind + "--selection", "mmt");
    const input = sample.locator("input:checked:disabled").first();
    await expect(input).toBeDisabled();
    const mark = input.locator("+ span");
    const rest = await mark.evaluate(el => getComputedStyle(el, "::after").backgroundColor);
    await interact(input, async () => {
      expect(await mark.evaluate(el => getComputedStyle(el, "::after").backgroundColor)).toBe(rest);
      await paint(input.locator(".."), color.canvas, "backgroundColor", color.canvas, "::before");
    });
  }
});
