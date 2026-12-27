import { aliasTarget, buildTokenModel, leafValue } from "../lint/lib/tokens.mjs";
import { brandsOf, overridesIn } from "../lib/brands.mjs";

const path = id => id.replaceAll(".", "/");
const round = value => Math.round(value * 1e6) / 1e6;
const hex = channel => Math.round(channel * 255).toString(16).padStart(2, "0");

// Figma binds exact face names to avoid resolving Lato Heavy as ExtraBold.
const fontFaces = { 400: "Regular", 600: "SemiBold", 700: "Bold", 800: "Heavy" };

// Figma needs separate paint and opacity bindings where CSS composes a layer.
// Only these exact private aliases may supplement the exported component keys.
const localPaints = new Map();
function paint(groups, property, role) {
  for (const group of groups.split(" ")) localPaints.set(group + "/" + property, role);
}
paint("button chip tab snackbar tooltip switch input slider checkbox radio", "state-layer-opacity-hover", "opacity/state-layer-hover");
paint("tab snackbar tooltip segmented-control switch input slider checkbox radio", "state-layer-opacity-pressed", "opacity/state-layer-pressed");
paint("slider", "state-layer-opacity-dragged", "opacity/state-layer-dragged");
paint("checkbox", "state-layer-opacity-focus", "opacity/state-layer-focus");
paint("button chip tab snackbar tooltip segmented-control input", "state-layer-label", "color/text-primary");
paint("button chip tab snackbar tooltip segmented-control switch", "state-layer-icon", "color/icon-primary");
paint("checkbox radio", "state-layer-glyph", "color/icon-primary");
paint("button chip segmented-control", "state-layer-border", "color/border-inverse");
paint("button", "state-layer-primary", "color/control-inverse");
paint("tab", "state-layer-indicator", "color/control-inverse");
paint("segmented-control", "state-layer-brand", "color/control-inverse");
paint("switch slider", "state-layer-track", "color/control-inverse");
paint("slider", "state-layer-halo", "color/control-brand");
paint("checkbox", "state-layer-selected", "color/control-brand");
paint("checkbox", "state-layer-unselected", "color/border-strong");
paint("checkbox", "state-layer-error", "color/border-danger-strong");
paint("radio", "focus-ring", "color/border-focus");
paint("radio", "focus-ring-error", "color/border-danger-strong");
paint("radio", "focus-ring-width", "stroke/focus");

function literal(value, type) {
  if (type === "fontWeights") return fontFaces[value] ?? value;
  if (type === "color") return value.toLowerCase() + (value.length === 7 ? "ff" : "");
  if (type === "opacity") return round(Number(value) * 100);
  if (type === "cubicBezier") return "cubic-bezier(" + value.join(",") + ")";
  if (type === "fontFamilies") return value;
  return round(Number(String(value).replace(/(px|ms)$/, "")));
}

function figmaValue(value, variableName) {
  if (value?.type === "VARIABLE_ALIAS") return "→ " + variableName(value.id);
  if (typeof value === "number") return round(value);
  if (typeof value === "string" && value.startsWith("cubic-bezier(")) return value.replaceAll(" ", "");
  if (value?.r !== undefined) return "#" + [value.r, value.g, value.b, value.a ?? 1].map(hex).join("");
  return value;
}

export function compareVariables(source, retired, { variableCollections, variables }) {
  const errors = [];
  const notes = [];
  const brands = brandsOf(source);
  const base = brands.find(b => !b.set).name;
  const tiers = { primitives: "primitives", semantic: base, component: "component" };
  const collections = Object.values(variableCollections).filter(c => !c.remote && !c.deletedButReferenced);
  const byName = new Map(collections.map(c => [c.name, c]));
  const model = buildTokenModel(source);
  const expected = new Map();
  const actual = new Map();
  const variableName = id => {
    const v = variables[id];
    return v ? variableCollections[v.variableCollectionId]?.name + "/" + v.name : "unknown " + id;
  };
  function add(name, value, type) {
    const target = aliasTarget(value);
    expected.set(name, target
      ? "→ " + tiers[model.byId.get(target).tier] + "/" + path(target)
      : literal(value, type));
  }
  for (const { tier, id, value, type } of model.leaves) {
    if (type === "typography" || type === "boxShadow") continue; // Figma styles
    const name = tiers[tier] + "/" + path(id);
    if (type !== "spring") {
      add(name, value, type);
      continue;
    }
    // Both spring presets and aliases to them are pairs of Figma variables.
    const target = aliasTarget(value);
    for (const field of ["duration", "bounce"]) {
      const key = name + "/" + field;
      if (target) expected.set(key, "→ " + tiers[model.byId.get(target).tier] + "/" + path(target) + "/" + field);
      else add(key, value[field]);
    }
  }
  for (const { name, set } of brands.filter(b => b.set)) {
    for (const [keys, node] of overridesIn(source[set])) add(name + "/" + keys.join("/"), leafValue(node));
  }

  // Private Figma insets opt in by role. Reuse shared spacing when it exists.
  function opticalAlias(inset) {
    if (Object.hasOwn(source.primitives.spacing, inset)) return "→ primitives/spacing/" + inset;
    const primitive = "primitives/optical-inset/" + String(inset).replace(".", "-");
    expected.set(primitive, inset);
    return "→ " + primitive;
  }
  function opticalInset(role, lato, rubik) {
    expected.set(base + "/optical-inset/" + role, opticalAlias(lato));
    expected.set("Goibibo/optical-inset/" + role, opticalAlias(rubik));
  }
  if (source.component.badge) opticalInset("badge-top-sm", 0, 2);
  if (source.component.tooltip) {
    opticalInset("tooltip-top", 7, 7.5);
    opticalInset("tooltip-bottom", 9, 8.5);
    opticalInset("tooltip-action-bottom", 2, 0);
  }
  if (source.component["segmented-control"]) {
    opticalInset("segment-label-bottom-sm", 2, 1);
    opticalInset("segment-label-bottom", 1, 1);
  }
  if (source.component.input) {
    opticalInset("input-supporting-top", 7, 7.5);
    opticalInset("input-supporting-bottom", 1, 0.5);
  }
  if (source.component.list) {
    opticalInset("list-trailing-y-comfortable", 0.5, 0);
    opticalInset("list-trailing-y-compact", 0.5, 0.5);
    opticalInset("list-row-y-comfortable", 11.5, 12);
    opticalInset("list-row-y-compact", 7.5, 7.5);
    opticalInset("list-text-bottom-comfortable", 1, 0);
    opticalInset("list-text-bottom-compact", 1, 1);
    opticalInset("list-gap-two-comfortable", 2, 1.5);
    opticalInset("list-gap-three-comfortable", 2, 1.75);
    opticalInset("list-stack-bottom-comfortable", 1, 0.5);
    opticalInset("list-gap-two-compact", 1.5, 2.5);
    opticalInset("list-gap-three-compact", 1.75, 2.25);
    opticalInset("list-stack-bottom-compact", 1.5, 0.5);
    opticalInset("list-meta-bottom-compact", 2, 0);
    opticalInset("list-header-top-comfortable", 15, 16);
    opticalInset("list-header-bottom-comfortable", 9, 8);
    opticalInset("list-header-top-compact", 11, 12);
    opticalInset("list-header-bottom-compact", 5, 4);
  }
  if (source.component.menu) {
    opticalInset("menu-row-y-comfortable", 11.5, 12);
    opticalInset("menu-row-y-compact", 7.5, 7.5);
    opticalInset("menu-text-bottom-comfortable", 1, 0);
    opticalInset("menu-text-bottom-compact", 1, 1);
    opticalInset("menu-meta-bottom-compact", 1, 0);
    opticalInset("menu-support-gap-comfortable", 2, 1.5);
    opticalInset("menu-support-bottom-comfortable", 0, 0.5);
    opticalInset("menu-support-gap-compact", 1.5, 2);
    opticalInset("menu-support-bottom-compact", 0.5, 0);
  }
  if (source.component.chip) {
    opticalInset("chip-label-bottom-sm", 2, 1);
    opticalInset("chip-text-bottom-md", 1, 1);
    opticalInset("chip-label-bottom-lg", 2, 0);
    opticalInset("chip-secondary-bottom-sm", 2, 0);
    opticalInset("chip-removable-top-sm", 0, 0.5);
    opticalInset("chip-removable-top", 0.5, 0);
  }

  // Trailing instance swaps inherit paint stops from the row's private mode.
  if (source.component.list?.["state-layer-label"]) {
    const name = "List · interaction";
    const collection = byName.get(name);
    if (!collection?.hiddenFromPublishing) errors.push(name + " must exist and be private");
    for (const role of ["label", "icon"]) {
      for (const [phase, activeMode] of [["hover", "Hover"], ["active", "Pressed or focus"]]) {
        for (const mode of ["Rest", "Hover", "Pressed or focus"]) {
          const target = mode === activeMode ? "component/list/state-layer-" + role : base + "/color/transparent";
          expected.set([name, phase, role, mode].join("/"), "→ " + target);
        }
      }
    }
    if (collection) {
      for (const v of Object.values(variables)) {
        if (v.variableCollectionId !== collection.id || v.remote || v.deletedButReferenced) continue;
        const key = name + "/" + v.name;
        if (!v.hiddenFromPublishing) errors.push(key + " must be private");
        for (const mode of collection.modes) {
          actual.set(key + "/" + mode.name, figmaValue(v.valuesByMode[mode.modeId], variableName));
        }
      }
    }
  }
  const names = [...new Set([...Object.values(tiers), ...brands.map(b => b.name)])];
  for (const collection of collections) {
    if (collection.isExtension && collection.parentVariableCollectionId === byName.get(base)?.id &&
        !names.includes(collection.name)) errors.push("Unexpected brand " + collection.name);
  }
  for (const name of names) {
    const collection = byName.get(name);
    if (!collection) {
      errors.push("Missing collection " + name);
      continue;
    }
    if (collections.filter(c => c.name === name).length > 1) errors.push("Duplicate collection " + name);
    const [mode] = collection.modes;
    if (!mode || collection.modes.length !== 1) {
      errors.push(name + " must have one mode");
      continue;
    }
    const extension = !Object.values(tiers).includes(name);
    if (extension) {
      const parent = byName.get(base);
      if (!collection.isExtension || !parent || collection.parentVariableCollectionId !== parent.id ||
          mode.parentModeId !== parent.modes[0]?.modeId || !collection.variableOverrides) {
        errors.push(name + " must extend " + base + " and expose its overrides");
        continue;
      }
      // Compare sparse overrides directly. An explicit value equal to the parent
      // stops inheriting future edits and must still appear in the source.
      for (const [id, modes] of Object.entries(collection.variableOverrides)) {
        const v = variables[id];
        if (!v || v.variableCollectionId !== parent.id || !Object.hasOwn(modes, mode.modeId)) {
          errors.push(name + " invalid override " + id);
          continue;
        }
        actual.set(name + "/" + v.name, figmaValue(modes[mode.modeId], variableName));
      }
    } else {
      if (collection.isExtension) errors.push(name + " must be a base collection");
      for (const v of Object.values(variables)) {
        if (v.variableCollectionId !== collection.id || v.remote || v.deletedButReferenced) continue;
        const key = name + "/" + v.name;
        if (actual.has(key)) errors.push("Duplicate variable " + key);
        if (v.name.startsWith("optical-inset/") && !v.hiddenFromPublishing) errors.push(key + " must be private");
        const role = name === tiers.component && localPaints.get(v.name);
        if (role && Object.hasOwn(source.component, v.name.split("/")[0]) &&
            !expected.has(key) && expected.has(base + "/" + role)) {
          if (!collection.hiddenFromPublishing && !v.hiddenFromPublishing) errors.push(key + " must be private");
          expected.set(key, "→ " + base + "/" + role);
          notes.push("Figma-only paint " + key);
        }
        actual.set(key, figmaValue(v.valuesByMode[mode.modeId], variableName));
      }
    }
  }
  for (const [key, value] of expected) {
    if (!actual.has(key)) errors.push("Missing " + key);
    else if (actual.get(key) !== value) errors.push(key + " expected " + value + ", found " + JSON.stringify(actual.get(key)));
  }
  for (const key of actual.keys()) {
    if (expected.has(key)) continue;
    const [collection, group, token] = key.split("/");
    if (group === "color" && brands.some(b => b.name === collection) && retired.semantic?.color?.[token]) {
      notes.push("Retired " + key);
    } else if (collection === tiers.component && !Object.hasOwn(source.component, group)) {
      notes.push("Figma-only component group " + group);
    } else errors.push("Unexpected " + key);
  }
  return { errors, notes: [...new Set(notes)], checked: expected.size };
}
