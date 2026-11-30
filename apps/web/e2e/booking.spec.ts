import { expect, test } from "@playwright/test";

const L = {
  en: { search: "Find a hotel or destination", dest: "Destination", city: "Istanbul", next: "Next", go: "Search", reveal: "Reveal price", signIn: "Sign in to book", agree: "I agree", email: "Continue with email", emailLabel: "Email", submit: "Continue", book: "Book now", subscribe: "Subscribe now", confirm: "Confirm booking", confirmed: "Booking confirmed", signOut: "Sign out", tripsSignIn: "Sign in to see your trips" },
  ar: { search: "ابحث عن مدينة أو فندق", dest: "الوجهة", city: "إسطنبول", next: "التالي", go: "ابحث", reveal: "اكشف السعر", signIn: "سجّل دخول عشان تحجز", agree: "موافق", email: "كمّل بالإيميل", emailLabel: "الإيميل", submit: "كمّل", book: "احجز دلوقتي", subscribe: "اشترك دلوقتي", confirm: "أكّد الحجز", confirmed: "الحجز اتأكد", signOut: "تسجيل خروج", tripsSignIn: "سجّل دخول عشان تشوف رحلاتك" },
} as const;

test("guest searches, signs in, subscribes and books", async ({ page }, info) => {
  const locale = info.project.metadata.locale as keyof typeof L;
  const s = L[locale];
  await page.goto(`/${locale}`);
  await page.getByRole("button", { name: s.search }).click();
  await page.getByRole("combobox", { name: s.dest }).fill(locale === "ar" ? "إسط" : "Ista");
  await page.getByRole("option", { name: new RegExp(s.city) }).first().click();
  const days = page.locator('td button:not([disabled])');
  await page.getByRole("button", { name: /next month|الشهر الجاي/i }).click();
  await days.nth(9).click();
  await days.nth(13).click();
  await page.getByRole("button", { name: s.next, exact: true }).click();
  await page.getByRole("button", { name: s.go, exact: true }).click();

  await expect(page.getByRole("article").first()).toBeVisible();
  await expect(page.getByText(s.reveal).first()).toBeVisible();
  await page.getByRole("article").first().getByRole("link").click();

  await page.getByRole("link", { name: s.signIn }).click();
  await page.getByRole("checkbox", { name: new RegExp(s.agree) }).check();
  await page.getByRole("button", { name: s.email }).click();
  await page.getByRole("textbox", { name: s.emailLabel }).fill(`e2e-${info.project.name}-${Date.now()}@example.com`);
  await page.getByRole("button", { name: s.submit, exact: true }).click();

  await page.getByRole("button", { name: s.book }).click();
  await page.getByRole("button", { name: s.subscribe }).click();
  await page.getByRole("link", { name: s.book }).click();
  await page.getByRole("button", { name: s.confirm }).click();
  await expect(page.getByRole("heading", { name: s.confirmed })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: s.confirmed })).toBeVisible();

  await page.goto(`/${locale}/trips`);
  await expect(page.getByText(/WF-[0-9A-Z]{6}/).first()).toBeVisible();
  await page.goto(`/${locale}/profile`);
  await page.getByRole("button", { name: s.signOut }).click();
  await page.waitForURL(new RegExp(`/${locale}$`));
  await page.goto(`/${locale}/trips`);
  await expect(page.getByText(s.tripsSignIn)).toBeVisible();
});

test("visa-ready mode shows only free-cancellation rooms", async ({ page }, info) => {
  const locale = info.project.metadata.locale as string;
  await page.goto(`/${locale}/search?dest=lon&in=2027-03-10&out=2027-03-14&a=1&c=0&r=1&label=London`);
  await expect(page.getByRole("article").first()).toBeVisible();
  await page.getByRole("switch").click();
  await expect(page.getByText(locale === "ar" ? "غير قابل للاسترداد" : "Non-refundable")).toHaveCount(0);
});

test("guests never receive member prices", async ({ page }) => {
  const [res] = await Promise.all([
    page.waitForResponse((r) => r.url().endsWith("/api/stays")),
    page.goto("/en/search?dest=ist&in=2027-03-10&out=2027-03-14&a=1&c=0&r=1"),
  ]);
  expect(await res.text()).not.toContain("memberTotal");
});
