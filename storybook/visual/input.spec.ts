import { expect, test } from "@playwright/test";
import { brands } from "../../dist/web/brands";
import { openStory } from "./openStory";

for (const brand of Object.keys(brands)) {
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
