import type { BrandData, FlatToken, Platform } from "@/lib/types";
import compositeRefs from "@/data/cosmos/compositeRefs.json";
import { all } from "./catalog";
import { directory } from "./directory";
import { colourRoles } from "./roleOrder";

export const tiers = {
  semantic: "Semantic",
  primitives: "Primitive",
  component: "Component",
};
export type Tier = keyof typeof tiers;
export type Format = Platform | "figma";
export const platforms = {
  css: "CSS",
  figma: "Figma",
  js: "JavaScript",
  swift: "Swift",
  kotlin: "Kotlin",
};

const foundations: Record<string, string[]> = {
  Colours: ["color"],
  Typography: [
    "typeface",
    "weight",
    "headline",
    "title",
    "paragraph",
    "body",
    "label",
    "fontFamily",
    "fontWeight",
    "fontSize",
    "lineHeight",
  ],
  Spacing: ["space", "spacing"],
  Shape: ["radius", "stroke", "borderRadius", "borderWidth"],
  "Icon sizes": ["icon", "iconSize"],
  Opacity: ["opacity", "opacityScale"],
  Shadows: ["shadow", "shadowOffset", "shadowBlur"],
  Motion: [
    "duration",
    "easing",
    "spring",
    "durationScale",
    "easingCurve",
    "bounceScale",
  ],
};
const families = new Map(
  Object.entries(foundations).flatMap(([foundation, groups]) =>
    groups.map((group) => [group, foundation] as const),
  ),
);
const roles = new Map(
  colourRoles.flatMap((group) =>
    group.tokens.map((t) => [t.path, group.title] as const),
  ),
);

function title(raw: string) {
  const text = raw.replace(/([a-z])([A-Z])/g, "$1 $2").replaceAll("-", " ");
  return text[0].toUpperCase() + text.slice(1).toLowerCase();
}

function classify(t: FlatToken) {
  const [family, sub] = t.path.split(".");
  if (t.set === "component") {
    const category = directory[family]?.title ?? title(family);
    const group =
      t.type === "color"
        ? "Colours"
        : t.type === "boxShadow"
          ? "Shadows"
          : ["duration", "spring", "cubicBezier"].includes(t.type)
            ? "Motion"
            : t.type === "opacity"
              ? "Opacity"
              : "Dimensions";
    return { category, group };
  }
  const category = families.get(family) ?? title(family);
  const group =
    family === "color"
      ? t.set === "primitives"
        ? title(sub)
        : (roles.get(t.path) ?? "Expressive")
      : title(family);
  return { category, group };
}

// The short line helps distinguish neighbouring roles before opening the full guidance.
const notes: Record<string, string> = {
  "color.text-primary": "Headings, body copy and primary content",
  "color.text-secondary": "Descriptions, captions and supporting details",
  "color.text-tertiary": "Timestamps and low-emphasis metadata",
  "color.text-placeholder": "Prompts in empty fields",
  "color.text-disabled": "Labels in disabled controls",
  "color.text-link": "Inline links in body copy",
  "color.text-brand": "Brand labels on controls and selected tabs",
  "color.text-success": "Confirmations on light or tinted surfaces",
  "color.text-caution": "Advisories that let people continue",
  "color.text-warning": "Validation errors and destructive actions",
  "color.icon-warning": "Icons in errors and destructive confirmations",
  "color.bg-fill-brand": "Primary actions and selected controls",
  "input.supporting-error": "Error text below an invalid field",
  "body.small.regular": "Captions, helper text and error messages",
  "space.md": "Gap between form fields and padding in medium controls",
  "shadow.card": "Resting cards and tiles",
};

export function copyText(t: FlatToken, platform: Format) {
  return platform === "figma" ? t.path.replaceAll(".", "/") : t.copy[platform];
}

export function resolveToken(t: FlatToken, brand: BrandData) {
  const override = brand.tokens[t.set + ":" + t.path];
  return override ? { ...t, ...override } : t;
}

export function displayValue(t: FlatToken, full = false): string {
  const value = t.value;
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    if (t.type === "boxShadow")
      return full ? shadowValue(t) : value.length + " layers";
    return value.join(", ");
  }
  if (t.type === "spring")
    return value.duration + " · " + value.bounce + " bounce";
  return (
    (full ? value.fontFamily + " · " + value.fontWeight + " · " : "") +
    value.fontSize +
    " / " +
    value.lineHeight
  );
}

export function shadowValue(t: FlatToken) {
  return (t.value as Record<string, string>[])
    .map((layer) => [layer.x, layer.y, layer.blur, layer.color].join(" "))
    .join(", ");
}

const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/colours?\b/g, "color")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const order = new Map([...roles.keys()].map((path, i) => [path, i]));
const parts = new Map(
  Object.entries(compositeRefs).map(([name, refs]) => [
    name,
    refs.map(({ property, target, layer }) => ({
      label: (layer ? "Layer " + layer + " · " : "") + title(property),
      target,
    })),
  ]),
);
const entries = all
  .map((t) => {
    const { category, group } = classify(t);
    const usage =
      notes[t.path] ??
      t.description?.split(/\.\s| — |; /)[0].replace(/\.$/, "") ??
      group + " · " + category;
    const names = [
      t.path,
      copyText(t, "figma"),
      ...Object.values(t.names),
      ...Object.values(t.copy),
    ].map((name) => name.toLowerCase());
    const path = words(t.path).replace(/\bbg\b/g, "background");
    const purpose = path + " " + words(usage);
    return {
      t,
      category,
      group,
      usage,
      parts: parts.get(t.path) ?? [],
      names,
      path,
      purpose,
      terms:
        purpose +
        " " +
        words([category, group, t.path, t.description].join(" ")),
    };
  })
  .sort(
    (a, b) => (order.get(a.t.path) ?? 1000) - (order.get(b.t.path) ?? 1000),
  );

export function catalogue(brand: BrandData) {
  const rows = entries.map(({ t, ...info }) => {
    const item = resolveToken(t, brand);
    return {
      ...info,
      base: t,
      item,
      refs: item.reference
        ? [item.reference]
        : [...new Set(info.parts.map((part) => part.target))],
      value: displayValue(item, true).toLowerCase(),
    };
  });
  const byName = new Map(rows.map((row) => [row.item.path, row]));
  const usedBy = new Map<string, string[]>();
  for (const { item, refs } of rows) {
    for (const ref of refs) {
      const consumers = usedBy.get(ref) ?? [];
      consumers.push(item.path);
      usedBy.set(ref, consumers);
    }
  }
  return { rows, byName, usedBy };
}
export type Catalogue = ReturnType<typeof catalogue>;
export type Row = Catalogue["rows"][number];

// Match normal phrases in any order. An exact identifier always beats a role
// that mentions it, even when the identifier belongs to a different tier.
export function searchRows(rows: Row[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return rows;
  const terms = words(q)
    .split(" ")
    .filter((w) => w && !["a", "the", "for", "between", "in", "of"].includes(w))
    .map((w) => w.replace(/^(field|button|error|card|link)s$/, "$1"));
  function score(row: Row) {
    const { item, names, value } = row;
    if (names.includes(q)) return 100;
    const direct = names.some((n) => n.includes(q));
    const semantic = item.set === "semantic" ? 5 : 0;
    if (value === q) return 80 + semantic;
    if (direct) return 68 + semantic + (item.path.startsWith(q) ? 4 : 0);
    if (value.includes(q) || item.reference?.toLowerCase().includes(q))
      return 50 + semantic;
    if (
      !terms.length ||
      /[.#/]/.test(q) ||
      !terms.every((term) => row.terms.includes(term))
    )
      return 0;
    // A component and property named together (e.g. "button background")
    // outweigh an incidental mention in another token's guidance.
    return (
      10 +
      semantic +
      terms.filter((term) => row.purpose.includes(term)).length * 8 +
      (terms.every((term) => row.path.includes(term)) ? 12 : 0) +
      (item.path.startsWith("color.text-") && terms.includes("text") ? 6 : 0)
    );
  }
  return rows
    .map((row) => ({ row, rank: score(row) }))
    .filter((r) => r.rank)
    .sort((a, b) => b.rank - a.rank)
    .map((r) => r.row);
}

export function categories(rows: Row[], tier: Tier) {
  const counts = new Map<string, Map<string, number>>();
  for (const row of rows) {
    const groups = counts.get(row.category) ?? new Map<string, number>();
    groups.set(row.group, (groups.get(row.group) ?? 0) + 1);
    counts.set(row.category, groups);
  }
  const names =
    tier === "component"
      ? [...counts.keys()].sort()
      : Object.keys(foundations).filter((name) => counts.has(name));
  return names.map((name) => {
    const groups = [...counts.get(name)!];
    return { name, groups, count: groups.reduce((n, [, v]) => n + v, 0) };
  });
}
