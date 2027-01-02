/**
 * Reads tokens/tokens.json, resolves every {reference}, and emits the shape the
 * docs site renders. Also copies dist/web/tokens.css so the site is styled with
 * the tokens it documents.
 *
 * Platform names mirror the Style Dictionary transforms in build-tokens.mjs and
 * are validated against dist/ output — a mismatch means the naming rules here
 * have drifted from the build.
 *
 * `--check` runs the same validation without writing anything and exits non-zero
 * on drift; the repository linter uses it.
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { backgroundFor } from "../../scripts/lib/color.mjs";
import { contrastRatio } from "./contrast.mjs";
import { jsAccessor, normalizeSegment } from "../../scripts/lib/accessors.mjs";
import { brandsOf, tokensForBrand } from "../../scripts/lib/brands.mjs";
import examples from "../app/cosmos/tokens-hero/examples.json" with { type: "json" };

const CHECK = process.argv.includes("--check");
const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..");
const outDir = join(here, "..", "data");

const source = JSON.parse(readFileSync(join(repoRoot, "tokens", "tokens.json"), "utf8"));

/** The base sets in order. Brand sets (brands/*) hold another brand's overrides, so the
 * docs data is the default brand, and `data.brands` lists what each brand changes. */
const baseSets = (source.$metadata?.tokenSetOrder ?? ["primitives", "semantic", "component"]).filter(
  (set) => !set.startsWith("brands/"),
);

/** The token sets are hoisted to the root so cross-set references resolve. `hoist` swaps
 * the root to another brand's file while that brand is measured. */
let root = {};
function hoist(file) {
  root = {};
  for (const setName of baseSets) {
    for (const [group, value] of Object.entries(file[setName])) {
      root[group] = { ...(root[group] ?? {}), ...value };
    }
  }
}
hoist(source);

const isToken = (node) => node && typeof node === "object" && "value" in node;
const REFERENCE = /^\{([^}]+)\}$/;

function lookup(path) {
  return path.split(".").reduce((node, key) => (node == null ? node : node[key]), root);
}

function resolve(value, trail = []) {
  if (typeof value === "string") {
    const match = value.match(REFERENCE);
    if (!match) return value;
    const path = match[1];
    if (trail.includes(path)) throw new Error(`Circular reference: ${[...trail, path].join(" → ")}`);
    const target = lookup(path);
    if (!isToken(target)) throw new Error(`Unresolved reference {${path}}`);
    return resolve(target.value, [...trail, path]);
  }
  if (Array.isArray(value)) return value.map((item) => resolve(item, trail));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolve(v, trail)]));
  }
  return value;
}

const referenceOf = (value) =>
  typeof value === "string" && REFERENCE.test(value) ? value.slice(1, -1) : null;

// ---------------------------------------------------------------- naming ----

const kebab = (segment) =>
  normalizeSegment(segment)
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase();

function camel(parts) {
  const words = parts.flatMap((part) => normalizeSegment(part).split("-"));
  return words
    .map((word, index) => {
      if (index === 0) return word;
      // Leading digits can't be capitalized, so `2xs` stays lowercase.
      return /^[a-z]/.test(word) ? word[0].toUpperCase() + word.slice(1) : word;
    })
    .join("");
}

const cssVar = (parts) => `--${parts.map(kebab).join("-")}`;

function names(parts) {
  const flat = camel(parts);
  return {
    css: cssVar(parts),
    js: jsAccessor(parts),
    swift: `CosmosTokens.${flat}`,
    kotlin: `CosmosTokens.${flat}`,
  };
}

// ----------------------------------------------------------------- build ----

function makeToken(parts, raw) {
  const platformNames = names(parts);
  const value = resolve(raw.value);
  return {
    path: parts.join("."),
    key: parts[parts.length - 1],
    // Font weights resolve to numbers; the docs treat every scalar as a string.
    value: typeof value === "number" ? String(value) : value,
    type: raw.type,
    reference: referenceOf(raw.value),
    names: platformNames,
    copy: { ...platformNames, css: `var(${platformNames.css})` },
  };
}

const collect = (group, prefix = [group]) =>
  Object.entries(source.primitives[group] ?? {}).map(([key, raw]) =>
    makeToken([...prefix, key], raw),
  );

// Primitive palettes: color.{palette}.{step}
const palettes = Object.entries(source.primitives.color).map(([palette, steps]) => ({
  name: palette,
  steps: Object.entries(steps).map(([step, raw]) => makeToken(["color", palette, step], raw)),
}));

// Semantic colors split into role groups; `exp-*` aliases are their own section.
const SEMANTIC_ROLES = [
  {
    id: "canvas",
    title: "Canvas",
    description: "Page canvases: white (canvas) and grey (canvas-secondary).",
    match: (k) => k.startsWith("canvas"),
  },
  {
    id: "surface",
    title: "Surface",
    description: "Containers that hold content: sections, cards, sheets, menus, list groups, banners, tooltips and snackbars.",
    match: (k) => k.startsWith("surface"),
  },
  {
    id: "control",
    title: "Control",
    description: "The body of an element itself: controls such as buttons, checkboxes, chips and inputs, and marks such as badges, status dots and icon wells. Solid, subtle and subtlest controls carry their own text tokens.",
    match: (k) => k.startsWith("control"),
  },
  {
    id: "text",
    title: "Text",
    description: "Foreground text. The text-on-* variants are contrast-safe partners for the control they name.",
    match: (k) => k.startsWith("text-"),
  },
  {
    id: "border",
    title: "Border",
    description: "Strokes, dividers, and focus rings.",
    match: (k) => k.startsWith("border"),
  },
  {
    id: "icon",
    title: "Icon",
    description: "Icon fills, kept separate from text so icon weight can be tuned independently.",
    match: (k) => k.startsWith("icon"),
  },
];

const semanticColorEntries = Object.entries(source.semantic.color);
const expressiveEntries = semanticColorEntries.filter(([key]) => key.startsWith("exp-"));
const roleEntries = semanticColorEntries.filter(([key]) => !key.startsWith("exp-"));

const semanticColorGroups = SEMANTIC_ROLES.map((role) => ({
  id: role.id,
  title: role.title,
  description: role.description,
  tokens: roleEntries
    .filter(([key]) => role.match(key))
    .map(([key, raw]) => makeToken(["color", key], raw)),
}));

const assignedPaths = new Set(semanticColorGroups.flatMap((g) => g.tokens.map((t) => t.path)));
const unassigned = roleEntries.filter(([key]) => !assignedPaths.has(`color.${key}`));
if (unassigned.length > 0) {
  semanticColorGroups.push({
    id: "other",
    title: "Other",
    description: "Semantic colors that do not match a known role prefix.",
    tokens: unassigned.map(([key, raw]) => makeToken(["color", key], raw)),
  });
}

// exp-{hue}-{step} regrouped into palettes
const expressive = [];
for (const [key, raw] of expressiveEntries) {
  const [, hue] = key.match(/^exp-([a-z]+)-(\d+)$/) ?? [];
  if (!hue) continue;
  let palette = expressive.find((p) => p.name === `exp-${hue}`);
  if (!palette) {
    palette = { name: `exp-${hue}`, steps: [] };
    expressive.push(palette);
  }
  palette.steps.push(makeToken(["color", key], raw));
}

// Typography composites: {group}.{size}.{weight}
const TYPE_GROUPS = [
  { id: "headline", title: "Headline", description: "Highest content hierarchy — page and section titles that establish structure." },
  { id: "title", title: "Title", description: "Cards, panels, modules, and list headers. Names a contained block rather than the page." },
  { id: "paragraph", title: "Paragraph", description: "Text the user reads in full — descriptions, reviews, policies and fine print. Looser leading than body for blocks of three or more lines." },
  { id: "body", title: "Body", description: "Short copy inside components — list rows, cards, snackbars, inputs and helper text. Shares metrics with label, even when it wraps." },
  { id: "label", title: "Label", description: "UI chrome for controls and short identifiers, optimized for scanning over reading." },
];

const typography = TYPE_GROUPS.map((group) => ({
  ...group,
  sizes: Object.entries(source.semantic[group.id]).map(([size, weights]) => {
    const variants = Object.entries(weights).map(([weight, raw]) => {
      const parts = [group.id, size, weight];
      const resolved = resolve(raw.value);
      return {
        path: parts.join("."),
        weightKey: weight,
        value: resolved,
        references: Object.fromEntries(
          Object.entries(raw.value).map(([property, ref]) => [property, referenceOf(ref)]),
        ),
        // Composites expand into one CSS variable per property.
        names: {
          css: `${cssVar(parts)}-*`,
          js: jsAccessor(parts),
          swift: `CosmosTokens.${camel(parts)}*`,
          kotlin: `CosmosTokens.${camel(parts)}*`,
        },
        copy: {
          css: ["font-family", "font-weight", "font-size", "line-height"]
            .map((property) => `${property}: var(${cssVar(parts)}-${property});`)
            .join("\n"),
          js: jsAccessor(parts),
          swift: ["FontFamily", "FontWeight", "FontSize", "LineHeight"]
            .map((property) => `CosmosTokens.${camel(parts)}${property}`)
            .join("\n"),
          kotlin: ["FontFamily", "FontWeight", "FontSize", "LineHeight"]
            .map((property) => `CosmosTokens.${camel(parts)}${property}`)
            .join("\n"),
        },
      };
    });
    return {
      size,
      fontSize: variants[0].value.fontSize,
      lineHeight: variants[0].value.lineHeight,
      variants,
    };
  }),
}));

const semanticScale = (group) =>
  Object.entries(source.semantic[group]).map(([key, raw]) => makeToken([group, key], raw));

const data = {
  meta: {
    source: "tokens/tokens.json",
  },
  primitives: {
    palettes,
    fontFamily: collect("fontFamily"),
    fontWeight: collect("fontWeight"),
    fontSize: collect("fontSize"),
    lineHeight: collect("lineHeight"),
    spacing: collect("spacing"),
    borderRadius: collect("borderRadius"),
    iconSize: collect("iconSize"),
  },
  semantic: {
    colorGroups: semanticColorGroups,
    expressive,
    typography,
    space: semanticScale("space"),
    radius: semanticScale("radius"),
    icon: semanticScale("icon"),
  },
};

// Every token in every set, flat, for consumers that list tokens rather than render
// specimens (the Storybook token tables). Composites keep their resolved object.
const COMPOSITE_PROPERTIES = ["font-family", "font-weight", "font-size", "line-height"];
const flatten = (set, node, prefix = []) =>
  Object.entries(node).flatMap(([key, raw]) => {
    const parts = [...prefix, key];
    if (!isToken(raw)) return flatten(set, raw, parts);
    const token = { set, ...makeToken(parts, raw), description: raw.description ?? null };
    // Swift and Kotlin expand composites into one member per property (typography) or
    // per layer and property (shadows), so there is no single native symbol to name.
    const native = (members) => {
      const list = members.map((member) => `CosmosTokens.${camel(parts)}${member}`).join("\n");
      token.names = { ...token.names, swift: `CosmosTokens.${camel(parts)}*`, kotlin: `CosmosTokens.${camel(parts)}*` };
      token.copy = { ...token.copy, swift: list, kotlin: list };
    };
    if (raw.type === "typography") {
      token.names = { ...token.names, css: `${cssVar(parts)}-*` };
      token.copy = {
        ...token.copy,
        css: COMPOSITE_PROPERTIES.map((p) => `${p}: var(${cssVar(parts)}-${p});`).join("\n"),
      };
      native(["FontFamily", "FontWeight", "FontSize", "LineHeight"]);
    }
    // Resolved, so a component shadow that aliases a semantic one expands too.
    if (raw.type === "boxShadow" && Array.isArray(token.value)) {
      native(token.value.flatMap((_, i) => ["OffsetX", "OffsetY", "Blur", "Color"].map((p) => `${i + 1}${p}`)));
    }
    return [token];
  });

const flattenAll = (file) => baseSets.flatMap((set) => flatten(set, file[set]));
data.all = flattenAll(source);

const contrastPairsOf = (file) => {
  const colorValue = (key) => resolve(file.semantic.color[key]?.value);
  return roleEntries
    .filter(([key]) => key.startsWith("text-"))
    .map(([key]) => {
      const backgroundKey = backgroundFor(key, file.semantic.color);
      const foreground = colorValue(key);
      const background = colorValue(backgroundKey);
      if (!foreground || !background) return null;
      const ratio = contrastRatio(foreground, background);
      return {
        text: { path: `color.${key}`, value: foreground },
        background: { path: `color.${backgroundKey}`, value: background },
        ratio,
        aa: ratio >= 4.5,
        aaLarge: ratio >= 3,
        aaa: ratio >= 7,
      };
    })
    .filter(Boolean);
};
data.contrastPairs = contrastPairsOf(source);

// Brands: everything above is the default brand. For every brand, the tokens whose value
// or alias differs from the default, keyed `set:path`, and its contrast pairs, so Storybook
// can follow its Brand toolbar.
const sameJson = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const defaults = new Map(data.all.map((token) => [`${token.set}:${token.path}`, token]));
data.brands = brandsOf(source).map((brand) => {
  if (!brand.set) return { id: brand.id, name: brand.name, tokens: {}, contrastPairs: data.contrastPairs };
  const file = tokensForBrand(source, brand.set);
  hoist(file);
  const tokens = {};
  for (const token of flattenAll(file)) {
    const key = `${token.set}:${token.path}`;
    const base = defaults.get(key);
    if (!sameJson(base.value, token.value) || base.reference !== token.reference) {
      tokens[key] = { value: token.value, reference: token.reference };
    }
  }
  const contrastPairs = contrastPairsOf(file);
  hoist(source);
  return { id: brand.id, name: brand.name, tokens, contrastPairs };
});

// Attach the ratio to text tokens so it can be shown inline on the swatch.
const ratioByPath = new Map(data.contrastPairs.map((pair) => [pair.text.path, pair]));
for (const group of data.semantic.colorGroups) {
  for (const token of group.tokens) {
    const pair = ratioByPath.get(token.path);
    if (pair) token.contrast = { ratio: pair.ratio, against: pair.background.path, aa: pair.aa, aaa: pair.aaa };
  }
}

const countTokens = (nodes) => nodes.reduce((total, node) => total + node.steps.length, 0);
data.meta.stats = [
  { label: "Palettes", value: palettes.length },
  { label: "Swatches", value: countTokens(palettes) },
  { label: "Semantics", value: semanticColorGroups.reduce((n, g) => n + g.tokens.length, 0) },
  { label: "Expressive", value: countTokens(expressive) },
  { label: "Type styles", value: typography.reduce((n, g) => n + g.sizes.length * 3, 0) },
  { label: "Spacing steps", value: data.primitives.spacing.length },
];

// ------------------------------------------------------------- validation ---

const cssPath = join(repoRoot, "dist", "web", "tokens.css");
if (existsSync(cssPath)) {
  const css = readFileSync(cssPath, "utf8");
  const declared = new Set([...css.matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1]));
  const expected = new Set();
  const walk = (node) => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node !== "object") return;
    if (typeof node.names?.css === "string") {
      if (node.names.css.endsWith("-*")) {
        const base = node.names.css.slice(0, -2);
        for (const property of ["font-family", "font-weight", "font-size", "line-height"]) {
          expected.add(`${base}-${property}`);
        }
      } else {
        expected.add(node.names.css);
      }
    }
    Object.values(node).forEach(walk);
  };
  walk(data);
  const missing = [...expected].filter((name) => !declared.has(name));
  if (missing.length > 0) {
    console.warn(
      `⚠ ${missing.length} generated CSS names are absent from dist/web/tokens.css (naming rules may have drifted):\n  ${missing.slice(0, 10).join("\n  ")}`,
    );
    if (CHECK) process.exitCode = 1;
  }
  if (!CHECK) {
    mkdirSync(join(here, "..", "app"), { recursive: true });
    writeFileSync(join(here, "..", "app", "tokens.css"), css);
  }
} else {
  console.warn("⚠ dist/web/tokens.css not found — run `npm run build:tokens` in the repo root.");
  if (CHECK) process.exitCode = 1;
}

if (CHECK) process.exit();

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "tokens.json"), `${JSON.stringify(data, null, 2)}\n`);

// The covers only show swatches and measurements. Each guide loads its own
// slice of the full reference above.
const guideDir = join(outDir, "cosmos");
mkdirSync(guideDir, { recursive: true });
function writeGuide(name, value) {
  writeFileSync(join(guideDir, name + ".json"), JSON.stringify(value) + "\n");
}

writeGuide("cover", {
  brands: data.brands.map(({ name }) => name),
  tokens: data.all
    .filter((t) => (t.type === "color" && t.set === "primitives") ||
      t.type === "sizing" || t.type === "borderRadius")
    .map(({ path, key, value }) => ({ path, key, value })),
});
writeGuide("brands", data.brands);

// Storybook shares the flat catalog, brand overrides and role groups. Its
// palette and type specimens only need CSS names and display values.
writeGuide("storybook", {
  palettes: palettes.map(({ name, steps }) => ({
    name,
    steps: steps.map(({ path, key, value, names }) => ({ path, key, value, names: { css: names.css } })),
  })),
  typography: typography.map(({ sizes, ...group }) => ({
    ...group,
    sizes: sizes.map(({ variants, ...size }) => ({
      ...size,
      variants: variants.map(({ path, weightKey, names, value }) => ({
        path, weightKey, names: { css: names.css }, value: { fontWeight: value.fontWeight },
      })),
    })),
  })),
});

// Preserve source order when search or the explorer combines the slices.
const byKind = { colours: [], typography: [], other: [] };
const typeKinds = new Set(["typography", "fontFamilies", "fontWeights", "fontSizes", "lineHeights"]);
data.all.forEach(({ names, copy, ...token }, order) => {
  const kind = token.type === "color" ? "colours" : typeKinds.has(token.type) ? "typography" : "other";
  // tokenSlice.ts restores the common case. Keep custom snippets (including
  // typography and layered shadows) and any distinct Kotlin name verbatim.
  const { kotlin, ...shared } = names;
  const standardCopy = copy.css === `var(${names.css})` && copy.js === names.js &&
    copy.swift === names.swift && copy.kotlin === kotlin;
  byKind[kind].push({
    ...token, order,
    names: kotlin === names.swift ? shared : names,
    copy: standardCopy ? undefined : copy,
  });
});
for (const [kind, tokens] of Object.entries(byKind)) writeGuide(kind, tokens);

// Preserve each property of a composite. The component can point at a
// semantic shadow, which in turn uses several offsets, blurs and colours.
const compositeRefs = {};
for (const { path, type, reference } of data.all) {
  if (reference || !["typography", "boxShadow", "spring"].includes(type)) continue;
  const raw = lookup(path).value;
  const layers = Array.isArray(raw) ? raw : [raw];
  compositeRefs[path] = layers.flatMap((layer, index) =>
    Object.entries(layer).flatMap(([property, value]) => {
      const target = referenceOf(value);
      return target ? [{ property, target, layer: Array.isArray(raw) ? index + 1 : null }] : [];
    }),
  );
}
writeGuide("compositeRefs", compositeRefs);

// Map the CSS variables actually read by web components back to source tokens.
// The four properties of a typography style all count as one use. Keep these
// separate from aliases so a matching resolved value never creates a link.
const cssTokens = new Map();
for (const token of data.all) {
  for (const [, name] of token.copy.css.matchAll(/var\((--[\w-]+)/g)) {
    cssTokens.set(name, token.path);
  }
}
const componentDir = join(repoRoot, "storybook", "src", "components");
const componentUsage = new Map();
function recordUsage(file, consumers) {
  const code = readFileSync(file, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
  // JS also passes literal variable names to getPropertyValue and its helpers.
  for (const [, name] of code.matchAll(/(?:var\(\s*|["'])(--[\w-]+)(?=[\s,)"'])/g)) {
    const path = cssTokens.get(name);
    if (!path) continue;
    if (!componentUsage.has(path)) componentUsage.set(path, new Set());
    for (const component of consumers(path)) componentUsage.get(path).add(component);
  }
}

// Choice is private. Attribute its tokens to the public controls, including
// the bare small and medium indicators used in List selection rows.
recordUsage(join(componentDir, "Choice.module.css"), path => {
  const [kind, key] = path.split(".");
  if (kind !== "checkbox" && kind !== "radio") return ["checkbox", "radio"];
  // List supplies its own text, focus colour, hit area and state opacities.
  const inList = !/^(label|description|gap|focus-ring$|min-touch-target|state-layer-opacity)|error|-lg$/.test(key);
  return inList ? [kind, "list"] : [kind];
});
for (const folder of readdirSync(componentDir, { withFileTypes: true })) {
  if (!folder.isDirectory()) continue;
  const dir = join(componentDir, folder.name);
  for (const file of readdirSync(dir)) {
    // Only scan implementations. Skip stories, state layer comparisons and Figma bindings.
    const match = /^([A-Z][\w]*)(?:\.module\.css|\.tsx)$/.exec(file);
    if (!match || match[1].endsWith("StateLayers")) continue;
    const component = match[1] === "Tabs" ? "tab" : kebab(match[1]);
    // Both orientations use the image class from Chip.module.css.
    recordUsage(join(dir, file), path =>
      component === "chip" && path.startsWith("chip.image-radius") ? ["chip", "chip-vertical"] : [component],
    );
  }
}
writeGuide("componentUsage", Object.fromEntries(
  Array.from(componentUsage, ([path, components]) => [path, [...components].sort()]),
));

const paths = (tokens) => tokens.map(({ path, key }) => ({ path, key }));
writeGuide("colourGroups", {
  palettes: palettes.map(({ name, steps }) => ({ name, steps: paths(steps) })),
  expressive: paths(expressive.flatMap(({ steps }) => steps)),
  roles: semanticColorGroups.map(({ tokens, ...group }) => ({ ...group, tokens: paths(tokens) })),
});
writeGuide("typeGroups", typography.map(({ id, title, sizes }) => ({
  id, title,
  sizes: sizes.map(({ size, variants }) => ({
    size, variants: variants.map(({ path, weightKey }) => ({ path, weightKey })),
  })),
})));

// The Tokens chapter and its two reels share one set of examples. Include
// their alias chains for each brand. The cover already has the palette ramps.
const guidePaths = new Set([
  ...Object.values(examples.guide),
  ...examples.scenes.flat(),
  ...examples.journey.flat(),
]);
const byPath = new Map(data.all.map((token) => [token.path, token]));
// Set iteration also visits newly added references, once per path.
for (const path of guidePaths) {
  const token = byPath.get(path);
  if (!token) throw new Error("Unknown Tokens guide example: " + path);
  if (token.reference) guidePaths.add(token.reference);
  for (const brand of data.brands) {
    const reference = brand.tokens[token.set + ":" + path]?.reference;
    if (reference) guidePaths.add(reference);
  }
}
writeGuide("guideTokens", data.all.filter((token) => guidePaths.has(token.path))
  .map(({ path, value, reference, copy }) => ({ path, value, reference, copy })));

console.log(`✓ Generated data/tokens.json — ${data.all.length} tokens documented.`);
