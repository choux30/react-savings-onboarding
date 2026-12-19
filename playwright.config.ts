import { defineConfig } from "@playwright/test";
const baseURL = process.env.E2E_OFFLINE
  ? "http://cove.test/"
  : process.env.E2E_URL || "http://127.0.0.1:4173/";
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  workers: 3,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    viewport: { width: 1360, height: 930 },
  },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        launchOptions: { executablePath: process.env.CHROMIUM_PATH },
      },
    },
    {
      name: "firefox",
      grep: /happy path across browsers/,
      use: { browserName: "firefox" },
    },
  ],
  webServer:
    process.env.E2E_OFFLINE || process.env.E2E_URL
      ? undefined
      : {
          command:
            "npm run preview -- --host 127.0.0.1 --port 4173 --strictPort",
          url: baseURL,
          reuseExistingServer: !process.env.CI,
        },
});
