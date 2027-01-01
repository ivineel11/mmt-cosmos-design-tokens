// Inspect the checked-in files, including historical versions. Never execute a
// PR's examples or a previous revision of a generated TypeScript module.
import ts from "typescript";
import { property } from "../lib/accessors.mjs";

export function webMembers(read, files = ["tokens", "brands"]) {
  const members = new Map();
  function visit(name, node) {
    if (ts.isAsExpression(node)) return visit(name, node.expression);
    if (ts.isObjectLiteralExpression(node)) {
      members.set(name, "object");
      for (const item of node.properties) {
        if (!ts.isPropertyAssignment(item)) throw new Error(`Unexpected property in ${name}`);
        visit(property(name, item.name.text), item.initializer);
      }
    } else {
      const type = ts.isArrayLiteralExpression(node) ? "array" : ts.isStringLiteral(node) ? "string" : "number";
      members.set(name, type);
    }
  }
  for (const file of files) {
    const path = `dist/web/${file}.ts`;
    const text = read(path);
    if (text == null) continue;
    const tree = ts.createSourceFile(path, text, ts.ScriptTarget.Latest);
    for (const statement of tree.statements) {
      if (ts.isExportAssignment(statement)) visit("tokens", statement.expression);
      if (ts.isVariableStatement(statement) && statement.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) {
        for (const declaration of statement.declarationList.declarations) visit(declaration.name.text, declaration.initializer);
      }
    }
  }
  return members;
}

// The templates infer native types from their initializers. Compare the
// constructors and units, so a transform changing dp to sp is visible too.
function nativeType(value) {
  if (value.startsWith('"')) return "String";
  if (/^-?[0-9.]+f?$/.test(value)) return value.endsWith("f") ? "Float" : value.includes(".") ? "Double" : "Int";
  return value.match(/\.(dp|sp)$/)?.[1] ?? value.match(/^\w+/)?.[0] ?? "token";
}

const cssVars = (block) => new Map([...block.matchAll(/^\s*(--[\w-]+)\s*:/gm)].map(([, key]) => [key, "variable"]));

// Releases predating the colour migration have no compatibility files.
// Keep these separate so aliases cannot satisfy checks for the main modules.
export function deprecatedOutputs(read) {
  const css = read("dist/web/deprecated.css") ?? "";
  const swift = read("dist/ios/CosmosDeprecated.swift") ?? "";
  const kotlin = read("dist/android/CosmosDeprecated.kt") ?? "";
  const Swift = new Map();
  const Kotlin = new Map();
  for (const [, modifier, key, type] of swift.matchAll(/^\s*(static )?var (\w+): (\w+) \{/gm)) {
    Swift.set(`${modifier ? "CosmosTokens" : "brand"}.${key}`, type);
  }
  for (const [, receiver, key, type] of kotlin.matchAll(/^val (CosmosTokens|CosmosBrand)\.(\w+): (\w+) get\(\)/gm)) {
    Kotlin.set(`${receiver === "CosmosTokens" ? "CosmosTokens" : "brand"}.${key}`, type);
  }
  return {
    CSS: cssVars(css.replace(/\/\*[\s\S]*?\*\//g, "")),
    TypeScript: webMembers(read, ["deprecated"]),
    Swift, Kotlin,
  };
}

export function outputs(read) {
  const css = read("dist/web/tokens.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const root = css.match(/:root\s*\{([^}]*)\}/)?.[1] ?? "";
  const styles = cssVars(root);
  for (const [, brand, block] of css.matchAll(/\[data-brand="([^"]+)"\]\s*\{([^}]*)\}/g)) {
    for (const key of cssVars(block).keys()) styles.set(`[data-brand="${brand}"] ${key}`, "variable");
  }
  const native = (dir, ext) => {
    const base = read(`dist/${dir}/CosmosTokens.${ext}`);
    const brand = read(`dist/${dir}/CosmosBrand.${ext}`);
    const names = new Map();
    for (const [, key, value] of base.matchAll(/^\s*(?:public static let|val) (\w+) = (.+)$/gm)) names.set(`CosmosTokens.${key}`, nativeType(value));
    for (const [, key, type] of brand.matchAll(/^(?: {4}public let| {2}val) (\w+): (\w+)/gm)) names.set(`brand.${key}`, type);
    for (const [, key] of brand.matchAll(/^\s*(?:public static let|val) (\w+) = CosmosBrand\(/gm)) names.set(`CosmosBrand.${key}`, "brand");
    return names;
  };
  return { CSS: styles, TypeScript: webMembers(read), Swift: native("ios", "swift"), Kotlin: native("android", "kt") };
}
