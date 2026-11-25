import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL, trace: "on-first-retry" },
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : { command: "pnpm build && pnpm start", port: 3000, reuseExistingServer: !process.env.CI, timeout: 240_000 },
  projects: [
    { name: "desktop-en", use: { ...devices["Desktop Chrome"], locale: "en-US" }, metadata: { locale: "en" } },
    { name: "phone-ar", use: { ...devices["iPhone 14"], defaultBrowserType: "chromium", locale: "ar-EG" }, metadata: { locale: "ar" } },
    { name: "desktop-ar", use: { ...devices["Desktop Chrome"], locale: "ar-EG" }, metadata: { locale: "ar" } },
  ],
});
