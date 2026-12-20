import { clamp } from "../clamp";
import { secondsPerMap } from "./camera";
import type { View } from "./network";

export type Position = [x: number, y: number, z: number];
type Key = [...Position, zoom: number];

// Start each group of four keys wide, with both arms of the fork in view.
// Move closer along the dotted join and arc back out to the next primitive.
const keys: Key[] = [
  [0, 18, 0, 0.83],
  [315, 22, 16, 0.845],
  [734, 144, 36, 1.15],
  [1010, 92, 4, 0.88],

  [1216, 151, -14, 0.78],
  [1280, 199, 6, 0.764],
  [1534, 519, 26, 0.815],
  [1220, 652, 5, 0.87],

  [1188, 722, -25, 0.79],
  [955, 802, -2, 0.83],
  [455, 972, 22, 1.23],
  [50, 890, 0, 0.89],

  [-316, 934, -16, 0.74],
  [-634, 898, 1, 0.835],
  [-1100, 899, 29, 1.03],
  [-1328, 676, 7, 0.805],

  [-1582, 478, -13, 0.711],
  [-1399, 209, 2, 0.765],
  [-724, 19, 30, 0.83],
  [-410, 12, 0, 0.9],
];

// Periodic Catmull–Rom interpolation keeps the position and velocity
// continuous, including through the last-to-first turn.
function pose(time: number) {
  // Ease through the reveal while the final leaves draw. Only the camera
  // changes pace. Its speed stays between 75% and 125% of the spline clock.
  const beat = (time * 4) / secondsPerMap;
  const frame = beat - Math.sin(((beat - 0.5) * Math.PI) / 2) / (2 * Math.PI);
  const i = Math.floor(frame);
  const t = frame - i;
  const at = (offset: number) => keys[(i + offset + keys.length) % keys.length];
  return at(0).map((b, axis) => {
    const a = at(-1)[axis],
      c = at(1)[axis],
      d = at(2)[axis];
    return (
      b +
      0.5 *
        t *
        (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
    );
  });
}

export function cameraFor(
  view: View,
  time: number,
  angled: boolean,
  dramatic: boolean,
) {
  const [cx, cy, cz, zoom] = pose(time);
  const phase = (2 * Math.PI * time) / ((keys.length * secondsPerMap) / 4);
  const yaw = angled ? -0.13 + 0.24 * Math.sin(2 * phase - 0.45) : 0;
  const pitch = angled ? 0.7 + 0.12 * Math.cos(3 * phase + 0.15) : 0;
  const bank = angled ? -0.08 + 0.1 * Math.sin(2 * phase + 0.9) : 0;
  const cY = Math.cos(yaw),
    sY = Math.sin(yaw);
  const cP = Math.cos(pitch),
    sP = Math.sin(pitch);
  const cB = Math.cos(bank),
    sB = Math.sin(bank);
  const framing = clamp(
    Math.min(view.width / 790, view.height / 325),
    0.42,
    1.32,
  );
  // Give forks room above and below the camera on portrait screens.
  const vertical = clamp((view.height / view.width) * 2.2, 1, 1.64);
  const focal = dramatic ? 655 : 855;
  const distance = focal / (1 + (zoom - 1) * (dramatic ? 1.48 : 1));

  // Rotate relative to the moving target before the perspective divide.
  // Rings and Bézier handles use the same lens as the node centres.
  return function project([x, y, z]: Position) {
    const dx = x - cx,
      dy = y - cy,
      dz = z - cz;
    const u = cY * dx + sY * dz,
      depth = cY * dz - sY * dx;
    const v = cP * dy - sP * depth;
    const zCamera = dy * sP + depth * cP;
    const scale = focal / Math.max(distance * 0.34, distance - zCamera);
    return {
      x: view.width * 0.5 + (u * cB - v * sB) * scale * framing,
      y: view.height * 0.5 + (v * cB + u * sB) * scale * framing * vertical,
      scale,
      zCamera,
    };
  };
}

export type Project = ReturnType<typeof cameraFor>;

export type Side = "above" | "below" | "left" | "right";
type Endpoint = { position: Position; side: Side };

export function curveBetween(
  from: Endpoint,
  to: Endpoint,
  project: Project,
  dotted: boolean,
) {
  const dx = to.position[0] - from.position[0];
  const dy = to.position[1] - from.position[1];
  const horizontal = Math.abs(dx) > Math.abs(dy);
  const span = horizontal ? dx : dy;
  const rise = horizontal ? dy : dx;
  // On compact screens the two Chip captions face each other. Take
  // their dotted connection around the outside of both captions.
  const wrap =
    dotted && !horizontal && from.side === "below" && to.side === "above";

  function handle({ position: [x, y, z], side }: Endpoint, direction: number) {
    // Keep the tangent clear of the label on each end. If the branch
    // heads towards its caption, turn later and start slightly away.
    const away = horizontal
      ? side === "above"
        ? 1
        : side === "below"
          ? -1
          : 0
      : side === "left"
        ? 1
        : side === "right"
          ? -1
          : 0;
    const across = direction * rise;
    const towardLabel = away * across < 0;
    let reach = towardLabel ? 0.8 : 0.29;
    let bend = towardLabel ? -0.1 * across : away ? 0.29 * across : 0;
    if (wrap) {
      reach = 0.1;
      bend = 0.84 * Math.abs(span);
    } else if (dotted) {
      bend = (away || Math.sign(span)) * Math.max(28, Math.abs(rise) * 0.2);
    }
    const along = direction * reach * span;
    const depth = z + direction * 0.46 * (to.position[2] - from.position[2]);
    return project(
      horizontal ? [x + along, y + bend, depth] : [x + bend, y + along, depth],
    );
  }
  const start = project(from.position),
    first = handle(from, 1),
    last = handle(to, -1),
    end = project(to.position);
  return `M${start.x} ${start.y} C${first.x} ${first.y} ${last.x} ${last.y} ${end.x} ${end.y}`;
}
