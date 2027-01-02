import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { compare, compareOutputs } from "../changes.mjs";
import { render } from "../render.mjs";

const read = (file) => readFileSync(file, "utf8");
const base = JSON.parse(read("tokens/tokens.json"));

test("no token change produces no migration or impact", () => {
  const result = compare(base, base);
  assert.deepEqual(compareOutputs(read, read), []);
  for (const rows of Object.values(result)) assert.equal(rows.size ?? rows.length, 0);
});

test("a brand override affects only its consumers, including resolved colours and contrast", () => {
  const head = structuredClone(base);
  head["brands/mybiz"].color["control-brand"].value = "{color.neutral.0}";
  const diff = compare(base, head, { "color.control-brand": ["example"] });
  assert.deepEqual([...diff.brands], ["myBiz"]);
  assert(diff.components.has("button") && diff.components.has("example"));
  assert(diff.inherited.has("button.bg-primary-default"));
  assert(diff.modified.has("color.control-brand"));
  assert(diff.aliases.some((row) => row[1] === "color.control-brand"));
  assert(diff.contrast.some((row) => row[1].includes("text-on-brand on") && row[3] === "1.00:1 (below floor)"));
  assert.match(render(diff, { html: true }), /background:#FFFFFF/);
});

test("plain text reporting preserves the enforced link floor on every canvas", () => {
  const head = structuredClone(base);
  head.semantic.color["text-link"].value = "{color.azure.700}";
  const pairs = compare(base, head).contrast.filter(([, pair]) => pair.startsWith("color.text-link on "));
  assert.equal(pairs.length, 6);
  for (const [, , before, after, floor] of pairs) {
    assert.doesNotMatch(before, /below floor/);
    assert.match(after, /\(below floor\)$/);
    assert.equal(floor, "4.5:1");
  }
});

test("an offset change propagates through shadow layers", () => {
  const head = structuredClone(base);
  head.primitives.shadowOffset["1"].value = "2px";
  const diff = compare(base, head);
  assert(diff.inherited.has("shadow.card"));
  assert(diff.values.some((row) => row[1] === "shadow.card" && row[3].includes('"y":"2px"')));
});

test("deletions, additions and incompatible types stay distinct from value changes", () => {
  const head = structuredClone(base);
  head.component.chip["new-gap"] = head.component.chip["gap-icon-sm"];
  delete head.component.chip["gap-icon-sm"];
  head.semantic.color["text-primary"].type = "string";
  const diff = compare(base, head);
  assert(diff.added.has("chip.new-gap"));
  assert(diff.removed.has("chip.gap-icon-sm"));
  assert(diff.breaking.some((row) => row[1] === "color.text-primary"));
});

test("output-only changes catch lost JS and native identifiers and Kotlin constructor changes", () => {
  const changes = compareOutputs(read, (path) => read(path)
    .replace('"text-primary":', '"new-name":')
    .replace("val colorTextPrimary =", "val colorOther =")
    .replace("val spacing8 = 8.dp", "val spacing8 = 8.sp")
    .replace("  val id: String,", "  val identifier: String,"));
  assert(changes.some(([platform, key]) => platform === "TypeScript" && key === 'tokens.color["text-primary"]'));
  assert(changes.some(([platform, key]) => platform === "Kotlin" && key === "CosmosTokens.colorTextPrimary"));
  assert(changes.some((row) => row[2] === "Parameters changed"));
  assert(changes.some((row) => row[1] === "CosmosTokens.spacing8" && row[2] === "dp → sp"));
  assert(!changes.some(([platform]) => platform === "Swift"));
});

test("an alias rebind at the same value remains visible without a colour change", () => {
  const head = structuredClone(base);
  head.primitives.color.azure["same-value"] = structuredClone(head.primitives.color.azure["700"]);
  head.semantic.color["control-brand"].value = "{color.azure.same-value}";
  const diff = compare(base, head);
  assert(diff.aliases.some((row) => row[1] === "color.control-brand"));
  assert(!diff.values.some((row) => row[1] === "color.control-brand"));
  assert.equal(diff.contrast.length, 0);
});

test("the summary caps long tables and the HTML keeps and escapes all rows", () => {
  const diff = compare(base, base);
  diff.notes.push(["first", "example"], ["second", "<script>"]);
  const summary = render(diff, { limit: 1 });
  assert.match(summary, /Showing the first 1/);
  assert(!summary.includes("second"));
  assert.match(render(diff, { html: true }), /second.*&lt;script&gt;/);
});
