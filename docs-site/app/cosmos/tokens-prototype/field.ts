import { clamp, ease, type Stage, type Study } from "../hero-prototype/stage";
import {
  amber,
  colour,
  deep,
  dot,
  drawing,
  follow,
  lemon,
  line,
  orange,
  rect,
  text,
} from "./drawing";

const faces = [
  orange,
  lemon,
  amber,
  colour("orange.200"),
  colour("yellow.300"),
  colour("amber.100"),
];
const edges = [
  colour("orange.800"),
  colour("amber.400"),
  colour("amber.600"),
  colour("orange.400"),
  colour("yellow.600"),
  colour("amber.400"),
];

function symbol(s: Stage, type: number) {
  const c = s.ctx;
  switch (type) {
    case 0: // Colour
      dot(c, -6, -4, 10, deep);
      dot(c, 6, 4, 10, lemon, deep, 2.2);
      break;
    case 1: // Typography
      text(s, "Aa", 0, 1, 25, deep, s.lato, 700);
      break;
    case 2: // Spacing
      for (const i of [-1, 1]) {
        line(c, deep, [15 * i, -12, 15 * i, 12], 2.8);
        line(c, deep, [5 * i, -5, 10 * i, 0, 5 * i, 5], 2.8);
      }
      line(c, deep, [-9, 0, 9, 0], 2.8);
      break;
    case 3: // Corner radius
      c.beginPath();
      c.moveTo(-12, 12);
      c.arcTo(-12, -12, 12, -12, 18);
      c.lineTo(12, -12);
      c.strokeStyle = deep;
      c.lineWidth = 3.6;
      c.stroke();
      dot(c, -12, -12, 2.8, deep);
      break;
    case 4: // Easing
      c.beginPath();
      c.moveTo(-14, 11);
      c.bezierCurveTo(8, 11, -8, -10, 14, -10);
      c.strokeStyle = deep;
      c.lineWidth = 3;
      c.stroke();
      dot(c, -14, 11, 3.2, deep);
      dot(c, 14, -10, 3.2, deep);
      break;
    case 5: // Elevation
      rect(c, 4, 4, 23, 21, 4, deep);
      rect(c, -4, -4, 23, 21, 4, lemon, deep, 2.4);
  }
}

export const field: Study = () => {
  const heights = new Map<number, number>();
  return (s) => {
    const { c, compact } = drawing(s, s.w);
    const step = compact ? 77 : 68;
    const columns = Math.ceil(s.w / step / 2) + 2;
    const points = [];
    let moving = false;
    // Oblique projection, with a fixed picking plane so lifted keys cannot flicker.
    for (let j = -4; j <= 4; j++)
      for (let i = -columns; i <= columns; i++) {
        const x = step * (i + 0.36 * j),
          y = step * (-0.23 * i + 0.75 * j) + 8;
        if (Math.abs(y) > 204 || Math.abs(x) > s.w / 2 + step) continue;
        const id = (j + 4) * 100 + i;
        const kind = (((i + 2 * j) % 6) + 6) % 6;
        points.push({ x, y, id, kind });
      }
    const closest = points.reduce((a, b) => {
      const d = (n: typeof a) =>
        Math.hypot(n.x - s.pointer!.x, n.y - s.pointer!.y);
      return s.pointer && d(b) < d(a) ? b : a;
    });
    for (const { x, y, id, kind } of points.sort((a, b) => a.y - b.y)) {
      const d = s.pointer
        ? Math.hypot(x - s.pointer.x, y - s.pointer.y)
        : Infinity;
      const near = Math.exp(-((d / 76) ** 2));
      const active = s.hover * (near + 0.28 * Number(closest.kind === kind));
      const h = follow(heights.get(id) ?? 0, active, s.dt, active ? 45 : 95);
      heights.set(id, h);
      if (h !== active) moving = true;
      const distance = Math.hypot(x - s.origin.x, y - s.origin.y);
      const ripple =
        Math.exp(-(((distance - s.tap * s.w * 0.8) / 54) ** 2)) *
        (1 - s.tap ** 3);
      const wave = clamp(
        2.35 * s.enter - 0.85 * (x / s.w + 0.5) - 0.48 * (y / 360 + 0.5),
      );
      const light = clamp(h + ripple + Math.sin(Math.PI * wave) * 0.82);
      const lift = 5 + light * 23;
      const alpha = clamp(
        1.45 - (((x / s.w) * 1.89) ** 2 + ((y + 0.11 * x) / 143) ** 2),
      );
      c.save();
      c.globalAlpha =
        ease(wave) *
        clamp(alpha + light * 0.88) *
        clamp((157 - Math.abs(y - lift)) / 40);
      c.translate(x, y);
      c.transform(1, -0.23, 0.36, 0.75, 0, 0);
      const width = step - 7;
      // Vertical sides connect the elevated face to its original footprint.
      for (let k = 0; k < lift; k += 3)
        rect(c, -k * 0.43, -k * 1.2, width, width, 9, edges[kind]);
      c.translate(-lift * 0.43, -lift * 1.2);
      c.rotate(0.09 * light);
      rect(
        c,
        0,
        0,
        width,
        width,
        9,
        light > 0.65 ? lemon : faces[kind],
        light > 0.65 ? deep : undefined,
        1.8,
      );
      symbol(s, kind);
      c.restore();
    }
    return moving;
  };
};
