import { expect, test } from "vitest";
import { examples } from "../app/cosmos/examples";
import { initial, update } from "../app/cosmos/playgroundState";
import { brandedCode } from "../app/cosmos/playgroundCode";
import { measurements } from "../app/cosmos/Inspector";
import { directory } from "../app/cosmos/directory";
import { token } from "../app/cosmos/tokens-hero/token";

test("every variant links to component measurements at both pointer densities", () => {
  for (const [topic, example] of Object.entries(examples)) {
    const family = directory[topic].family ?? topic;
    const start = initial(topic, "");
    for (const variant of Object.keys(example.variants)) {
      const values = update(topic, start, { [example.variant]: variant });
      const settings = [values];
      for (const key of ["Size", "Shape", "Density"]) {
        for (const option of example.fields[key] ?? [])
          settings.push(update(topic, values, { [key]: option }));
      }
      for (const v of settings) {
        for (const touch of [false, true]) {
          for (const [, key] of measurements(topic, v, touch)) {
            const path = family + "." + key;
            expect(token(path)?.path, path).toBe(path);
          }
        }
      }
    }
  }
});

function code(topic, patch) {
  const values = update(topic, initial(topic, ""), patch);
  return brandedCode(examples[topic].code(values), "goibibo");
}

test("nested actions escape editable labels and keep handlers as expressions", () => {
  const label = 'Save "A" & <B> {now}';
  const menu = code("menu", { Mode: "nested", "Item 1.Label": label });
  expect(menu).toContain('return (\n    <div data-brand="goibibo">');
  expect(menu).toContain("label: " + JSON.stringify(label));
  expect(menu).toContain(
    "onSelect: () => setResult(" + JSON.stringify(label + " selected") + ")",
  );
  expect(menu).toContain("submenu:");
  const list = code("list", {
    "Item 1.Trailing type": "button",
    "Item 1.Title": label,
    "Item 2.Leading type": "checkbox",
  });
  expect(list).toContain("title={" + JSON.stringify(label) + "}");
  expect(list).toContain("onPress: () => setResult(");
  expect(list).toContain('selected={picked["Item 2"]}');
});

test("snippets preserve explicit opt-outs and omit simulated states", () => {
  const slider = code("slider", { "Show header": false, State: "dragged" });
  expect(slider).toContain("showHeader={false}");
  expect(slider).toContain("showTooltip={false}");
  expect(slider).not.toContain("dragged");
  expect(code("tooltip", { Type: "rich", "Show close": false })).toContain(
    "showClose={false}",
  );
  expect(code("tab", { Track: false })).toContain("showTrack={false}");
  expect(code("badge", { Count: "Infinity" })).toContain("count={0}");
});
