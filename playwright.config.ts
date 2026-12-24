import { defineConfig } from "@playwright/test";
export default defineConfig({
  workers: 1,
  testDir: "tests",
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:39146",
    channel: process.platform === "win32" ? "msedge" : "chromium",
    viewport: { width: 390, height: 844 },
  },
  webServer: {
    command:
      "node --import ./tests/provider.mjs node_modules/next/dist/bin/next start --port 39146",
    url: "http://127.0.0.1:39146",
    reuseExistingServer: false,
  },
});
