import { expect, test } from "vitest";
import {
  base,
  defaults,
  easeAt,
  landing,
  pilotIds,
  readPreset,
  sample,
  sequence,
  starting,
} from "../app/cosmos/motion-lab/motion";

function preset(id) {
  return {
    ...starting(id),
    format: "cosmos-motion",
    version: 1,
    brand: "mybiz",
    name: "Trip search",
    reducedMotion: false,
    fallback: "instant",
    selected: 0,
  };
}

test.each(pilotIds)("%s starts and ends at rest with immediate reduced feedback", (id) => {
  const c = starting(id),
    v = c.versions[0],
    s = sequence(c);
  expect(sample(v, s, 0, id)).toBe(0);
  expect(sample(v, s, s.start + v.inMs, id)).toBe(1);
  expect(sample(v, s, s.end, id)).toBe(0);
  for (const at of [s.start, s.turn - 1, s.turn, s.end]) {
    expect(sample(v, s, at, id, true)).toBe(sample(base, s, at, id));
  }
});

test.each(["early", "late"])(
  "%s reversal continues from the current position in both editable lanes",
  (scenario) => {
    const c = starting("switch");
    c.scenario = scenario;
    c.versions.push({ ...defaults("switch", 1), inMs: 260 });
    const s = sequence(c);
    expect(s.turn - s.start).toBe(scenario === "early" ? 78 : 182);
    for (const v of c.versions) {
      expect(sample(v, s, s.turn - 0.01, c.component)).toBeCloseTo(
        sample(v, s, s.turn, c.component),
        3,
      );
      expect(sample(v, s, s.turn + 10, c.component)).toBeLessThan(sample(v, s, s.turn, c.component));
      expect(sample(v, s, s.end, c.component)).toBe(0);
    }
  },
);

test("drag preview tracks the pointer even in reduced motion and only the release can overshoot", () => {
  const c = starting("segmented");
  c.scenario = "drag";
  const v = { ...c.versions[0], bouncePercent: 12 };
  const s = sequence(c);
  const held = (s.start + s.turn) / 2;
  expect(sample(v, s, held, c.component)).toBe(0.36);
  expect(sample(v, s, held, c.component, true)).toBe(0.36);
  expect(sample(v, s, s.turn, c.component, true)).toBe(1);
  expect(sample(v, s, s.turn + v.outMs * 0.8, c.component)).toBeGreaterThan(1);
  expect(sample(v, s, s.end, c.component)).toBe(1);
  expect(landing(c.versions[0])).toEqual(c.versions[0].ease);
  expect(easeAt(0.8, v.ease)).toBeLessThan(1);
});

test.each(pilotIds)(
  "%s retains both named options and the selected brand after JSON transfer",
  (id) => {
    const original = preset(id);
    original.versions.push({ ...defaults(id, 1), name: "Quick return", outMs: 80 });
    original.selected = 1;
    const check = readPreset(JSON.parse(JSON.stringify({ ...original, unknown: "discard" })));
    expect(check).toEqual(original);
  },
);

test("a file cannot supply out-of-range values, arbitrary curves or unexpected scenarios", () => {
  const p = preset("button");
  for (const change of [
    { version: 2 },
    { component: "toString" },
    { brand: "__proto__" },
    { scenario: "drag" },
    { selected: -1 },
    { versions: [] },
    { versions: [...p.versions, ...p.versions, ...p.versions] },
  ]) {
    expect(() => readPreset({ ...p, ...change })).toThrow();
  }
  for (const change of [
    { name: "" },
    { inMs: -1 },
    { outMs: Infinity },
    { depthPercent: 10 },
    { bouncePercent: 1 },
    { ease: [0, 1, 1, 2] },
    { ease: "linear" },
  ]) {
    expect(() => readPreset({ ...p, versions: [{ ...p.versions[0], ...change }] })).toThrow();
  }
});
