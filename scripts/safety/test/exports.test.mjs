import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import tokens from "../../../dist/web/tokens.ts";
import { brands, defaultBrand } from "../../../dist/web/brands.ts";
import * as deprecated from "../../../dist/web/deprecated.ts";
import { normalizeSegment } from "../../lib/accessors.mjs";
import { buildTokenModel } from "../../lint/lib/tokens.mjs";
import { outputs } from "../outputs.mjs";
import { checkExamples, verify, verifyCopies } from "../verify.mjs";

const read = (path) => readFileSync(path, "utf8");
const data = JSON.parse(read("docs-site/data/tokens.json"));
const model = buildTokenModel(JSON.parse(read("tokens/tokens.json")));

test("compile README and platform guide examples and validate each copyable expression", () => {
  verify();
  for (const [path, valid, invalid] of [
    ["README.md", "brands.mybiz.tokens.colorControlBrand", "brands.mybiz.tokens.colorBgMissing"],
    ["docs/platform-usage.md", 'tokens.color["control-brand"]', "tokens.colorControlBrand"],
  ]) {
    const broken = read(path).replace(valid, invalid);
    assert.throws(() => checkExamples(broken, [], path), /colorBgMissing|colorControlBrand/);
  }
});

test("every deprecated colour name points at its new name on each platform and brand", () => {
  const groups = JSON.parse(read("tokens/renamed.json"));
  const css = read("dist/web/deprecated.css");
  const swift = read("dist/ios/CosmosDeprecated.swift");
  const kotlin = read("dist/android/CosmosDeprecated.kt");
  const upper = (key) => key.replace(/(?:^|-)(.)/g, (_, c) => c.toUpperCase());
  for (const [group, names] of Object.entries(groups)) for (const [from, to] of Object.entries(names)) {
    const camel = (key) => normalizeSegment(group) + upper(key);
    const old = deprecated[`deprecated${upper(group)}`];
    assert.deepEqual(Object.keys(old), Object.keys(names));
    assert.equal(old[from], tokens[normalizeSegment(group)][to], from);
    assert(css.includes(`  --${group}-${from}: var(--${group}-${to});`), from);
    assert(swift.includes(`static var ${camel(from)}: Color { ${camel(to)} }`), from);
    assert(kotlin.includes(`val CosmosTokens.${camel(from)}: Color get() = ${camel(to)}\n`), from);
    for (const [id, brand] of Object.entries(brands)) {
      assert.equal(deprecated.deprecatedBrandColor[id][camel(from)], brand.tokens[camel(to)], `${id} ${from}`);
    }
  }
});

test("the default object is nested, negative steps use minusN and brand overrides are flat", () => {
  for (const leaf of model.leaves) {
    const value = leaf.path.reduce((group, key) => group?.[normalizeSegment(key)], tokens);
    assert.notEqual(value, undefined, leaf.id);
    if (leaf.type === "color") assert.equal(value, model.resolve(leaf.id).value, leaf.id);
  }
  assert.equal(defaultBrand, data.brands[0].id);
  assert.equal(tokens.spacing.minus12, "-12px");
  for (const { id, tokens: overrides } of data.brands) {
    const role = overrides["semantic:color.control-brand"];
    assert.equal(brands[id].tokens.colorControlBrand, role?.value ?? tokens.color["control-brand"]);
  }
});

test("a missing platform name cannot pass because another platform still has it", () => {
  const api = outputs(read);
  api.Kotlin.delete("CosmosTokens.colorTextPrimary");
  assert.throws(() => verifyCopies(data, model, api), /missing Kotlin member CosmosTokens.colorTextPrimary/);
});
