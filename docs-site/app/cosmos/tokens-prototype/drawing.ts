import { token } from "../tokens-hero/token";
import { clamp, type Stage } from "../hero-prototype/stage";

export { token };
export const value = (name: string) => String(token(name).value);
export const px = (name: string) => parseFloat(value(name));
export const colour = (name: string) => value("color." + name);
export const amber = colour("amber.300"),
  lemon = colour("yellow.100"),
  orange = colour("orange.500"),
  deep = colour("orange.950"),
  blue = colour("azure.700");

type Context = CanvasRenderingContext2D;

// Work in the drawing's local coordinates, including for hit testing.
export function drawing(s: Stage, fullWidth: number, compactWidth = fullWidth) {
  const c = s.ctx;
  const compact = c.canvas.clientWidth < 330;
  const width = compact ? compactWidth : fullWidth;
  const scale = Math.min(1, s.w / width);
  c.scale(scale, scale);
  c.lineCap = "round";
  c.lineJoin = "round";
  c.textAlign = "center";
  c.textBaseline = "middle";
  return {
    c,
    x: (s.pointer?.x ?? 0) / scale,
    y: (s.pointer?.y ?? 0) / scale,
    compact,
    width,
    accent: s.dark ? amber : colour("orange.800"),
    pulse: Math.sin(Math.PI * s.tap) ** 2,
  };
}

export function line(
  c: Context,
  ink: string,
  points: number[],
  weight = 1.5,
  dashed = false,
) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.strokeStyle = ink;
  c.lineWidth = weight;
  if (dashed) c.setLineDash([4, 5]);
  c.stroke();
  if (dashed) c.setLineDash([]);
}

export function dot(
  c: Context,
  x: number,
  y: number,
  radius: number,
  fill: string,
  stroke?: string,
  weight = 1.5,
) {
  c.beginPath();
  c.arc(x, y, radius, 0, 2 * Math.PI);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.lineWidth = weight;
    c.strokeStyle = stroke;
    c.stroke();
  }
}

export function rect(
  c: Context,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
  weight = 1.5,
) {
  c.beginPath();
  c.roundRect(x - w / 2, y - h / 2, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = weight;
    c.stroke();
  }
}

export function text(
  s: Stage,
  str: string,
  x: number,
  y: number,
  size = 15,
  ink = s.ink,
  font = s.mono,
  weight = 500,
) {
  s.ctx.fillStyle = ink;
  s.ctx.font = weight + " " + size + "px " + font;
  s.ctx.fillText(str, x, y);
}

// Exponential damping keeps pointer reversals continuous at any frame rate.
export function follow(previous: number, target: number, dt: number, ms = 60) {
  return Math.abs(previous - target) < 0.001
    ? target
    : target + (previous - target) * Math.exp(-dt / ms);
}

export function smooth(t: number) {
  const u = clamp(t);
  return u * u * (3 - 2 * u);
}
