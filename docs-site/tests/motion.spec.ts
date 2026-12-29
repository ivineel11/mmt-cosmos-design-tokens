import { expect, test, type Locator } from "@playwright/test";

const moving = (element: Locator) =>
  element.evaluate((el) =>
    el
      .getAnimations({ subtree: true })
      .some(
        (a) =>
          a instanceof CSSTransition &&
          ["transform", "translate", "scale", "width"].includes(
            a.transitionProperty,
          ),
      ),
  );

test("Reduced motion preserves the loading cycle and intentional playback", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cosmos#button?Loading=true");
  await expect
    .poll(() =>
      page.locator(".cg-demo").evaluate(
        (el) =>
          el
            .getAnimations({ subtree: true })
            .find((a) => a instanceof CSSAnimation)
            ?.effect?.getTiming().duration,
      ),
    )
    .toBeCloseTo(2400);
  await page.goto("/concepts/visual-playbook");
  await expect(page.locator(".train")).toHaveCSS("animation-name", "none");
  await page.getByTitle("Play motion").click();
  await expect(page.locator(".train")).toHaveCSS("animation-duration", "28s");
  await expect(page.locator(".clouds")).toHaveCSS("animation-duration", "21s");
  await page.getByTitle("Pause motion").click();
  await expect(page.locator(".train")).toHaveCSS("animation-name", "none");
});

test("Keyboard jumps reveal focus immediately and selections never trail the keys", async ({
  page,
}) => {
  await page.goto("/cosmos#Tokens");
  await page.getByRole("button", { name: "Best practices" }).press("Enter");
  const target = page.locator("#cg-practices");
  await expect(target).toBeFocused();
  expect(
    await target.evaluate((el) => el.getBoundingClientRect().top),
  ).toBeLessThan(150);

  const demo = page.locator(".cg-demo");
  await page.goto("/cosmos#segmented-control");
  await demo.getByRole("radio").first().press("ArrowRight");
  await expect(demo.getByRole("radio").last()).toBeChecked();
  expect(await moving(demo)).toBe(false);
  await page.goto("/cosmos#tab");
  await demo.getByRole("tab").first().press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(demo.getByRole("tablist")).toHaveCSS("scroll-behavior", "auto");
  expect(await moving(demo)).toBe(false);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await demo.getByRole("tab").first().click();
  await expect(demo.getByRole("tablist")).toHaveCSS("scroll-behavior", "auto");
});

test("The Tokens camera holds a frame, resumes and respects a live preference change", async ({
  page,
}) => {
  await page.goto("/cosmos#Tokens");
  const reel = page.locator(".tc-reel");
  const snapshot = () =>
    reel.locator(".tc-journey svg").evaluate((svg) => svg.innerHTML);
  await expect(reel.locator(".tc-journey svg > *").first()).toBeAttached();
  await page.getByRole("button", { name: "Pause token animation" }).click();
  await expect(reel).toHaveAttribute("data-paused", "true");
  const still = await snapshot();
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  expect(await snapshot()).toEqual(still);
  await page
    .getByRole("button", { name: "Play token animation" })
    .press("Enter");
  await expect.poll(snapshot).not.toEqual(still);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(reel.locator(".tc-map")).toBeVisible();
  await expect(page.locator(".cg-pause-network")).toHaveCount(0);
});

test("Mobile drawer reverses a tap and opens instantly from the keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/cosmos#primitives");
  await expect(page.locator("main h1")).toHaveText("Primitives");
  const menu = page.locator(".cg-menu");
  const drawer = page.locator("#cg-navigation");
  await menu.press("Enter");
  await expect(drawer.locator("[aria-current]")).toBeFocused();
  expect(await moving(drawer)).toBe(false);
  await page.keyboard.press("Escape");
  await menu.click();
  const frame = await drawer.evaluate((el) => {
    const slide = el
      .getAnimations()
      .find(
        (a) =>
          a instanceof CSSTransition && a.transitionProperty === "transform",
      )!;
    slide.pause();
    slide.currentTime = 60;
    return el.getBoundingClientRect().left;
  });
  expect(frame).toBeGreaterThan(0);
  expect(frame).toBeLessThan(390);
  await menu.click();
  await expect(drawer).toHaveAttribute("inert", "");
  await expect(menu).toBeFocused();
  await expect(drawer).toBeHidden();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await menu.click();
  await expect(drawer).toBeVisible();
  expect(await moving(drawer)).toBe(false);
});

test("Mobile details open once, keep their place on reference hops and release focus on close", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/cosmos#TokenExplorer");
  await page.getByLabel("Filter tokens").fill("button.bg-primary-default");
  const link = page.locator(
    '.ex-row a[href="#token/button.bg-primary-default"]',
  );
  await link.click();
  const sheet = page.locator(".ex-sheet");
  await expect(sheet).toHaveAttribute("open", "");
  await expect(sheet).toHaveCSS("transition-duration", "0.3s");
  await sheet.getByRole("link", { name: "color.control-brand" }).click();
  await expect(sheet.locator("h2")).toHaveText("color.control-brand");
  expect(await moving(sheet)).toBe(false);
  await page.getByRole("button", { name: "Close token details" }).click();
  await expect(link).toBeFocused();
  await expect(sheet).toHaveCount(0);
  await link.press("Enter");
  await expect(sheet).toHaveAttribute("open", "");
  expect(await moving(sheet)).toBe(false);
  await page.keyboard.press("Escape");
  await expect(link).toBeFocused();
});

test("Changing the platform clears a copy receipt without waiting for its timeout", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async () => {} },
    });
  });
  await page.goto("/cosmos#TokenExplorer");
  const copy = page.locator(".ex-row .cg-copy").first();
  await copy.click();
  await expect(copy).toHaveAttribute("data-copied", "true");
  await page.getByRole("combobox", { name: "Platform" }).click();
  await page.getByRole("option", { name: "Figma" }).click();
  await expect(copy).toHaveAccessibleName("Copy color/text-primary");
  expect(await copy.getAttribute("data-copied")).toBeNull();
});

test("A blocked clipboard offers selected text without stretching the token row", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await page.goto("/cosmos#TokenExplorer");
  const row = page.locator(".ex-row").first();
  const copy = row.locator(".cg-copy");
  await expect(copy).toBeVisible();
  const height = () => row.evaluate((el) => el.getBoundingClientRect().height);
  const before = await height();
  await copy.click();
  const manual = page.getByRole("dialog", { name: "Copy manually" });
  const value = manual.getByRole("textbox");
  await expect(value).toBeFocused();
  await expect(value).toHaveValue("var(--color-text-primary)");
  await page.keyboard.press("Control+k");
  await expect(page.locator(".docs-search-dialog")).toHaveCount(0);
  await expect(value).toBeFocused();
  expect(
    await value.evaluate(
      (el: HTMLTextAreaElement) => el.selectionEnd - el.selectionStart,
    ),
  ).toEqual((await value.inputValue()).length);
  expect(await height()).toEqual(before);
  await page.keyboard.press("Escape");
  await expect(copy).toBeFocused();

  const link = row.getByRole("link");
  await link.click();
  const sheet = page.getByRole("dialog", { name: "color.text-primary" });
  const detailCopy = sheet.getByRole("button", { name: "Copy link to token" });
  await detailCopy.click();
  await expect(manual).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(manual).toHaveCount(0);
  await expect(detailCopy).toBeFocused();
  await expect(page).toHaveURL(/#token\/color\.text-primary$/);
  await page.keyboard.press("Escape");
  await expect(link).toBeFocused();
});

test("Only the visible reference sidebar toggle can receive keyboard focus", async ({
  page,
}) => {
  await page.goto("/");
  const collapse = page.getByRole("button", { name: "Collapse sidebar" });
  const expand = page.getByRole("button", { name: "Expand sidebar" });
  await expand.evaluate((button: HTMLElement) => button.focus());
  await expect(expand).not.toBeFocused();
  await collapse.press("Enter");
  await expect(expand).toBeFocused();
  await page
    .locator('aside a[href="#top"]')
    .evaluate((link: HTMLElement) => link.focus());
  await expect(expand).toBeFocused();
  await expand.press("Enter");
  await expect(collapse).toBeFocused();
});

test("Search is immediate even before focus enters the guide or a concept", async ({
  page,
}) => {
  for (const [route, ready] of [
    ["/cosmos#Components", ".ci-views"],
    ["/concepts/visual-playbook", ".site"],
  ]) {
    await page.goto(route);
    await expect(page.locator(ready)).toBeVisible();
    await page.keyboard.press("Control+k");
    const dialog = page.locator(".docs-search-dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveCSS("transition-duration", "0s");
    await page.keyboard.press("ArrowDown");
    await expect(
      dialog.locator('[data-slot="command-item"][aria-selected="true"]'),
    ).toHaveCSS("transition-duration", "0s");
    await page.keyboard.press("Escape");
  }
});

test("The view switch moves only its selection and follows keyboard and reduced motion immediately", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["Components", "TokenExplorer"]) {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/cosmos#" + route);
    const group = page.locator(".cg-view-switch");
    const first = group.getByRole("button").first();
    const second = group.getByRole("button").last();
    await expect(group).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const before = await group.boundingBox();
    await second.click();
    await expect(second).toHaveAttribute("aria-pressed", "true");
    const travel = await group.evaluate((el) => {
      const animation = el
        .getAnimations({ subtree: true })
        .find(
          (a) =>
            a instanceof CSSTransition &&
            a.transitionProperty === "transform" &&
            (a.effect as KeyframeEffect).pseudoElement === "::before",
        )!;
      animation.pause();
      animation.currentTime = 100;
      return new DOMMatrixReadOnly(getComputedStyle(el, "::before").transform)
        .e;
    });
    expect(travel).toBeGreaterThan(0);
    expect(travel).toBeLessThan(before!.width / 2);
    expect(await group.boundingBox()).toEqual(before);
    await first.press("Enter");
    await expect(first).toHaveAttribute("aria-pressed", "true");
    expect(await moving(group)).toBe(false);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await second.click();
    await expect(second).toHaveAttribute("aria-pressed", "true");
    expect(await moving(group)).toBe(false);
  }
});

test("The phone inspector keeps code, loading feedback and keyboard focus in place", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/cosmos#button?Loading=true");
  const button = page.locator('.cg-demo button[aria-busy="true"]');
  await expect(button).toBeVisible();
  const original = await button.elementHandle();
  await page
    .getByRole("textbox", { name: "Label", exact: true })
    .fill("Continue");
  expect(await original!.evaluate((el) => el.isConnected)).toBe(true);
  await page
    .locator(".cg-fields")
    .evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 130));
  const toggle = page.locator('[aria-controls="bi-code"]');
  await expect(toggle).toBeInViewport();
  await toggle.click();
  await expect(toggle).toBeInViewport();
  await expect(page.locator("#bi-code")).toBeInViewport();
  await page
    .getByRole("button", { name: "Secondary variant", exact: true })
    .press("Enter");
  await expect(page.locator("#cg-Playground")).toBeFocused();
  await expect(page.locator("#cg-Playground")).toBeInViewport();
});

test("The Snackbar finishes its exit once and keeps focus through a replay", async ({
  page,
}) => {
  await page.goto("/cosmos#snackbar");
  const notice = page.locator(".cg-notice");
  const undo = notice.getByRole("button", { name: "Undo" });
  await expect(undo).toBeVisible();
  await page.keyboard.press("Control+k");
  await expect(page.locator(".docs-search-dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".docs-search-dialog")).toHaveCount(0);
  await undo.press("Enter");
  const fading = notice.locator("> [inert]");
  await expect(fading).toHaveCSS("transition-duration", "0.2s");
  const replay = notice.getByRole("button", { name: "Show again" });
  await expect(replay).toBeFocused();
  await expect(notice).toContainText("Trip restored");
  await replay.press("Enter");
  await expect(notice).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(undo).toBeFocused();
});

test("Motion Lab confirms only the current easing and restarts the copy timer", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async () => {} },
    });
  });
  await page.goto("/cosmos/motion-lab");
  const copy = page.getByTitle("Copy CSS easing");
  await expect(copy).toBeVisible();
  await page.clock.install();
  await copy.click();
  await expect(copy).toHaveAccessibleName("Copied");
  await page.clock.fastForward(950);
  await copy.click();
  await page.clock.fastForward(600);
  await expect(copy).toHaveAccessibleName("Copied");
  await page.getByLabel("Easing", { exact: true }).selectOption("Quick settle");
  await expect(copy).toHaveAccessibleName("Copy CSS easing");
});

test("The platform picker closes at its trigger and keyboard operation stays immediate", async ({
  page,
}) => {
  await page.goto("/cosmos#TokenExplorer");
  const picker = page.getByRole("combobox", { name: "Platform" });
  const menu = page.getByRole("listbox");
  await picker.click();
  await expect(menu).toHaveCSS("opacity", "1");
  // Capture the exit before Radix removes the menu, even on a slow runner.
  const exit = menu.evaluate(
    (el) =>
      new Promise<string[]>((resolve) => {
        const observer = new MutationObserver(() => {
          if (el.getAttribute("data-state") !== "closed") return;
          observer.disconnect();
          resolve(
            el
              .getAnimations()
              .flatMap((a) =>
                a instanceof CSSTransition ? [a.transitionProperty] : [],
              ),
          );
        });
        observer.observe(el, {
          attributes: true,
          attributeFilter: ["data-state"],
        });
      }),
  );
  await page.getByRole("option", { name: "Figma" }).click();
  expect(await exit).toEqual(expect.arrayContaining(["opacity", "transform"]));
  await expect(menu).toHaveCount(0);
  await expect(picker).toBeFocused();
  await picker.press("Enter");
  await expect(menu).toBeVisible();
  expect(await moving(menu)).toBe(false);
  await page.keyboard.press("Escape");
  await expect(picker).toBeFocused();
});

test("Switching input during a picker exit releases the page", async ({ page }) => {
  await page.goto("/cosmos#TokenExplorer");
  const picker = page.getByRole("combobox", { name: "Platform" });
  for (const option of ["Figma", "CSS"]) {
    await picker.click();
    const menu = page.getByRole("listbox");
    // Keep the exit in progress until the next input, even on slow machines.
    await menu.evaluate((element) => {
      const observer = new MutationObserver(() => {
        if (element.getAttribute("data-state") !== "closed") return;
        observer.disconnect();
        element.style.setProperty("--duration-xs", "5s");
      });
      observer.observe(element, { attributes: true, attributeFilter: ["data-state"] });
    });
    await page.getByRole("option", { name: option, exact: true }).click();
    if (option === "Figma") await page.keyboard.press("Tab");
    else await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(menu).toHaveCount(0, { timeout: 1500 });
    await expect(page.locator("body")).not.toHaveCSS("pointer-events", "none");
  }
});

test("The tab line follows the selected label and snaps to keyboard choices", async ({
  page,
}) => {
  await page.goto("/cosmos#Tokens");
  const rail = page.locator(".cg-name-example .cg-role-options").first();
  const line = rail.locator(".cg-tab-line");
  await expect(line).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const first = rail.locator("button").first();
  const last = rail.locator("button").last();
  const offset = () =>
    rail.evaluate((el) => {
      const a = el.querySelector(".cg-tab-line")!.getBoundingClientRect();
      const b = el
        .querySelector('[aria-pressed="true"],[aria-selected="true"]')!
        .getBoundingClientRect();
      return Math.max(Math.abs(a.x - b.x), Math.abs(a.width - b.width));
    });
  await first.click();
  await expect.poll(offset).toBeLessThan(1);
  await last.click();
  await expect.poll(offset).toBeLessThan(1);
  await first.press("Enter");
  expect(await moving(line)).toBe(false);
  expect(await offset()).toBeLessThan(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await last.click();
  expect(await moving(line)).toBe(false);
  expect(await offset()).toBeLessThan(1);
});

test("Visible cards enter once and input preferences skip layout travel", async ({
  page,
}) => {
  await page.goto("/cosmos#Tokens");
  const link = page.locator('header a[href="#Components"]');
  await expect(page.locator(".cg-name-example")).toBeVisible();
  // Observe the first painted list, independent of how fast its chunk arrives.
  await page.evaluate(() => {
    const observer = new MutationObserver(() => {
      const list = document.querySelector(
        '.ci-results .cg-list[data-grid="true"]',
      );
      if (!list) return;
      observer.disconnect();
      const cards = Array.from(list.children);
      const timings = cards.flatMap((card) =>
        card.getAnimations().map((a) => a.effect!.getComputedTiming().endTime),
      );
      list.setAttribute("data-entry", JSON.stringify(timings));
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });
  await link.click();
  const grid = page.locator('.ci-results .cg-list[data-grid="true"]');
  await expect(grid).toHaveAttribute("data-entry", /\d/);
  const ends: number[] = JSON.parse((await grid.getAttribute("data-entry"))!);
  expect(ends.length).toBeLessThan(await grid.locator("li").count());
  expect(Math.min(...ends)).toBeLessThan(Math.max(...ends));
  expect(Math.max(...ends)).toBeLessThanOrEqual(300);
  const lists = page.locator(".ci-results .cg-list");
  const views = page.getByRole("group", { name: "Component view" });
  const listButton = views.getByRole("button", { name: "List" });
  const gridButton = views.getByRole("button", { name: "Grid" });
  await listButton.press("Enter");
  await expect(lists).toHaveAttribute("data-grid", "false");
  expect(
    await lists.evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gridButton.click();
  await expect(grid).toBeVisible();
  expect(
    await grid.evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0);
});

test("Grid to List moves in a bounded wave and can reverse in flight", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.goto("/cosmos#Components");
  const list = page.locator(".ci-results .cg-list");
  const views = page.getByRole("group", { name: "Component view" });
  const gridButton = views.getByRole("button", { name: "Grid" });
  const listButton = views.getByRole("button", { name: "List" });
  const chip = list.locator('[data-component="chip"] strong');
  await expect(chip).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() =>
      list.evaluate((el) => el.querySelector("li")!.getAnimations().length),
    )
    .toBe(0);
  const start = await chip.boundingBox();
  // Pause the actual rows at a common point in time. The first column
  // travels vertically and the fourth also crosses the page.
  const seek = (time: number) =>
    list.evaluate((node, time) => {
      return Array.from(node.querySelectorAll("li"))
        .slice(0, 4)
        .map((row) => {
          const travel = row
            .getAnimations()
            .find((a) => !(a instanceof CSSTransition))!;
          travel.pause();
          travel.currentTime = time;
          const { x, y } = row.querySelector("strong")!.getBoundingClientRect();
          return { x, y, delay: travel.effect!.getTiming().delay ?? 0 };
        });
    }, time);
  await listButton.click();
  const early = await seek(20);
  expect(early[0].delay).toBe(0);
  expect(early[0].y).toBeLessThan(start!.y);
  // The last card still occupies its grid position during the delay.
  expect(early[3].x).toBeCloseTo(start!.x, 0);
  expect(early[3].y).toBeCloseTo(start!.y, 0);
  for (let i = 1; i < early.length; i++) {
    expect(early[i].delay).toBeGreaterThan(early[i - 1].delay);
  }
  const end = await list.evaluate((el) =>
    Math.max(
      ...el
        .getAnimations({ subtree: true })
        .filter((a) => !(a instanceof CSSTransition))
        .map((a) => Number(a.effect!.getComputedTiming().endTime)),
    ),
  );
  expect(end).toBeLessThanOrEqual(325);
  const mid = await seek(100);
  expect(mid[0].y).toBeLessThan(start!.y);
  expect(mid[3].y).toBeGreaterThan(start!.y);
  expect(mid[3].x).toBeGreaterThan(mid[0].x);
  expect(mid[3].x).toBeLessThan(start!.x);
  expect(await list.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  await gridButton.click();
  const reversed = await seek(0);
  for (const [index, point] of mid.entries()) {
    expect(reversed[index].delay).toBe(0);
    expect(reversed[index].x).toBeCloseTo(point.x, 0);
    expect(reversed[index].y).toBeCloseTo(point.y, 0);
  }
  await seek(300);
  await expect(chip).toBeVisible();
  expect(await chip.boundingBox()).toEqual(start);
  await listButton.click();
  await expect(list.locator(".ci-art")).toHaveCount(0);
  await expect(list.locator("a")).toHaveCount(16);
  expect((await chip.boundingBox())!.x).toBeCloseTo(mid[0].x, 0);
});

test("Search takes over from an open token panel on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/cosmos#Colours");
  await page.locator(".cg-role-row").first().click();
  const panel = page.locator(".cg-role-detail:popover-open");
  await expect(panel).toBeVisible();
  await page.keyboard.press("Control+k");
  await expect(panel).toHaveCount(0);
  await expect(page.locator('.docs-search-dialog [data-slot="command-input"]')).toBeFocused();
});

test("Changing views with no matches keeps the graph query editable", async ({ page }) => {
  await page.goto("/cosmos#TokenExplorer");
  const field = page.locator(".ex-search input");
  await field.fill("no-such-role-xyz");
  await page.getByRole("button", { name: "Graph", exact: true }).click();
  await expect(page.locator(".ex-suggestions")).toContainText("No matches");
  await expect(field).toBeFocused();
  await field.fill("space.md");
  await expect(page.getByRole("option").first()).toContainText("space.md");
});

test("A delayed clipboard result cannot outlive a playground reset", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: {
      writeText: () => new Promise<void>((resolve) =>
        window.addEventListener("copied", () => resolve(), { once: true }),
      ),
    } });
  });
  await page.goto("/cosmos#chip");
  const copy = page.getByRole("button", { name: "Copy link" });
  await copy.click();
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await page.evaluate(() => window.dispatchEvent(new Event("copied")));
  await copy.click();
  await expect(copy).not.toHaveAttribute("data-copied");
  await page.evaluate(() => window.dispatchEvent(new Event("copied")));
  await expect(copy).toHaveAttribute("data-copied", "true");
});
