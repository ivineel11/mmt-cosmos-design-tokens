import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:6106";
export default defineConfig({
  testDir: "./visual",
  snapshotPathTemplate: "{testDir}/snapshots/{platform}/{arg}{ext}",
  updateSnapshots: "none",
  forbidOnly: !!process.env.CI,
  fullyParallel: true,
  workers: 2,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL, viewport: { width: 1440, height: 1100 }, reducedMotion: "reduce" },
  expect: { toHaveScreenshot: { animations: "disabled", scale: "css", maxDiffPixels: 0 } },
  webServer: {
    command: "vite preview --outDir storybook-static --host 127.0.0.1 --port 6106 --strictPort",
    url: baseURL + "/iframe.html",
  },
});
