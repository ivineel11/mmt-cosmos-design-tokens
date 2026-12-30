import { test, expect, type Page } from "@playwright/test";

const chapters = [
  "Typography",
  "Colours",
  "Button",
  "Segmented control",
  "Tabs",
  "Chips",
  "Snackbar",
  "Switch",
  "Range Slider",
  "Input",
  "Menu",
  "Iconography",
];

const extraDurations = new Map([
  ["Switch", "2.2s"],
  ["Range Slider", "2.4s"],
  ["Input", "2.4s"],
  ["Menu", "2.45s"],
  ["Iconography", "3.1s"],
]);

async function expectWeight(page: Page, weight: string) {
  await page.waitForFunction(
    (value) => {
      const selected = document.querySelector(
        '.reel-weights [data-active="true"]',
      );
      const highlight = document.querySelector(".reel-weight-highlight");
      const route = document.querySelector(".reel-route");
      if (selected?.textContent !== value || !highlight || !route) return false;
      const cell = selected.getBoundingClientRect();
      const mark = highlight.getBoundingClientRect();
      return (
        getComputedStyle(route).fontWeight === value &&
        Math.abs(cell.left - mark.left) < 1 &&
        Math.abs(cell.right - mark.right) < 1
      );
    },
    weight,
    { timeout: 2500 },
  );
}

test("The two homepage previews share the guide and clean up their drawings", async ({
  page,
}) => {
  await page.goto("/cosmos/compare");
  const bar = page.getByRole("region", { name: "Compare covers" });
  const layers = page.locator(".t-tig, .t-gen");
  await expect(page.locator(".reel-glyph")).toHaveText("Aa");
  await expect(layers.first()).toBeAttached();
  await bar.getByRole("button", { name: "Immersive" }).click();
  await expect(page.locator("h1")).toHaveAccessibleName("Cosmos");
  await expect(page.locator(".reel-glyph")).toHaveText("Cosmos");
  await expect(
    bar.getByRole("link", { name: "Open Immersive preview" }),
  ).toHaveAttribute("href", "/cosmos/immersive");
  await page.getByRole("button", { name: "Show Colours" }).click();
  await expect(page.locator(".t-gen")).toHaveCount(1);
  await bar.getByRole("link", { name: "Colours", exact: true }).click();
  await expect(page.locator("h1")).toHaveAccessibleName("Colours");
  await expect(layers).toHaveCount(0);
  await bar.getByRole("link", { name: "Home" }).click();
  await bar.getByRole("button", { name: "Split screen" }).click();
  await expect(
    bar.getByRole("link", { name: "Open Split screen preview" }),
  ).toHaveAttribute("href", "/cosmos/split");
  await page.getByRole("button", { name: "Explore Cosmos" }).click();
  await expect(page.locator("#cg-index")).toBeFocused();
  await expect(layers).toHaveCount(0);
  await expect(page.locator(".reel-timeline [aria-current] i")).toHaveCSS(
    "animation-play-state",
    "paused",
  );
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(page.locator(".reel-timeline [aria-current] i")).toHaveCSS(
    "animation-play-state",
    "running",
  );
});

test("Colour strips and range changes animate without tweening layout", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/cosmos");
  await expect(page.getByRole("button", { name: "Replay reel" })).toBeEnabled();
  for (const [name, selector] of [
    ["Colours", ".reel-ramp > div"],
    ["Range Slider", '.reel-wire [role="slider"]'],
  ]) {
    await page.getByRole("button", { name: "Show " + name }).click();
    const cue = await page.waitForFunction(
      (selector) => {
        const targets = Array.from(document.querySelectorAll(selector));
        const running = targets.flatMap((el) => el.getAnimations())
          .find((animation) => {
            const effect = animation.effect as KeyframeEffect;
            return effect.getKeyframes().some((frame) => frame.transform);
          });
        if (!running) return;
        document.querySelector<HTMLButtonElement>('[aria-label="Pause reel"]')!.click();
        return running;
      },
      selector,
      { timeout: 4000 },
    );
    await expect.poll(() => cue.evaluate((a) => a!.playState)).toBe("paused");
    // The next slider cue starts just 40 ms after this animation should end.
    // Hold the scene timers while the browser resumes the real Web Animation.
    const now = await page.evaluate(() => Date.now());
    await page.clock.pauseAt(new Date(now + 1000));
    await page.getByRole("button", { name: "Play reel", exact: true }).click();
    await cue.evaluate((a) => a!.finished.then(() => true));
    await page.clock.resume();
    await expect(page.locator(selector).first()).not.toHaveCSS(
      "transition-property",
      /left|width|flex-grow/,
    );
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".reel-glyph")).toBeVisible();
  await page.getByRole("button", { name: "Show Colours" }).click();
  expect(
    await page
      .locator(".reel-ramp")
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0);
});

test("Immersive writes each letter in pen order, then fills the word", async ({
  page,
}) => {
  await page.goto("/cosmos/immersive");
  await page.getByRole("button", { name: "Replay reel" }).click();
  const outlines = page.locator(".t-tig-outline");
  await expect(outlines).toHaveCount(6);
  await expect(outlines.first().locator(".t-tig-wire").first()).toHaveCSS(
    "stroke",
    "rgb(0, 0, 0)",
  );
  await expect(outlines.first().locator(".t-tig-paper")).toHaveCSS(
    "fill",
    "rgb(255, 255, 255)",
  );

  const result = await outlines.evaluateAll(async (letters) => {
    const paths = letters.map((letter) => [
      ...letter.querySelectorAll<SVGPathElement>(".t-tig-wire"),
    ]);
    const starts = paths.map(([first], i) => {
      const box = letters[i]
        .querySelector<SVGPathElement>(".t-tig-paper")!
        .getBBox();
      const pen = first.getPointAtLength(0);
      return [(pen.x - box.x) / box.width, (pen.y - box.y) / box.height];
    });
    const rings = [paths[1], paths[4]];
    const counterclockwise = rings.flat().every((ring) => {
      const start = ring.getPointAtLength(0);
      return ring.getPointAtLength(ring.getTotalLength() / 4).x < start.x;
    });
    let maxDrift = 0;
    const remaining = (path: SVGPathElement) =>
      parseFloat(path.style.strokeDashoffset) /
      parseFloat(path.style.strokeDasharray);
    const active = new Set<number>();
    const word = document.querySelector(".reel-glyph")!;
    let complete = 0;
    while (letters[0].isConnected) {
      // Both rings of each "o" should cover the same fraction of their own length.
      for (const [outer, inner] of rings)
        maxDrift = Math.max(
          maxDrift,
          Math.abs(remaining(outer) - remaining(inner)),
        );
      const next = paths.findIndex((loops) =>
        loops.some((path) => parseFloat(path.style.strokeDashoffset) > 0),
      );
      if (next === -1) complete ||= performance.now();
      else {
        if (paths[next].some((path) => path.style.opacity === "1"))
          active.add(next);
        if (
          paths
            .slice(next + 1)
            .flat()
            .some((path) => path.style.opacity === "1")
        )
          throw new Error("Overlapping letter traces");
      }
      if (getComputedStyle(word).opacity !== "0")
        throw new Error("Early word fill");
      await new Promise(requestAnimationFrame);
    }
    return {
      order: [...active],
      starts,
      counterclockwise,
      maxDrift,
      hold: complete ? performance.now() - complete : 0,
    };
  });
  expect(result.order).toEqual([0, 1, 2, 3, 4, 5]);
  // C, o and s start in the upper right. The m starts at its left stem.
  for (const [i, [x, y]] of result.starts.entries()) {
    expect(y).toBeLessThan(0.4);
    if (i === 3) expect(x).toBeLessThan(0.15);
    else expect(x).toBeGreaterThan(0.7);
  }
  expect(result.counterclockwise).toBe(true);
  expect(result.maxDrift).toBeLessThan(0.001);
  expect(result.hold).toBeGreaterThan(250);
  await expect(page.locator(".reel-glyph")).toHaveCSS("color", "rgb(0, 0, 0)");
});

test("Immersive draws Lato and interpolates both weight changes with the marker", async ({
  page,
}) => {
  await page.goto("/cosmos/immersive");
  await page.getByRole("button", { name: "Replay reel" }).click();
  await expect(
    page.locator(".t-tig-label").filter({ hasText: /^LATO 400 / }),
  ).toBeVisible();
  const word = page.locator(".reel-glyph");
  await expect(word).toHaveCSS("font-weight", "400");
  const samples = await word.evaluate(async (glyph) => {
    const route = document.querySelector(".reel-route")!;
    const marker = document.querySelector(".reel-weight-highlight")!;
    const origin = document
      .querySelector(".reel-weights")!
      .getBoundingClientRect().x;
    const frames = [];
    while (glyph.isConnected) {
      const weight = Number(getComputedStyle(glyph).fontWeight);
      const { x, width } = marker.getBoundingClientRect();
      const position = (x - origin) / width;
      const rect = glyph.getBoundingClientRect();
      frames.push({
        weight,
        width: rect.width,
        center: rect.x + rect.width / 2,
        route: Number(getComputedStyle(route).fontWeight),
        progress:
          weight <= 700 ? (weight - 400) / 300 : 1 + (weight - 700) / 100,
        position,
      });
      if (weight === 800) break;
      await new Promise(requestAnimationFrame);
    }
    return frames;
  });
  expect(samples.at(-1)?.weight).toBe(800);
  for (const [start, end] of [
    [400, 700],
    [700, 800],
  ]) {
    const during = samples.filter(
      ({ weight }) => weight > start && weight < end,
    );
    // A CSS animation between static fonts can report fractional weights
    // while still rendering just two widths. Check the actual lettering too.
    expect(new Set(during.map(({ width }) => width)).size).toBeGreaterThan(3);
  }
  expect(samples.every((s) => s.weight === s.route)).toBe(true);
  expect(
    Math.max(...samples.map((s) => Math.abs(s.progress - s.position))),
  ).toBeLessThan(0.04);
  expect(
    Math.max(...samples.map((s) => Math.abs(s.center - samples[0].center))),
  ).toBeLessThan(0.5);
});

for (const mode of ["split", "immersive"]) {
  test(
    mode + " keeps measurements separate when jumping to each scene",
    async ({ page }) => {
      await page.goto("/cosmos/" + mode);
      await page.getByRole("button", { name: "Pause reel" }).click();
      const now = Date.now();
      await page.clock.install({ time: new Date(now) });
      await page.clock.pauseAt(new Date(now + 1000));

      // Direct navigation draws every specimen from scratch, including the
      // scenes that normally morph from another component without labels.
      for (const width of [1356, mode === "split" ? 320 : 480]) {
        // A native resize cancels the current drawing. The simulated clock
        // cannot flush that event, so wait for it before replaying the reel.
        await Promise.all([
          page.evaluate(
            () =>
              new Promise<void>((resolve) =>
                window.addEventListener("resize", () => resolve(), { once: true }),
              ),
          ),
          page.setViewportSize({ width, height: 900 }),
        ]);
        await page.clock.runFor(64);
        for (const chapter of chapters) {
          const name =
            chapter === "Typography" ? "Replay reel" : "Show " + chapter;
          await page
            .getByRole("button", { name, exact: true })
            .dispatchEvent("click");
          await page.clock.runFor(640);
          const count = await page
            .locator(".t-gen text, .t-tig text")
            .evaluateAll((nodes) => {
              const boxes: DOMRect[] = [];
              for (const node of nodes) {
                if (
                  !node.textContent ||
                  !node.checkVisibility({ opacityProperty: true })
                )
                  continue;
                const rect = node.getBoundingClientRect();
                if (rect.left < 0 || rect.right > innerWidth)
                  throw new Error("Clipped measurement: " + node.textContent);
                // Compare in SVG space before the split stage rotates the labels.
                const box = (node as SVGTextElement).getBBox();
                if (
                  boxes.some(
                    (b) =>
                      box.left < b.right &&
                      box.right > b.left &&
                      box.top < b.bottom &&
                      box.bottom > b.top,
                  )
                )
                  throw new Error(
                    "Overlapping measurement: " + node.textContent,
                  );
                boxes.push(box);
              }
              return boxes.length;
            });
          expect(count, chapter + " at " + width).toBeGreaterThanOrEqual(2);
        }
      }
    },
  );

  test(
    mode + " draws and morphs all twelve studies and returns to type",
    async ({ page }) => {
      test.setTimeout(60000);
      const typeDuration = mode === "immersive" ? "6.7s" : "6s";
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(mode === "immersive" ? "/cosmos" : "/cosmos/split");
      const scene = page.locator(".reel-timeline [aria-current]");
      await page.getByRole("button", { name: "Replay reel" }).click();
      for (const name of chapters) {
        await expect(scene).toHaveAccessibleName("Show " + name, {
          timeout: 7000,
        });
        await expect(scene.locator("i")).toHaveCSS(
          "animation-duration",
          name === "Typography"
            ? typeDuration
            : (extraDurations.get(name) ?? "3s"),
        );
        const layer = name === "Typography" ? ".t-tig" : ".t-gen";
        const root = mode === "split" ? ".reel-plane" : "body";
        const drawing = page.locator(root + " > " + layer).first();
        await expect(drawing).toBeAttached();
        if (mode === "split") {
          // The overlay and the specimen share an origin, even during a morph.
          const registration = await drawing.evaluate((el) => {
            const plane = el.parentElement!;
            const target = plane.firstElementChild!;
            const a = target.getBoundingClientRect();
            const b = el.getBoundingClientRect();
            return {
              projected: getComputedStyle(plane).transform !== "none",
              error: Math.max(
                Math.abs(a.x - b.x),
                Math.abs(a.y - b.y),
                Math.abs(a.width - b.width),
                Math.abs(a.height - b.height),
              ),
            };
          });
          expect(registration.projected).toBe(true);
          expect(registration.error).toBeLessThan(1);
        }
        if (name === "Typography") {
          const caption = page.locator(".reel-type-meta");
          const glyph = page.locator(".reel-glyph");
          await expect(caption).toBeHidden();
          if (mode === "immersive") {
            await expect(glyph).toHaveCSS("color", "rgb(255, 255, 255)");
            await expect(glyph).toHaveCSS(
              "-webkit-text-stroke-color",
              "rgb(0, 0, 0)",
            );
          }
          // Inspect each reveal in the browser. The four steps are closer
          // together than the polling interval of a typical assertion.
          const order = await caption.evaluate(
            (row) =>
              new Promise<string[]>((resolve) => {
                const steps: string[] = [];
                row.addEventListener("animationstart", (event) => {
                  const part = event.target as Element;
                  if (document.querySelector(".t-tig")) steps.push("tracing");
                  steps.push(
                    part.getAttribute("aria-label") ?? part.textContent!,
                  );
                  if (part.matches('[role="group"]')) resolve(steps);
                });
              }),
          );
          expect(order).toEqual(["Delhi", "to", "Goa", "Lato weight"]);
          if (mode === "immersive") {
            await expect(glyph).toHaveCSS("color", "rgb(0, 0, 0)");
            await expect(glyph).toHaveCSS("background-image", "none");
          }
          await expect(page.locator(".reel-weight-highlight")).toHaveCSS(
            "transition-property",
            "transform",
          );
          for (const weight of ["400", "700", "800"])
            await expectWeight(page, weight);
        }
        if (name === "Snackbar") {
          // The outer frame can line up even when a slide-in has displaced
          // the icon and Undo. Check the paths at the end of the chips morph.
          await page.waitForFunction(
            () => {
              const bar = document.querySelector(
                '[data-study="snackbar"] [data-appearance]',
              );
              if (!bar) return false;
              const traces = Array.from(
                document.querySelectorAll(".t-gen-wireframe > path"),
                (path) => path.getBoundingClientRect(),
              );
              const parts = [
                bar,
                bar.querySelector("svg"),
                bar.querySelector("[data-action]"),
              ];
              return parts.every((part) => {
                if (!part) return false;
                const box = part.getBoundingClientRect();
                return traces.some((trace) =>
                  (["left", "top", "right", "bottom"] as const).every(
                    (edge) => Math.abs(box[edge] - trace[edge]) < 1,
                  ),
                );
              });
            },
            null,
            { timeout: 3000 },
          );
        }
        await expect(page.locator(layer)).toHaveCount(0);
        const sample = page.locator(".reel-sample:not([inert])");
        if (name === "Switch")
          await expect(sample.locator('[role="switch"]')).toHaveAttribute(
            "aria-checked",
            "true",
          );
        if (name === "Range Slider")
          await expect(sample).toContainText("₹2,000 – ₹8,000");
        if (name === "Input")
          await expect(sample.locator(".reel-field strong")).toHaveText("Goa");
        if (name === "Menu") {
          // The final selection lasts only 580 ms before the icon scene.
          const active = sample.locator(".reel-menu [data-active=true] span");
          await expect
            .poll(() => active.allTextContents(), { intervals: [50] })
            .toEqual(["Manohar Airport"]);
        }
        if (name === "Iconography") {
          await expect(page.locator(".reel-icons path")).toHaveCount(10);
          await expect(page.locator(".reel-return")).toBeVisible();
          if (mode === "split") {
            await expect(
              page.locator(".cosmos-reel > .t-tig .t-tig-outline"),
            ).toHaveCount(6);
          }
        }
      }
      await expect(scene).toHaveAccessibleName("Show Typography");
      await expect(page.locator(".t-tig")).toHaveCount(1);
      expect(errors).toEqual([]);
    },
  );
}

for (const mode of ["split", "immersive"]) {
  test(
    mode + " keeps only playback interactive in all twelve scenes",
    async ({ page }) => {
      await page.goto("/cosmos/" + mode);
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      const stage = page.locator(".reel-stage");
      await button("Pause reel").click();
      await expect(page.locator(".t-gen, .t-tig")).toHaveCount(0);
      await expect(stage.locator(".reel-route svg")).toBeVisible();
      await expectWeight(page, "400");
      await expect(stage).toHaveAttribute("inert", "");
      await expect(page.locator(".reel-timeline button")).toHaveCount(12);
      for (const [i, name] of chapters.entries()) {
        await button("Show " + name).click();
        await expect(page.locator(".reel-scene span")).toHaveText(
          String(i + 1).padStart(2, "0"),
        );
        await expect(stage.locator("a,input,form")).toHaveCount(0);
        await expect(stage.getByRole("button")).toHaveCount(0);
        // A keyboard focus request and a pointer press cannot change a specimen.
        const before = await stage.innerText();
        await stage.evaluate((el) =>
          el.querySelector<HTMLElement>("button, [tabindex]")?.focus(),
        );
        expect(
          await stage.evaluate((el) => el.contains(document.activeElement)),
        ).toBe(false);
        const box = (await stage.boundingBox())!;
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await expect(button("Play reel")).toBeVisible();
        expect(await stage.innerText()).toBe(before);
        if (name === "Colours") {
          await expect(stage.locator(".reel-ramp > div")).toHaveCount(11);
          await expect(stage.locator(".reel-note")).toContainText(
            "color.azure.700",
          );
        } else if (name !== "Typography") {
          await expect(stage.locator(".reel-note strong")).toHaveText(
            /^\d+px$/,
          );
        }
      }
      await button("Replay reel").click();
      await expect(page.locator(".t-tig")).toBeAttached();
      await button("Show Snackbar").click();
      const undo = stage.locator("[data-action]");
      await expect(page.locator(".t-gen")).toHaveCount(0);
      const target = (await undo.boundingBox())!;
      await page.mouse.click(
        target.x + target.width / 2,
        target.y + target.height / 2,
      );
      await expect(button("Pause reel")).toBeVisible();
      await expect(stage).toContainText("Trip saved");
      await button("Show Iconography").click();
      const dots = page.locator(".reel-return");
      await expect(dots).toBeVisible();
      await expect(stage.locator(".reel-blueprint")).toHaveCSS("opacity", "0");
      await button("Pause reel").click();
      // The last frame stays painted until play or a jump, even if the
      // pause lands while the dots are travelling between the two subjects.
      const pixels = () =>
        dots.evaluate((el: HTMLCanvasElement) => {
          const { data } = el
            .getContext("2d")!
            .getImageData(0, 0, el.width, el.height);
          let count = 0;
          let checksum = 0;
          for (let i = 3; i < data.length; i += 4)
            if (data[i]) {
              count++;
              checksum += i * data[i];
            }
          return { count, checksum };
        });
      const held = await pixels();
      expect(held.count).toBeGreaterThan(100);
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      expect(await pixels()).toEqual(held);
      await button("Play reel").click();
      await expect.poll(pixels).not.toEqual(held);
      await button("Replay reel").click();
      await expect(
        page.locator(".reel-return, .reel-destination, .t-gen"),
      ).toHaveCount(0);
      await expect(page.locator(".t-tig")).toHaveCount(1);
    },
  );
}

test.describe("Touch and reduced motion", () => {
  test.use({
    viewport: { width: 320, height: 720 },
    hasTouch: true,
    reducedMotion: "reduce",
    colorScheme: "dark",
  });
  for (const mode of ["split", "immersive"]) {
    test(
      mode +
        " keeps the palette in colour and other scenes monochrome on phones",
      async ({ page }) => {
        await page.goto("/cosmos/" + mode);
        const stage = page.locator(".reel-stage");
        await expect(page.locator(".cosmos-reel")).toHaveAttribute(
          "data-playing",
          "false",
        );
        await expect(stage.locator(".reel-glyph")).toHaveText(
          mode === "split" ? "Aa" : "Cosmos",
        );
        const plane = stage.locator(".reel-plane");
        if (mode === "split") {
          await expect(plane).not.toHaveCSS("transform", "none");
          await expect(plane).toHaveCSS("--pitch", "30deg");
        } else {
          await expect(plane).toHaveCSS("transform", "none");
          await expect(stage.locator(".reel-glyph")).toHaveCSS(
            "color",
            "rgb(255, 255, 255)",
          );
        }
        await expect(stage.locator(".reel-weight-highlight")).toHaveCSS(
          "transition-duration",
          "0s",
        );
        await expectWeight(page, "400");
        await expect(
          page.getByRole("button", { name: "Pause reel" }),
        ).toHaveCount(0);
        for (const name of chapters) {
          const step = page.getByRole("button", {
            name: "Show " + name,
            exact: true,
          });
          await step.tap();
          await expect(step).toHaveAttribute("aria-current", "step");
          await expect(
            page.locator(".t-gen, .t-tig, .reel-stage form, .reel-stage input"),
          ).toHaveCount(0);
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
          ).toBe(320);
          expect(
            await stage.evaluate((el) =>
              [
                ...el.querySelectorAll(".reel-face, .reel-note, .reel-ramp"),
              ].every((item) => {
                const box = item.getBoundingClientRect();
                return box.left >= 0 && box.right <= innerWidth;
              }),
            ),
          ).toBe(true);
          if (name === "Colours") {
            const selected = stage.locator(".reel-ramp [data-active=true]");
            const bg = await selected.evaluate(
              (el) => getComputedStyle(el).backgroundColor,
            );
            const rgb = bg.match(/\d+/g)!.map(Number);
            expect(new Set(rgb).size).toBeGreaterThan(1);
            const hex = rgb
              .map((c) => c.toString(16).padStart(2, "0"))
              .join("")
              .toUpperCase();
            await expect(stage.locator(".reel-note strong")).toHaveText(
              "#" + hex,
            );
            await expect(stage.locator(".reel-note")).toContainText(
              "color.azure.700",
            );
            continue;
          }
          expect(
            await stage.evaluate((el) =>
              [...el.querySelectorAll("*")]
                .filter((item) => {
                  const style = getComputedStyle(item);
                  return [style.backgroundColor, style.color].some((paint) => {
                    const channels = paint.match(/^rgba?\((\d+), (\d+), (\d+)/);
                    return (
                      channels &&
                      (channels[1] !== channels[2] ||
                        channels[2] !== channels[3])
                    );
                  });
                })
                .map((item) => item.tagName),
            ),
          ).toEqual([]);
        }
        await expect(stage.locator(".reel-icons path")).toHaveCount(10);
        await expect(page.locator(".reel-return")).toHaveCount(0);
      },
    );
  }
});
