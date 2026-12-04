import { defineConfig, devices } from "@playwright/test";

const PORT = 3217;
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  // Three tiers, not a mobile/desktop toggle (build guide).
  // CI runs phone + desktop in Chromium only, to save Actions minutes.
  // Locally all three sizes run, including Safari's engine (WebKit).
  projects: process.env.CI
    ? [
        { name: "mobile", use: { ...devices["Pixel 7"] } },
        { name: "desktop", use: { ...devices["Desktop Chrome"] } },
      ]
    : [
        { name: "mobile", use: { ...devices["iPhone 13"] } },
        { name: "tablet", use: { ...devices["iPad (gen 7)"] } },
        { name: "desktop", use: { ...devices["Desktop Chrome"] } },
      ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: "pnpm build && pnpm start -p 3217",
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
});
