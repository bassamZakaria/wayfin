import { expect, test } from "@playwright/test";

test("root redirects by browser language", async ({ page }, info) => {
  await page.goto("/");
  await expect(page).toHaveURL(new RegExp(`/${info.project.metadata.locale}$`));
});

test("Arabic pages are right-to-left and English pages left-to-right", async ({ page }) => {
  await page.goto("/ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await page.goto("/en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});

test("language switch keeps the page", async ({ page }) => {
  await page.goto("/ar/destinations");
  await page.getByRole("link", { name: "التبديل للإنجليزية" }).click();
  await expect(page).toHaveURL(/\/en\/destinations$/);
});

test("no horizontal scroll on the home page", async ({ page }) => {
  await page.goto("/ar");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
