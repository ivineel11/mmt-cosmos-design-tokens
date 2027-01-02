import { isDeepStrictEqual as same } from "node:util";
import { brandsOf, tokensForBrand } from "../lib/brands.mjs";
import { backgroundFor, contrast, formatRatio, HEX } from "../lib/color.mjs";
import { buildTokenModel, referencesIn } from "../lint/lib/tokens.mjs";
import { checkContrast } from "../lint/rules/tokens.mjs";
import { deprecatedOutputs, outputs } from "./outputs.mjs";

const union = (a, b) => new Set([...a.keys(), ...b.keys()]);
const display = (v) => v === undefined ? "—" : typeof v === "string" ? v : JSON.stringify(v);

function pairs(model, brand) {
  const checked = new Map(checkContrast(model, brand.set ? brand : null)
    .map((p) => [`${p.foreground} on ${p.background}`, p]));
  // The docs also show plain text on the default or inverse canvas.
  const colors = model.source.semantic.color ?? {};
  for (const key of Object.keys(colors)) {
    if (!key.startsWith("text-") || key.startsWith("text-on-")) continue;
    const foreground = `color.${key}`;
    const background = `color.${backgroundFor(key, colors)}`;
    const pair = `${foreground} on ${background}`;
    if (checked.has(pair)) continue; // Keep the lint floor for inline links.
    const fg = model.resolve(foreground).value;
    const bg = model.resolve(background).value;
    if (HEX.test(fg) && HEX.test(bg)) checked.set(pair, { foreground, background, fg, bg, ratio: contrast(fg, bg) });
  }
  return checked;
}

function snapshot(source) {
  return new Map(brandsOf(source).map((brand) => {
    const model = buildTokenModel(tokensForBrand(source, brand.set));
    return [brand.id, { name: brand.name, model, pairs: pairs(model, brand) }];
  }));
}

const ratio = (p) => p ? `${formatRatio(p.ratio)}${p.ratio < p.floor ? " (below floor)" : ""}` : "—";
const refs = (leaf) => leaf ? referencesIn(leaf.value).join(", ") || "literal" : "—";

export function compare(before, after, usage = {}) {
  const oldBrands = snapshot(before);
  const newBrands = snapshot(after);
  const result = {
    added: new Set(), removed: new Set(), modified: new Set(), inherited: new Set(),
    components: new Set(), brands: new Set(), values: [], aliases: [], contrast: [], breaking: [], notes: [],
  };
  const a = buildTokenModel(before);
  const b = buildTokenModel(after);
  for (const id of union(a.byId, b.byId)) {
    const old = a.byId.get(id);
    const next = b.byId.get(id);
    if (!old) result.added.add(id);
    else if (!next) {
      result.removed.add(id);
      result.breaking.push(["Source", id, "Removed", "Replace references before updating. Rebind or retire the Figma variable."]);
    } else {
      if (old.type !== next.type) result.breaking.push(["Source", id, `${old.type} → ${next.type}`, "Update consumer types and Figma bindings."]);
      if (old.tier !== next.tier || !same(old.node, next.node)) result.modified.add(id);
      if (old.description !== next.description) result.notes.push([id, "Description changed"]);
      if (old.tier !== next.tier) result.notes.push([id, `${old.tier} → ${next.tier}`]);
    }
  }

  for (const key of union(oldBrands, newBrands)) {
    const old = oldBrands.get(key);
    const next = newBrands.get(key);
    const name = next?.name ?? old.name;
    if (!old || !next || old.name !== next.name) {
      result.notes.push([`Brand ${key}`, `${display(old?.name)} → ${display(next?.name)}`]);
      result.brands.add(name);
      if (!next) result.breaking.push(["Brand", key, "Removed", "Choose another brand before updating."]);
    }
    const left = old?.model.byId ?? new Map();
    const right = next?.model.byId ?? new Map();
    for (const id of union(left, right)) {
      const prev = left.get(id);
      const curr = right.get(id);
      const from = prev && old.model.resolve(id);
      const to = curr && next.model.resolve(id);
      if (from?.error || to?.error) throw new Error(`${name} ${id}: ${from?.error ?? to.error}`);
      const changed = !same(prev?.value, curr?.value) || prev?.type !== curr?.type;
      if (!changed && same(from, to)) continue;
      const leaf = curr ?? prev;
      if (leaf.tier === "component") result.components.add(leaf.path[0]);
      for (const component of usage[id] ?? []) result.components.add(component);
      result.brands.add(name);
      if (prev && curr && changed) result.modified.add(id);
      if (!changed) result.inherited.add(id);
      if (refs(prev) !== refs(curr)) result.aliases.push([name, id, refs(prev), refs(curr)]);
      if (!same(from, to)) result.values.push([name, id, display(from?.value), display(to?.value), refs(leaf)]);
    }
    for (const pair of union(old?.pairs ?? [], next?.pairs ?? [])) {
      const prev = old?.pairs.get(pair);
      const curr = next?.pairs.get(pair);
      if (!same(prev, curr)) result.contrast.push([name, pair, ratio(prev), ratio(curr), curr?.floor ? `${curr.floor}:1` : "—"]);
    }
  }
  for (const id of result.modified) result.inherited.delete(id);
  return result;
}

function compareMembers(left, right) {
  const breaking = [];
  for (const [platform, names] of Object.entries(left)) {
    for (const [name, type] of names) {
      const next = right[platform].get(name);
      if (next === type) continue;
      const change = next ? `${type} → ${next}` : "Removed";
      const fallback = name.startsWith("brand.") && right[platform].has(name.replace("brand.", "CosmosTokens."));
      breaking.push([platform, name, change, fallback ? `Read ${name.replace("brand.", "CosmosTokens.")} directly.` :
        "Update imports and usages to the replacement in the PR migration notes."]);
    }
  }
  return breaking;
}

export function compareOutputs(before, after) {
  const breaking = [
    ...compareMembers(outputs(before), outputs(after)),
    ...compareMembers(deprecatedOutputs(before), deprecatedOutputs(after)),
  ];
  const constructors = (read) => [...read("dist/android/CosmosBrand.kt").matchAll(/data class (\w+)\(([^)]*)\)/g)]
    .map(([, name, body]) => [name, body.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s/g, "")]);
  if (!same(constructors(before), constructors(after))) {
    breaking.push(["Kotlin", "CosmosBrand(…) and copy(…)", "Parameters changed", "Use a built-in brand or update named arguments. See docs/platform-usage.md#brands."]);
  }
  return breaking;
}
