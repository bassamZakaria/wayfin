import { expect, test } from "@playwright/test";

const day = (role: "check-in" | "check-out") => `button[aria-label^="Choose"][aria-label$="as ${role}"]:not([disabled])`;

test("guest searches Istanbul and hits the paywall on Book now", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Where do you want to go?" })).toBeVisible();
  await page.getByRole("button", { name: "Find a hotel or destination" }).click();

  // Where — choosing a place moves straight to When
  await page.getByLabel("Destination").fill("Ista");
  await page.getByRole("option", { name: /Istanbul/ }).first().click();

  // When — pick a range a few days out
  await page.locator(day("check-in")).nth(3).click();
  await page.locator(day("check-out")).nth(4).click();
  await page.getByRole("button", { name: "Next" }).click();

  // Travellers → Search
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("article").first()).toBeVisible();
  await expect(page.getByText("Reveal price").first()).toBeVisible();

  await page.getByRole("article").first().getByRole("link").first().click();
  await page.getByRole("button", { name: "Book now" }).click();
  await expect(page.getByRole("dialog", { name: /Join and unlock/ })).toBeVisible();
});

test("visa-ready mode shows only free-cancellation rooms", async ({ page }) => {
  await page.goto("/search?dest=lon&in=2027-03-10&out=2027-03-14&a=1&c=0&r=1&label=London");
  await expect(page.getByRole("article").first()).toBeVisible();
  await page.getByRole("switch", { name: "Visa-ready mode" }).click();
  await expect(page.getByText("Non-refundable")).toHaveCount(0);
  await expect(page.getByText("Free cancellation").first()).toBeVisible();
});
