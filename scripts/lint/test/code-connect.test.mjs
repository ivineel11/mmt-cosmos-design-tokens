import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { it } from "node:test";
import { fixture } from "./helpers.mjs";

it("checks icon mappings and generated templates without rewriting them", () => {
  const script = "storybook/scripts/generate-icon-code-connect.mjs";
  const icons = "storybook/src/components/Icon";
  const root = fixture({ copy: [script], files: { [`${icons}/paths.ts`]: '  plus: "path",\n  minus: "path",\n' } });
  const paths = join(root, icons, "paths.ts");
  const output = join(root, icons, "code-connect");
  const run = (...args) => spawnSync(process.execPath, [script, ...args], {
    cwd: root, encoding: "utf8", env: { ...process.env, ICON_PATHS_FILE: paths },
  });
  assert.equal(run().status, 0);
  assert.equal(run("--check").status, 0);

  writeFileSync(paths, '  plus: "path",\n  check: "path",\n  unmapped: "path",\n');
  writeFileSync(join(output, "plus.figma.ts"), "edited");
  const result = run("--check");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /unmapped/);
  assert.match(result.stderr, /Obsolete.*minus\.figma\.ts/);
  assert.match(result.stderr, /Missing or outdated.*plus\.figma\.ts.*check\.figma\.ts/);
  assert.equal(readFileSync(join(output, "plus.figma.ts"), "utf8"), "edited");
});
