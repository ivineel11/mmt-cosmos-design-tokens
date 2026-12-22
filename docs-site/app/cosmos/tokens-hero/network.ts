import { token } from "./token";
import { clamp } from "../clamp";

export type Layout = "Structured" | "Organic" | "Spatial";
export const roles = ["Primitive", "Semantic", "Component"];
export const duration = 6500;

// Endpoints set the editorial order only. Discover the nodes, their values
// and the exact topology from the same aliases that power the explorer.
export function scene(...paths: string[]) {
  const leaves = paths.map(token);
  const sources = leaves.map((leaf) => token(leaf.reference!));
  const semantics = [...new Set(sources)];
  const root = token(semantics[0].reference!);
  if (semantics.some((item) => item.reference !== root.path)) {
    throw new Error(
      "The reel needs a shared primitive for " + paths.join(", "),
    );
  }
  const value = String(root.value);
  // Offsets in milliseconds leave time to read the first complete
  // chain before revealing its siblings and the second semantic role.
  const delays = [
    [0],
    [510, 2590],
    semantics.length === 1 ? [1040, 2040, 2920] : [1040, 2040, 3120, 3690],
  ];
  const tiers = [[root], semantics, leaves];
  const entries = tiers.flat();
  const nodes = tiers.flatMap((tier, level) =>
    tier.map((entry, row) => ({
      id: entries.indexOf(entry),
      path: entry.path,
      parent: entries.findIndex((t) => t.path === entry.reference),
      delay: delays[level][row],
      level,
      row,
    })),
  );
  return { nodes, value, branches: semantics.length, ends: leaves.length };
}

export const scenes = [
  scene(
    "button.bg-primary-default",
    "switch.track-on-default",
    "checkbox.focus-ring",
    "tab.focus-ring",
  ),
  scene(
    "button.padding-x-lg",
    "tab.primary-padding-x",
    "snackbar.margin-mobile",
  ),
  scene(
    "input.label-error",
    "radio.description-error",
    "badge.dot-danger",
    "badge.bg-strong-danger",
  ),
  scene("button.radius-md", "chip.radius-md", "tab.radius"),
  scene(
    "badge.dot-success",
    "badge.bg-strong-success",
    "snackbar.icon-tinted-success",
  ),
];

export type Scene = (typeof scenes)[number];
export type ReelNode = Scene["nodes"][number];
export type View = { width: number; height: number };
export type Point = { x: number; y: number; r: number };

// A narrow map grows down from the source with one text column per
// semantic branch. The same relationships and timings are used throughout.
function compactPosition(
  node: ReelNode,
  story: Scene,
  view: View,
  layout: Layout,
  eye: number,
) {
  const { width: w, height: h } = view;
  const { level, row } = node;
  const pair = story.branches === 2;
  const branch = level === 2 ? story.nodes[node.parent].row : row;
  const column = pair ? branch * w * 0.5 + 18 : 0.108 * w;
  const shift = layout === "Spatial" ? eye * [6, 2, -2][level] : 0;
  const step = layout === "Organic" ? (row % 2 ? 6 : -2) : 0;
  const indent = pair ? 20 : w * 0.21;
  const x = [w * 0.5 - 56, column, column + indent + step][level];
  const leaf = pair ? [0.64, 0.88][row % 2] : [0.54, 0.73, 0.92][row];
  const y = h * [0.097, pair ? 0.39 : 0.33, leaf][level];
  const r =
    [19, 10, 6][level] * (layout === "Spatial" ? [1.16, 0.98, 0.87][level] : 1);
  return { x: x + shift, y, r };
}

export function position(
  node: ReelNode,
  story: Scene,
  view: View,
  layout: Layout,
  eye: number,
): Point {
  const { width: w, height: h } = view;
  const { level, row } = node;
  if (w < 590) return compactPosition(node, story, view, layout, eye);

  const single = story.branches === 1;
  const margin = layout === "Spatial" ? 25 : 0;
  const columns = [
    Math.max(w * 0.145 + 34, 145) + margin,
    0.462 * w,
    w - clamp(w * 0.26, 190, 232) - margin,
  ];
  const rows = [
    [0.5],
    single ? [0.5] : [0.285, 0.715],
    story.ends === 4 ? [0.12, 0.36, 0.64, 0.88] : [0.15, 0.5, 0.85],
  ];
  let x = columns[level];
  let y = h * rows[level][row];
  let r = [25, 15, 9][level] * clamp(h / 300, 0.8, 1.18);
  if (layout === "Organic") {
    const breadth = Math.min(56, (w - 510) * 0.125);
    const dx = [
      [0.21],
      single ? [-0.35] : [-0.74, 0.77],
      [-0.84, 0.1, -0.58, 0.06],
    ];
    const dy = [
      [-0.034],
      single ? [-0.07] : [0.018, 0.004],
      [-0.014, 0.015, -0.012, 0.016],
    ];
    x += breadth * dx[level][row];
    y += h * dy[level][row];
  }
  if (layout === "Spatial") {
    // Perspective projection from a camera slowly passing the three planes.
    const u = [[0], single ? [0] : [0.7, -0.7], [-0.65, 0.65, -0.65, 0.65]][
      level
    ][row];
    const z = [178, 0, -165][level] - u * 48;
    const scale = 900 / (900 - z);
    const spread = Math.min(66, (w - 520) * 0.194);
    x += u * spread * scale + eye * (scale - 1) * 56;
    y += (u * -0.035 + eye * (scale - 1) * 0.1) * h;
    r *= scale;
  }
  return { x, y, r };
}

export function curve(
  layout: Layout,
  from: Point,
  to: Point,
  node: ReelNode,
  view: View,
) {
  const { row } = node;
  const dx = to.x - from.x;
  const start = `M${from.x} ${from.y}`;
  const end = `${to.x} ${to.y}`;
  if (view.width < 590) {
    const dy = to.y - from.y;
    if (node.level === 1) {
      const sway = layout === "Organic" ? dx * 0.2 : 0;
      return `${start} C${from.x + sway} ${from.y + dy * 0.68} ${to.x - sway} ${to.y - dy * 0.62} ${end}`;
    }
    // The last child follows the spine of its branch to its final bend.
    const dir = layout === "Organic" ? -7 : 0;
    return `${start} C${from.x + dir} ${from.y + dy * 0.58} ${from.x + dir} ${to.y} ${end}`;
  }
  if (layout === "Spatial") {
    return `${start} Q${from.x + dx * 0.56} ${(from.y + to.y) * 0.5 - 10} ${end}`;
  }
  const bend =
    layout === "Organic"
      ? (row % 2 ? 1 : -1) *
        Math.min(46, Math.abs(dx) * 0.32, view.height * 0.145)
      : 0;
  return `${start} C${from.x + dx * 0.54} ${from.y + bend} ${to.x - dx * 0.52} ${to.y - bend} ${end}`;
}

// A foreshortened point grid makes the separation of the planes visible
// even when motion is reduced or the comparison is paused.
export function sheet(column: Point, level: number, view: View) {
  let d = "";
  const span = Math.min(view.width * 0.082, 74);
  for (let i = -4; i <= 4; i++) {
    for (let j = -6; j <= 6; j++) {
      const u = i / 4,
        v = j / 6;
      const scale = 900 / (900 - [178, 0, -165][level] + u * 48);
      const x = column.x + (u * span + v * 7) * scale;
      const y = view.height * (0.5 + (0.31 * v - 0.064 * u) * scale);
      d += `M${x.toFixed(1)} ${y.toFixed(1)}h.01`;
    }
  }
  return d;
}
