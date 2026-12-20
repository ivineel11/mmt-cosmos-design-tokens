import { clamp, ease, type Study } from "../hero-prototype/stage";
import { frame, random, tau, pulse } from "./motion";

// Light, midtone, shaded edge. Cache the specular reflections once per material.
const finishes = [
  ["#fffae6", "#ffb700", "#cb2800"],
  ["#ffd194", "#ff5100", "#a61200"],
  ["#ffb597", "#fc2c1c", "#870025"],
  ["#ed8f88", "#ae111d", "#3c0019"],
  ["#8e7772", "#2e151e", "#09000b"],
  ["#ffffff", "#ece3dd", "#79686b"],
];

function bead([light, mid, shade]: string[]) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 32;
  const c = tile.getContext("2d")!;
  const g = c.createRadialGradient(10, 8, 0, 16, 16, 17);
  g.addColorStop(0, light);
  g.addColorStop(0.47, mid);
  g.addColorStop(0.91, shade);
  g.addColorStop(1, mid);
  c.fillStyle = g;
  c.beginPath();
  c.arc(16, 16, 15.8, 0, tau);
  c.fill();
  c.fillStyle = "#ffffffbd";
  c.beginPath();
  c.ellipse(10, 7, 4, 2, -0.5, 0, tau);
  c.fill();
  return tile;
}
export const magnetic: Study = () => {
  const rng = random(188);
  const materials = finishes.map(bead);
  const points = Array.from({ length: 7400 }, () => {
    const angle = rng() * tau;
    const strand = Math.floor(rng() * 13) / 13;
    const phi = tau * strand + angle * 2.5 + 0.26 * (rng() - 0.5);
    const fringe = rng() > 0.78;
    const r = fringe
      ? 66 + 64 * rng() ** 2
      : 47 + 17 * rng() + 7 * Math.sin(3 * angle);
    const radius = 172 + r * Math.cos(phi);
    const depth = r * Math.sin(phi);
    const x = radius * Math.cos(angle);
    const y =
      0.36 * radius * Math.sin(angle) +
      0.92 * depth +
      21 * Math.sin(2 * angle + 0.9);
    const z = (radius * Math.sin(angle) * 0.92 - 0.36 * depth) / 245;
    const size =
      (1.05 + 3.4 * rng() ** 3 + 2.1 * (z + 1)) * (fringe ? 0.43 : 1);
    const shade = clamp(
      Math.floor(
        1.8 -
          1.55 * Math.cos(phi - 0.9) +
          1.3 * Math.cos(angle + 0.5) +
          rng() * 0.95,
      ),
      0,
      4,
    );
    return {
      x: x - 0.2 * y,
      y: y * 0.82 - 0.185 * x,
      z,
      size,
      shade,
      fringe,
      dx: 0,
      dy: 0,
      phase: rng(),
      delay: (angle / tau) * 0.34,
    };
  }).sort((a, b) => a.z - b.z);

  return (s) => {
    const { ctx: c } = s;
    const frameData = frame(s, true);
    const fit = Math.min(frameData.width / 575, 1.13);
    c.scale(fit, fit);
    const mx = frameData.x / fit,
      my = frameData.y / fit;
    const force = s.hover * (1 + s.drag * 0.85);
    const shock = pulse(s.tap);
    const ox = frameData.tap.x / fit,
      oy = frameData.tap.y / fit;
    let moving = false;
    for (const p of points) {
      const progress = ease((s.enter - p.delay) * 1.6);
      if (!progress) continue;
      const distanceX = mx - p.x,
        distanceY = my - p.y;
      const d2 = distanceX * distanceX + distanceY * distanceY;
      const pull = ((force * 16500) / (d2 + 12500)) * (0.74 + p.z * 0.18);
      const spin = 2 * p.phase - 1;
      const tx = pull * (0.87 * distanceX + (0.45 + spin * 0.19) * distanceY);
      const ty = pull * (0.87 * distanceY - (0.45 + spin * 0.19) * distanceX);
      const k = 1 - Math.exp(-s.dt / (38 + p.phase * 92));
      if (Math.abs(tx - p.dx) + Math.abs(ty - p.dy) > 0.025) {
        p.dx += k * (tx - p.dx);
        p.dy += k * (ty - p.dy);
        moving = true;
      } else {
        p.dx = tx;
        p.dy = ty;
      }
      let x = p.x + p.dx,
        y = p.y + p.dy;
      if (shock) {
        const a = p.x - ox,
          b = p.y - oy;
        const d = Math.hypot(a, b);
        const kick =
          (shock *
            (84 + 98 * p.phase) *
            Math.exp(-(((d - s.tap * 320) / 95) ** 2))) /
          (d + 8);
        x += (a + 0.6 * b) * kick;
        y += (b - 0.6 * a) * kick;
      }
      if (progress < 1) {
        const a = (1 - progress) * (1.3 + p.phase * 1.5);
        const co = Math.cos(a),
          sn = Math.sin(a);
        x = p.x * co - p.y * sn * 1.5;
        y = p.x * sn * 0.65 + p.y * co;
      }
      const near = (p.z + 1) * 0.5;
      const scale = p.size * (0.47 + near * 0.96) * (1 + 0.21 * pull);
      const idx = s.dark && p.shade === 4 ? 5 : p.shade;
      c.globalAlpha =
        progress * clamp(0.34 + near * 0.94) * (p.fringe ? 0.62 : 1);
      c.drawImage(materials[idx], x - scale / 2, y - scale / 2, scale, scale);
    }
    return moving;
  };
};
