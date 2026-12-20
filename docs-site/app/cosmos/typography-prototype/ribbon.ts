// Lato Bold glyphs from public/fonts/lato-700.woff2 (2,000 units per em).
// Project the front and back of a flexible loop separately. Its edges and
// printed outlines share one surface, including around the two silhouettes.
import letters from "./lato-bold.json";
import { clamp, ease, type Study } from "../hero-prototype/stage";

const pi = Math.PI;
const word = Object.values(letters);
const gap = (i: number) => (i % 2 ? 380 : 30);
const length = word.reduce((total, g, i) => total + g.width + gap(i), 0);
const unit = (pi * 2) / length;
const half = pi / 2;

export const ribbon: Study = () => {
  let phase = 0,
    velocity = 0,
    delta = 0,
    turn = 0,
    target = 0,
    lastTap = 1;
  return (s) => {
    const {
      ctx: c,
      enter: t,
      w,
      violet: v,
      dark,
      ink,
      dt,
      start,
      offset,
      drag,
      hover,
      pointer,
      tap,
    } = s;
    const radius = Math.min(247, w * 0.393);
    const fit = radius / 247;
    if (start && drag === 1) {
      const dx = offset.x - delta;
      velocity = clamp(dx / dt, -2.3, 2.3) * 0.45 + velocity * 0.55;
      phase += dx / radius;
      delta = offset.x;
    } else {
      delta = 0;
      phase += (velocity * dt) / radius;
      velocity *= Math.exp(-dt / 166);
    }
    if (tap < lastTap) target += (s.origin.x < 0 ? -1 : 1) * 0.91;
    lastTap = tap;
    turn += (target - turn) * (1 - Math.exp(-dt / 110));
    const rotate =
      phase +
      turn +
      1.78 * (1 - ease(t)) +
      (pointer ? (pointer.x * hover) / w : 0) * 0.24;
    const pitch = clamp(
      ((pointer?.y ?? 0) * hover) / 170 + (offset.y * drag) / 102,
      -1.3,
      1.3,
    );
    const twist =
      0.72 + pitch * 1.85 + Math.sin(phase * 1.3) * 0.65 + (1 - ease(t)) * 2.5;
    // Keep the most tilted parts of the loop inside this shallow cover.
    c.scale(fit, fit * 0.89);
    c.rotate(-0.14 + 0.08 * pitch - 0.16 * (1 - ease(t)));
    c.globalAlpha = ease(t * 3);
    for (const side of [-1, 1]) {
      const front = side === 1;
      function project(theta: number, h: number) {
        const sn = Math.sin(theta),
          cs = Math.cos(theta);
        const z = cs * side;
        const roll = sn * 2.4 + twist;
        const centre =
          side * cs * (63 + pitch * 15 + Math.sin(roll) * 11) +
          sn * 22 +
          Math.sin(roll) * 18 -
          11;
        const depth = 1 + 0.17 * z;
        return {
          x: 247 * sn,
          y: centre + h * depth * (1 + 0.22 * Math.cos(roll)),
        };
      }
      function edge(d: number) {
        c.beginPath();
        for (let j = 0; j <= 160; j++) {
          const p = project(-half + (j * pi) / 160, d);
          if (!j) c.moveTo(p.x, p.y);
          else c.lineTo(p.x, p.y);
        }
      }
      c.save();
      edge(-50);
      for (let j = 160; j >= 0; j--) {
        const p = project(-half + (j * pi) / 160, 50);
        c.lineTo(p.x, p.y);
      }
      c.closePath();
      const fill = c.createLinearGradient(-247, 0, 247, 0);
      const colors = front
        ? [v[8], v[4], v[3], v[2], v[3], v[5], v[9]]
        : [v[10], v[9], v[8], v[7], v[8], v[9], v[10]];
      [0, 0.09, 0.35, 0.62, 0.81, 0.96, 1].forEach((x, i) =>
        fill.addColorStop(x, colors[i]),
      );
      c.fillStyle = fill;
      c.fill();
      c.clip();
      c.strokeStyle = front ? v[9] : v[4];
      c.lineWidth = 0.85;
      edge(-44);
      c.stroke();
      edge(44);
      c.stroke();
      c.fillStyle = front ? (dark ? v[10] : ink) : v[2];

      const shift = (rotate * side) / unit + (front ? 0 : length / 2);
      let cursor = (((shift % length) + length) % length) - length - 1720;
      // Repeat the alphabet seamlessly. Each point of a glyph follows
      // the ribbon's local tangent instead of rotating a flat text block.
      while (cursor * unit < half) {
        for (const [i, glyph] of word.entries()) {
          if ((cursor + glyph.width) * unit > -half && cursor * unit < half) {
            const map = (x: number, y: number) =>
              project(clamp((cursor + x) * unit, -half, half), 29 - y * 0.04);
            c.beginPath();
            for (const contour of glyph.contours) {
              contour.forEach(([x, y, ex, ey], j) => {
                const p = map(x, y);
                if (!j) c.moveTo(p.x, p.y);
                else if (ex === undefined) c.lineTo(p.x, p.y);
                else {
                  const end = map(ex, ey);
                  c.quadraticCurveTo(p.x, p.y, end.x, end.y);
                }
              });
              c.closePath();
            }
            c.fill();
          }
          cursor += glyph.width + gap(i);
        }
      }
      c.restore();
    }
    return Math.abs(velocity) > 0.002 || Math.abs(turn - target) > 0.0002;
  };
};
