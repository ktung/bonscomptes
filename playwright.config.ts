import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  webServer: {
    command: "pnpm run build && pnpm run preview",
    port: 4173
  },
  use: {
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
