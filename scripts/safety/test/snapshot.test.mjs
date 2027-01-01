import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { compareOutputs } from "../changes.mjs";
import { comparisonPaths, gitSnapshot } from "../snapshot.mjs";

test("batched comparison files preserve UTF-8 text and trailing newlines", () => {
  const read = gitSnapshot("HEAD", comparisonPaths);
  for (const path of ["tokens/tokens.json", "dist/web/tokens.css"]) {
    const original = execFileSync("git", ["show", `HEAD:${path}`], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
    assert.equal(read(path), original);
  }
  assert.deepEqual(compareOutputs(read, read), []);
  assert.throws(() => read("CHANGELOG.md"), /missing from snapshot/);
});

test("a missing path or tree fails the whole batch, even if Git exits successfully", () => {
  for (const path of ["tokens/absent.json", "dist"]) {
    assert.throws(() => gitSnapshot("HEAD", ["tokens/tokens.json", path]), /Expected a Git blob/);
  }
});
