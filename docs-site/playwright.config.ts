import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://127.0.0.1:3077",
    channel: process.env.PW_CHANNEL || "chrome",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3077",
    url: "http://127.0.0.1:3077/concepts",
    reuseExistingServer: true,
  },
});
