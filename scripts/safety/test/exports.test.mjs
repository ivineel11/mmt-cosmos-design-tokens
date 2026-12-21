import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import tokens from "../../../dist/web/tokens.ts";
import { brands, defaultBrand } from "../../../dist/web/brands.ts";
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
    ["README.md", "brands.mybiz.tokens.colorBgFillBrand", "brands.mybiz.tokens.colorBgMissing"],
    ["docs/platform-usage.md", 'tokens.color["bg-fill-brand"]', "tokens.colorBgFillBrand"],
  ]) {
    const broken = read(path).replace(valid, invalid);
    assert.throws(() => checkExamples(broken, [], path), /colorBgMissing|colorBgFillBrand/);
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
    const role = overrides["semantic:color.bg-fill-brand"];
    assert.equal(brands[id].tokens.colorBgFillBrand, role?.value ?? tokens.color["bg-fill-brand"]);
  }
});

test("a missing platform name cannot pass because another platform still has it", () => {
  const api = outputs(read);
  api.Kotlin.delete("CosmosTokens.colorTextPrimary");
  assert.throws(() => verifyCopies(data, model, api), /missing Kotlin member CosmosTokens.colorTextPrimary/);
});
