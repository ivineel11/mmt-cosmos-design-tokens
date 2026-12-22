import { clamp } from "../clamp";
import { radius, ramp, secondsPerMap } from "./camera";
import { scene, type Scene, type View } from "./network";
import { cameraFor, type Position, type Side } from "./flight";

// Leaf order follows the camera, entering via the first and leaving via
// the last. Both alias levels and their values come from the explorer.
export const journey = [
  scene(
    "checkbox.focus-ring",
    "tab.focus-ring",
    "switch.track-on-default",
    "button.bg-primary-default",
  ),
  scene(
    "button.padding-x-lg",
    "switch.thumb-size-sm",
    "tab.primary-padding-x",
    "tooltip.screen-margin",
  ),
  scene(
    "tooltip.radius",
    "tab.radius",
    "button.radius-md",
    "snackbar.control-radius",
  ),
  scene(
    "snackbar.icon-tinted-success",
    "badge.bg-strong-success",
    "badge.dot-success",
  ),
  scene(
    "badge.dot-danger",
    "badge.bg-strong-danger",
    "input.label-error",
    "checkbox.description-error",
  ),
];

const near = (i: number) => (i + journey.length) % journey.length;
const family = (path: string) => path.split(".")[0];

type Placement = [
  ...Position,
  side: Side,
  compactSide?: Side,
  compactOffset?: number,
];

// Locations are fixed in the network, including the return to Azure.
// Each row follows the order in which its nodes are drawn. Compact offsets
// shift the caption by a fraction of its width to clear a nearby curve.
const layout: Placement[][] = [
  [
    [-500, -44, 17, "above"],
    [-245, 82, -20, "below"],
    [-563, 136, -26, "left", "below"],
    [0, -31, 0, "above"],
    [233, 18, -12, "below"],
    [492, -95, -26, "above"],
    [543, 116, 31, "below"],
  ],
  [
    [900, 120, 36, "below"],
    [1210, 175, -10, "below", "below", 0.17],
    [1060, -4, -21, "above"],
    [1310, 16, -28, "right"],
    [1040, 308, 9, "left", "below"],
    [1522, 302, 24, "right", "below", -0.29],
  ],
  [
    [1536, 589, 30, "right", "above", -0.29],
    [1120, 768, -12, "below", "below", -0.06],
    [1165, 572, 2, "right", "above"],
    [1328, 881, -22, "right", "below"],
    [806, 670, -25, "above"],
    [728, 890, 25, "below"],
  ],
  [
    [320, 970, 26, "below"],
    [0, 837, -18, "above"],
    [-267, 1002, -8, "below"],
    [-576, 914, -20, "above"],
    [-870, 795, -5, "above"],
    [-846, 985, 41, "below"],
  ],
  [
    [-1275, 817, 18, "below"],
    [-1550, 670, -11, "left", "below"],
    [-1197, 580, -28, "above"],
    [-1644, 419, -22, "left", "right"],
    [-1516, 277, -15, "left"],
    [-1479, 97, -21, "left"],
    [-1134, 142, 22, "above"],
  ],
];

function stops(story: Scene, index: number) {
  const { nodes, branches, ends } = story;
  const first = 1 + branches;
  const last = nodes.length - 1;
  const incoming = nodes[first];
  const previous = journey[near(index - 1)].nodes;
  const outgoing = previous.at(-1)!;
  if (family(outgoing.path) !== family(incoming.path))
    throw new Error(
      "A dotted link must join two properties of the same component",
    );
  const trunk = nodes[1].path;
  const paired = branches === 2;
  const fork = paired ? nodes[2].path : trunk;
  function stop(id: number, from: string, cue: number) {
    const node = nodes[id];
    if (
      id !== first &&
      nodes[node.parent]?.path !== from &&
      !nodes.some((source) => source.path === from && source.parent === node.id)
    ) {
      throw new Error(`No token reference between ${from} and ${node.path}`);
    }
    const sibling = previous.at(-2)!;
    const join =
      ends === 4 &&
      id === first + 1 &&
      family(node.path) === family(sibling.path);
    return {
      node,
      from,
      cue,
      bridge: id === first,
      sibling: join ? sibling.path : undefined,
    };
  }
  return [
    stop(first, outgoing.path, -4.36),
    stop(1, incoming.path, -3.31),
    ...(ends === 4 ? [stop(first + 1, trunk, -2.48)] : []),
    stop(0, trunk, -1.61),
    ...(paired ? [stop(2, nodes[0].path, -0.56)] : []),
    stop(last - 1, fork, paired ? 0.23 : -0.28),
    stop(last, fork, 1.03),
  ].map((stop, i) => {
    const [x, y, z, side, compactSide = side, compactOffset = 0] =
      layout[index][i];
    return {
      ...stop,
      story,
      position: [x, y, z] as Position,
      side,
      compactSide,
      compactOffset,
    };
  });
}
const route = journey.map(stops);

export function travel(
  view: View,
  time: number,
  dramatic: boolean,
  angled: boolean,
) {
  const project = cameraFor(view, time, angled, dramatic);
  const { width, height } = view;
  const narrow = width < 590;
  const separation = narrow ? 13 : 36;
  const font = clamp(width * 0.0148, 11, 13.6);
  const phase = time / secondsPerMap;
  const points = route.flatMap((branch, i) => {
    const origin = branch.find((stop) => stop.node.level === 0)!.position;
    // Re-arm the drawing only on the far side of the closed path.
    const elapsed =
      (((phase - i + journey.length + 3) % journey.length) - 3) * secondsPerMap;
    return branch.map((stop) => {
      const { node, position } = stop;
      const side = narrow ? stop.compactSide : stop.side;
      const since = elapsed - stop.cue;
      const { x, y, scale: zScale, zCamera } = project(position);
      const scale = ramp(-0.1, 0.36, since);
      const r = radius * clamp(zScale, 0.53, 2.3) * (narrow ? 0.88 : 1);
      const [u, v, z] = position;
      const axisX = project([u + 1, v, z]),
        axisY = project([u, v + 1, z]);
      const axisLength = Math.hypot(axisX.x - x, axisX.y - y);
      const axes = angled
        ? [
            (axisX.x - x) / axisLength,
            (axisX.y - y) / axisLength,
            (axisY.x - x) / axisLength,
            (axisY.y - y) / axisLength,
          ]
        : null;
      const hold =
        node.level === 1
          ? 5.1
          : stop.bridge
            ? 3.86
            : node.level === 2
              ? 3.4
              : 3.66;
      const softness = ramp(hold, hold + 1.45, since);
      const blur =
        (dramatic ? 3.6 : 2.2) * softness +
        ramp(85, 300, Math.abs(zCamera)) * (dramatic ? 2 : 1.1);
      const limit = width < 320 ? 15 : narrow ? 16 : width < 740 ? 20 : 25;
      const path = node.path;
      const caption =
        path.length <= limit
          ? path
          : path.slice(0, limit - 8) + "…" + path.slice(-7);
      const blockWidth = Math.max(65, Math.ceil(caption.length * font * 0.606));
      const blockHeight = (node.level === 0 ? 4.65 : 3.05) * font;
      const gap = r + (narrow ? 6 : 9);
      const vertical = side === "above" || side === "below";
      // Let a caption slide a little along its ring near the sides.
      const pad = blockWidth / 2 + (narrow ? 12 : 18);
      // Leave the outside of a fork free for the arriving component names.
      const inset =
        node.level === 1 && stop.story.branches === 2
          ? Math.sign(origin[0] - u) * blockWidth * (narrow ? 0.27 : 0.15)
          : narrow
            ? stop.compactOffset * blockWidth
            : 0;
      const slide = blockWidth * (narrow ? (stop.bridge ? 0.22 : 0.36) : 0.14);
      const cx = vertical
        ? clamp(
            clamp(x + inset, pad, width - pad),
            inset > 0 ? x + inset : x - slide,
            inset < 0 ? x + inset : x + slide,
          )
        : x + (side === "right" ? 1 : -1) * (gap + blockWidth / 2);
      const cy =
        y +
        (side === "below" ? 1 : side === "above" ? -1 : 0) *
          (gap + blockHeight / 2);
      const edge = Math.min(
        x,
        width - x,
        y,
        height - y,
        cx - blockWidth / 2,
        width - cx - blockWidth / 2,
        cy - blockHeight / 2,
        height - cy - blockHeight / 2,
      );
      return {
        ...stop,
        side,
        caption,
        x,
        y,
        r,
        axes,
        scale,
        since,
        blur,
        tint: (1 - softness) * (1 - ramp(1.3, 3.25, since)),
        labelBlur: softness * (dramatic ? 2.7 : 1.6),
        labelFade:
          ramp(0, 0.36, since) *
          ramp(0, 15, edge) *
          (1 - ramp(hold + 1.55, hold + 2.85, since)),
        labelX: vertical ? cx : x,
        cx,
        cy,
        blockWidth,
        blockHeight,
      };
    });
  });
  // Only labels yield space. The graph itself stays connected.
  for (const p of points) {
    if (!p.labelFade) continue;
    for (const other of points) {
      if (p === other || !other.scale) continue;
      const dx = Math.abs(p.cx - other.x) - p.blockWidth / 2;
      const dy = Math.abs(p.cy - other.y) - p.blockHeight / 2;
      p.labelFade *=
        1 -
        other.scale * (1 - ramp(other.r + 8, other.r + 18, Math.max(dx, dy)));
      if (other.since >= p.since || !other.labelFade) continue;
      const gap = Math.max(
        Math.abs(p.cx - other.cx) - (p.blockWidth + other.blockWidth) / 2,
        Math.abs(p.cy - other.cy) - (p.blockHeight + other.blockHeight) / 2,
      );
      p.labelFade *=
        1 -
        (1 - ramp(separation, separation + 10, gap)) *
          ramp(0, 0.3, other.labelFade);
    }
  }
  return { points, project };
}
