import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { classify, latestTag, nextVersion } from "./plan.mjs";

const source = { primitives: { spacing: { sm: { value: "4px", type: "spacing" } } }, semantic: {}, component: {} };
const files = {
  "tokens/tokens.json": JSON.stringify(source),
  "dist/web/tokens.css": ":root {\n --spacing-sm: 4px;\n}",
  "dist/web/tokens.ts": "export const spacingSm = 4;",
  "dist/web/brands.ts": "export const brands = {};",
  "dist/ios/CosmosTokens.swift": "public static let spacingSm = 4",
  "dist/ios/CosmosBrand.swift": "// swift",
  "dist/android/CosmosTokens.kt": "val spacingSm = 4.dp",
  "dist/android/CosmosBrand.kt": "// kotlin",
};

test("stable v tags sort numerically and increments cannot skip or understate a break", () => {
  assert.equal(latestTag(["v1.9.0", "v1.10.0", "v2.0.0-rc.1", "v03.0.0", "other"]), "v1.10.0");
  assert.equal(nextVersion("v0.1.0", "major"), "1.0.0");
  assert.equal(nextVersion("v1.2.3", "minor"), "1.3.0");
  assert.equal(nextVersion("v1.2.3", "patch"), "1.2.4");
  assert.equal(nextVersion("v1.2.3", "patch", "2.0.0"), "2.0.0");
  for (const version of ["1.2.3", "1.2.4", "1.3.0", "2.0.0-beta", "3.0.0", "../../x"]) {
    assert.throws(() => nextVersion("v1.2.3", "major", version));
  }
});

test("changes to generated APIs alone can require a minor or major increment", () => {
  const check = (path, value) => classify(p => files[p], p => p === path ? value : files[p], [path]).bump;
  assert.equal(check("dist/android/CosmosTokens.kt", "val spacingSm = 4.sp"), "major");
  assert.equal(check("dist/web/tokens.ts", "export const spacingSm = 5;"), "patch");
  assert.equal(check("dist/web/tokens.ts", "export const spacingSm = 4, spacingMd = 8;"), "minor");
  assert.equal(check("dist/web/tokens.css", ":root {}"), "major");
  const after = structuredClone(source);
  after.primitives.spacing.md = { value: "8px", type: "spacing" };
  assert.equal(check("tokens/tokens.json", JSON.stringify(after)), "minor");
  delete after.primitives.spacing.sm;
  assert.equal(check("tokens/tokens.json", JSON.stringify(after)), "major");
});

for (const [path, platform, api, member] of [
  ["dist/web/deprecated.css", "CSS", ":root,\n[data-brand] {\n  --color-bg: var(--color-canvas);\n}", "--color-bg"],
  ["dist/web/deprecated.ts", "TypeScript", 'export const deprecatedColor = { "bg": "#FFFFFF" } as const;', "deprecatedColor.bg"],
  ["dist/web/deprecated.ts", "TypeScript", 'export const deprecatedBrandColor = { mmt: { colorBgFillBrand: "#0088FF" } } as const;', "deprecatedBrandColor.mmt.colorBgFillBrand"],
  ["dist/ios/CosmosDeprecated.swift", "Swift", "public extension CosmosTokens {\n    static var colorBg: Color { colorCanvas }\n}", "CosmosTokens.colorBg"],
  ["dist/ios/CosmosDeprecated.swift", "Swift", "public extension CosmosBrand {\n    var colorBgFillBrand: Color { colorControlBrand }\n}", "brand.colorBgFillBrand"],
  ["dist/android/CosmosDeprecated.kt", "Kotlin", "val CosmosTokens.colorBg: Color get() = colorCanvas", "CosmosTokens.colorBg"],
  ["dist/android/CosmosDeprecated.kt", "Kotlin", "val CosmosBrand.colorBgFillBrand: Color get() = colorControlBrand", "brand.colorBgFillBrand"],
]) {
  test(`removing the deprecated ${platform} member ${member} requires a major release`, () => {
    const published = p => p === path ? api : files[p];
    const key = member.split(".").at(-1);
    const renamed = p => p === path ? api.replace(key, key + "Old") : files[p];
    const result = classify(published, renamed, [path]);
    assert.equal(result.bump, "major");
    assert(result.changes.breaking.some(([name, id, reason]) => name === platform && id === member && reason === "Removed"));
    assert.equal(classify(published, p => files[p], [path]).bump, "major");
    assert.equal(classify(p => files[p], published, [path]).bump, "minor");
    assert.equal(classify(published, p => p === path ? api + "\n" : files[p], [path]).bump, "patch");
  });
}

test("prepare, verify, package and migrate in a disposable repository", t => {
  const cwd = mkdtempSync(join(tmpdir(), "cosmos-release-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8" });
  const write = (path, text) => {
    mkdirSync(dirname(join(cwd, path)), { recursive: true });
    writeFileSync(join(cwd, path), text);
  };
  const read = path => readFileSync(join(cwd, path), "utf8");
  const commit = () => {
    git("add", ".");
    git("-c", "user.name=Test", "-c", "user.email=test@example.com", "commit", "--no-gpg-sign", "-qm", "Fixture");
  };
  const run = (...args) => spawnSync(process.execPath, [fileURLToPath(new URL("./cli.mjs", import.meta.url)), ...args],
    { cwd, encoding: "utf8" });
  const ok = (...args) => {
    const result = run(...args);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  git("init", "-q");
  for (const [path, text] of Object.entries(files)) write(path, text);
  write("package.json", '{"version":"0.1.0"}');
  write("package-lock.json", '{"version":"0.1.0","packages":{"":{"version":"0.1.0"}}}');
  write(".gitignore", "/release-bundles/");
  commit();
  ok("prepare");
  const initial = read("CHANGELOG.md");
  ok("prepare");
  assert.equal(read("CHANGELOG.md"), initial);
  commit();
  ok("verify", "--version", "0.1.0");
  const dir = "release-bundles/v0.1.0/";
  for (const line of read(dir + "SHA256SUMS.txt").trim().split("\n")) {
    const [sum, name] = line.split("  ");
    assert.equal(createHash("sha256").update(readFileSync(join(cwd, dir + name))).digest("hex"), sum);
  }
  for (const platform of ["web", "ios", "android"]) {
    const archive = dir + "cosmos-v0.1.0-" + platform + ".zip";
    const names = execFileSync("unzip", ["-Z1", archive], { cwd, encoding: "utf8" }).trim().split("\n");
    assert.deepEqual(names.sort(), Object.keys(files).filter(p => p.startsWith("dist/" + platform + "/"))
      .map(p => p.split("/").pop()).sort());
  }
  git("tag", "v0.1.0");
  assert.match(run("verify", "--version", "0.1.0").stderr, /No token or platform/);
  write("dist/web/tokens.ts", "export const spacingSm = 6;");
  assert.match(run("prepare").stderr, /Commit token and dist/);
  commit();
  ok("prepare");
  assert.equal(JSON.parse(read("package.json")).version, "0.1.1");
  assert.equal(JSON.parse(read("package-lock.json")).packages[""].version, "0.1.1");
  assert.match(run("verify", "--version", "0.1.2").stderr, /metadata/);
  commit();
  ok("verify", "--version", "0.1.1");
  git("tag", "v0.1.1");

  write("dist/web/tokens.ts", "export const gap = 6;");
  commit();
  assert.match(run("prepare").stderr, /releases\/v1.0.0.md/);
  write("releases/v1.0.0.md", "Replace spacingSm with gap.");
  ok("prepare");
  commit();
  ok("verify", "--version", "1.0.0");
  assert.match(read("release-bundles/v1.0.0/token-report.html"), /spacingSm/);
  assert.match(read("CHANGELOG.md"), /Replace spacingSm with gap\.[\s\S]*## v0\.1\.1[\s\S]*## v0\.1\.0/);
  write("dist/web/tokens.ts", "export const gap = 7;");
  commit();
  assert.match(run("verify", "--version", "1.0.0").stderr, /metadata/);
});
