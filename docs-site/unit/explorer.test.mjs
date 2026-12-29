import { expect, test } from "vitest";
import brands from "../data/cosmos/brands.json";
import componentUsage from "../data/cosmos/componentUsage.json";
import { catalogue, searchRows } from "../app/cosmos/explorerData";
import { matches } from "../app/cosmos/matchToken";

const base = catalogue(brands.find((b) => b.name === "MakeMyTrip"));
const fill = "color.control-brand";

test("state layer usage includes shared controls and excludes Storybook comparisons", () => {
  expect(componentUsage["checkbox.bg-selected-default"]).toEqual(["checkbox", "list"]);
  expect(componentUsage["radio.border-selected-default"]).toEqual(["list", "radio"]);
  expect(componentUsage["radio.description-default"]).toEqual(["radio"]);
  expect(componentUsage["radio.state-layer-opacity-hover"]).toEqual(["radio"]);
  expect(componentUsage["checkbox.control-size-lg"]).toEqual(["checkbox"]);
  expect(componentUsage["opacity.state-layer-hover"]).toContain("chip");
  expect(Object.values(componentUsage).flat()).not.toContainEqual(
    expect.stringMatching(/-state-layers$/),
  );
});

test("switching brands resolves both value and alias without changing the base", () => {
  const biz = catalogue(brands.find((b) => b.name === "myBiz"));
  expect(biz.byName.get(fill).item).toMatchObject({
    value: "#FF4929",
    reference: "color.pomegranate.400",
  });
  expect(biz.usedBy.get("color.pomegranate.400")).toContain(fill);
  expect(base.byName.get(fill).item).toMatchObject({
    value: "#0088FF",
    reference: "color.azure.700",
  });
  expect(biz.byName.get("space.md").item).toEqual(
    base.byName.get("space.md").item,
  );
});

test("an exact platform identifier outranks tokens referring to it", () => {
  expect(searchRows(base.rows, "  COLOR.CONTROL-BRAND ")[0].item.path).toBe(
    fill,
  );
  expect(searchRows(base.rows, "color/control-brand")[0].item.path).toBe(fill);
  expect(searchRows(base.rows, "nonexistent.token")).toEqual([]);
});

test("filtering includes the alias and value but excludes unrelated tokens", () => {
  const { item } = base.byName.get(fill);
  expect(matches(item, " COLOR.AZURE.700 ")).toBe(true);
  expect(matches(item, "#0088ff")).toBe(true);
  expect(matches(item, "space.md")).toBe(false);
  expect(matches(item, "")).toBe(true);
});
