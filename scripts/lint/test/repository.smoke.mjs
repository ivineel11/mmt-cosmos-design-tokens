import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadConfig } from "../lib/config.mjs";
import { lint, REPO } from "./helpers.mjs";

// Standalone test:lint checks the repository here. CI and npm run check use the strict CLI instead.
describe("the repository itself", () => {
  it("passes every rule", async () => {
    const diagnostics = await lint(REPO, [], { config: await loadConfig(REPO) });
    assert.deepEqual(diagnostics.map((d) => `${d.rule} ${d.file}:${d.line} ${d.message}`), []);
  });
});
