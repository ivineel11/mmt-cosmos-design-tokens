import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { buildTokenModel } from "../lib/tokens.mjs";
import { checkContrast, emittedPaths } from "../rules/tokens.mjs";
import { fixture, lint, ofRule, realTokens } from "./helpers.mjs";

const TOKENS_RULES = "tokens";

describe("token rules on the real tokens.json", () => {
  it("accept the full set, including the radio dot size bound directly to spacing", async () => {
    assert.equal(realTokens().component.radio["dot-size-md"].value, "{spacing.10}");
    const diagnostics = await lint(fixture(), TOKENS_RULES);
    assert.deepEqual(diagnostics, []);
  });
});

describe("inline links", () => {
  it("checks every state on its supported backgrounds at 4.5:1, including azure", () => {
    const pairs = checkContrast(buildTokenModel(realTokens()), null);
    for (const state of ["text-link", "text-link-hover", "text-link-pressed", "text-link-inverse"]) {
      const backgrounds = state === "text-link-inverse"
        ? ["surface-inverse", "control-inverse"]
        : ["canvas", "canvas-secondary"];
      const links = pairs.filter((pair) => pair.foreground === `color.${state}`);
      assert.deepEqual(links.map((p) => [p.background, p.floor]), backgrounds.map((bg) => [`color.${bg}`, 4.5]));
      assert.ok(links.every((p) => p.ratio >= p.floor));
    }
  });

  it("reports both canvases in every brand when an inline link uses the primary azure", async () => {
    const root = fixture({ tokens: (j) => { j.semantic.color["text-link"].value = "{color.azure.700}"; } });
    const hits = await lint(root, "tokens/contrast");
    assert.equal(hits.length, 6);
    for (const name of ["MakeMyTrip", "myBiz", "Goibibo"]) {
      const messages = hits.filter((h) => h.message.includes(name)).map((h) => h.message);
      assert.ok(messages.some((m) => m.includes("color.canvas (") && m.includes("3.52:1")));
      assert.ok(messages.some((m) => m.includes("color.canvas-secondary (") && m.includes("3.22:1")));
      assert.ok(messages.every((m) => m.includes("4.5:1") && m.includes("Decision 15")));
    }
  });
});

/** Each case breaks exactly one convention and names the rule that must catch it. */
const cases = [
  ["tokens/json-syntax", '{ "primitives": { ', "line 1"],
  ["tokens/duplicate-key", null, 'Duplicate key "0"', {
    text: () => readFileSync(join(fixture(), "tokens/tokens.json"), "utf8").replace('"0": {\n          "value": "#FFFFFF"', '"0": { "value": "#000000", "type": "color" },\n        "0": {\n          "value": "#FFFFFF"'),
  }],
  ["tokens/format", null, "canonical format", { text: () => JSON.stringify(realTokens(), null, 4) }],
  ["tokens/structure", (j) => j.$metadata.tokenSetOrder.reverse(), "tokenSetOrder"],
  ["tokens/structure", (j) => delete j.semantic.color.canvas.type, "no type"],
  ["tokens/structure", (j) => { j.semantic.color.canvas.$value = j.semantic.color.canvas.value; }, "$value/$type"],
  ["tokens/structure", (j) => { j.semantic.color.canvas.extra = 1; }, 'Unexpected key "extra"'],
  ["tokens/structure", (j) => { j.semantic.color["bg-new"] = { type: "color", description: "A new canvas." }; }, 'no "value"'],
  ["tokens/key-format", (j) => { j.semantic.color["Bg Fill"] = { ...j.semantic.color.canvas }; }, "not kebab-case"],
  ["tokens/key-format", (j) => { j.primitives.borderRadius["-2"] = { value: "-2px", type: "borderRadius" }; }, "Negative key"],
  ["tokens/type", (j) => { j.semantic.color.canvas.type = "colour"; }, "no transform"],
  ["tokens/type", (j) => { j.primitives.spacing["2"].type = "sizing"; }, "rest of primitives.spacing"],
  ["tokens/value-format", (j) => { j.primitives.color.red["500"].value = "#fb2c36"; }, "uppercase"],
  ["tokens/value-format", (j) => { j.primitives.color.red["500"].value = "rgb(251, 44, 54)"; }, "rgb()"],
  ["tokens/value-format", (j) => { j.primitives.color.red["500"].value = "#FB2C3680"; }, "bakes alpha"],
  ["tokens/value-format", (j) => { j.primitives.spacing["16"].value = "16"; }, "px strings"],
  ["tokens/value-format", (j) => { j.primitives.fontWeight.bold.value = 750; }, "100–900"],
  ["tokens/primitive-scale-name", (j) => { j.primitives.spacing["16"].value = "18px"; }, "its name says 16px"],
  ["tokens/reference", (j) => { j.semantic.color.canvas.value = "{color.neutral.5}"; }, "does not exist"],
  ["tokens/reference", (j) => { j.semantic.color.canvas.value = "{color.neutral}"; }, "is a group"],
  ["tokens/reference", (j) => { j.semantic.space.xs.value = "{spacing.minus8}"; }, "as authored"],
  ["tokens/reference", (j) => { j.semantic.color.canvas.value = "tint of {color.neutral.0}"; }, "longer string"],
  ["tokens/reference", (j) => {
    j.semantic.color.canvas.value = "{color.canvas-secondary}";
    j.semantic.color["canvas-secondary"].value = "{color.canvas}";
  }, "circular reference"],
  ["tokens/tier-reference", (j) => { j.primitives.color.red["500"].value = "{color.red.600}"; }, "Primitives hold raw values"],
  ["tokens/tier-reference", (j) => { j.semantic.color.canvas.value = "{color.control}"; }, "Semantic tokens alias primitives only"],
  ["tokens/tier-reference", (j) => { j.component.button["bg-primary-default"].value = "{color.azure.700}"; }, "{color.control-brand}"],
  ["tokens/tier-reference", (j) => { j.component.button["bg-primary-hover"].value = "{button.bg-primary-default}"; }, "another component token"],
  ["tokens/alias-required", (j) => { j.semantic.color.canvas.value = "#FFFFFF"; }, "raw value"],
  ["tokens/alias-required", (j) => { j.semantic.body.medium.regular.value.fontSize = "14px"; }, ".fontSize holds the raw value"],
  ["tokens/reference-type", (j) => { j.semantic.color.canvas.value = "{spacing.0}"; }, "aliases the spacing token"],
  ["tokens/opacity", (j) => { j.primitives.opacityScale["32"].value = "32"; }, "decimal between 0 and 1"],
  ["tokens/opacity", (j) => { delete j.semantic.opacity["45"]; }, "no semantic mirror"],
  ["tokens/opacity", (j) => { j.semantic.opacity.scrim.value = "0.32"; }, "Only primitives"],
  ["tokens/no-disabled-opacity", (j) => { j.semantic.opacity.disabled = { value: "{opacityScale.40}", type: "opacity", description: "Dims a disabled control to forty percent." }; }, "disabled state as opacity"],
  ["tokens/canvas-as-fill", (j) => { j.component.checkbox["bg-unselected-default"].value = "{color.canvas}"; }, "aliases the canvas"],
  // The same colour as control-brand-subtle, but a press would then follow the hover step.
  ["tokens/borrowed-state", (j) => { j.component.checkbox["bg-unselected-pressed"].value = "{color.control-brand-subtlest-hover}"; }, "borrows the hover colour"],
  ["tokens/borrowed-state", (j) => { j.component.menu["item-bg-open"].value = "{color.control-hover}"; }, "borrows the hover colour"],
  ["tokens/borrowed-state", (j) => { j.component.slider["tick-inactive"].value = "{color.control-neutral-pressed}"; }, "borrows the pressed colour"],
  ["tokens/typography", (j) => { j.semantic.body.medium.bold.value.fontWeight = "{fontWeight.regular}"; }, 'named "bold"'],
  ["tokens/typography", (j) => { delete j.semantic.body.medium.bold.value.lineHeight; }, "missing lineHeight"],
  // A style that skips typeface.default would keep Lato in Goibibo.
  ["tokens/typography", (j) => { j.semantic.body.medium.bold.value.fontFamily = "{fontFamily.lato}"; }, "it should alias {typeface.default}"],
  ["tokens/tier-reference", (j) => { j.semantic.radius.md.value = "{space.md}"; }, "Semantic tokens alias primitives only"],
  ["tokens/brand", (j) => { j["brands/goibibo"].weight.regular = { value: "{fontWeight.regular}", type: "fontWeights" }; }, "the value it already has"],
  ["tokens/typography", (j) => { j.semantic.body.medium.bold.value.fontSize = "{fontSize.16}"; }, "share metrics"],
  ["tokens/shadow", (j) => { j.semantic.shadow.card.value[0].spread = "{shadowOffset.0}"; }, "has a spread"],
  ["tokens/shadow", (j) => { j.semantic.shadow.card.value[0].type = "innerShadow"; }, "sets a type"],
  ["tokens/shadow", (j) => { delete j.semantic.shadow.card.value[1].blur; }, "layer 2 is missing blur"],
  ["tokens/shadow", (j) => { j.semantic.shadow.card.value[0].blur = "{spacing.4}"; }, "should alias a shadowBlur"],
  ["tokens/shadow", (j) => { j.semantic.shadow.card.value[0].color = "{color.neutral.950}"; }, "should alias a color.alpha"],
  ["tokens/shadow", (j) => { j.semantic.shadow.card.value.push({ ...j.semantic.shadow.card.value[0] }); }, "has 3 layers"],
  ["tokens/value-format", (j) => { j.semantic.shadow.card.value = j.semantic.shadow.card.value[0]; }, "array of shadow layers"],
  ["tokens/alias-required", (j) => { j.semantic.shadow.card.value[0].y = "1px"; }, ".1.y holds the raw value"],
  ["tokens/reference", (j) => { j.semantic.shadow.card.value[0].y = "{shadowOffset.3}"; }, "does not exist"],
  ["tokens/typography", (j) => { j.semantic.body.medium.regular.value.lineHeight = "{lineHeight.12}"; }, "smaller than its font size"],
  ["tokens/scale-order", (j) => { j.semantic.space.md.value = "{spacing.8}"; }, "must grow with size"],
  ["tokens/scale-order", (j) => { j.semantic.duration.md.value = "{durationScale.100}"; }, "100ms, not larger than duration.sm"],
  ["tokens/value-format", (j) => { j.primitives.durationScale["150"].value = "0.15s"; }, "whole-millisecond strings"],
  ["tokens/value-format", (j) => { j.primitives.easingCurve.ease.value = "ease"; }, "array of four numbers"],
  ["tokens/value-format", (j) => { j.primitives.easingCurve.ease.value = [1.2, 0, 0.2, 1]; }, "between 0 and 1"],
  ["tokens/value-format", (j) => { j.primitives.bounceScale["10"].value = "0.1"; }, "plain JSON number"],
  ["tokens/primitive-scale-name", (j) => { j.primitives.durationScale["150"].value = "160ms"; }, "its name says 150ms"],
  ["tokens/primitive-scale-name", (j) => { j.primitives.bounceScale["10"].value = 0.2; }, "its name says 0.1"],
  ["tokens/alias-required", (j) => { j.semantic.easing.standard.value = [0.23, 1, 0.32, 1]; }, "raw value"],
  ["tokens/spring", (j) => { delete j.semantic.spring.smooth.value.bounce; }, "is missing bounce"],
  ["tokens/spring", (j) => { j.semantic.spring.smooth.value.stiffness = "{durationScale.300}"; }, 'has "stiffness"'],
  ["tokens/spring", (j) => { j.semantic.spring.smooth.value.duration = "{bounceScale.10}"; }, "should alias a durationScale"],
  ["tokens/spring", (j) => { j.primitives.bounceScale["25"].value = 1; }, "a bounce of 1"],
  ["tokens/color-ramp", (j) => { j.primitives.color.red["500"].value = "#FFE2E2"; }, "not darker"],
  ["tokens/semantic-color-role", (j) => { j.semantic.color.primary = { ...j.semantic.color.canvas }; }, "role taxonomy"],
  ["tokens/semantic-color-role", (j) => { j.semantic.color["text-red-700"] = { ...j.semantic.color["text-danger"] }; }, "palette value"],
  ["tokens/expressive-mirror", (j) => { j.semantic.color["exp-red-500"].value = "{color.red.600}"; }, "should alias {color.red.500}"],
  ["tokens/namespace-collision", (j) => { j.primitives.color.control = { brand: { value: "#FFFFFF", type: "color", description: "Collides with the semantic control role." } }; }, "--color-control-brand"],
  ["tokens/namespace-collision", (j) => { j.semantic.spacing = { 16: { value: "{spacing.16}", type: "spacing", description: "Collides with the primitive spacing step." } }; }, "exists in both"],
  ["tokens/contrast", (j) => { j.semantic.color["text-on-info"].value = "{color.azure.300}"; }, "WCAG 1.4.3"],
  ["tokens/contrast", (j) => { j.component.button["label-primary-hover"].value = "{color.text-brand}"; }, "button.label-primary-hover"],
  ["tokens/contrast", (j) => { j.component.checkbox["icon-selected-default"].value = "{color.control-brand}"; }, "WCAG 1.4.11"],
  ["tokens/contrast", (j) => { j.semantic.color["text-on-teal"] = { ...j.semantic.color["text-on-info"] }; }, "does not exist"],
  // A background split into -strong/-subtle keeps one on-* text role, which must pass on both.
  ["tokens/contrast", (j) => {
    const c = j.semantic.color;
    c["surface-brand-pressed-subtle"] = { value: "{color.azure.800}", type: "color", description: "Test split, light step." };
    c["surface-brand-pressed-strong"] = { value: "{color.azure.200}", type: "color", description: "Test split, strong step." };
    c["text-on-surface-brand-pressed"] = { value: "{color.azure.900}", type: "color", description: "Test label on the split." };
  }, "on color.surface-brand-pressed-subtle"],
  // An -inverse key over a transparent fill is checked on the dark canvas, not on white.
  ["tokens/contrast", (j) => { j.component.button["label-secondary-inverse-default"].value = "{color.text-primary}"; }, "on color.surface-inverse"],
  // A tint with a bg-opacity-* companion is blended over the canvas, so a heavier tint can fail.
  ["tokens/contrast", (j) => { j.component.button["bg-opacity-tertiary-inverse-default"].value = "{opacity.90}"; }, "at 90% over color.surface-inverse"],
  // Each brand is checked on its own values: a myBiz fill too light for the white label.
  ["tokens/contrast", (j) => { j["brands/mybiz"].color["control-brand"].value = "{color.orange.400}"; }, "In myBiz, component.button.label-primary-default"],
  // The azure exception lowers the text floor to 3:1, but not below: azure.500 under white is 2.41:1.
  ["tokens/contrast", (j) => { j.semantic.color["control-brand"].value = "{color.azure.500}"; }, "floor of the azure exception"],
  // Inline links keep the full text floor even through an alias to a brand role.
  ["tokens/contrast", (j) => { j["brands/goibibo"].color["text-link-hover"] = { value: "{color.thunderbird.600}", type: "color" }; }, "In Goibibo, semantic.color.text-link-hover"],
  ["tokens/contrast", (j) => { j.semantic.color["text-link-pressed"].value = "{color.text-brand}"; }, "In myBiz, semantic.color.text-link-pressed"],
  ["tokens/contrast", (j) => { j.semantic.color["text-link-inverse"].value = "{color.azure.900}"; }, "semantic.color.text-link-inverse"],
  ["tokens/contrast", (j) => { j.semantic.color["text-link"].value = "{color.alpha.transparent}"; }, "is 1.00:1, below the 4.5:1"],
  // Other ramps keep 4.5:1: a 3.6:1 orange fill under white still fails in the default brand.
  ["tokens/contrast", (j) => { j.semantic.color["control-danger"].value = "{color.orange.600}"; }, "below the 4.5:1 WCAG 1.4.3 minimum"],
  // The myBiz brand-role exception lowers brand text to 3:1, but not below: orange.500 under white is 2.89:1.
  ["tokens/contrast", (j) => { j["brands/mybiz"].color["control-brand"].value = "{color.orange.500}"; }, "floor of the myBiz brand-role exception"],
  // It is scoped by role: a myBiz danger fill on pomegranate.600 (4.41:1 under white) still needs 4.5:1.
  ["tokens/contrast", (j) => { j["brands/mybiz"].color["control-danger-hover"] = { value: "{color.pomegranate.600}", type: "color" }; }, "In myBiz, component.button.label-primary-destructive-hover"],
  // An accepted pairing keeps its own floor: the Radio hover dot may not sink further.
  ["tokens/contrast", (j) => { j.component.radio["dot-selected-hover"].value = "{color.border-brand-inverse}"; }, "radio.dot-selected-hover"],
  ["tokens/structure", (j) => { j.$metadata.tokenSetOrder = ["primitives", "semantic", "component", "brands/mybiz"]; }, "each brand set overrides semantic"],
  ["tokens/structure", (j) => { j["mybiz"] = j["brands/mybiz"]; }, 'Unknown top-level key "mybiz"'],
  ["tokens/brand", (j) => { j["brands/mybiz"].color["text-nope"] = { value: "{color.orange.700}", type: "color" }; }, "not a semantic token"],
  ["tokens/brand", (j) => { j["brands/mybiz"].color["text-brand"].description = "Orange brand text for myBiz."; }, "inherits the semantic description"],
  ["tokens/brand", (j) => { j["brands/mybiz"].color["text-brand"].value = "#CA3500"; }, "must alias a primitive"],
  ["tokens/brand", (j) => { j["brands/mybiz"].color["text-brand"].value = "{color.text-danger}"; }, "a semantic token"],
  ["tokens/brand", (j) => { j["brands/mybiz"].color["text-brand"].value = "{color.azure.700}"; }, "the value it already has"],
  ["tokens/brand", (j) => { j["brands/mybiz"].radius = { md: { value: "{borderRadius.4}", type: "borderRadius" } }; }, "Brands override colours, font families and font weights only"],
  ["tokens/brand", (j) => { j.$themes[1].id = "biz"; }, "Name the set after the theme"],
  ["tokens/brand", (j) => { j.$themes[0].selectedTokenSets["brands/mybiz"] = "enabled"; }, "must not enable a brand set"],
  ["tokens/brand", (j) => { j.$themes.pop(); }, "not enabled by any theme"],
  ["tokens/brand", (j) => { j.$themes[1].name = "my-Biz"; }, "names the brand in Swift and Kotlin"],
  ["tokens/description-required", (j) => { delete j.semantic.color.canvas.description; }, "has no description"],
  ["tokens/description-required", (j) => { delete j.primitives.color.red["500"].description; }, "describe-primitives"],
  ["tokens/description-style", (j) => { j.semantic.color.canvas.description = "The page's white background canvas."; }, "apostrophe"],
  ["tokens/description-style", (j) => { j.semantic.color.canvas.description = "Page background"; }, "full stop"],
  ["tokens/description-style", (j) => { j.semantic.color.canvas.description = "Page background."; }, "too short"],
  ["tokens/primitive-descriptions", (j) => { j.primitives.color.red["500"].description = "Red, step 500."; }, "stale"],
  ["tokens/primitive-descriptions", (j) => { j.component.radio["dot-size-md"].value = "{space.xs}"; }, "spacing.10 description is stale"],
  // A primitive that gains a consumer must lose its "Not referenced" note.
  ["tokens/primitive-descriptions", (j) => { j.component.button["gap-xs"].value = "{fontSize.9}"; }, "fontSize.9 has a description the generator would drop"],
];

describe("each token rule catches the convention it guards", () => {
  for (const [rule, mutate, expected, opts = {}] of cases) {
    it(`${rule}: ${expected}`, async () => {
      const tokens = opts.text ? opts.text() : mutate;
      const diagnostics = await lint(fixture({ tokens }), rule);
      const hits = ofRule(diagnostics, rule);
      assert.ok(hits.length > 0, `${rule} reported nothing`);
      assert.ok(
        hits.some((d) => d.message.includes(expected)),
        `no ${rule} message mentions ${JSON.stringify(expected)}:\n${hits.map((d) => d.message).join("\n")}`,
      );
      for (const d of hits.filter((h) => h.rule !== "tokens/json-syntax")) {
        assert.equal(d.file, "tokens/tokens.json");
        assert.ok(d.line > 0, `${rule} diagnostic has no line: ${d.message}`);
      }
    });
  }
});

describe("--fix", () => {
  it("restores canonical formatting and regenerated primitive descriptions", async () => {
    const json = realTokens();
    json.primitives.color.red["500"].description = "Stale.";
    const root = fixture({ tokens: JSON.stringify(json, null, 4) });
    await lint(root, ["tokens/primitive-descriptions", "tokens/format"], { fix: true });
    const after = readFileSync(join(root, "tokens/tokens.json"), "utf8");
    assert.equal(after, `${JSON.stringify(realTokens(), null, 2)}\n`);
  });

  it("does not auto-format over duplicate keys", async () => {
    const text = '{\n    "primitives": {}, "primitives": {}\n}\n';
    const root = fixture({ tokens: text });
    await lint(root, "tokens/format", { fix: true });
    assert.equal(readFileSync(join(root, "tokens/tokens.json"), "utf8"), text);
  });
});

describe("emittedPaths", () => {
  it("expands an aliased shadow into its target's layers on native, as the build does", () => {
    const model = buildTokenModel(realTokens());
    const card = model.byId.get("shadow.card");
    const alias = { path: ["demo", "thumb-shadow"], type: "boxShadow", value: "{shadow.card}" };
    assert.equal(emittedPaths(alias, "web", model).length, 1);
    assert.equal(emittedPaths(alias, "native", model).length, emittedPaths(card, "native", model).length);
    assert.equal(emittedPaths(alias, "native", model).length, 8);
  });
});
