import { expect, test } from "@playwright/test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

// Storybook mounts stories on the client. Render the same PhoneInput module in Node
// and Chromium here so a change in either runtime's region names cannot remount it.
test("PhoneInput keeps focus and early typing while country names load", async ({ page }) => {
  const vite = await createServer({
    configFile: false,
    server: { host: "127.0.0.1", port: 0, hmr: false, watch: null },
    optimizeDeps: { include: ["react", "react-dom/client", "react/jsx-runtime", "libphonenumber-js"] },
  });
  try {
    await vite.listen();
    const url = vite.resolvedUrls!.local[0];
    const modulePath = "/src/components/PhoneInput/PhoneInput.tsx";
    const { PhoneInput } = await vite.ssrLoadModule(modulePath);
    const props = { defaultCountry: "AE", supportingText: "Enter nine digits." };
    const markup = renderToString(createElement(PhoneInput, props));
    const html = await vite.transformIndexHtml("/", `
      <meta charset="utf-8">
      <main>${markup}</main>
      <script type="module">
        import { createElement } from "react";
        import { hydrateRoot } from "react-dom/client";
        import { PhoneInput } from "${modulePath}";
        const original = document.querySelector("input");
        window.hydrate = () => {
          const ref = node => { window.keptInput = node === original; };
          hydrateRoot(document.querySelector("main"), createElement(PhoneInput, { ...${JSON.stringify(props)}, ref }),
            { onRecoverableError: error => { throw error; } });
        };
      </script>`);
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route(url, route => route.fulfill({ contentType: "text/html", body: html }));
    await page.goto(url);
    const field = page.getByRole("textbox", { name: "Mobile number" });
    const country = page.getByRole("combobox", { name: "Country code" });
    await expect(country.locator("option")).toHaveText(["AE (+971)"]);
    await field.fill("50123");
    await field.press("ArrowLeft");
    await page.evaluate("window.hydrate()");
    await expect(country.locator("option:checked")).toHaveText("United Arab Emirates (+971)");
    await expect(field).toBeFocused();
    await expect(field).toHaveValue("50123");
    await expect(field).toHaveAccessibleDescription(props.supportingText);
    expect(await field.evaluate(node => (node as HTMLInputElement).selectionStart)).toBe(4);
    expect(await page.evaluate("window.keptInput")).toBe(true);
    expect(errors).toEqual([]);
  } finally {
    await vite.close();
  }
});
