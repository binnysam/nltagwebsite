import type { Locator } from "@playwright/test";

/** Picks an option in the church dropdown (ListboxField) by its visible label. */
export async function choose(control: Locator, option: string | RegExp) {
  await control.click();
  await control.page().getByRole("option", { name: option, exact: typeof option === "string" }).click();
}
