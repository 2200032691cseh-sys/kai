import { defineConfig } from "@playwright/test";
export default defineConfig({
  workers: 1,
  testDir: "tests",
  timeout: 60000,
  use: {
    baseURL: "http://localhost:3000",
    channel: process.platform === "win32" ? "msedge" : "chromium",
    viewport: { width: 390, height: 844 },
  },
  webServer: {
    command: "npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
});
