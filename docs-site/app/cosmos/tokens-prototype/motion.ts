import { clamp, type Stage } from "../hero-prototype/stage";

export const tau = Math.PI * 2;

// Keep the motion in local coordinates when the artwork turns upright on phones.
export function frame(s: Stage, vertical = false) {
  const h = (s.w * s.ctx.canvas.height) / s.ctx.canvas.width;
  const turn = vertical && h > s.w;
  const width = turn ? h : s.w;
  const height = turn ? s.w : h;
  if (turn) s.ctx.rotate(-Math.PI / 2);
  function local(p: { x: number; y: number }) {
    return turn ? { x: -p.y, y: p.x } : p;
  }
  const { x, y } = local(s.pointer ?? { x: 0, y: 0 });
  const tap = local(s.origin);
  return { width, height, x, y, tap };
}

export function damp(v: number, target: number, dt: number, time: number) {
  return Math.abs(v - target) < 0.0001
    ? target
    : target + (v - target) * Math.exp(-dt / time);
}

// Deterministic grain and particle placement on replay and theme changes.
export function random(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function pulse(t: number) {
  return t >= 1 ? 0 : Math.sin(Math.PI * clamp(t)) ** 2;
}
