import { expect, test } from "@playwright/test";
import { brands, type BrandId } from "../../dist/web/brands";
import tokens from "../../dist/web/tokens";
import { openStory, withoutCalcSize } from "./openStory";
import { paint } from "./paint";

test("mobile Docs keeps field previews centred and scrolls wide controls inside the page", async ({ page }) => {
  await page.route("https://**", route => route.abort());
  for (const story of ["input", "phone-input"]) {
    await page.goto(`/iframe.html?viewMode=docs&id=components-${story}--docs&globals=brand:mmt`);
    const preview = page.locator(`#story--components-${story}--${story === "input" ? "figma-examples" : "playground"}`);
    const field = preview.locator("[data-invalid]").first();
    await expect(field).toBeVisible();
    await expect(page.locator(".docblock-argstable").first()).toBeVisible();
    for (const width of [390, 320, 768]) {
      await page.setViewportSize({ width, height: 844 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await expect.poll(() => field.evaluate(node => {
        const bounds = node.getBoundingClientRect();
        return Math.abs(bounds.left + bounds.width / 2 - innerWidth / 2);
      })).toBeLessThanOrEqual(1);
      const box = await field.boundingBox();
      if (width >= 390) expect(box!.width).toBe(320);
      else expect(box!.width).toBeLessThan(width);
      await expect.poll(() => field.evaluate(node => {
        const canvas = node.closest(".docs-story")!;
        return canvas.scrollWidth - canvas.clientWidth;
      })).toBe(0);
    }
  }
});

test("a controlled country that stays in Brazil keeps all eleven digits", async ({ page }) => {
  const root = await openStory(page, "phone-input--playground", "mmt", "country:BR");
  const country = root.getByRole("combobox");
  const input = root.getByRole("textbox");
  await expect(country).toHaveValue("BR");
  await input.fill("11987654321");
  await country.selectOption("IN");
  await expect(country).toHaveValue("BR");
  expect((await input.inputValue()).replace(/\D/g, "")).toBe("11987654321");
});

for (const brand of Object.keys(brands) as BrandId[]) {
  test(`${brand} · Indian mobile numbers stop at ten digits on paste and typing`, async ({ page }) => {
    const root = await openStory(page, "phone-input--validation", brand);
    const input = root.getByRole("textbox");
    const result = root.locator("code");
    await input.fill("123456789012");
    expect((await input.inputValue()).replace(/\D/g, "")).toBe("1234567890");
    await expect(result).toContainText("+911234567890 ·");

    await input.fill("123456789");
    await expect(result).toContainText("not valid yet");
    await input.fill("9112345678");
    await input.pressSequentially("90");
    await expect(input).toHaveValue("91123 45678");
    await expect(result).toHaveText("+919112345678 · valid");

    await input.fill("919876543210");
    await expect(input).toHaveValue("98765 43210");
    await expect(result).toHaveText("+919876543210 · valid");
    await input.fill("+91 911234567890");
    await expect(input).toHaveValue("91123 45678");
  });

  test(`${brand} · changing to India applies the same limit to the field and reported number`, async ({ page }) => {
    const root = await openStory(page, "phone-input--validation", brand);
    const country = root.getByRole("combobox");
    const input = root.getByRole("textbox");
    await country.selectOption("BR");
    await input.fill("11987654321");
    await expect(root.locator("code")).toHaveText("+5511987654321 · valid");
    await country.selectOption("IN");
    expect((await input.inputValue()).replace(/\D/g, "")).toBe("1198765432");
    await expect(root.locator("code")).toContainText("+911198765432 ·");
  });

  test(`${brand} · Input matches the master width and the phone examples keep their wrapped errors`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const playground = await openStory(page, "input--playground", brand);
    const field = playground.locator("[data-invalid]");
    await expect(field).toHaveCSS("width", "280px");
    await expect(field).toHaveCSS("height", "80px");
    const examples = await openStory(page, "input--figma-examples", brand);
    const rows = examples.locator("[data-invalid]");
    await expect(rows).toHaveCount(5);
    for (const [i, height] of [80, 80, 96, 80, 96].entries()) {
      await expect(rows.nth(i)).toHaveCSS("width", "320px");
      await expect(rows.nth(i)).toHaveCSS("height", height + "px");
    }
    const phone = rows.nth(2).getByRole("textbox");
    await expect(phone).toHaveValue("98765 43210");
    await expect(phone).toHaveAccessibleDescription(/Enter a valid 10-digit mobile number/);
    await expect(rows.nth(3).getByRole("textbox")).toHaveValue("Agnes Müller");
    await page.setViewportSize({ width: 300, height: 700 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(300);
    await phone.fill("98765");
    await expect(phone).toBeFocused();
    await expect(phone).toHaveValue("98765");
  });

  test(`${brand} · without calc-size the country divider follows the dial code and keeps the field clickable`, async ({ page }) => {
    await withoutCalcSize(page);
    const root = await openStory(page, "phone-input--playground", brand);
    const select = root.getByRole("combobox", { name: "Country code" });
    const input = root.getByRole("textbox");
    for (const direction of ["ltr", "rtl"]) {
      await root.evaluate((node, dir) => node.setAttribute("dir", dir), direction);
      for (const country of ["US", "IN", "AE"]) {
        await select.selectOption(country);
        const bounds = await select.evaluate(node => {
          const selector = node.parentElement!;
          const segment = selector.parentElement!;
          const surface = segment.getBoundingClientRect();
          const divider = segment.lastElementChild!.getBoundingClientRect();
          const target = node.getBoundingClientRect();
          const text = segment.closest("[data-invalid]")!.querySelector("label")!.getBoundingClientRect();
          const rtl = getComputedStyle(segment).direction === "rtl";
          return {
            width: surface.width,
            inset: rtl ? surface.right - target.right : target.left - surface.left,
            gap: rtl ? target.left - divider.right : divider.left - target.right,
            textGap: rtl ? divider.left - text.right : text.left - divider.right,
          };
        });
        expect(Number.isInteger(bounds.width)).toBe(true);
        expect(bounds.inset).toBe(4);
        expect(bounds.gap).toBe(8);
        expect(Math.abs(bounds.textGap - 12)).toBeLessThanOrEqual(0.5);
      }
      await select.focus();
      await select.press("Tab");
      await expect(input).toBeFocused();
      await input.click();
      await expect(input).toBeFocused();
    }
  });

  test(`${brand} Playground links preserve native field states`, async ({ page }) => {
    const filled = await openStory(page, "input--playground", brand, "defaultValue:Input%20text;readOnly:true");
    await expect(filled.getByRole("textbox")).toHaveValue("Input text");
    await expect(filled.getByRole("textbox")).toHaveAttribute("readonly", "");
    for (const story of ["input--playground", "phone-input--playground"]) {
      const root = await openStory(page, story, brand, "disabled:true");
      await expect(root.getByRole("textbox")).toBeDisabled();
      if (story === "phone-input--playground") await expect(root.getByRole("combobox")).toBeDisabled();
    }
  });

  test(`${brand} clearable text keeps its resting fill and strong ring while typing`, async ({ page }) => {
    for (const invalid of [false, true]) {
      const root = await openStory(page, "input--playground", brand, "clearable:true;invalid:" + invalid);
      const input = root.getByRole("textbox");
      const field = root.locator("[data-invalid] > div").first();
      await input.fill("Input text");
      await field.hover({ position: { x: 12, y: 12 } });
      await paint(field, tokens.input[invalid ? "bg-error" : "bg-default"]);
      const border = invalid ? tokens.input["border-error-active"] : brands[brand].tokens.inputBorderActive;
      await paint(field, border, "boxShadow");
      await expect(field).toHaveCSS("box-shadow", /inset.*2px|2px.*inset/);
      await page.keyboard.press("Tab");
      const clear = root.getByRole("button", { name: "Clear" });
      await expect(clear).toBeFocused();
      await expect(clear).toHaveCSS("outline-width", "2px");
      await paint(clear, tokens.input[invalid ? "border-error-active" : "focus-ring"], "outlineColor");
      await clear.press("Space");
      await expect(input).toBeFocused();
      await expect(input).toHaveValue("");
      await paint(field, tokens.input[invalid ? "bg-error" : "bg-default"]);
      await paint(field, border, "boxShadow");
    }
  });

  test(`${brand} keeps long field values intact and scrolls to the caret`, async ({ page }) => {
    const root = await openStory(page, "input--long-content", brand);
    const fields = root.getByRole("group", { name: "Travel details" });
    for (const name of ["Destination airport or metropolitan area", "Passenger mobile number"]) {
      const input = fields.getByRole("textbox", { name, exact: true });
      const label = fields.locator("label").filter({ hasText: name });
      const value = await input.inputValue();
      await expect(input).toHaveCSS("text-overflow", "ellipsis");
      await input.focus();
      await input.press("End");
      await expect(input).toHaveCSS("text-overflow", "clip");
      await expect(input).toHaveJSProperty("selectionStart", value.length);
      await expect.poll(() => input.evaluate(el => el.scrollWidth - el.clientWidth - el.scrollLeft)).toBeLessThanOrEqual(1);
      expect(await input.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
      await expect(label).toHaveCSS("text-overflow", "ellipsis");
      expect(await label.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
      await input.press("Home");
      await expect.poll(() => input.evaluate(el => el.scrollLeft)).toBe(0);
      await input.blur();
      await expect(input).toHaveValue(value);
      await expect(input).toHaveAccessibleName(name);
    }
    const destination = fields.getByRole("textbox", { name: /Destination airport/ });
    await destination.fill("");
    const prompt = "Search by city, airport or station code";
    const placeholder = fields.getByText(prompt, { exact: true });
    await expect(destination).toHaveAttribute("placeholder", prompt);
    await expect(placeholder).toBeVisible();
    await expect(placeholder).toHaveCSS("text-overflow", "ellipsis");
    await expect(placeholder).toHaveAttribute("aria-hidden", "true");
    expect(await placeholder.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
    await destination.press("G");
    await expect(placeholder).toBeHidden();
  });

  test(`${brand} reserves one trailing icon for each read-only picker`, async ({ page }) => {
    const root = await openStory(page, "input--long-content", brand);
    const fields = root.getByRole("group", { name: "Travel details" });
    const group = (await fields.boundingBox())!;
    for (const name of [/Departure date/, /Saved mobile/]) {
      const input = fields.getByRole("textbox", { name });
      await expect(input).toHaveJSProperty("readOnly", true);
      const value = (await input.boundingBox())!;
      // One icon, its edge inset, the gap and the text inset.
      expect(group.x + group.width - value.x - value.width).toBeCloseTo(44, 0);
    }
    await expect(fields.getByRole("combobox", { name: "Country code" }).last()).toBeDisabled();
  });

  test(`${brand} keeps an empty picker label centred on keyboard focus`, async ({ page }) => {
    const root = await openStory(page, "input--states", brand);
    const picker = root.locator("input[readonly]").first();
    const label = root.locator(`label[for="${await picker.getAttribute("id")}"]`);
    const resting = await label.boundingBox();
    await root.getByRole("textbox").first().focus();
    await page.keyboard.press("Tab");
    await expect(picker).toBeFocused();
    await expect(label).toHaveCSS("font-size", "16px");
    expect(await label.boundingBox()).toEqual(resting);
  });

  test(`${brand} gives Clear and Show password separate 48 px targets`, async ({ page }) => {
    const root = await openStory(page, "input--slots", brand);
    const password = root.getByLabel("Password", { exact: true });
    const show = root.getByRole("button", { name: "Show password" });
    const clear = root.getByRole("button", { name: "Clear" });
    await password.focus();
    const left = (await clear.boundingBox())!;
    const right = (await show.boundingBox())!;
    const centre = left.x + left.width / 2;
    const y = left.y + left.height / 2;
    expect(right.x + right.width / 2 - centre).toBe(48);
    // Click on opposite sides of the shared boundary, outside both glyphs.
    await page.mouse.click(centre + 25, y);
    await expect(password).toHaveAttribute("type", "text");
    await expect(password).not.toHaveValue("");
    await page.mouse.click(centre + 23, y);
    await expect(password).toHaveValue("");
    await expect(password).toBeFocused();
    await expect(clear).toBeHidden();
  });

  test(`${brand} aligns Input and PhoneInput errors with the first line`, async ({ page }) => {
    const root = await openStory(page, "input--supporting-text", brand);
    const contacts = root.getByRole("group", { name: "Booking contacts" });
    const messages = contacts.locator("p");
    await expect(messages).toHaveCount(2);
    for (const [viewport, width, lines] of [[1440, 480, [1, 1]], [430, 343, [2, 2]], [320, 224, [3, 2]]] as const) {
      await page.setViewportSize({ width: viewport, height: 800 });
      await contacts.evaluate((group, width) => { group.style.width = width + "px"; }, width);
      for (const [i, row] of (await messages.all()).entries()) {
        const box = (await row.boundingBox())!;
        const icon = (await row.locator("svg").boundingBox())!;
        const text = (await row.locator("span").boundingBox())!;
        expect(box.width).toBe(width);
        expect(text.height).toBe(lines[i] * 16);
        expect(icon.width).toBe(16);
        expect(icon.height).toBe(16);
        expect(icon.y - box.y).toBe(8);
        expect(text.y).toBe(icon.y);
        expect(text.x - icon.x - icon.width).toBe(4);
        expect(text.x + text.width).toBeLessThanOrEqual(box.x + box.width);
      }
    }
  });

  test(`${brand} keeps the shared description when each error clears`, async ({ page }) => {
    const root = await openStory(page, "input--supporting-text", brand);
    const hint = await root.getByText(/booking updates/).innerText();
    const picker = root.getByRole("combobox", { name: "Country code" });
    await expect(picker).toHaveAccessibleDescription("");
    for (const [name, value, error] of [["Email", "priya@example.com", /Check the part/], ["Mobile number", "501234567", /Enter a 9-digit/]] as const) {
      const field = root.getByRole("textbox", { name, exact: true });
      const message = await root.getByText(error).innerText();
      await expect(field).toHaveAttribute("aria-invalid", "true");
      await expect(field).toHaveAccessibleDescription(`${hint} ${message}`);
      await field.fill(value);
      await expect(field).not.toHaveAttribute("aria-invalid");
      await expect(field).toHaveAccessibleDescription(hint);
    }
  });
}

test("Input preserves the order of unique description IDs", async ({ page }) => {
  const root = await openStory(page, "input--playground", "mmt", "id:ticket;aria-describedby:terms%20help%20terms%20ticket-supporting");
  await expect(root.getByRole("textbox")).toHaveAttribute("aria-describedby", "terms help ticket-supporting");
});

test("a field with no hint or message has no dangling description", async ({ page }) => {
  const root = await openStory(page, "phone-input--countries", "mmt");
  await expect(root.getByRole("textbox").first()).not.toHaveAttribute("aria-describedby");
});
