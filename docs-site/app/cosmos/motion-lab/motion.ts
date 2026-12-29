export const pilots = {
  button: {
    title: "Button",
    action: "Press & release",
    hint: "Press and hold, then drag off to cancel.",
    terms: ["Press duration", "Release duration"],
    property: "Press response",
  },
  switch: {
    title: "Switch",
    action: "Toggle on & off",
    hint: "Toggle again mid-slide to reverse the thumb.",
    terms: ["On duration", "Off duration"],
    property: "Thumb position",
  },
  segmented: {
    title: "Segmented control",
    action: "Tap & return",
    hint: "Tap an option or drag the selected segment.",
    terms: ["Tap duration", "Drag settle"],
    property: "Thumb position",
  },
  menu: {
    title: "Menu",
    action: "Open & close",
    hint: "Open the menu, then choose an option or press Escape.",
    terms: ["Enter duration", "Exit duration"],
    property: "Opacity",
  },
};
export type Pilot = keyof typeof pilots;
export const brands = { mmt: "MakeMyTrip", mybiz: "myBiz", goibibo: "Goibibo" };
export type Brand = keyof typeof brands;
export type Curve = [number, number, number, number];
export const curves: Record<string, Curve> = {
  "Ease out": [0.22, 0.68, 0.32, 1],
  "Ease in-out": [0.65, 0, 0.35, 1],
  "Quick settle": [0.19, 1, 0.22, 1],
  Linear: [0, 0, 1, 1],
};
export type Treatment = {
  name: string;
  inMs: number;
  outMs: number;
  ease: Curve;
  depthPercent: number;
  bouncePercent: number;
};
export const scenarios = {
  normal: "Full cycle",
  early: "Reverse at 30%",
  late: "Reverse at 70%",
  drag: "Drag & release",
};
export type Scenario = keyof typeof scenarios;
export type Comparison = {
  component: Pilot;
  versions: Treatment[];
  scenario: Scenario;
  wide: boolean;
};
export type Preset = Comparison & {
  format: "cosmos-motion";
  version: 1;
  name: string;
  brand: Brand;
  reducedMotion: boolean;
  fallback: "instant";
  selected: number;
};
export const pilotIds = Object.keys(pilots) as Pilot[];
export const base: Treatment = {
  name: "Reference",
  inMs: 0,
  outMs: 0,
  ease: curves.Linear,
  depthPercent: 0,
  bouncePercent: 0,
};
export function defaults(component: Pilot, index = 0): Treatment {
  const name = index === 0 ? "Version A" : "Version B";
  const common = { ...base, name, ease: curves["Ease out"] };
  switch (component) {
    case "button":
      return { ...common, inMs: 120, outMs: 180, depthPercent: 2.5 };
    case "switch":
      return { ...common, inMs: 180, outMs: 180, ease: curves["Ease in-out"] };
    case "segmented":
      return { ...common, inMs: 210, outMs: 240, ease: curves["Ease in-out"] };
    case "menu":
      return { ...common, inMs: 180, outMs: 130, depthPercent: 4 };
  }
}
export function starting(component: Pilot): Comparison {
  return { component, scenario: "normal", wide: false, versions: [defaults(component)] };
}
export function workspace() {
  return {
    button: starting("button"),
    switch: starting("switch"),
    segmented: starting("segmented"),
    menu: starting("menu"),
  };
}

// Treat imported files and browser storage alike. Reconstruct known fields only.
const record = (x: unknown): x is Record<string, unknown> =>
  !!x && typeof x === "object" && !Array.isArray(x);
const between = (x: unknown, lo: number, hi: number) =>
  typeof x === "number" && Number.isFinite(x) && x >= lo && x <= hi;
const short = (x: unknown): x is string =>
  typeof x === "string" && x.trim().length > 0 && x.length <= 40;
function treatment(x: unknown, id: Pilot): x is Treatment {
  return (
    record(x) &&
    short(x.name) &&
    between(x.inMs, 40, 600) &&
    between(x.outMs, 40, 600) &&
    between(x.depthPercent, 0, id === "button" ? 5 : id === "menu" ? 10 : 0) &&
    between(x.bouncePercent, 0, id === "segmented" ? 12 : 0) &&
    Array.isArray(x.ease) &&
    x.ease.length === 4 &&
    x.ease.every((n) => between(n, 0, 1))
  );
}
export function readPreset(x: unknown): Preset {
  const error = new Error("Choose a valid Cosmos Motion Lab v1 JSON file.");
  if (
    !record(x) ||
    x.format !== "cosmos-motion" ||
    x.version !== 1 ||
    !short(x.name) ||
    typeof x.component !== "string" ||
    !Object.hasOwn(pilots, x.component) ||
    typeof x.brand !== "string" ||
    !Object.hasOwn(brands, x.brand) ||
    typeof x.scenario !== "string" ||
    !Object.hasOwn(scenarios, x.scenario) ||
    (x.scenario === "drag" && x.component !== "segmented") ||
    typeof x.wide !== "boolean" ||
    typeof x.reducedMotion !== "boolean" ||
    x.fallback !== "instant" ||
    !Array.isArray(x.versions) ||
    ![1, 2].includes(x.versions.length) ||
    typeof x.selected !== "number" ||
    !Number.isInteger(x.selected) ||
    !x.versions[x.selected]
  )
    throw error;
  const component = x.component as Pilot;
  const versions = x.versions.map((v: unknown) => {
    if (!treatment(v, component)) throw error;
    const { name, inMs, outMs, ease, depthPercent, bouncePercent } = v;
    return { name, inMs, outMs, ease, depthPercent, bouncePercent };
  });
  return {
    format: "cosmos-motion",
    version: 1,
    name: x.name,
    component,
    brand: x.brand as Brand,
    scenario: x.scenario as Scenario,
    wide: x.wide,
    reducedMotion: x.reducedMotion,
    fallback: "instant",
    selected: x.selected,
    versions,
  };
}

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const cubic = (u: number, a: number, b: number) => 3 * u * (1 - u) * ((1 - u) * a + u * b) + u * u * u;
export function easeAt(t: number, [x1, y1, x2, y2]: Curve) {
  if (t <= 0 || t >= 1) return clamp(t);
  let lo = 0,
    hi = 1;
  for (let i = 0; i < 16; i++) {
    const u = (lo + hi) / 2;
    if (cubic(u, x1, x2) < t) lo = u;
    else hi = u;
  }
  return cubic((lo + hi) / 2, y1, y2);
}
// A single small overshoot, only on release from direct manipulation.
// The live CSS transition and the scrubber use the same control points.
export function landing(v: Treatment): Curve {
  return v.bouncePercent ? [0.2, 0.72, 0.28, 1 + v.bouncePercent / 40] : v.ease;
}
export const cssCurve = (points: Curve) => "cubic-bezier(" + points.join(",") + ")";
export type Sequence = { start: number; turn: number; end: number; drag: boolean };
export function sequence(c: Comparison): Sequence {
  const start = 60;
  const longest = Math.max(...c.versions.map((v) => v.inMs));
  const exit = Math.max(
    ...c.versions.map((v) => (c.component === "segmented" && c.scenario !== "drag" ? v.inMs : v.outMs)),
  );
  const drag = c.scenario === "drag";
  // All columns receive both inputs at the same instant.
  const delay = drag
    ? 340
    : c.scenario === "early"
      ? longest * 0.3
      : c.scenario === "late"
        ? longest * 0.7
        : longest + (c.component === "button" ? 90 : 240);
  const turn = start + Math.round(delay);
  return { start, turn, end: Math.ceil((turn + exit + 80) / 50) * 50, drag };
}
export function sample(v: Treatment, s: Sequence, ms: number, pilot: Pilot, reduced = false) {
  if (ms < s.start) return 0;
  if (s.drag) {
    // Release short of the middle option, then settle on it.
    if (ms < s.turn) return (0.72 * (ms - s.start)) / (s.turn - s.start);
    return reduced || !v.outMs ? 1 : 0.72 + 0.28 * easeAt((ms - s.turn) / v.outMs, landing(v));
  }
  if (reduced || !v.inMs) return ms < s.turn ? 1 : 0;
  const enter = easeAt((Math.min(ms, s.turn) - s.start) / v.inMs, v.ease);
  const exitMs = pilot === "segmented" ? v.inMs : v.outMs;
  // CSS shortens a transition reversed mid-flight by the progress already made.
  const remaining = exitMs * enter;
  return ms < s.turn
    ? enter
    : remaining === 0
      ? 0
      : enter * (1 - easeAt((ms - s.turn) / remaining, v.ease));
}
