import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { audit } from "./audit.mjs";
import { compareVariables } from "./variables.mjs";
import { compareComponents, fileKey } from "./components.mjs";
import { checkTemplate } from "./templates.mjs";
import contracts from "./components.json" with { type: "json" };
import tokens from "../../tokens/tokens.json" with { type: "json" };

const alias = id => ({ type: "VARIABLE_ALIAS", id });
const leaf = (value, type = "color") => ({ value, type });

test("the component inventory lists each Code Connect owner and its variant count", () => {
  const inventory = readFileSync(new URL("../../docs/token-inventory.md", import.meta.url), "utf8");
  const rows = inventory.split("\n").filter(line => line.includes("/*` |"));
  for (const [name, { id, count }] of Object.entries(contracts)) {
    const owner = "`" + id + "`";
    const row = rows.find(line => line.includes(owner));
    assert.ok(row, name + " missing from the inventory (" + id + ")");
    if (count > 1) {
      assert.ok(row.includes(owner + ", " + count + " variants"), name + " should list " + count + " variants");
    }
  }
});

function fixture() {
  const source = {
    $themes: tokens.$themes,
    primitives: {
      color: { white: leaf("#FFFFFF"), black: leaf("#00000080") },
      opacityScale: { 32: leaf("0.32", "opacity") },
      easingCurve: { linear: leaf([0, 0, 1, 1], "cubicBezier") },
      bounceScale: { 10: leaf(0.1, "number") },
      durationScale: { 300: leaf("300ms", "duration") },
    },
    semantic: {
      color: { canvas: leaf("{color.white}") },
      spring: { fast: leaf({ duration: "{durationScale.300}", bounce: "{bounceScale.10}" }, "spring") },
      shadow: { card: leaf([], "boxShadow") },
    },
    component: { button: { bg: leaf("{color.canvas}"), motion: leaf("{spring.fast}", "spring") } },
    "brands/mybiz": { color: { canvas: leaf("{color.black}") } },
    "brands/goibibo": {},
  };
  const base = (id, name) => ({ id, name, modes: [{ modeId: "base" }] });
  const extension = (id, name) => ({
    id, name, isExtension: true, parentVariableCollectionId: "s",
    modes: [{ modeId: "ext", parentModeId: "base" }], variableOverrides: {},
  });
  const variableCollections = {
    p: base("p", "primitives"), s: base("s", "MakeMyTrip"), c: base("c", "component"),
    b: extension("b", "myBiz"), g: extension("g", "Goibibo"),
  };
  variableCollections.b.variableOverrides.bg = { ext: alias("black") };
  const variable = (variableCollectionId, name, value) => ({ variableCollectionId, name, valuesByMode: { base: value } });
  const variables = {
    white: variable("p", "color/white", { r: 1, g: 1, b: 1 }),
    black: variable("p", "color/black", { r: 0, g: 0, b: 0, a: 0.5 }),
    opacity: variable("p", "opacityScale/32", 32),
    easing: variable("p", "easingCurve/linear", "cubic-bezier(0, 0, 1, 1)"),
    bounce: variable("p", "bounceScale/10", 0.10000000149),
    duration: variable("p", "durationScale/300", 300),
    bg: variable("s", "color/canvas", alias("white")),
    springBounce: variable("s", "spring/fast/bounce", alias("bounce")),
    motionDuration: variable("c", "button/motion/duration", alias("spring")),
    motionBounce: variable("c", "button/motion/bounce", alias("springBounce")),
    spring: variable("s", "spring/fast/duration", alias("duration")),
    button: variable("c", "button/bg", alias("bg")),
  };
  const compare = () => compareVariables(source, { semantic: { color: { old: {} } } }, { variableCollections, variables });
  return { compare, variables, variableCollections, source, variable };
}

test("Figma uses only named faces for numeric weights and preserves the separate Button override", () => {
  const { source, variable, variables, variableCollections, compare } = fixture();
  source.primitives.fontWeight = {};
  for (const [key, weight, face] of [["regular", 400, "Regular"], ["heavy", 800, "Heavy"], ["bold", 700, "Bold"], ["semibold", 600, "SemiBold"]]) {
    source.primitives.fontWeight[key] = leaf(weight, "fontWeights");
    variables[face] = variable("p", "fontWeight/" + key, face);
  }
  source.semantic.weight = { regular: leaf("{fontWeight.regular}", "fontWeights") };
  variables.regularStyle = variable("s", "weight/regular", alias("Regular"));
  source["brands/goibibo"].weight = {};
  const overrides = variableCollections.g.variableOverrides;
  for (const [role, base, key, face] of [
    ["bold", "Bold", "semibold", "SemiBold"],
    ["heavy", "Heavy", "bold", "Bold"],
    ["button-label", "Heavy", "semibold", "SemiBold"],
  ]) {
    source.semantic.weight[role] = leaf("{fontWeight." + base.toLowerCase() + "}", "fontWeights");
    source["brands/goibibo"].weight[role] = leaf("{fontWeight." + key + "}", "fontWeights");
    variables[role] = variable("s", "weight/" + role, alias(base));
    overrides[role] = { ext: alias(face) };
  }
  assert.deepEqual(compare().errors, []);
  variables.Heavy.valuesByMode.base = 800;
  assert.match(compare().errors.join("\n"), /fontWeight\/heavy expected Heavy/);
  variables.Heavy.valuesByMode.base = "ExtraBold";
  overrides["button-label"].ext = alias("Bold");
  const errors = compare().errors.join("\n");
  assert.match(errors, /fontWeight\/heavy expected Heavy/);
  assert.match(errors, /Goibibo\/weight\/button-label expected → primitives\/fontWeight\/semibold/);
});

test("units, style exclusions, sparse overrides and aliases match", () => {
  assert.deepEqual(fixture().compare(), { errors: [], notes: [], checked: 13 });
});

test("Figma-only paints must be private and target the exact shared role", () => {
  const { source, variables, variableCollections, variable, compare } = fixture();
  source.semantic.opacity = { "state-layer-hover": leaf("{opacityScale.32}", "opacity") };
  variables.hover = variable("s", "opacity/state-layer-hover", alias("opacity"));
  variableCollections.c.hiddenFromPublishing = true;
  const name = "button/state-layer-opacity-hover";
  variables.paint = variable("c", name, alias("hover"));
  assert.deepEqual(compare().errors, []);
  assert.deepEqual(compare().notes, ["Figma-only paint component/" + name]);
  variableCollections.c.hiddenFromPublishing = false;
  variables.paint.valuesByMode.base = alias("opacity");
  variables.other = variable("c", "button/state-layer-opacity-other", alias("hover"));
  const errors = compare().errors.join("\n");
  assert.match(errors, /opacity-hover must be private/);
  assert.match(errors, /opacity-hover expected → MakeMyTrip\/opacity\/state-layer-hover/);
  assert.match(errors, /Unexpected component\/button\/state-layer-opacity-other/);
});

test("List slots inherit one private foreground tint per interaction mode", () => {
  const { compare, source, variables, variableCollections, variable } = fixture();
  source.primitives.spacing = {};
  source.component.list = { "state-layer-label": leaf("{color.canvas}") };
  variables.label = variable("c", "list/state-layer-label", alias("bg"));
  variables.icon = variable("c", "list/state-layer-icon", alias("bg"));
  variables.clear = variable("s", "color/transparent", alias("white"));
  const name = "List · interaction";
  const errors = () => compare().errors.filter(e => e.includes(name));
  assert.ok(errors().length);
  variableCollections.interaction = {
    id: "interaction", name, hiddenFromPublishing: true,
    modes: ["Rest", "Hover", "Pressed or focus"].map((name, i) => ({ modeId: String(i), name })),
  };
  for (const phase of ["hover", "active"]) {
    for (const role of ["label", "icon"]) {
      const key = phase + "/" + role;
      variables[key] = {
        name: key, variableCollectionId: "interaction", hiddenFromPublishing: true,
        valuesByMode: { 0: alias("clear"), 1: alias(phase === "hover" ? role : "clear"), 2: alias(phase === "active" ? role : "clear") },
      };
    }
  }
  assert.deepEqual(errors(), []);
  variables["hover/icon"].valuesByMode[2] = alias("icon");
  variables["active/label"].hiddenFromPublishing = false;
  assert.match(errors().join("\n"), /hover\/icon.*Pressed or focus/);
  assert.match(errors().join("\n"), /active\/label.*private/);
});

test("private optical insets follow Goibibo and remain inherited in myBiz", () => {
  const { compare, source, variable, variables, variableCollections: { b, g } } = fixture();
  source.component.badge = {};
  source.component.tooltip = {};
  source.component.chip = {};
  source.component.input = {};
  source.component.menu = {};
  source.component.list = {};
  source.component["segmented-control"] = {};
  source.primitives.spacing = {};
  for (const value of [0, 2, 4, 8, 12, 16]) {
    source.primitives.spacing[value] = leaf(value + "px", "spacing");
    variables[value] = variable("p", "spacing/" + value, value);
  }
  for (const value of [0.5, 1, 1.5, 1.75, 2.25, 2.5, 5, 7, 7.5, 8.5, 9, 11, 11.5, 15]) {
    const id = String(value).replace(".", "-");
    variables[id] = { ...variable("p", "optical-inset/" + id, value), hiddenFromPublishing: true };
  }
  for (const [role, base, rubik] of [
    ["badge-top-sm", "0", "2"],
    ["tooltip-top", "7", "7-5"],
    ["tooltip-bottom", "9", "8-5"],
    ["tooltip-action-bottom", "2", "0"],
    ["input-supporting-top", "7", "7-5"],
    ["input-supporting-bottom", "1", "0-5"],
    ["list-trailing-y-comfortable", "0-5", "0"],
    ["list-trailing-y-compact", "0-5", "0-5"],
    ["list-row-y-comfortable", "11-5", "12"],
    ["list-row-y-compact", "7-5", "7-5"],
    ["list-text-bottom-comfortable", "1", "0"],
    ["list-text-bottom-compact", "1", "1"],
    ["list-gap-two-comfortable", "2", "1-5"],
    ["list-gap-three-comfortable", "2", "1-75"],
    ["list-stack-bottom-comfortable", "1", "0-5"],
    ["list-gap-two-compact", "1-5", "2-5"],
    ["list-gap-three-compact", "1-75", "2-25"],
    ["list-stack-bottom-compact", "1-5", "0-5"],
    ["list-meta-bottom-compact", "2", "0"],
    ["list-header-top-comfortable", "15", "16"],
    ["list-header-bottom-comfortable", "9", "8"],
    ["list-header-top-compact", "11", "12"],
    ["list-header-bottom-compact", "5", "4"],
    ["menu-row-y-comfortable", "11-5", "12"],
    ["menu-row-y-compact", "7-5", "7-5"],
    ["menu-text-bottom-comfortable", "1", "0"],
    ["menu-text-bottom-compact", "1", "1"],
    ["menu-meta-bottom-compact", "1", "0"],
    ["menu-support-gap-comfortable", "2", "1-5"],
    ["menu-support-bottom-comfortable", "0", "0-5"],
    ["menu-support-gap-compact", "1-5", "2"],
    ["menu-support-bottom-compact", "0-5", "0"],
    ["segment-label-bottom-sm", "2", "1"],
    ["segment-label-bottom", "1", "1"],
    ["chip-label-bottom-sm", "2", "1"],
    ["chip-text-bottom-md", "1", "1"],
    ["chip-label-bottom-lg", "2", "0"],
    ["chip-secondary-bottom-sm", "2", "0"],
    ["chip-removable-top-sm", "0", "0-5"],
    ["chip-removable-top", "0-5", "0"],
  ]) {
    variables[role] = { ...variable("s", "optical-inset/" + role, alias(base)), hiddenFromPublishing: true };
    g.variableOverrides[role] = { ext: alias(rubik) };
  }
  assert.deepEqual(compare().errors, []);
  g.variableOverrides["badge-top-sm"].ext = alias("0");
  delete g.variableOverrides["tooltip-top"];
  b.variableOverrides["tooltip-bottom"] = { ext: alias("8-5") };
  variables["segment-label-bottom"].hiddenFromPublishing = false;
  variables["segment-label-bottom-sm"].valuesByMode.base = alias("1");
  g.variableOverrides["tooltip-action-bottom"].ext = alias("2");
  g.variableOverrides["input-supporting-bottom"].ext = alias("1");
  g.variableOverrides["menu-text-bottom-comfortable"].ext = alias("1");
  g.variableOverrides["list-stack-bottom-compact"].ext = alias("1-5");
  g.variableOverrides["chip-secondary-bottom-sm"].ext = alias("2");
  g.variableOverrides["chip-removable-top-sm"].ext = alias("0");
  variables["chip-removable-top"].valuesByMode.base = alias("0");
  const errors = compare().errors.join("\n");
  assert.match(errors, /Goibibo\/optical-inset\/badge-top-sm expected/);
  assert.match(errors, /Missing Goibibo\/optical-inset\/tooltip-top/);
  assert.match(errors, /Unexpected myBiz\/optical-inset\/tooltip-bottom/);
  assert.match(errors, /segment-label-bottom must be private/);
  assert.match(errors, /MakeMyTrip\/optical-inset\/segment-label-bottom-sm expected/);
  assert.match(errors, /Goibibo\/optical-inset\/tooltip-action-bottom expected/);
  assert.match(errors, /Goibibo\/optical-inset\/input-supporting-bottom expected/);
  assert.match(errors, /Goibibo\/optical-inset\/menu-text-bottom-comfortable expected/);
  assert.match(errors, /Goibibo\/optical-inset\/list-stack-bottom-compact expected/);
  assert.match(errors, /Goibibo\/optical-inset\/chip-secondary-bottom-sm expected/);
  assert.match(errors, /Goibibo\/optical-inset\/chip-removable-top-sm expected/);
  assert.match(errors, /MakeMyTrip\/optical-inset\/chip-removable-top expected/);
});

test("a component spring must preserve the semantic preset on both fields", () => {
  const { variables, compare } = fixture();
  variables.motionBounce.valuesByMode.base = alias("bounce");
  assert.match(compare().errors[0], /motion\/bounce expected → MakeMyTrip\/spring\/fast\/bounce/);
});

test("missing, unexpected, rebound and retired variables are distinguished", () => {
  const { compare, variables } = fixture();
  delete variables.duration;
  variables.button.valuesByMode.base = alias("white"); // same resolved color, wrong tier
  variables.old = { ...variables.bg, name: "color/old" };
  variables.extra = { ...variables.bg, name: "color/extra" };
  variables.opacity.valuesByMode.base = 0.32;
  const { errors, notes } = compare();
  assert.match(errors.join("\n"), /Missing primitives\/durationScale/);
  assert.match(errors.join("\n"), /Unexpected MakeMyTrip\/color\/extra/);
  assert.match(errors.join("\n"), /button\/bg expected → MakeMyTrip\/color\/canvas/);
  assert.match(errors.join("\n"), /expected 32, found 0.32/);
  assert.deepEqual(notes, ["Retired MakeMyTrip/color/old"]);
});

test("lost, redundant and misparented overrides fail", () => {
  const { compare, variableCollections: { b, g } } = fixture();
  delete b.variableOverrides.bg;
  g.variableOverrides.bg = { ext: alias("white") };
  assert.deepEqual(compare().errors, ["Missing myBiz/color/canvas", "Unexpected Goibibo/color/canvas"]);
  g.modes[0].parentModeId = "other";
  assert.match(compare().errors[0], /must extend/);
});

test("property types, defaults, variant matrix, token and layer bindings", () => {
  const contract = {
    Sample: {
      id: "set", count: 1, sample: "variant",
      properties: { Label: "TEXT", Size: { default: "M", options: ["M"] } },
      bindings: { height: "button/height", fills: "button/bg", strokeTopWeight: "button/stroke" },
      references: { "layer characters": "Label" },
    },
  };
  const owner = {
    type: "COMPONENT_SET", children: [{ id: "variant", type: "COMPONENT" }],
    componentPropertyDefinitions: {
      "Label#1:2": { type: "TEXT" }, Size: { type: "VARIANT", defaultValue: "M", variantOptions: ["M"] },
    },
  };
  const variant = {
    boundVariables: { size: { y: alias("h") }, fills: [alias("b")], individualStrokeWeights: { top: alias("s") } },
    children: [{ id: "layer", componentPropertyReferences: { characters: "Label#1:2" } }],
  };
  const check = () => compareComponents(contract, { set: { document: owner }, variant: { document: variant } }, {
    h: { name: "button/height" }, b: { name: "button/bg" }, s: { name: "button/stroke" },
  });
  assert.deepEqual(check(), []);
  owner.componentPropertyDefinitions.Size.defaultValue = "S";
  owner.children.push({ id: "new", type: "COMPONENT" });
  variant.children = [];
  variant.boundVariables.fills = [alias("missing")];
  assert.equal(check().length, 4);
  assert.match(check().join("\n"), /layer characters/);
});

test("an optical inset must stay bound to the intended child in the sample", () => {
  const contract = {
    Segment: {
      id: "set", sample: "segment", count: 1, bindings: {}, properties: {}, references: {},
      childBindings: { wrapper: { paddingBottom: "optical-inset/segment-label-bottom" } },
    },
  };
  const wrapper = { id: "wrapper", boundVariables: { paddingBottom: alias("inset"), width: alias("other") } };
  const nodes = {
    set: { document: { type: "COMPONENT_SET", children: [{ id: "segment", type: "COMPONENT" }] } },
    segment: { document: { children: [{ type: "FRAME", children: [wrapper] }] } },
  };
  const check = () => compareComponents(contract, nodes, { inset: { name: "optical-inset/segment-label-bottom" } });
  assert.deepEqual(check(), []);
  wrapper.boundVariables.paddingBottom = alias("other");
  assert.match(check().join("\n"), /wrapper.*paddingBottom/);
  nodes.segment.document.children = [];
  assert.match(check().join("\n"), /wrapper/);
});

test("additional size samples must belong to the set and retain each named binding", () => {
  const contract = { ChipVertical: {
    id: "set", count: 2, properties: {}, sample: "small", bindings: {}, references: {},
    additionalBindings: { medium: { paddingLeft: "chip/vertical-padding-x-md" } },
  } };
  const small = { id: "small", type: "COMPONENT" };
  const medium = { id: "medium", type: "COMPONENT", boundVariables: { paddingLeft: alias("md"), paddingTop: alias("other") } };
  const set = { type: "COMPONENT_SET", children: [small, medium] };
  const nodes = { set: { document: set }, small: { document: small }, medium: { document: medium } };
  const check = () => compareComponents(contract, nodes, { md: { name: "chip/vertical-padding-x-md" } });
  assert.deepEqual(check(), []);
  delete medium.boundVariables.paddingLeft;
  assert.match(check().join("\n"), /ChipVertical sample medium paddingLeft expected/);
  set.children.pop();
  assert.match(check().join("\n"), /ChipVertical missing sample medium/);
});

test("REST border weights map to their own edges and still report a changed or missing binding", () => {
  const bindings = {
    strokeTopWeight: "border/top", strokeRightWeight: "border/right",
    strokeBottomWeight: "border/bottom", strokeLeftWeight: "border/left",
  };
  const weights = {
    BORDER_TOP_WEIGHT: alias("top"), BORDER_RIGHT_WEIGHT: alias("right"),
    BORDER_BOTTOM_WEIGHT: alias("bottom"), BORDER_LEFT_WEIGHT: alias("left"),
  };
  const contract = { Sample: { id: "one", sample: "one", count: 1, properties: {}, references: {}, bindings } };
  const node = { id: "one", type: "COMPONENT", boundVariables: { individualStrokeWeights: weights } };
  const variables = Object.fromEntries(["top", "right", "bottom", "left"].map(id => [id, { name: "border/" + id }]));
  const check = () => compareComponents(contract, { one: { document: node } }, variables);
  assert.deepEqual(check(), []);
  weights.BORDER_RIGHT_WEIGHT = alias("left");
  delete weights.BORDER_BOTTOM_WEIGHT;
  assert.deepEqual(check(), [
    'Sample binding strokeRightWeight expected "border/right", found "border/left"',
    'Sample binding strokeBottomWeight expected "border/bottom", found undefined',
  ]);
});

test("template checks inspect selected instance getters and swap helpers", () => {
  const source = "// url=https://www.figma.com/design/" + fileKey + "/Cosmos?node-id=58-202\n";
  const sample = { id: contracts.Button.id, properties: { Label: "TEXT", Size: contracts.Button.properties.Size } };
  const check = body => checkTemplate(source + body, sample, new Set(["label"]));
  assert.deepEqual(check('instance.getString("Label"); child.getEnum("Other", {}); instance.getEnum("Size", { Small: 1, Medium: 2, Large: 3 });'), []);
  assert.match(check('str("labl", label)')[0], /unknown React prop/);
  assert.ok(checkTemplate(source, contracts.Button).some(e => e.includes("missing variant mapping for Size")));
  assert.equal(check('instance.getBoolean("Label"); swapIcon(instance, "Missing"); instance.getEnum("Size", { Small: 1 });').length, 3);
});

test("REST access is read-only and incomplete reads fail", async () => {
  await assert.rejects(audit(""), /FIGMA_READ_TOKEN/);
  await assert.rejects(audit("test", async () => ({ ok: false, status: 403 })), /HTTP 403/);
  const requests = [];
  const result = await audit("test", async (url, options) => {
    assert.equal(options.method, "GET");
    assert.equal(new URL(url).origin, "https://api.figma.com");
    requests.push(url);
    return { ok: true, json: () => ({ meta: { variableCollections: {}, variables: {} }, nodes: {} }) };
  });
  assert.equal(requests.length, 3);
  assert.ok(new URL(requests[2]).searchParams.get("ids").split(",").includes("591:2838"));
  assert.ok(result.errors.some(e => e.includes("Button missing owner")));
  assert.ok(result.errors.some(e => e.includes("Missing MakeMyTrip/color/canvas")));
});
