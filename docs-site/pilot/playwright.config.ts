import { defineConfig } from "@playwright/test";
import { resolve } from "node:path";

// Explicitly select the docs-site candidate when evaluating a disposable checkout.
// A missing candidate must fail, never silently fall back to the reference.
const target = process.env.BAGGAGE_TARGET ?? "fixture";
if (!["fixture", "candidate"].includes(target)) throw new Error("Unknown BAGGAGE_TARGET");
const port = Number(process.env.BAGGAGE_PORT || 3078);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: ".",
  testMatch: "baggage.spec.ts",
  outputDir: resolve(__dirname, "../test-results/baggage"),
  projects: [{ name: target }],
  forbidOnly: true,
  workers: 1,
  timeout: 60_000,
  use: { baseURL, screenshot: "on", trace: "retain-on-failure" },
  webServer: {
    command: `npm run dev -- ${target === "fixture" ? "pilot" : "."} --hostname 127.0.0.1 --port ${port}`,
    cwd: resolve(__dirname, ".."),
    url: baseURL + "/baggage-policy",
  },
});
