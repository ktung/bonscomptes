import { defineConfig, devices } from "@playwright/test";

const E2E_TEST_URL = process.env.CI ? process.env.E2E_TEST_URL : "http://localhost:4173";

export default defineConfig({
  testDir: "e2e",
  webServer: {
    command: "pnpm run build && pnpm run preview",
    url: E2E_TEST_URL,
    reuseExistingServer: process.env.CI === "true"
  },
  use: {
    baseURL: E2E_TEST_URL,
    extraHTTPHeaders: {
      "x-vercel-protection-bypass": process.env.VERCEL_PROTECTION_BYPASS ?? ""
    },
    screenshot: "only-on-failure",
    trace: "on-first-retry",
    video: "on-first-retry"
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] }
    },
    {
      name: "ipad",
      use: { ...devices["iPad (gen 11)"] }
    },
    {
      name: "iphone",
      use: { ...devices["iPhone 15"] }
    },
    {
      name: "android",
      use: { ...devices["Pixel 7"] }
    }
  ],
  reporter: [
    ["html", { outputFolder: "./test-reports/" }],
    ["json", { outputFile: "./test-reports/json-report.json" }]
  ]
});
