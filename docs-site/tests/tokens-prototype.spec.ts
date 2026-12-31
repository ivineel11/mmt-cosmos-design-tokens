import { choose } from "./choose";
import { expect, test, type Locator, type Page } from "@playwright/test";

const base = "/cosmos/tokens-prototype";
const url = base + "?round=2";
const variants = "ABCD";

async function filterTokens(page: Page, query: string) {
  // The server renders the input before hydration. The adjacent platform
  // picker populates its selected option only after the toolbar mounts.
  await expect(page.getByRole("combobox", { name: "Platform" })).toHaveText(
    "CSS",
  );
  const filter = page.getByRole("searchbox", { name: "Filter tokens" });
  await filter.fill(query);
  await expect(
    page.locator("summary").getByText(query, { exact: true }),
  ).toBeVisible();
  return filter;
}

// Sample the drawing rather than the surrounding guide or comparison controls.
function drawing(art: Locator) {
  return art.evaluate((button) => {
    const canvas = button.querySelector("canvas")!;
    // Repeated readbacks on the original canvas can switch its rendering
    // backend mid-animation and change antialiasing at rest.
    const sample = new OffscreenCanvas(64, 64).getContext("2d")!;
    sample.drawImage(canvas, 0, 0, 64, 64);
    const rgba = sample.getImageData(0, 0, 64, 64).data;
    let sum = 0;
    for (let i = 0; i < rgba.length; i += 4)
      sum += rgba[i] + rgba[i + 1] + rgba[i + 2] + rgba[i + 3];
    return sum;
  });
}

test("All four art directions share the explorer without changing its filter or platform", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(url + "&variant=B");
  const filter = await filterTokens(page, "button.radius-md");
  const art = page.getByRole("main").locator(".tp-art");
  await expect(art).toHaveAttribute("data-variant", "B");
  await filter.press("ArrowRight");
  await expect(page).toHaveURL(/variant=B$/);
  const platform = page.getByRole("combobox", { name: "Platform" });
  await platform.click();
  await page.getByRole("option", { name: "Swift" }).click();
  for (const key of variants) {
    await page
      .getByRole("region", { name: "Compare Tokens heroes" })
      .locator(".tp-choice")
      .nth(variants.indexOf(key))
      .click();
    await expect(art).toHaveAttribute("data-variant", key);
    await expect(page).toHaveURL(new RegExp("variant=" + key + "$"));
    await expect(filter).toHaveValue("button.radius-md");
    await expect(platform).toContainText("Swift");
    await expect(page.locator("summary")).toHaveCount(1);
  }
  await page.keyboard.press("ArrowRight");
  await expect(art).toHaveAttribute("data-variant", "A");
  await page.locator("summary").click();
  await page.getByRole("link", { name: /\bradius\.md(?=\s|$)/ }).click();
  await expect(page.locator("main h1")).toHaveText("radius.md");
  await expect(art).toHaveCount(0);
  await page.getByRole("link", { name: /All tokens/ }).click();
  await expect(page.locator("main h1")).toHaveText("Tokens");
  await expect(art).toBeVisible();
});

test("Each study settles, responds to touch, and has a still reduced-motion version", async ({
  browser,
}) => {
  test.setTimeout(55000);
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  const art = page.getByRole("main").locator(".tp-art");
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.goto(url);
  await expect(
    page.getByRole("searchbox", { name: "Filter tokens" }),
  ).toBeInViewport();
  // Like the platform picker, this select gets its value after hydration.
  await expect(
    page.getByRole("combobox", { name: "Choose a direction" }),
  ).toHaveText(/\S/);
  const stills = new Set<number>();
  for (const key of variants) {
    await choose(page, "Choose a direction", variants.indexOf(key));
    await expect(art).toHaveAttribute("data-variant", key);
    await expect(art).toBeDisabled();
    await expect.poll(() => drawing(art)).toBeGreaterThan(0);
    const still = await drawing(art);
    stills.add(still);
    // Blink can round a few channel values differently after redrawing.
    // Freeze time while sampling so software WebGL cannot skip the entrance.
    const change = () =>
      expect.poll(async () => Math.abs((await drawing(art)) - still), {
        intervals: [50, 100],
      });
    const minute = 2 * variants.indexOf(key) + 1;
    await page.clock.pauseAt(new Date(Date.UTC(2026, 0, 1, 0, minute)));
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(art).toBeEnabled();
    await page.clock.runFor(48);
    await page.clock.fastForward(160);
    await change().toBeGreaterThan(8);
    await page.clock.resume();
    await change().toBeLessThanOrEqual(8);
    await page.clock.pauseAt(new Date(Date.UTC(2026, 0, 1, 0, minute + 1)));
    await art.tap();
    await page.clock.runFor(96);
    await change().toBeGreaterThan(8);
    await page.clock.resume();
    await change().toBeLessThanOrEqual(8);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await change().toBeLessThanOrEqual(8);
    await expect(
      page.getByRole("button", { name: "Replay entrance" }),
    ).toHaveCount(0);
  }
  expect(stills.size).toBe(4);
  await page.close();
});

test("The gesture and replay buttons work from the keyboard and fit at 320px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto(url + "&variant=C");
  await expect(
    page.getByRole("searchbox", { name: "Filter tokens" }),
  ).toBeInViewport();
  const art = page.getByRole("main").locator(".tp-art");
  const replay = page.getByRole("button", { name: "Replay entrance" });
  await expect(replay).toBeInViewport({ ratio: 1 });
  await expect(
    page.getByRole("combobox", { name: "Choose a direction" }),
  ).toBeInViewport({
    ratio: 1,
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(art).toBeDisabled();
  await expect.poll(() => drawing(art)).toBeGreaterThan(0);
  const rest = await drawing(art);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(art).toBeEnabled();
  await expect.poll(() => drawing(art)).toBe(rest);
  await art.press("Enter");
  await expect.poll(() => drawing(art)).not.toBe(rest);
  await replay.press("Enter");
  await expect.poll(() => drawing(art)).toBe(rest);
});

test("Dragging the sculptures bends the stack and turns the knot, then releases them", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.goto(url + "&variant=B");
  const art = page.getByRole("main").locator(".tp-art");
  const filter = await filterTokens(page, "color.azure.700");
  for (const key of ["B", "D"]) {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page
      .getByRole("region", { name: "Compare Tokens heroes" })
      .locator(".tp-choice")
      .nth(variants.indexOf(key))
      .click();
    await expect(art).toHaveAttribute("data-variant", key);
    await expect(art).toBeDisabled();
    await expect.poll(() => drawing(art)).toBeGreaterThan(0);
    const rest = await drawing(art);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(art).toBeEnabled();
    await expect.poll(() => drawing(art)).toBe(rest);
    const { x, y, width, height } = (await art.boundingBox())!;
    await page.mouse.move(x + width * 0.45, y + height * 0.4);
    await page.mouse.down();
    await page.mouse.move(x + width * 0.72, y + height * 0.73, { steps: 8 });
    await expect.poll(() => drawing(art)).not.toBe(rest);
    await page.mouse.up();
    await page.mouse.move(0, 0);
    await expect.poll(() => drawing(art)).toBe(rest);
    await expect(filter).toHaveValue("color.azure.700");
  }
});

test("The first round is still available separately", async ({ page }) => {
  await page.goto(base + "?round=1&variant=E");
  const controls = page.getByRole("region", { name: "Compare Tokens heroes" });
  await expect(controls.locator(".tp-choice")).toHaveCount(6);
  await expect(
    controls.getByRole("button", { name: /Shared geometry/ }),
  ).toHaveAttribute("aria-pressed", "true");
  // The server renders the picker before the interactive study has mounted.
  await expect(page.locator(".tp-art canvas")).toHaveAttribute(
    "width",
    /^[1-9]\d*$/,
  );
  await controls.getByRole("button", { name: "Next direction" }).click();
  await expect(page).toHaveURL(/round=1&variant=F$/);
});

test("Six automatic mind maps keep the current explorer and have no gesture targets", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base + "?round=3");
  const art = page.getByRole("main").locator(".tp-network");
  const filter = await filterTokens(page, "button.radius-md");
  const platform = page.getByRole("combobox", { name: "Platform" });
  await platform.click();
  await page.getByRole("option", { name: "Swift" }).click();
  const keys = "ABCDEF";
  for (const key of keys) {
    await page.locator(".tp-choice").nth(keys.indexOf(key)).click();
    await expect(art).toHaveAttribute("data-variant", key);
    await expect(art).toHaveAttribute(
      "data-material",
      keys.indexOf(key) % 2 ? "sphere" : "circle",
    );
    await expect(art).toHaveAttribute(
      "data-layout",
      ["Structured", "Organic", "Spatial"][Math.floor(keys.indexOf(key) / 2)],
    );
    await expect(art).toHaveCSS("pointer-events", "none");
    await expect(art.locator("button,[tabindex]")).toHaveCount(0);
    await expect(art.locator(".tn-line")).toHaveCount(6);
    await expect(art.locator(".tn-label code")).toHaveText([
      "color.azure.700",
      "color.control-brand",
      "color.border-focus",
      "button.bg-primary-default",
      "switch.track-on-default",
      "checkbox.focus-ring",
      "tab.focus-ring",
    ]);
    await expect(art.locator(".tn-label b")).toHaveText("#0088FF");
    await expect(platform).toContainText("Swift");
    await expect(filter).toHaveValue("button.radius-md");
  }
  await page.keyboard.press("ArrowRight");
  await expect(art).toHaveAttribute("data-variant", "A");
});

test("The reel draws the first path, expands automatically and plays the next value", async ({
  page,
}) => {
  await page.goto(base + "?round=4&variant=C");
  const art = page.getByRole("main").locator(".tp-network");
  const scene = art.locator(".tn-scene");
  const caption = art.locator(".tn-caption");
  await expect(scene).toHaveAttribute("data-source", "color.azure.700");
  await expect(caption.first()).toHaveCSS("opacity", "1");
  await expect(caption.last()).toHaveCSS("opacity", "0");
  await page.getByRole("button", { name: "Pause reel" }).click();
  await expect(scene).toHaveCSS("animation-play-state", "paused");
  await page.locator('.tp-choice[aria-pressed="true"]').click();
  await expect(scene).toHaveCSS("animation-play-state", "paused");
  await page.getByRole("button", { name: "Play reel", exact: true }).click();
  await expect(caption.last()).toHaveCSS("opacity", "1");
  await expect(scene).toHaveAttribute("data-source", "spacing.16");
  await expect(caption.first()).toContainText("16px");
  await expect(art.locator(".tn-line")).toHaveCount(4);
  await page.getByRole("button", { name: "Replay reel" }).click();
  await expect(scene).toHaveAttribute("data-source", "color.azure.700");
});

test("Reduced motion shows the complete labelled network at phone widths", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.goto(base + "?round=4");
  const art = page.getByRole("main").locator(".tp-network");
  const choices = page.getByRole("combobox", { name: "Choose a direction" });
  await expect(choices).toBeInViewport({ ratio: 1 });
  for (const option of ["0", "1", "2"]) {
    await choose(page, "Choose a direction", Number(option));
    await expect(art).toHaveAttribute("data-material", "ring");
    await expect(art.locator(".tn-bead")).toHaveCount(7);
    const bead = art.locator(".tn-bead").last();
    await expect(bead).toHaveCSS("color", "rgb(212, 212, 212)");
    await expect(bead.locator("circle").first()).toHaveAttribute("r", "11.25");
    await expect(bead.locator("circle").first()).toHaveCSS(
      "stroke-width",
      "1.5px",
    );
    await expect(bead.locator("circle").last()).toHaveAttribute("r", "7.5");
    await expect(art.locator(".tn-caption").last()).toBeInViewport({
      ratio: 1,
    });
    await expect(art.locator(".tn-caption").last()).toHaveCSS("opacity", "1");
    await expect(art.locator(".tn-scene")).toHaveCSS("animation-name", "none");
    await expect(
      page.getByRole("searchbox", { name: "Filter tokens" }),
    ).toBeInViewport({ ratio: 1 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  }
  await expect(page.getByRole("button", { name: "Replay reel" })).toHaveCount(
    0,
  );
});

const cameraNames = [
  "Tracking shot",
  "Dolly zoom",
  "Rack focus",
  "Orbit",
  "Dolly + focus",
];

test("Camera treatments keep playback position, including when paused", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base);
  const art = page.getByRole("main").locator(".tc-reel");
  const filter = await filterTokens(page, "button.radius-md");
  await expect(art).toHaveAttribute("data-study", "Dolly + focus");
  for (const name of cameraNames) {
    await page.locator(".tp-choice").filter({ hasText: name }).click();
    await expect(art).toHaveAttribute("data-study", name);
    await expect(art).toHaveCSS("pointer-events", "none");
    await expect(
      art.locator(".tc-ring[data-path='color.azure.700']").first(),
    ).toBeVisible();
    await page.getByRole("button", { name: "Pause reel" }).click();
    const pose = () => art.locator(".tc-frame").innerHTML();
    const before = await pose();
    await page.getByRole("button", { name: "Dramatic" }).click();
    await expect(art).toHaveAttribute("data-lens", "dramatic");
    expect(await pose()).not.toBe(before);
    await page.getByRole("button", { name: "Readable" }).click();
    await expect(art).toHaveAttribute("data-lens", "readable");
    expect(await pose()).toBe(before);
    await expect(filter).toHaveValue("button.radius-md");
  }
  await page.getByRole("button", { name: "Dramatic" }).click();
  await page.keyboard.press("ArrowRight");
  await expect(art).toHaveAttribute("data-study", "Tracking shot");
  await expect(art).toHaveAttribute("data-paused", "false");
  await expect(page).toHaveURL(/variant=A&focus=dramatic/);
});

async function startJourney(page: Page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.goto(base);
  const art = page.getByRole("main").locator(".tc-reel");
  await expect(art).toHaveAttribute("data-study", "Dolly + focus");
  await page.clock.pauseAt(new Date("2026-01-01T00:01:00Z"));
  await page
    .getByRole("button", { name: "Replay reel" })
    .evaluate((el) => (el as HTMLButtonElement).click());
  // Replay remounts the network. Let its visibility observer start the
  // animation before advancing the simulated frame clock.
  await expect(art).toBeInViewport();
  await page.clock.runFor(80);
  return art;
}

test("Front + Readable lights the drawing tip and settles back to grey", async ({
  page,
}) => {
  const art = await startJourney(page);
  await expect(art).toHaveAttribute("data-view", "front");
  await expect(art).toHaveAttribute("data-lens", "readable");
  const branch = art.locator('[data-to="button.bg-primary-default"]');
  const glow = branch.locator(".tc-glow");
  for (const step of [420, 360]) {
    await page.clock.fastForward(step);
    await expect(glow).toBeVisible();
    const atTip = await branch.evaluate((el) => {
      const wire = el.querySelector<SVGPathElement>(".tc-wire")!;
      const light = el.querySelector<SVGPathElement>(
        ".tc-glow path:last-child",
      )!;
      const drawn = 1 - Number(wire.getAttribute("stroke-dashoffset"));
      return light.isPointInStroke(
        wire.getPointAtLength(drawn * wire.getTotalLength()),
      );
    });
    expect(atTip).toBe(true);
  }
  await page.clock.fastForward(720);
  const ring = art.locator('[data-path="button.bg-primary-default"]');
  await expect(ring).toBeVisible();
  await expect(glow).toBeVisible();
  expect(Number(await glow.getAttribute("opacity"))).toBeLessThan(1);
  await page.clock.fastForward(600);
  await expect(glow).toHaveCount(0);
  await expect(ring).toHaveCSS("color", "rgb(212, 212, 212)");
  await expect(art.locator("g:has(> .tc-bridge) > .tc-glow")).toHaveCount(0);
});

test("A single ripple follows the arriving node as it expands and fades", async ({
  page,
}) => {
  const art = await startJourney(page);
  const branch = art.locator('[data-to="button.bg-primary-default"]');
  const ring = art.locator('[data-path="button.bg-primary-default"]');
  const ripple = branch.locator(".tc-ripple");
  const sample = async () => {
    const node = (await ring.boundingBox())!;
    const wave = (await ripple.boundingBox())!;
    expect(wave.x + wave.width / 2).toBeCloseTo(node.x + node.width / 2, 1);
    expect(wave.y + wave.height / 2).toBeCloseTo(node.y + node.height / 2, 1);
    return {
      width: wave.width,
      opacity: Number(await ripple.getAttribute("opacity")),
    };
  };
  await page.clock.fastForward(1180);
  await expect(branch.locator(".tc-glow")).toBeVisible();
  await expect(ripple).toHaveCount(0);
  await page.clock.fastForward(320);
  await expect(branch.locator(".tc-wire")).toHaveAttribute(
    "stroke-dashoffset",
    "0",
  );
  await expect(ripple).toHaveCount(1);
  const early = await sample();
  await page.clock.fastForward(300);
  const late = await sample();
  expect(late.width).toBeGreaterThan(early.width);
  expect(late.opacity).toBeLessThan(early.opacity);
  await page.clock.fastForward(400);
  await expect(ripple).toHaveCount(0);
  await expect(ring).toBeVisible();
});

test("Dolly + focus keeps active names sharp while the camera travels", async ({
  page,
}) => {
  const art = await startJourney(page);
  const name = (hasText: string) =>
    art.locator(".tn-label").filter({ hasText });
  const source = art.locator('[data-path="color.azure.700"]');
  const position = async () => (await source.boundingBox())!.x;
  const softness = () =>
    source.evaluate((el) => parseFloat(getComputedStyle(el).filter.slice(5)));
  await page.clock.fastForward(1860);
  await expect(source).toHaveCSS("filter", "none");
  await expect(name("color.azure.700")).toHaveCSS("filter", "none");
  await expect(name("color.control-brand")).toHaveCSS("filter", "none");
  await expect(name("button.bg-primary-default")).toHaveCSS("filter", "none");
  const start = await position();
  await page.clock.fastForward(1260);
  await expect(source).toHaveCSS("filter", /blur/);
  const midPull = await softness();
  expect(midPull).toBeGreaterThan(0);
  await page.clock.fastForward(744);
  await expect(name("button.padding-x-lg")).toBeVisible();
  expect(await softness()).toBeGreaterThan(midPull);
  expect(await position()).toBeLessThan(start - 100);
  for (const treatment of ["Readable", "Dramatic"]) {
    await page
      .getByRole("button", { name: treatment })
      .evaluate((el) => (el as HTMLButtonElement).click());
    await expect(art).toHaveAttribute("data-lens", treatment.toLowerCase());
    await expect(name("button.bg-primary-default")).toHaveCSS("filter", "none");
    await expect(name("button.padding-x-lg")).toHaveCSS("filter", "none");
    await expect(art.locator('[data-path="color.azure.700"]')).toHaveCSS(
      "filter",
      /blur/,
    );
  }
});

test("The spacing reveal eases out and keeps both arms in view", async ({
  page,
}) => {
  const art = await startJourney(page);
  const tooltip = art.locator('[data-path="tooltip.screen-margin"]');
  const position = async () => (await tooltip.boundingBox())!;
  const movement = (a: { x: number; y: number }, b: typeof a) =>
    Math.hypot(a.x - b.x, a.y - b.y);

  // Leave space between the outgoing Button label and the new Tab branch.
  await page.clock.fastForward(9540);
  const button = art.locator('[data-caption="button.padding-x-lg"]');
  const tab = art.locator('[data-caption="tab.primary-padding-x"]');
  await expect(button).toBeInViewport({ ratio: 1 });
  await expect(tab).toBeInViewport({ ratio: 1 });
  const top = (await button.boundingBox())!;
  const bottom = (await tab.boundingBox())!;
  expect(bottom.y - (top.y + top.height)).toBeGreaterThan(60);

  await page.clock.fastForward(600);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: width === 320 ? 680 : 900 });
    if (width < 1440) await expect(art).toHaveCSS("width", `${width - 48}px`);
    const centres = [];
    for (const path of [
      "spacing.16",
      "space.md",
      "tab.primary-padding-x",
      "tooltip.screen-margin",
    ]) {
      const caption = art.locator(`[data-caption="${path}"]`);
      await expect(caption).toBeInViewport({ ratio: 1 });
      await expect(caption).toHaveCSS("filter", "none");
      const ring = (await art.locator(`[data-path="${path}"]`).boundingBox())!;
      const centre = {
        x: ring.x + ring.width / 2,
        y: ring.y + ring.height / 2,
      };
      for (const other of centres)
        expect(movement(centre, other)).toBeGreaterThan(
          width === 1440 ? 110 : 65,
        );
      centres.push(centre);
    }
  }
  const reveal = await position();
  await page.clock.fastForward(360);
  const drift = movement(reveal, await position());
  expect(drift).toBeGreaterThan(1);
  await page.clock.fastForward(1200);
  const turn = await position();
  await page.clock.fastForward(360);
  expect(movement(turn, await position())).toBeGreaterThan(drift);
});

test("Front + Readable keeps token names apart throughout the loop", async ({
  page,
}) => {
  const art = await startJourney(page);
  await page.evaluate(() => document.fonts.ready);
  const captions = art.locator(".tc-journey [data-caption]");
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    if (width < 1440) await expect(art).toHaveCSS("width", `${width - 48}px`);
    const seen = new Set<string>();
    // Sample the handoffs and the return to Azure as well as each reveal.
    for (let ms = 0; ms < 42000; ms += 250) {
      await page.clock.fastForward(250);
      const labels = await captions.evaluateAll((els) =>
        els
          .filter((el) => Number(getComputedStyle(el).opacity) > 0.3)
          .map((el) => {
            const { top, right, bottom, left } = el.getBoundingClientRect();
            return {
              name: el.getAttribute("data-caption")!,
              top,
              right,
              bottom,
              left,
            };
          }),
      );
      for (const [i, a] of labels.entries()) {
        seen.add(a.name);
        for (const b of labels.slice(i + 1)) {
          const gap = Math.max(
            a.left - b.right,
            b.left - a.right,
            a.top - b.bottom,
            b.top - a.bottom,
          );
          expect(
            gap,
            `${a.name} and ${b.name} at ${width}px, ${ms + 250}ms`,
          ).toBeGreaterThan(width === 1440 ? 32 : 14);
        }
      }
    }
    expect(seen.size).toBe(32);
  }
});

test("Front and Perspective share the same shot when switching angles", async ({
  page,
}) => {
  const art = await startJourney(page);
  await page.clock.fastForward(1600);
  const click = async (name: string) =>
    page
      .getByRole("button", { name, exact: true })
      .evaluate((el) => (el as HTMLButtonElement).click());
  await click("Pause reel");
  await expect(art).toHaveAttribute("data-paused", "true");
  const pose = () =>
    art
      .locator(".tc-journey .tc-ring")
      .evaluateAll((rings) =>
        rings.map((ring) => [
          ring.getAttribute("data-path"),
          ring.getAttribute("transform"),
        ]),
      );
  const front = await pose();
  const node = art.locator('[data-path="button.bg-primary-default"]');
  await click("Perspective");
  await expect(art).toHaveAttribute("data-view", "perspective");
  await expect(node).toHaveAttribute("transform", /matrix/);
  await expect(page).toHaveURL(/view=perspective/);
  expect(await pose()).not.toEqual(front);
  await click("Front");
  await expect(art).toHaveAttribute("data-view", "front");
  expect(await pose()).toEqual(front);
});

test("One connected network draws through every shared component and the loop", async ({
  page,
}) => {
  const art = await startJourney(page);
  const route = art.locator(".tc-journey");
  const frame = (await route.boundingBox())!;
  const root = route.locator('[data-path="color.azure.700"]');
  const start = (await root.boundingBox())!.x;
  const moves: number[][] = [];
  const sizes: number[] = [];
  const joins = [
    ["button.bg-primary-default", "button.padding-x-lg", "space.md"],
    ["tooltip.screen-margin", "tooltip.radius", "radius.md"],
    [
      "snackbar.control-radius",
      "snackbar.icon-tinted-success",
      "color.icon-success",
    ],
    ["badge.dot-success", "badge.dot-danger", "color.control-danger"],
    ["checkbox.description-error", "checkbox.focus-ring", "color.border-focus"],
  ];
  for (const [from, to, semantic] of joins) {
    await page.clock.fastForward(3840);
    await expect(art.locator(".tc-map")).toHaveCount(0);
    await expect(route.locator("svg")).toHaveCount(1);
    await expect(route).toHaveCSS("opacity", "1");
    const bridge = route.locator(
      `[data-from="${from}"][data-to="${to}"] .tc-bridge`,
    );
    await expect(bridge).toBeInViewport({ ratio: 0.999 });
    // A branch transition should span roughly half the artwork on its
    // longer axis, including the vertical turn between the two Tooltip nodes.
    const gap = (await bridge.boundingBox())!;
    expect(
      Math.max(gap.width / frame.width, gap.height / frame.height),
    ).toBeGreaterThan(0.45);
    for (const path of [from, to]) {
      const ring = route.locator(`[data-path="${path}"]`);
      await expect(ring).toHaveAttribute("opacity", "1");
      await expect(ring).toBeInViewport({ ratio: 0.999 });
      sizes.push((await ring.boundingBox())!.width);
    }
    const wire = route.locator(
      `[data-from="${to}"][data-to="${semantic}"] .tc-wire`,
    );
    const remaining = Number(await wire.getAttribute("stroke-dashoffset"));
    expect(remaining).toBeGreaterThan(0);
    expect(remaining).toBeLessThan(1);
    await page.clock.fastForward(4200);
    const primitive = route
      .locator(".tn-label")
      .filter({ hasText: "Primitive" });
    const before = (await primitive.boundingBox())!;
    await page.clock.fastForward(360);
    const after = (await primitive.boundingBox())!;
    const dx = after.x - before.x,
      dy = after.y - before.y;
    moves.push([dx, dy]);
    expect(Math.hypot(dx, dy)).toBeGreaterThan(5);
    expect(Math.hypot(dx, dy)).toBeLessThan(65);
  }
  for (const axis of [0, 1]) {
    expect(moves.some((move) => move[axis] > 5)).toBe(true);
    expect(moves.some((move) => move[axis] < -5)).toBe(true);
  }
  expect(Math.max(...sizes) / Math.min(...sizes)).toBeGreaterThan(1.4);
  expect(Math.abs((await root.boundingBox())!.x - start)).toBeLessThan(3);
});

test("Phone labels keep both ends of the path while the camera turns", async ({
  page,
}) => {
  const art = await startJourney(page);
  await page.setViewportSize({ width: 320, height: 680 });
  const source = art.locator('[data-path="color.azure.700"]');
  const position = async () => (await source.boundingBox())!.x;
  await expect(art).toHaveCSS("width", "272px");
  const start = await position();
  await page.clock.fastForward(960);
  expect(await position()).toBeLessThan(start - 20);
  await page.clock.fastForward(3600);
  for (const path of ["button.bg-primary-default", "button.padding-x-lg"]) {
    const label = art.locator(`[data-caption="${path}"] code`);
    await expect(label).toBeInViewport({ ratio: 0.999 });
    await expect(label).toHaveText(/^button\..*…/);
    expect((await label.innerText()).endsWith(path.slice(-7))).toBe(true);
  }
  await page.clock.fastForward(37440);
  await expect(
    art.locator(".tn-label").filter({ hasText: "color.azure.700" }),
  ).toBeVisible();
  expect(Math.abs((await position()) - start)).toBeLessThan(3);
});

test("Rack focus still overlaps the next map every seven seconds", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.goto(base + "?variant=C&focus=dramatic");
  const art = page.getByRole("main").locator(".tc-reel");
  await expect(art).toBeVisible();
  await page.clock.pauseAt(new Date("2026-01-01T00:01:00Z"));
  await page
    .getByRole("button", { name: "Replay reel" })
    .evaluate((el) => (el as HTMLButtonElement).click());
  await expect(art).toHaveAttribute("data-source", "color.azure.700");
  await page.clock.runFor(80);
  const order = [
    "color.azure.700",
    "spacing.16",
    "color.red.700",
    "borderRadius.8",
    "color.green.700",
  ];
  for (let i = 0; i < order.length; i++) {
    await page.clock.fastForward(6360);
    const sources = art.locator(".tc-map");
    await expect(sources).toHaveCount(2);
    const next = order[(i + 1) % order.length];
    await expect(sources.first()).toHaveAttribute("data-source", order[i]);
    await expect(sources.last()).toHaveAttribute("data-source", next);
    for (const layer of [sources.first(), sources.last()]) {
      expect(
        Number(await layer.evaluate((el) => getComputedStyle(el).opacity)),
      ).toBeGreaterThan(0.2);
      await expect(layer.locator(".tc-ring").first()).toBeVisible();
    }
    await page.clock.fastForward(640);
    await expect(art).toHaveAttribute("data-source", next);
  }
});

test("A 24px node is in focus throughout the static phone view", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.goto(base + "?focus=dramatic");
  const art = page.getByRole("main").locator(".tc-reel");
  // The initial server render precedes hydration of the direction picker.
  await expect(art).toHaveAttribute("data-paused", "true");
  for (const [i, name] of cameraNames.entries()) {
    await choose(page, "Choose a direction", i);
    await expect(art).toHaveAttribute("data-study", name);
    await expect(art.locator(".tc-map")).toHaveCount(1);
    await expect(art.locator(".tn-label")).toHaveCount(7);
    await expect(art.locator(".tc-ring")).toHaveCount(7);
    await expect(art.locator(".tc-glow")).toHaveCount(0);
    await expect(art.locator(".tc-ripple")).toHaveCount(0);
    const outer = art.locator(".tc-ring circle").first();
    await expect(outer).toHaveCSS("stroke-width", "1.5px");
    await expect(outer).toHaveAttribute("r", "11.25");
    await expect(art.locator(".tn-label").last()).toBeInViewport({ ratio: 1 });
  }
  await expect(page.getByRole("button", { name: "Pause reel" })).toHaveCount(0);
  await expect(
    page.getByRole("group", { name: "Camera treatment" }),
  ).not.toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});
