import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright E2E test configuration.
 * Tests live in /tests directory.
 */
export default defineConfig({
  testDir: "./tests",

  // Run tests in parallel
  fullyParallel: true,

  // Fail CI if any test.only is left in code
  forbidOnly: !!process.env.CI,

  // Retry failed tests once in CI
  retries: process.env.CI ? 2 : 0,

  // One worker locally, more in CI
  workers: process.env.CI ? 1 : undefined,

  // Reporter
  reporter: [["html", { open: "never" }], ["line"]],

  use: {
    // Frontend URL
    baseURL: "http://localhost:3000",

    // Record traces on failure for debugging
    trace: "on-first-retry",

    // Screenshot on failure
    screenshot: "only-on-failure",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],

  // Start backend and frontend before running tests if needed.
  // For now, assume they are already running.
  // webServer: {
  //   command: "npm run dev",
  //   url: "http://localhost:3000",
  //   reuseExistingServer: true,
  // },
});
