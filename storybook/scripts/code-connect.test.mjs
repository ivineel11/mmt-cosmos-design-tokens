import assert from "node:assert/strict";
import { basename } from "node:path";
import test from "node:test";
import { runInNewContext } from "node:vm";
import contracts from "../../scripts/figma/components.json" with { type: "json" };
import docs from "../node_modules/cosmos-code-connect.json" with { type: "json" };

// Exercise the CLI bundles, including nested metadata, with a small stand-in for Figma.
const templates = new Map(docs.map(doc => [basename(doc._codeConnectFilePath, ".figma.ts"), doc.template]));
function instance(props, children = {}) {
  return {
    type: "INSTANCE",
    getString: key => props[key] ?? key,
    getBoolean: key => props[key] ?? false,
    getEnum: (key, options) => options[props[key]],
    getPropertyValue: key => props[key],
    findInstance: key => children[key] ?? { type: "ERROR" },
    getInstanceSwap: key => children[key],
  };
}
function render(name, props = {}, children) {
  const defaults = Object.fromEntries(Object.entries(contracts[name]?.properties ?? {}).map(([key, prop]) => [key, prop.default]));
  const selectedInstance = instance({ ...defaults, ...props }, children);
  const source = templates.get(name).replace(/^export default /m, "return ");
  return runInNewContext('(() => {\n' + source + '\n})()', {
    require(module) {
      assert.equal(module, "figma");
      return { selectedInstance, code: String.raw };
    },
  }, { filename: name + ".figma.ts" });
}

test("every parsed React template renders with a unique ID and imports", () => {
  const ids = new Set();
  assert.equal(templates.size, docs.length);
  for (const name of templates.keys()) {
    const { id, example, imports } = render(name);
    assert.ok(id && !ids.has(id), name);
    ids.add(id);
    assert.ok(imports.length, name);
    assert.ok(example.trim(), name);
    assert.doesNotMatch(example, /\[object Object\]|\bundefined\b/, name);
  }
});

test("JSX preserves literal entities and line breaks in Figma labels", () => {
  const label = "A &amp; B\nReturn";
  assert.equal(render("Button", { Label: label }).example, `<Button label={${JSON.stringify(label)}} />`);
});

test("bare choices omit hidden descriptions and keep a spoken name", () => {
  for (const name of ["Checkbox", "Radio"]) {
    const { example } = render(name, { "Show Label": false, "Show Description": true });
    assert.doesNotMatch(example, /description=/);
    assert.match(example, /aria-label=/);
  }
});

test("Material choices preserve mixed and selected states in standalone and nested examples", () => {
  const mixed = render("Checkbox", { Selection: "Indeterminate", Intent: "Error" });
  assert.match(mixed.example, /\bindeterminate\b/);
  assert.match(mixed.example, /\binvalid\b/);
  assert.doesNotMatch(mixed.example, /defaultChecked/);
  assert.equal(mixed.metadata.props.selected, false);
  for (const [name, Selection] of [["Checkbox", "Checked"], ["Radio", "Selected"]]) {
    const { example, metadata } = render(name, { Selection, State: "Disabled" });
    assert.match(example, /\bdefaultChecked\b/);
    assert.match(example, /\bdisabled\b/);
    assert.equal(metadata.props.selected, true);
  }
});

test("segments preserve disabled state and disambiguate repeated choices before selecting", () => {
  const segment = props => ({ type: "INSTANCE", executeTemplate: () => render("Segment", { Label: "Trip", ...props }) });
  const { example } = render("SegmentedControl", { Segments: "3" }, {
    "Segment 1": segment({ State: "Disabled" }),
    "Segment 2": segment({ State: "Focus" }),
    "Segment 3": segment({ Selected: "True" }),
  });
  assert.match(example, /id: "trip", label: "Trip", disabled: true/);
  assert.match(example, /defaultValue="trip-3"/);
});

test("range sliders read both thumb positions, the discrete spacing and tooltip caret", () => {
  const { example } = render("Slider", { Type: "Range", Steps: "Discrete", "Show tooltip": true }, {
    "Min thumb": instance({ Value: "50%" }), "Max thumb": instance({ Value: "75%" }), Tooltip: instance({ Caret: "False" }),
  });
  assert.match(example, /defaultValue=\{\[50, 75\]\}/);
  assert.match(example, /step=\{25\}/);
  assert.match(example, /tooltipCaret=\{false\}/);
  const hours = render("Slider", { Type: "Range", Steps: "Discrete", Min: "00:00", Max: "24:00", Value: "06:00 – 18:00" });
  assert.match(hours.example, /defaultValue=\{\[6, 18\]\}/);
  assert.match(hours.example, /step=\{6\}/);
  const minutes = render("Slider", { Type: "Range", Min: "00:00", Max: "24:00", Value: "06:30-18:15" });
  assert.match(minutes.example, /defaultValue=\{\[390, 1095\]\}/);
  assert.match(minutes.example, /max=\{1440\}/);
});

test("99+ stays above the display cap in badges, tabs and lists", () => {
  const props = { Type: "Count", Count: "99+" };
  const children = { Badge: instance(props) };
  assert.match(render("Badge", props).example, /count=\{100\}/);
  assert.match(render("TabSecondary", { "Show badge": true }, children).example, /count: 100/);
  assert.match(render("ListTrailing", { Type: "Badge" }, children).example, /count: 100/);
});
