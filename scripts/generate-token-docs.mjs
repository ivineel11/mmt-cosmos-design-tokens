import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { aliasTarget, buildTokenModel, isLeaf, isPlainObject } from "./lint/lib/tokens.mjs";
import { cssName, emittedPaths } from "./lint/rules/tokens.mjs";

export const INVENTORY = "docs/token-inventory.md";
export const MAPPINGS = "docs/token-mappings.md";

const code = (value) => "`" + value + "`";
const title = (text) => text[0].toUpperCase() + text.slice(1);

function table(headers, rows) {
  return [headers, headers.map(() => "---"), ...rows]
    .map((cells) => "| " + cells.join(" | ") + " |").join("\n");
}

export function counts(model) {
  const leavesIn = (node) => {
    let n = 0;
    const walk = (x) => {
      if (isLeaf(x)) n += 1;
      else if (isPlainObject(x)) Object.values(x).forEach(walk);
    };
    walk(node);
    return n;
  };
  const byTier = (tier) => model.inTier(tier).length;
  const typographyIn = (tier) => model.inTier(tier).filter((l) => l.type === "typography").length;
  const colors = (tier) => model.inTier(tier).filter((l) => l.type === "color").length;
  const palettes = Object.keys(model.source.primitives?.color ?? {}).filter((p) => p !== "alpha");
  return {
    leavesIn,
    byTier,
    typographyIn,
    colors,
    palettes,
    paletteSteps: palettes.reduce((n, p) => n + leavesIn(model.source.primitives.color[p]), 0),
    total: model.leaves.length,
    emittedWeb: model.leaves.reduce((n, l) => n + emittedPaths(l, "web", model).length, 0),
    emittedNative: model.leaves.reduce((n, l) => n + emittedPaths(l, "native", model).length, 0),
    gradients: model.leaves.filter((l) => typeof l.value === "string" && /linear-gradient\(/.test(l.value)).length,
  };
}

function totals(model) {
  const c = counts(model);
  const links = [
    "[Primitives](#primitive-tokens-" + c.byTier("primitives") + ")",
    "[Semantic roles](#semantic-tokens-" + c.byTier("semantic") + ")",
    "[Components](#component-tokens-" + c.byTier("component") + ")",
    "[Retired tokens](#retired-tokens)",
  ];
  const breakdown = (tier) => {
    const groups = Map.groupBy(model.inTier(tier), (leaf) =>
      leaf.type === "typography" && tier === "semantic" ? "typography" : leaf.path[0]);
    return Array.from(groups, ([group, leaves]) => {
      const label = tier === "component" ? code(group + "/*") : group === "color" ? "colors" : group;
      return leaves.length + " " + label;
    }).join(" + ");
  };
  return links.join(" · ") + "\n\n" + [
    "**Totals:** " + c.byTier("primitives") + " primitive tokens",
    c.byTier("semantic") + " semantic tokens (" + breakdown("semantic") + ")",
    c.byTier("component") + " component tokens (" + breakdown("component") + ")",
    "**" + c.emittedWeb + " values on web**",
    "**" + c.emittedNative + " on iOS and Android**",
    "**" + c.gradients + " gradients**",
  ].join(" · ");
}

function palettes(model) {
  const ramps = model.source.primitives.color;
  const families = Object.keys(ramps).filter((family) => family !== "alpha");
  const steps = [...new Set(families.flatMap((family) => Object.keys(ramps[family])))].sort((a, b) => a - b);
  return table(["Step", ...families.map(title)], steps.map((step) =>
    [code(step), ...families.map((family) => ramps[family][step]?.value ?? "—")]));
}

function typography(model) {
  const styles = model.inTier("semantic").filter((leaf) => leaf.type === "typography");
  const groups = Map.groupBy(styles, (leaf) => leaf.path.slice(0, 2).join("."));
  return table(["Category", "Size", "Font size", "Line height", "Weight variants"],
    Array.from(groups.values(), (variants) => {
      const [category, size] = variants[0].path;
      const { fontSize, lineHeight } = model.resolve(variants[0].id).value;
      return [category, size, fontSize, lineHeight, variants.map((leaf) => leaf.path[2]).join(", ")];
    }));
}

// Preserve handwritten role descriptions, Figma notes and links outside the marked blocks.
export function updateInventory(model, text) {
  for (const [name, render] of Object.entries({ totals, palettes, typography })) {
    const start = "<!-- generated:" + name + " -->";
    const end = "<!-- /generated:" + name + " -->";
    const before = text.indexOf(start);
    const after = text.indexOf(end);
    if (before < 0 || after < before || before !== text.lastIndexOf(start) || after !== text.lastIndexOf(end)) {
      throw new Error("Expected exactly one pair of inventory markers for " + name);
    }
    text = text.slice(0, before + start.length) + "\n\n" + render(model) + "\n\n" + text.slice(after);
  }
  return text;
}

export function renderMappings(model) {
  const sections = [
    "# Primitive → Semantic Mappings",
    "[Cosmos](../README.md) / [Documentation](../README.md#documentation)",
    "Generated from [tokens.json](../tokens/tokens.json) with `npm run docs:tokens`. Edit the source and regenerate this file.",
    "Values use MakeMyTrip defaults. See [brand overrides](design-decisions.md#14-brands-makemytrip-mybiz-and-goibibo) for myBiz and Goibibo and the [inventory](token-inventory.md) for usage guidance.",
  ];
  const groups = Map.groupBy(model.inTier("semantic"), (leaf) => {
    if (leaf.type === "typography") return "Typography";
    const [group, key] = leaf.path;
    if (group === "color" && key.startsWith("exp-")) return "Expressive color";
    if (group === "icon") return "Icon size";
    if (["duration", "easing", "spring"].includes(group)) return "Motion";
    return title(group);
  });
  sections.push(Array.from(groups.keys(), (group) =>
    "[" + group + "](#" + group.toLowerCase().replaceAll(" ", "-") + "-mappings)").join(" · "));

  for (const [group, leaves] of groups) {
    sections.push("## " + group + " mappings");
    if (group === "Shadow") {
      const props = ["x", "y", "blur", "color"];
      sections.push(table(["Semantic", "Layer", ...props], leaves.flatMap(({ id, value }) =>
        value.map((layer, i) => [code(id), i + 1, ...props.map((key) => code(aliasTarget(layer[key])))]))));
    } else if (group === "Space") {
      sections.push(table(["Semantic", "Primitive", "Value", "CSS variable"], leaves.map(({ id, value, path }) =>
        [code(id), code(aliasTarget(value)), model.resolve(id).value, code(cssName(path))])));
    } else if (group === "Typography") {
      sections.push("Family and weight follow the brand. Sizes and line heights are shared.");
      sections.push(table(["Semantic", "Family", "Weight", "Font size", "Line height"], leaves.map(({ id, value }) => {
        const { fontSize, lineHeight } = model.resolve(id).value;
        return [code(id), code(aliasTarget(value.fontFamily)), code(aliasTarget(value.fontWeight)), fontSize, lineHeight];
      })));
    } else {
      sections.push(table(["Semantic", "Primitive", "Value"], leaves.map(({ id, value, type }) => {
        const resolved = model.resolve(id).value;
        if (type === "spring") {
          return [code(id), code(aliasTarget(value.duration)) + " + " + code(aliasTarget(value.bounce)),
            resolved.duration + ", bounce " + resolved.bounce];
        }
        return [code(id), code(aliasTarget(value)), Array.isArray(resolved) ? resolved.join(", ") : resolved];
      })));
    }
  }
  return sections.join("\n\n") + "\n";
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const model = buildTokenModel(JSON.parse(readFileSync("tokens/tokens.json", "utf8")));
  const inventory = updateInventory(model, readFileSync(INVENTORY, "utf8"));
  const mappings = renderMappings(model);
  writeFileSync(INVENTORY, inventory);
  writeFileSync(MAPPINGS, mappings);
}
