import { clamp } from "../clamp";
import { position, type Scene, type View, type ReelNode } from "./network";

export const cameras = [
  "Tracking shot",
  "Dolly zoom",
  "Rack focus",
  "Orbit",
  "Dolly + focus",
] as const;
export type Camera = (typeof cameras)[number];
// The camera and the drawing share four units of choreography per map.
// Change the playback duration here without changing their relative timing.
export const secondsPerMap = 7;
export const cueSpan = 4;
export const radius = 12;

export function ramp(a: number, b: number, t: number) {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
}

// All branches share one time axis. A shot is already in flight when it
// reaches t=0 and is still leaving as the next one takes over at t=4.
export function shot(
  story: Scene,
  view: View,
  camera: Camera,
  dramatic: boolean,
  t: number,
  still: boolean,
) {
  const { width: w, height: h } = view;
  const compact = w < 590;
  const strength = compact ? 0.52 : 1;
  const follow = camera === "Tracking shot";
  const dolly = camera === "Dolly zoom";
  const rack = camera === "Rack focus";
  const orbit = camera === "Orbit";
  const enter = 1 - ramp(-0.8, 0.54, t);
  const exit = ramp(3.22, 4.92, t);
  const fade = still ? 1 : ramp(-0.78, -0.1, t) * (1 - ramp(3.55, 5.06, t));
  const first = ramp(-0.12, 1.29, t);
  const reveal = ramp(0.65, 2.14, t);
  const travel = enter - exit;
  const selectBranch = story.branches === 2 ? ramp(1.25, 1.88, t) : 0;
  const focus =
    first -
    selectBranch * ramp(1.24, 1.65, t) * 0.48 +
    selectBranch * ramp(1.7, 2.44, t) * 0.48;
  const lens = w * 0.87;
  const base = story.nodes.map((node) =>
    position(node, story, view, "Structured", 0),
  );
  const pivot = dolly ? base[0] : { x: w * 0.462, y: h * 0.5 };
  const move = dramatic ? 1 : 0.52;

  // Move the camera along its axis and compensate with the focal length.
  // Objects in the anchor plane stay fixed. Objects behind it spread out.
  const distance = dolly
    ? 1.15 -
      (dramatic ? 1.01 : 0.83) *
        (1 - ramp(-0.18, 2.77, t) + ramp(2.77, 4.45, t))
    : 1;
  const yaw = orbit
    ? strength * move * (1.16 - 2.32 * ramp(-0.66, 4.48, t))
    : 0;
  const tilt = orbit ? strength * move * 0.27 * Math.sin(1.55 * t - 0.95) : 0;
  const drift = (0.5 - first) * 0.09 + (reveal - 0.5) * 0.06;
  const zoom = follow
    ? 1 +
      strength *
        move *
        ((dramatic ? 0.78 : 0.74) * (1 - reveal) +
          exit * 0.32 -
          0.09 * ramp(1.74, 3.41, t))
    : rack
      ? 1 +
        strength *
          move *
          (0.145 * Math.cos(1.38 * t - 0.6) + 0.063 + exit * 0.65)
      : orbit
        ? 1 + 0.14 * move * Math.sin(t * 1.42)
        : 1;

  const cues = story.nodes.map((node) =>
    node.level === 0 ? -0.55 : node.delay * 0.00062,
  );
  const depths = story.nodes.map(({ level, row, parent }) => {
    const lower = story.branches === 2 && (level === 1 ? row : parent - 1) > 0;
    return dolly
      ? [0, -0.16, -0.4][level] - (lower ? 0.1 : 0)
      : [0.17, 0.025, -0.105][level] +
          (lower ? -0.09 : 0) +
          (level === 2 && row % 2 ? 0.05 : 0);
  });
  function project(node: ReelNode) {
    const { id, level, row, parent } = node;
    const p = base[id];
    const cue = cues[id];
    const z = depths[id];
    // Unproject the authored wide composition, rotate in world space, then
    // project again. Depth also controls ring size and the circle of confusion.
    const x = (p.x - pivot.x) * (1 - z),
      y = (p.y - pivot.y) * (1 - z);
    const rotatedX = x * Math.cos(yaw) + z * lens * Math.sin(yaw);
    const rotatedZ = z * Math.cos(yaw) - (x / lens) * Math.sin(yaw);
    const rotatedY = y * Math.cos(tilt) - rotatedZ * lens * Math.sin(tilt);
    const depth = rotatedZ * Math.cos(tilt) + (y / lens) * Math.sin(tilt);
    const scale = (distance * zoom) / (distance - depth);
    let dx = 0;
    let dy: number;
    if (follow) {
      // Track the advancing tip, then pull back to let both forks read.
      const lead = 0.23 * zoom * (1 - first) - 0.17 * (first - reveal);
      dx =
        strength *
        (lead * move +
          0.5 * enter -
          0.88 * exit +
          0.032 * Math.sin(2.44 * t + 1.45));
      dy =
        strength *
        move *
        ((story.branches === 2 ? 0.188 : 0.074) * (first - reveal) -
          0.034 * Math.sin(t * 2.4 + 0.65));
    } else if (orbit) {
      dx = 0.32 * travel + 0.055 * Math.cos(0.95 * t);
      dy = 0.17 * travel;
    } else if (rack) {
      dx = strength * drift * move;
      dy =
        0.47 * travel + strength * move * (0.092 * Math.sin(t * 1.7) - 0.026);
    } else {
      // A small change in viewing height makes the near/far planes separate.
      dy = -z * 0.17 * Math.sin(1.36 * t) * move;
    }
    const rotated = {
      x: pivot.x + rotatedX * scale + (dx * w) / (1 - depth),
      y: pivot.y + rotatedY * scale + (dy * h) / (1 - depth),
    };
    const size = clamp(scale, 0.48, 2.8);
    const birth = still ? 1 : ramp(cue, cue + 0.26, t);
    const ring = radius * (still ? 1 : 1 + (size - 1) * move);
    const end = still ? 0 : ramp(3.14 + level * 0.15, 4.22, t);
    const opening = level === 0 ? 0 : 1 - ramp(cue, cue + 0.41, t);
    const lower = story.branches === 2 && (level === 1 ? row : parent - 1) > 0;
    const plane = Math.abs(level * 0.5 - focus);
    const soft = lower ? 1 - selectBranch : selectBranch * (level > 0 ? 1 : 0);
    const focal = rack ? plane * 0.56 + soft * 0.52 : plane * 0.33;
    const blur = still
      ? 0
      : focal * (dramatic ? 5 : 1.5) * (1 - ramp(2.3, 2.94, t)) +
        (opening * 0.56 + end) * (dramatic ? 6 : 2.3);
    // Compose within the safe area for the type. As the camera pulls
    // back, reserve the same margins on both lenses for a wide reading.
    const wide = ramp(1.4, 2.15, t);
    const framing = dramatic && !compact ? wide : 1;
    const hold = level === 0 && rack ? 1 - ramp(0.12, 0.67, t) : 0;
    const read =
      Math.max(hold, framing) *
      ramp(-0.4, -0.08, t) *
      (1 - ramp(3.24, 3.95, t));
    const edge = ring + (compact ? 7 : 10);
    const font = clamp(w * 0.0148, 11, 13.6);
    const textWidth = Math.ceil(node.path.length * font * 0.604);
    const labelWidth = compact
      ? Math.min(w * 0.5 - (level === 1 ? 44 : 65), node.path.length * 6.65)
      : textWidth;
    const left = compact
      ? ring + 5
      : level === 0
        ? textWidth + edge + w * 0.022
        : 20;
    const right = compact
      ? w - edge - (level === 0 ? 103 : labelWidth) - 6
      : level === 2
        ? w - labelWidth - edge - w * 0.022
        : w - 24;
    const top = compact
      ? 38
      : level === 1 && row === 0
        ? edge + 49
        : level === 0
          ? 44
          : 31;
    const bottom =
      h -
      (compact
        ? 38
        : level === 1 && row > 0
          ? edge + 49
          : level === 0
            ? 44
            : 31);
    const pos = still
      ? { x: p.x, y: p.y }
      : {
          x: rotated.x + (clamp(rotated.x, left, right) - rotated.x) * read,
          y: rotated.y + (clamp(rotated.y, top, bottom) - rotated.y) * read,
        };
    if (compact) {
      // Wrapped names can take four lines at 320px. Keep each sibling in
      // its own row while visible, allowing full travel between maps.
      const paired = story.branches === 2;
      const rows = paired
        ? [0.14, 0.35, 0.59, 0.86]
        : [0.14, 0.31, 0.49, 0.68, 0.86];
      const lane = level === 2 ? 2 + (paired ? row % 2 : row) : level;
      const center = rows[lane] * h;
      const room = clamp(2.5 + (h - 268) * 0.07, 2.5, 10);
      const settle = still
        ? 1
        : ramp(-0.39, -0.08, t) * (1 - ramp(3.59, 4.18, t));
      const target = still
        ? center
        : clamp(pos.y, center - room, center + room);
      pos.y += (target - pos.y) * settle;
    }
    // Type disappears as one unit when its anchor travels out of shot.
    const clearance = Math.min(
      pos.x - left,
      right - pos.x,
      pos.y - top,
      bottom - pos.y,
    );
    const inFrame = ramp(-16, 0, clearance);
    const captionStart = level === 0 ? -0.36 : cue + 0.05;
    const captionEnd = 3.03 + level * 0.13;

    return {
      ...pos,
      cue,
      r: ring,
      scale: birth,
      blur,
      labelFade: still
        ? 1
        : inFrame *
          ramp(captionStart, captionStart + 0.25, t) *
          (1 - ramp(captionEnd, captionEnd + 0.36, t)),
      labelBlur: dramatic ? blur : 0,
    };
  }
  // Points on a single tilted reference plane give the orbit a stationary
  // backdrop. They use the same world rotation and lens as the graph.
  let plane = "";
  if (orbit && !compact && !still) {
    for (let i = -19; i <= 19; i++) {
      for (let j = -6; j <= 6; j++) {
        const x = (i * w) / 40,
          y = (j * h) / 13;
        const z = -0.21;
        const u = x * Math.cos(yaw) + z * lens * Math.sin(yaw);
        const v = z * Math.cos(yaw) - (x / lens) * Math.sin(yaw);
        const k = zoom / (1 - v * Math.cos(tilt) - (y / lens) * Math.sin(tilt));
        const px = pivot.x + u * k + w * 0.17 * travel;
        const py =
          pivot.y + (y * Math.cos(tilt) - v * lens * Math.sin(tilt)) * k;
        plane += `M${px.toFixed(1)} ${py.toFixed(1)}h.05`;
      }
    }
  }
  return { points: story.nodes.map(project), fade, plane };
}
