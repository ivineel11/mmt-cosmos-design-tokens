import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  forbidOnly: !!process.env.CI,
  timeout: process.env.CI ? 90000 : 30000,
  expect: { timeout: process.env.CI ? 15000 : 5000 },
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: "http://127.0.0.1:3077",
    channel: process.env.PW_CHANNEL || (process.env.CI ? undefined : "chrome"),
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3077",
    url: "http://127.0.0.1:3077/concepts",
    reuseExistingServer: !process.env.CI,
  },
});
