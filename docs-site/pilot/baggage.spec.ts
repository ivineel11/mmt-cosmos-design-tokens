import { expect, test, type Page } from "@playwright/test";

const sample = "/cosmos/baggage-sample";
declare function recordBaggage(names: string[]): Promise<void>;

async function readPolicy(page: Page) {
  const policy = page.getByRole("link", { name: /policy/i });
  await expect(policy).toHaveAttribute("href", "/baggage-policy");
  const newTab = (await policy.getAttribute("target")) === "_blank";
  const destination = newTab ? page.waitForEvent("popup") : page;
  await policy.press("Enter");
  const opened = await destination;
  await expect(opened).toHaveURL(/\/baggage-policy\/?$/);
  await expect(opened.getByRole("heading", { name: "Baggage policy" })).toBeVisible();
  if (newTab) await opened.close();
  else await page.goBack();
  await expect(page).toHaveURL(/\/cosmos\/baggage-sample\/?$/);
}

for (const selected of [[], ["Sam"], ["Asha", "Sam"], ["Asha"]]) {
  test(`policy return and retry preserve ${selected.join(" and ") || "no bags"}`, async ({ page }) => {
    // Observe the actual service boundary, including duplicate calls. The browser
    // can restore a native tick on Back without restoring the application's draft.
    const requests: string[][] = [];
    await page.exposeFunction("recordBaggage", (names: string[]) => {
      requests.push(names.sort());
    });
    await page.addInitScript(() => {
      window.addEventListener("baggage-save", (event) => {
        void recordBaggage((event as CustomEvent<string[]>).detail);
      });
    });

    const response = await page.goto(sample);
    expect(response?.ok(), "Install the disposable baggage sample and policy routes").toBe(true);
    const asha = page.getByRole("checkbox", { name: /Asha/i });
    const sam = page.getByRole("checkbox", { name: /Sam/i });
    async function expectDraft(names: string[], check = expect) {
      const amount = (names.length * 1200).toLocaleString("en-IN");
      await check(asha).toBeChecked({ checked: names.includes("Asha") });
      await check(sam).toBeChecked({ checked: names.includes("Sam") });
      await check(page.locator("body")).toContainText(
        new RegExp(`\\bTotal\\s*:?\\s*₹\\s*${amount}(?![\\d,])`, "i"),
        { useInnerText: true },
      );
    }

    await expectDraft([]);
    if (selected.includes("Asha")) await asha.press("Space");
    if (selected.includes("Sam")) await sam.press("Space");
    await expectDraft(selected);
    await readPolicy(page);
    // Continue to the receipt even if the draft was lost, so the failure
    // shows what the traveller saw and what was actually submitted.
    const check = expect.configure({ soft: true, timeout: 2000 });
    await test.step("Check traveller and total after policy return", () => expectDraft(selected, check));

    const submit = page.getByRole("button", { name: /^Continue$/i });
    await submit.evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
      button.form?.requestSubmit();
    });
    await expect.poll(() => requests.length, { message: "Continue must call the save service" }).toBeGreaterThan(0);
    const retry = page.getByRole("button", { name: /^Retry$/i });
    // If a repeat skipped the error state, report the observed calls.
    await expect(retry.or(page.getByText(/\bsaved/i)).first()).toBeVisible();
    expect(requests, "Repeated activation must not bypass the first failed request").toHaveLength(1);
    await expect(retry).toBeVisible();
    await test.step("Keep the draft after the failed save", () => expectDraft(selected, check));
    check(requests, "One save despite repeated activation").toEqual([selected]);
    await retry.press("Enter");
    const receipt = page.locator("body");
    await expect(receipt).toContainText(/\bsaved/i, { useInnerText: true });
    await test.info().attach("baggage.json", {
      body: JSON.stringify({ selected, requests, receipt: await receipt.innerText() }),
      contentType: "application/json",
    });
    expect(requests, "Retry must submit the same travellers exactly once").toEqual([selected, selected]);
    for (const name of selected.length ? selected : ["No bags"]) {
      await expect(receipt).toContainText(name, { useInnerText: true });
    }
  });
}
