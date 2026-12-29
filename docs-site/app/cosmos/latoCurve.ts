import contours from "./lato-a.json";

export type Point = { x: number; y: number };
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const ease = (n: number) => 1 - (1 - clamp(n)) ** 3;

// Lato Bold from public/fonts/lato-700.woff2, a 2,000-unit em.
// Each contour starts at an on-curve point, then lines or quadratic segments.
// Map the ink bounds to a 320-unit high drawing, centred at (0, 0).
const knot = (x: number, y: number): Point => ({
  x: (x - 477) * 0.22,
  y: (514.5 - y) * 0.22,
});
export const nodes = [
  [knot(524, 1045), knot(275, 1045), knot(614, 1045)],
  [knot(905, 648), knot(905, 735), knot(905, 275)],
  [knot(905, 0)],
  [knot(348, -16), knot(283, -16), knot(403, -16)],
  [knot(49, 262), knot(49, 193), knot(49, 301)],
  [knot(98, 883)],
  [knot(664, 588), knot(547, 585)],
  [knot(285, 275), knot(285, 210), knot(285, 308)],
  [knot(664, 438)],
  [knot(493, 850)],
];
export function nearest(p: Point) {
  let dist = Infinity,
    index = 0;
  nodes.forEach(([a], i) => {
    const d = Math.hypot(p.x - a.x, p.y - a.y);
    if (d < dist) {
      dist = d;
      index = i;
    }
  });
  return { dist, index };
}

export function visiblePull(index: number, pull: Point, width: number): Point {
  const anchor = nodes[index][0];
  return {
    x: clamp(pull.x, -width / 2 - anchor.x + 18, width / 2 - anchor.x - 18),
    y: clamp(pull.y, -143 - anchor.y, 143 - anchor.y),
  };
}

type Drawing = {
  width: number;
  scale: number;
  ink: string;
  paper: string;
  accent: string;
  label: string;
  mono: string;
  progress: number;
  node: number;
  active: boolean;
  pull: Point;
};

export function drawCurve(c: CanvasRenderingContext2D, drawing: Drawing) {
  const {
    width: w,
    scale,
    ink,
    paper,
    accent,
    label,
    mono,
    progress: t,
    node: pick,
    active,
    pull,
  } = drawing;
  const anchor = nodes[pick][0];
  const { x: dx, y: dy } = visiblePull(pick, pull, w);
  const intro = Math.cos(2.8 * Math.PI * t) * (1 - t) ** 3;
  function warp(p: Point) {
    const influence = Math.exp(
      -((p.x - anchor.x) ** 2 + (p.y - anchor.y) ** 2) / 11500,
    );
    return {
      x: p.x + influence * dx - intro * (p.y * 0.6 - p.x * 0.32),
      y: p.y + dy * influence - intro * p.y * 0.18,
    };
  }
  function path(deform: boolean) {
    const map = (x: number, y: number) =>
      deform ? warp(knot(x, y)) : knot(x, y);
    c.beginPath();
    for (const contour of contours) {
      contour.forEach(([x, y, endX, endY], i) => {
        const pt = map(x, y);
        if (!i) c.moveTo(pt.x, pt.y);
        else if (endX == null) c.lineTo(pt.x, pt.y);
        else {
          const end = map(endX, endY);
          c.quadraticCurveTo(pt.x, pt.y, end.x, end.y);
        }
      });
      c.closePath();
    }
  }
  function line(from: Point, to: Point) {
    c.beginPath();
    c.moveTo(from.x, from.y);
    c.lineTo(to.x, to.y);
    c.stroke();
  }
  function dot(p: Point, r: number) {
    c.beginPath();
    c.arc(p.x, p.y, r, 0, Math.PI * 2);
    c.fill();
  }
  const radius = Math.min(w * 0.49, 355);
  const hair = clamp(620 / w, 1, 1.8);
  c.save();
  c.fillStyle = accent;
  for (let x = -Math.floor(radius / 16) * 16; x <= radius; x += 16) {
    for (let y = -144; y <= 144; y += 16) {
      c.globalAlpha =
        clamp((radius - Math.abs(x)) / 96) *
        clamp((158 - Math.abs(y)) / 54) *
        0.27 *
        ease(t * 2);
      dot({ x, y }, 0.88 * hair);
    }
  }
  c.strokeStyle = accent;
  c.lineWidth = hair;
  c.setLineDash([4 * hair, 5 * hair]);
  c.globalAlpha = 0.5 * ease(t * 2);
  for (const y of [-116.7, 113.2]) {
    const width = (radius - 20) * ease(t * 1.65);
    line({ x: -width, y }, { x: width, y });
  }
  for (const x of [-94, 94]) {
    c.globalAlpha = 0.3 * ease(t * 2);
    line({ x, y: -143 }, { x, y: 143 });
  }
  if (w > 485 && scale >= 0.6) {
    c.globalAlpha = ease(t * 1.5);
    c.fillStyle = label;
    c.font = "500 " + Math.max(13, 12 / scale) + "px " + mono;
    c.fillText("x-height", -radius + 24, -126);
    c.fillText("baseline", -radius + 24, 104);
  }
  if (Math.abs(dx) + Math.abs(dy) > 0.5) {
    path(false);
    c.globalAlpha = clamp((Math.abs(dx) + Math.abs(dy)) / 48) * 0.65;
    c.stroke();
  }
  c.restore();
  path(true);
  c.fillStyle = ink;
  c.globalAlpha = ease(t * 3);
  c.fill();
  c.lineWidth = 1.3 * hair;
  c.strokeStyle = accent;
  c.stroke();
  const tipSize = 3.8 * hair;
  nodes.forEach(([point, ...controls], i) => {
    const p = warp(point);
    const amount = ease((t - 0.1 - i * 0.026) * 2);
    const hot = pick === i && active;
    c.globalAlpha = amount;
    c.lineWidth = 1.5 * hair;
    for (const control of controls) {
      const q = warp(control);
      const end = {
        x: p.x + (q.x - p.x) * amount,
        y: p.y + (q.y - p.y) * amount,
      };
      c.strokeStyle = accent;
      line(p, end);
      c.fillStyle = accent;
      dot(end, 2.6 * hair);
    }
    if (hot) {
      c.fillStyle = accent;
      c.globalAlpha = 0.2;
      dot(p, 15 * hair);
      c.globalAlpha = 1;
    }
    c.fillStyle = hot ? accent : paper;
    c.strokeStyle = hot ? paper : accent;
    c.lineWidth = 2 * hair;
    c.fillRect(p.x - tipSize, p.y - tipSize, 2 * tipSize, 2 * tipSize);
    c.strokeRect(p.x - tipSize, p.y - tipSize, 2 * tipSize, 2 * tipSize);
  });
}
