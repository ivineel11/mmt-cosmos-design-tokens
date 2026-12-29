import type { Page } from "@playwright/test";

/** Exercise the visible shadcn Select, including its portalled options. */
export async function choose(
  page: Page,
  label: string,
  option: string | number,
) {
  await page.getByRole("combobox", { name: label, exact: true }).click();
  const options = page.getByRole("listbox").getByRole("option");
  if (typeof option === "number") await options.nth(option).click();
  else await page.getByRole("option", { name: option, exact: true }).click();
}
