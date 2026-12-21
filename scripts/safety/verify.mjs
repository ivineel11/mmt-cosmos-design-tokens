import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { jsAccessor } from "../lib/accessors.mjs";
import { buildTokenModel } from "../lint/lib/tokens.mjs";
import { camelName, cssName, emittedPaths } from "../lint/rules/tokens.mjs";
import { outputs } from "./outputs.mjs";

// Compile the actual Markdown examples and every copyable JS expression as a
// consumer of both modules. No transpilation or execution of Markdown code.
export function checkExamples(markdown, expressions, path = "README.md") {
  const snippets = [...markdown.matchAll(/^```(?:ts|typescript)\r?\n([\s\S]*?)^```/gm)].map((m) => m[1]);
  for (const module of ["tokens", "brands"]) {
    assert(snippets.some((s) => s.includes(`./dist/web/${module}.ts`)), `Missing ${path} example for ${module}.ts`);
  }
  const source = [...snippets, ...expressions.map((expr) => `void ${expr};`)].join("\n");
  const file = resolve(path.replaceAll("/", ".") + ".examples.ts");
  const options = {
    strict: true, noEmit: true, skipLibCheck: true, allowImportingTsExtensions: true,
    module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022, types: [],
  };
  const host = ts.createCompilerHost(options);
  const load = host.getSourceFile.bind(host);
  host.getSourceFile = (path, ...args) => path === file
    ? ts.createSourceFile(file, source, options.target) : load(path, ...args);
  const program = ts.createProgram([file], options, host);
  const errors = ts.getPreEmitDiagnostics(program);
  if (errors.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(errors, host));
  return snippets.length;
}

export function verifyCopies(data, model, api) {
  const byPath = new Map(data.all.map((token) => [token.path, token]));
  assert.equal(byPath.size, model.leaves.length, "Docs inventory size differs from tokens.json");
  for (const leaf of model.leaves) {
    const copy = byPath.get(leaf.id)?.copy;
    assert(copy, `Missing docs entry for ${leaf.id}`);
    assert.equal(copy.js, jsAccessor(leaf.path), leaf.id);
    assert(api.TypeScript.has(copy.js), `Missing TypeScript export for ${leaf.id}: ${copy.js}`);
    const check = (platform, actual, expected) => {
      assert.deepEqual(actual.sort(), expected.sort(), `${leaf.id} copies incorrect ${platform} names`);
      for (const key of actual) assert(api[platform].has(key), `${leaf.id}: missing ${platform} member ${key}`);
    };
    const css = [...copy.css.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1]);
    check("CSS", css, emittedPaths(leaf, "web", model).map(cssName));
    for (const platform of ["Swift", "Kotlin"]) {
      const expected = emittedPaths(leaf, "native", model).map((parts) => `CosmosTokens.${camelName(parts)}`);
      check(platform, copy[platform.toLowerCase()].split("\n"), expected);
    }
  }
  // Brand overrides are flat even though the default TS export is nested.
  for (const brand of data.brands) {
    const prefix = `brands.${brand.id}.tokens.`;
    assert(api.TypeScript.has(`brands.${brand.id}.tokens`), `Missing brand ${brand.id}`);
    for (const key of api.TypeScript.keys()) {
      if (!key.startsWith(prefix)) continue;
      const name = key.slice(prefix.length);
      for (const platform of ["Swift", "Kotlin"]) {
        assert(api[platform].has(`brand.${name}`), `Missing ${platform} brand property ${name}`);
      }
    }
  }
}

export function verify(read = (file) => readFileSync(file, "utf8")) {
  const model = buildTokenModel(JSON.parse(read("tokens/tokens.json")));
  const data = JSON.parse(read("docs-site/data/tokens.json"));
  verifyCopies(data, model, outputs(read));
  // Both documents use root-relative example imports. Compile them separately so
  // a missing import in one cannot be supplied by the other.
  const count = checkExamples(read("README.md"), data.all.map((token) => token.copy.js))
    + checkExamples(read("docs/platform-usage.md"), [], "docs/platform-usage.md");
  console.log(`Checked ${count} TypeScript examples and ${data.all.length} tokens across CSS, TypeScript, Swift and Kotlin.`);
}
