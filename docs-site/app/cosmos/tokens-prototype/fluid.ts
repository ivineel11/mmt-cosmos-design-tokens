import { clamp, ease, type Study } from "../hero-prototype/stage";
import { frame, random, tau } from "./motion";

const n = 120;
const dyes = [
  [0, 251, 231],
  [0, 235, 242],
  [0, 160, 255],
  [9, 71, 248],
  [55, 18, 245],
  [121, 22, 255],
  [211, 10, 238],
  [255, 28, 134],
  [255, 69, 17],
  [255, 163, 21],
  [255, 211, 44],
];

function weave(c: CanvasRenderingContext2D, width: number) {
  const grain = random(227);
  return Array.from({ length: 295 }, (_, i) => {
    const v = i / 294 - 0.5;
    const glint = grain() ** 4,
      phase = grain() * tau;
    const flyaway = grain() > 0.91 ? (10 + grain() * 27) * (i % 2 ? -1 : 1) : 0;
    const grad = c.createLinearGradient(-width / 2, 0, width / 2, 0);
    // Light and shade travel on the bias of the weave, across the dye bands.
    for (const [k, rgb] of dyes.entries()) {
      const u = k / (dyes.length - 1);
      const shade = 0.71 + 0.33 * Math.sin(tau * (v * 1.53 - u * 1.9 + 0.18));
      const specular = 0.69 * Math.max(0, Math.cos(13 * v + 10 * u + 1)) ** 8;
      const highlight = specular + 0.19 * glint;
      const color = rgb.map((b) =>
        Math.round(255 * highlight + (1 - highlight) * b * shade),
      );
      grad.addColorStop(
        u + 0.29 * v * Math.sin(u * Math.PI),
        "rgb(" + color.join(",") + ")",
      );
    }
    return { v, phase, grad, glint, flyaway };
  });
}

// A cross-section of the fabric is a damped string. The two edges trail
// each other, so a single stroke folds the surface instead of translating it.
export const fluid: Study = () => {
  const offset = new Float32Array(n + 1);
  const speed = new Float32Array(n + 1);
  const twist = new Float32Array(n + 1);
  const warp = new Float32Array(n + 1),
    crease = new Float32Array(n + 1);
  let fibres: ReturnType<typeof weave> = [],
    span = 0;
  return (s) => {
    const { ctx: c } = s;
    const { width, x, y, tap } = frame(s, true);
    if (width !== span) {
      span = width;
      fibres = weave(c, width);
    }
    const time = s.dt / 1000;
    const steps = Math.max(1, Math.ceil(time * 140));
    const dt = time / steps;
    let active = false;
    for (let k = 0; k < steps; k++) {
      for (let i = 0; i <= n; i++) {
        const dx = (i / n - 0.5) * width - x;
        const grip = Math.exp(-((dx / 114) ** 2)) * s.hover;
        const target =
          grip *
          (clamp(y, -117, 117) - 22 + 61 * Math.sin(dx / 50)) *
          (1 + s.drag * 0.42);
        const tension =
          (offset[Math.max(i - 1, 0)] +
            offset[Math.min(i + 1, n)] -
            2 * offset[i]) *
          9400;
        speed[i] += dt * ((target - offset[i]) * 310 + tension - 19 * speed[i]);
      }
      for (let i = 0; i <= n; i++) {
        offset[i] += speed[i] * dt;
        twist[i] += dt * (offset[i] - twist[i]) * 13;
      }
    }
    for (let i = 0; i <= n; i++) {
      if (
        Math.abs(speed[i]) > 0.085 ||
        Math.abs(twist[i] - offset[i]) > 0.02 ||
        (!s.hover && Math.abs(offset[i]) > 0.01)
      )
        active = true;
    }
    if (!active && !s.hover) {
      offset.fill(0);
      speed.fill(0);
      twist.fill(0);
    }
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const d = Math.abs(u - 0.5 - tap.x / width);
      const pulse = (d - s.tap * 0.9) * tau;
      const surge =
        s.tap === 1
          ? 0
          : (1 - s.tap) ** 1.4 *
            138 *
            Math.sin(pulse * 1.55) *
            Math.exp(-pulse * pulse * 0.6);
      const fold = tau * (u * 1.32 - 0.06) + (1 - ease(s.enter)) * 2.35;
      warp[i] =
        48 * Math.sin(fold + 0.17) +
        18 * Math.cos(tau * (2.15 * u + 0.1)) +
        offset[i] +
        surge;
      crease[i] =
        (twist[i] - offset[i]) * 1.96 +
        48 * Math.sin(1.55 * fold - 0.18) +
        surge * 0.72;
    }
    c.lineCap = "round";
    for (const { v, grad, glint, phase, flyaway } of fibres) {
      const opacity = clamp((0.5 - Math.abs(v)) * 13);
      c.globalAlpha =
        ease(s.enter * 1.85 - (v + 0.5) * 0.65) *
        (flyaway ? 0.24 : 0.1 + glint * 0.23 + 0.49 * opacity);
      c.strokeStyle = grad;
      c.lineWidth = flyaway ? 0.88 : 2.4;
      c.beginPath();
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const a = tau * (1.45 * u + 0.14);
        const ripple = flyaway * Math.cos(phase + u * 8);
        const px =
          (u - 0.5) * width +
          v * 90 * Math.sin(a + 0.8) +
          54 * (2 * u - 1) ** 7;
        const py =
          warp[i] +
          v * (110 * Math.cos(a - 0.8) + crease[i]) +
          47 * Math.cos(a + v * 4.6 - 0.9) +
          37 * Math.sin(8.7 * v + u * 7.1) +
          ripple;
        c.lineTo(px, 159 * Math.tanh(py / 165));
      }
      c.stroke();
      if (glint > 0.64) {
        c.lineWidth = 0.8;
        c.globalAlpha *= 0.63;
        c.strokeStyle = "#fff";
        c.stroke();
      }
    }
    return active;
  };
};
