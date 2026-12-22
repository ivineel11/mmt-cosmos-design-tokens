import { clamp, ease, type Study } from "../hero-prototype/stage";
import { all } from "../catalog";
import {
  amber,
  blue,
  colour,
  deep,
  dot,
  drawing,
  follow,
  lemon,
  line,
  orange,
  rect,
  smooth,
  text,
  token,
} from "./drawing";

const plates = [
  ["Primitive", orange, colour("orange.800")],
  ["Semantic", amber, colour("amber.600")],
  ["Component", lemon, colour("amber.400")],
];

export const layers: Study = () => {
  let lift = 0,
    tilt = 0;
  return (s) => {
    const compact = s.ctx.canvas.clientWidth < 380;
    const { c, x, y, pulse } = drawing(s, compact ? 360 : 536);
    const target = s.hover * clamp(0.35 - y / 124, -1, 1);
    const angle = s.hover * clamp(x / 200, -1, 1);
    lift = follow(lift, target, s.dt);
    tilt = follow(tilt, angle, s.dt);
    const spread = 11 + 42 * ease(s.enter) + 25 * lift + 20 * pulse;
    const rise = Math.min(spread, 78);
    const pitch = 0.43 - 0.045 * (lift + pulse);
    const cx = compact ? 0 : -55;
    const half = 151;
    const theta = Math.PI / 4 + tilt * 0.18;
    const a = Math.cos(theta) * Math.SQRT1_2 * half,
      b = Math.sin(theta) * Math.SQRT1_2 * half;
    const dx = a + b,
      dy = (a - b) * pitch;
    c.translate(cx, -5);
    c.globalAlpha = ease(s.enter * 2);
    // Dashed registration marks stay aligned with the corners as the stack turns.
    c.save();
    c.globalAlpha *= 0.35 + 0.4 * s.hover;
    for (const i of [-1, 1]) {
      line(
        c,
        s.ink,
        [i * dx, i * dy - rise - 22, i * dx, i * dy + rise + 29],
        1.15,
        true,
      );
      dot(c, i * dx, i * dy - rise - 22, 2.5, s.ink);
      dot(c, i * dx, i * dy + rise + 29, 2.5, s.ink);
    }
    c.restore();
    for (const [i, [label, face, edge]] of plates.entries()) {
      const h = (1 - i) * rise;
      const light = s.hover * clamp(1 - Math.abs(y - h) / 60);
      c.save();
      c.translate(0, h);
      // Stack thin rounded planes to give the slab a solid, curved rim.
      const side = half * Math.SQRT2;
      for (let z = 10; z >= 0; z -= 2) {
        c.save();
        c.translate(0, z);
        c.scale(1, pitch);
        c.rotate(theta);
        rect(
          c,
          0,
          0,
          side,
          side,
          13,
          z ? edge : face,
          z === 10 || z === 0 ? deep : undefined,
          2.5,
        );
        if (z === 0 && i === 2) {
          c.clip();
          c.globalAlpha *= 0.25;
          for (let j = -5; j <= 5; j++) {
            line(c, colour("amber.600"), [j * 20, -110, j * 20, 110], 1);
            line(c, colour("amber.600"), [-110, j * 20, 110, j * 20], 1);
          }
        }
        c.restore();
      }
      if (i === 2) {
        // A pair of braces enclosing the shared value.
        text(s, "{   }", 0, 3, 58, deep, s.mono, 560);
        dot(c, 0, 1, 10, orange, deep, 1.7);
      }
      if (!compact) {
        c.globalAlpha *= smooth((s.enter - 0.1 - i * 0.08) / 0.5);
        const end = dx + 42;
        line(c, s.ink, [dx - 4, dy, end, dy], 1.25);
        dot(c, dx - 4, dy, 3 + light * 2, deep);
        c.textAlign = "left";
        text(
          s,
          label,
          end + 10,
          dy,
          15.5,
          s.ink,
          s.mono,
          light > 0.5 ? 700 : 500,
        );
      }
      c.restore();
    }
    return lift !== target || tilt !== angle;
  };
};

const role = token("color.control-brand");
const links = all.filter((t) => t.reference === role.path);
const primitive = token(role.reference!);

// The ends of each spoke depict the component using the brand fill.
function glyph(
  c: CanvasRenderingContext2D,
  path: string,
  ink: string,
  fill: string,
) {
  switch (path.split(".")[0]) {
    case "checkbox":
      rect(c, 0, 0, 20, 20, 4, fill);
      line(c, ink, [-5, 0, -1, 4, 6, -4], 2.6);
      break;
    case "switch":
      rect(c, 0, 0, 29, 16, 8, fill);
      dot(c, 6, 0, 5.5, ink);
      break;
    case "tab":
      line(c, fill, [-11, -5, 11, -5], 3);
      line(c, fill, [-14, 6, 14, 6], 4);
      break;
    case "badge":
      dot(c, 0, 0, path.includes("dot") ? 5 : 10, fill);
      if (!path.includes("dot")) dot(c, 0, 0, 3, ink);
      break;
    case "slider":
      line(c, fill, [-15, 0, 15, 0], 3);
      dot(c, 5, 0, 6, fill, ink);
      break;
    case "segmented-control":
      rect(c, 0, 0, 30, 16, 4, ink, fill);
      rect(c, -7, 0, 12, 12, 2, fill);
      break;
    default:
      rect(c, 0, 0, 30, 16, 4, path.includes("inverse") ? ink : fill, fill);
      line(c, path.includes("inverse") ? fill : ink, [-7, 0, 7, 0], 2);
  }
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const constellation: Study = () => {
  const emphasis = links.map(() => 0);
  return (s) => {
    const width = s.ctx.canvas.clientWidth < 330 ? 330 : 568;
    const { c, x, y, pulse, compact } = drawing(s, width);
    const rx = compact ? 121 : 215,
      ry = compact ? 120 : 112;
    const nodes = links.map((t, i) => {
      const a = (i * 2 * Math.PI) / links.length - Math.PI / 2;
      return { x: Math.cos(a) * rx, y: Math.sin(a) * ry, t };
    });
    const tapped = s.tap < 1 && !s.hover;
    const px = tapped ? s.origin.x * Math.max(1, width / s.w) : x;
    const py = tapped ? s.origin.y * Math.max(1, width / s.w) : y;
    const nearest = nodes.reduce(
      (best, n, i) =>
        Math.hypot(n.x - px, n.y - py) <
        Math.hypot(nodes[best].x - px, nodes[best].y - py)
          ? i
          : best,
      0,
    );
    const selected = Math.hypot(px, py) < 52 ? -1 : nearest;
    const focus = Math.max(s.hover, pulse);
    let active = false;
    c.save();
    c.globalAlpha = ease(s.enter) * 0.17;
    for (const r of [0.78, 1, 1.22]) {
      c.setLineDash(r === 1 ? [2, 6] : [1, 8]);
      c.beginPath();
      c.ellipse(0, 0, r * rx, r * ry, 0, 0, Math.PI * 2);
      c.strokeStyle = s.ink;
      c.lineWidth = 1.4;
      c.stroke();
    }
    c.restore();
    for (const [i, n] of nodes.entries()) {
      const target = focus * (selected === i || selected === -1 ? 1 : 0);
      const hot = (emphasis[i] = follow(emphasis[i], target, s.dt, 50));
      if (hot !== target) active = true;
      const intro = ease((s.enter - i * 0.035) * 1.65);
      const opacity = 1 - 0.76 * clamp(focus - hot);
      c.save();
      c.globalAlpha = intro * opacity;
      const cx = n.x * 0.5 - n.y * 0.22,
        cy = n.y * 0.5 + n.x * 0.11;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(cx * intro, cy * intro, n.x * intro, n.y * intro);
      c.strokeStyle = hot > 0.35 ? blue : s.ink;
      c.lineWidth = 1.25 + hot * 2;
      c.globalAlpha *= 0.38 + hot * 0.62;
      c.stroke();
      c.globalAlpha = intro * opacity;
      const t = s.tap < 1 ? 0.52 + 0.42 * pulse : 0.52 * intro;
      dot(
        c,
        mix(mix(0, cx, t), mix(cx, n.x, t), t),
        mix(mix(0, cy, t), mix(cy, n.y, t), t),
        3.6 + hot * 2,
        hot > 0.35 ? blue : orange,
      );
      c.translate(n.x, n.y);
      const scale = 0.9 + 0.1 * intro + 0.15 * hot;
      c.scale(scale, scale);
      dot(
        c,
        0,
        0,
        compact ? 27 : 24,
        hot > 0.35 ? amber : s.paper,
        hot > 0.35 ? deep : s.ink,
        1.6,
      );
      if (compact) c.scale(1.2, 1.2);
      glyph(
        c,
        n.t.path,
        hot > 0.35 ? amber : s.paper,
        hot > 0.35 ? deep : blue,
      );
      c.restore();
    }
    c.globalAlpha = ease(s.enter * 3);
    dot(c, 0, 0, 44, amber, deep, 1.8);
    dot(c, 0, 0, 29, String(primitive.value), deep, 1.8);
    if (!compact) {
      const label =
        focus > 0.3 && selected >= 0 ? links[selected].path : role.path;
      c.font = "500 14px " + s.mono;
      rect(c, 0, 0, c.measureText(label).width + 24, 30, 15, s.ink);
      text(s, label, 0, 0, 14, s.paper);
    }
    return active;
  };
};
