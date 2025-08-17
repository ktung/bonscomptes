import { defineConfig } from "@playwright/test";

export default defineConfig({
  webServer: {
    command: "pnpm run build && pnpm run preview",
    port: 4173
  },
  testDir: "e2e",
  reporter: [
    ["html", { outputFolder: "./test-reports/" }],
    ["json", { outputFile: "./test-reports/json-report.json" }]
  ]
});
