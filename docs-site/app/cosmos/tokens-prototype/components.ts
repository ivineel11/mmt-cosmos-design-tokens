import { ICON_PATHS_500 } from "../../../../storybook/src/components/Icon/paths";
import { clamp, ease, type Study } from "../hero-prototype/stage";
import {
  amber,
  blue,
  deep,
  dot,
  drawing,
  follow,
  lemon,
  line,
  orange,
  px,
  rect,
  smooth,
  text,
  token,
  value,
} from "./drawing";

const label = token("label.large.bold").value as {
  fontSize: string;
  fontWeight: number;
};
const fill = value("button.bg-primary-default");
const white = value("button.label-primary-default");
const padding = px("button.padding-x-lg");
const labelPadding = px("button.content-padding-x");
const radius = px("button.radius-lg");
const gap = px("button.gap-sm");
const height = px("button.min-height-lg");
const icon = px("button.icon-size-lg");

export const assembly: Study = () => {
  const plane = new Path2D(ICON_PATHS_500.flight);
  let apart = 0;
  return (s) => {
    const { c, x, y, compact, pulse, accent } = drawing(
      s,
      compactWidth(s.ctx.canvas) ? 318 : 542,
    );
    const target = Math.max(
      s.hover * clamp(1.45 - Math.hypot(x / 186, y / 125)),
      pulse,
    );
    apart = follow(apart, target, s.dt, target > apart ? 55 : 90);
    const split = Math.max(apart, 1 - smooth(s.enter * 1.32));
    const size = parseFloat(label.fontSize) * 2;
    const caption = compact ? "Search" : "Search flights";
    c.font = label.fontWeight + " " + size + "px " + s.lato;
    const width =
      c.measureText(caption).width +
      2 * (icon + gap + (padding + labelPadding) * 2);
    const left = -width / 2,
      right = width / 2;
    c.globalAlpha = ease(s.enter * 4);
    // Registration marks show the assembled bounds at twice product scale.
    c.save();
    c.globalAlpha *= 0.3;
    for (const sign of [-1, 1]) {
      line(
        c,
        s.ink,
        [left - 49, height * sign, right + 49, height * sign],
        1,
        true,
      );
      line(c, s.ink, [right * sign, -74, right * sign, 74], 1, true);
    }
    c.restore();
    if (split > 0) {
      c.save();
      c.globalAlpha *= split;
      c.setLineDash([5, 5]);
      rect(c, 0, 0, width, 2 * height, 2 * radius, "transparent", s.ink, 1.5);
      c.restore();
    }
    // The fill becomes a swatch. Keep its corner radius and colour intact.
    const swatch = width + (70 - width) * split;
    const sx = split * (left + 35),
      sy = split * 91;
    rect(
      c,
      sx,
      sy,
      swatch,
      2 * height - 26 * split,
      2 * radius - 12 * split,
      fill,
    );
    c.save();
    c.translate(left + 2 * padding + icon + split * 15, -split * 98);
    c.scale(icon / 12, icon / 12);
    c.translate(-12, -12);
    c.fillStyle = split > 0.45 ? s.ink : white;
    c.fill(plane);
    c.restore();
    text(
      s,
      caption,
      icon + gap + split * (compact ? 14 : 37),
      2 + split * 90,
      size,
      split > 0.45 ? s.ink : white,
      s.lato,
      label.fontWeight,
    );

    // Radius and padding stay attached to the same two corners.
    const k = 2 * radius;
    const top = -height - split * 32;
    c.beginPath();
    c.arc(right - k, top + k, k, -Math.PI / 2, 0);
    c.strokeStyle = orange;
    c.lineWidth = 5;
    c.stroke();
    dot(c, right - k, top, 3.8, amber, deep);
    dot(c, right, top + k, 3.8, amber, deep);
    const start = left,
      end = start + padding * 2;
    const base = 83 - split * 83;
    line(c, accent, [start, base, end, base]);
    for (const dx of [start, end])
      line(c, accent, [dx, base - 7, dx, base + 7]);
    text(
      s,
      padding + "px",
      start + padding,
      base + 24,
      compact ? 22 : 15,
      accent,
    );
    if (!compact) {
      line(
        c,
        accent,
        [right - k + 14, top + 6, right + 17, top - 33, right + 48, top - 33],
        1.2,
      );
      text(s, radius + "px", right + 41, top - 48, 15, accent);
      c.globalAlpha *= ease((s.enter - 0.38) * 2.5) * (1 - split);
      text(s, fill, left + 8, -95, 16);
      dot(c, left - 44, -95, 7, fill);
      text(
        s,
        "Lato " + label.fontWeight + " · " + label.fontSize,
        right - 74,
        100,
        15,
      );
    }
    return apart !== target;
  };
};

function compactWidth(canvas: HTMLCanvasElement) {
  return canvas.clientWidth < 330;
}

const md = token("button.radius-md");
const roles = ["none", "xs", "sm", "md", "lg", "xl", "2xl"].map((k) =>
  token("radius." + k),
);

export const geometry: Study = () => {
  let chosen = roles.findIndex((t) => t.path === md.reference);
  let position = chosen,
    previousTap = 1;
  return (s) => {
    const { c, compact, accent, x } = drawing(
      s,
      compactWidth(s.ctx.canvas) ? 324 : 560,
    );
    const step = compact ? 40 : 72;
    if (s.tap < previousTap) chosen = (chosen + 1) % roles.length;
    previousTap = s.tap;
    if (s.drag === 1 && Math.abs(s.offset.x) > 4) {
      position = clamp(3 + x / step, 0, 6);
      chosen = Math.round(position);
    } else position = follow(position, chosen, s.dt, 58);
    const lo = Math.floor(position);
    const r =
      px(roles[lo].path) +
      (position - lo) *
        (px(roles[Math.min(6, lo + 1)].path) - px(roles[lo].path));
    c.globalAlpha = ease(s.enter * 3);
    c.save();
    if (compact) c.translate(0, 51);
    c.save();
    c.globalAlpha *= 0.48;
    line(c, s.ink, [-step * 3, 85, step * 3, 85], 1.2);
    for (let i = -12; i <= 12; i++) {
      const tall = i % 4 === 0;
      line(
        c,
        s.ink,
        [(i * step) / 4, 85, (i * step) / 4, tall ? 101 : 91],
        tall ? 1.6 : 1,
      );
    }
    c.restore();
    for (const [i, t] of roles.entries()) {
      if (!compact)
        text(
          s,
          String(parseFloat(String(t.value))),
          step * (i - 3),
          120,
          15,
          i === chosen ? accent : s.ink,
        );
    }
    dot(c, (position - 3) * step, 85, 11, amber, deep, 2);
    dot(c, (position - 3) * step, 85, 3, deep);
    c.restore();
    text(
      s,
      (compact ? "" : roles[chosen].path + " · ") + roles[chosen].value,
      compact ? -83 : 0,
      compact ? -93 : -112,
      compact ? 31 : 18,
    );
    for (let i = 0; i < 3; i++) {
      const t = ease(1.6 * s.enter - 0.23 * i);
      const corner = r * 1.55 * t;
      c.save();
      c.globalAlpha *= t;
      if (compact) {
        c.translate(i === 1 ? -59 : 58, i * 80 - 96);
        c.scale(0.86, 0.86);
      } else c.translate((i - 1) * 176, -10);
      const w = [162, 144, 150][i],
        h = [94, 76, 82][i];
      const face = [amber, lemon, s.ink][i];
      if (i === 2) {
        c.beginPath();
        c.moveTo(-14, h / 2 - 1);
        c.lineTo(0, h / 2 + 13);
        c.lineTo(14, h / 2 - 1);
        c.fillStyle = face;
        c.fill();
      }
      rect(c, 0, 0, w, h, corner, face, i === 2 ? s.ink : deep, 2);
      if (i === 1) {
        line(c, deep, [-55, 0, -49, 6, -38, -7], 3);
        text(s, "Direct", 13, 1, 25, deep, s.lato, 700);
      } else
        text(
          s,
          i === 0 ? "Book" : "One way",
          0,
          1,
          26,
          i === 2 ? s.paper : deep,
          s.lato,
          700,
        );
      c.translate(-w / 2, -h / 2);
      line(c, accent, [0, corner + 8, 0, -12], 1.25, true);
      line(c, accent, [-12, 0, corner + 8, 0], 1.25, true);
      if (corner > 0) {
        c.beginPath();
        c.arc(corner, corner, corner, Math.PI, Math.PI * 1.5);
        c.strokeStyle = orange;
        c.lineWidth = 5;
        c.stroke();
      }
      dot(c, corner, 0, 3.6, s.paper, accent);
      dot(c, 0, corner, 3.6, s.paper, accent);
      c.restore();
    }
    return position !== chosen && s.drag !== 1;
  };
};

const semantic = token(md.reference!);
const source = token(semantic.reference!);
const chain = [source, semantic, md];

export const cascade: Study = () => {
  let progress = 0;
  return (s) => {
    const { c, x, compact, accent } = drawing(
      s,
      compactWidth(s.ctx.canvas) ? 420 : 592,
    );
    const step = compact ? 110 : 188;
    const height = compact ? 70 : 42;
    const travel = s.tap < 1 ? smooth(s.tap) : smooth(s.enter);
    const hover = s.hover * smooth(6 * (s.tap - 0.83));
    const target = clamp(x / (2 * step) + 0.5) * hover + travel * (1 - hover);
    progress =
      s.hover || progress > target
        ? follow(progress, target, s.dt, 44)
        : target;
    const p = progress * 2;
    c.globalAlpha = ease(s.enter * 3);
    // Value, role, use. Each interval is a separate cubic with level ends.
    for (let i = 0; i < 2; i++) {
      const start = (i - 1) * step,
        end = start + step,
        sign = i ? 1 : -1;
      const y = height * sign;
      c.beginPath();
      c.moveTo(start, y);
      c.bezierCurveTo(start + step / 2, y, end - step / 2, -y, end, -y);
      c.lineWidth = 2;
      c.setLineDash([4, 6]);
      c.strokeStyle = s.ink;
      c.stroke();
      c.setLineDash([]);
      const t = clamp(p - i);
      const u = 1 - t;
      const pos = start + step * (1.5 * u * t + t ** 3);
      const py = y * (1 - 2 * smooth(t));
      c.save();
      c.clip(new Path2D(`M${start} -135H${pos}V130H${start}Z`));
      c.strokeStyle = orange;
      c.lineWidth = 4;
      c.stroke();
      c.restore();
      if (t > 0 && t < 1) dot(c, pos, py, 11, amber, deep, 2);
    }
    for (const [i, item] of chain.entries()) {
      c.save();
      c.translate((i - 1) * step, i === 1 ? height : -height);
      const active = clamp(p - i + 1),
        beat = 1 - clamp(Math.abs(i - p) * 3);
      const k = 0.95 + 0.05 * active + 0.065 * beat;
      c.scale(k, k);
      if (i === 0) {
        dot(c, 0, 0, 52, lemon, deep, 2);
        text(s, String(item.value), 0, 0, 30, deep, s.mono, 600);
      } else if (i === 1) {
        c.save();
        c.rotate(Math.PI / 4);
        rect(c, 0, 0, 92, 92, 10, active > 0.5 ? amber : s.paper, s.ink, 2);
        c.restore();
        c.beginPath();
        c.moveTo(-21, 21);
        c.arcTo(-21, -21, 21, -21, px(semantic.path) * 3.7);
        c.lineTo(21, -21);
        c.strokeStyle = active > 0.5 ? deep : s.ink;
        c.lineWidth = 6;
        c.stroke();
      } else {
        rect(
          c,
          0,
          0,
          152,
          80,
          px(md.path) * 2,
          active > 0.5 ? blue : s.paper,
          active > 0.5 ? blue : s.ink,
          2,
        );
        text(s, "Search", 0, 1, 27, active > 0.5 ? white : s.ink, s.lato, 700);
      }
      if (!compact)
        text(
          s,
          item.path,
          0,
          i === 1 ? 85 : 82,
          15,
          beat > 0.45 ? accent : s.ink,
        );
      c.restore();
    }
    return target !== progress;
  };
};
