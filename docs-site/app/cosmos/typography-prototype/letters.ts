import { clamp, ease, type Study } from "../hero-prototype/stage";

export const wave: Study = () => {
  const pressure: number[] = [];
  return (s) => {
    const {
      ctx: c,
      w,
      violet: v,
      dark,
      ink,
      pointer: p,
      tap,
      enter,
      origin,
    } = s;
    const cols = Math.max(7, Math.round(w / 47));
    const stepX = w / cols,
      stepY = 47;
    const crest = 2 * enter - 1;
    let settling = false;
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    for (let row = 0; row < 6; row++) {
      for (let column = 0; column < cols; column++) {
        const i = row * cols + column;
        const x = (column - (cols - 1) / 2) * stepX,
          y = (row - 2.5) * stepY;
        const dist = p ? Math.hypot(p.x - x, p.y - y) : Infinity;
        const target = Math.exp(-((dist / 76) ** 2)) * s.hover;
        const previous = pressure[i] ?? 0;
        const next =
          previous +
          (target - previous) *
            (1 - Math.exp(-s.dt / (target > previous ? 29 : 120)));
        if (Math.abs(next - target) > 0.002) settling = true;
        pressure[i] = next;
        const ripple =
          tap < 1
            ? Math.exp(
                -(
                  ((Math.hypot(origin.x - x, origin.y - y) - tap * w * 0.9) /
                    45) **
                  2
                ),
              ) *
              (1 - tap ** 3)
            : 0;
        const wake =
          Math.exp(-(((x - crest * w * 0.78 - y * 0.25) / 75) ** 2)) *
          clamp((1 - enter) * 6);
        const brush = clamp(Math.max(ripple, wake, next));
        const ridge = y + 57 * Math.sin((6 * x) / w + 0.25);
        const rest = Math.exp(-((ridge / 63) ** 2));
        const depth = clamp(rest * 0.8 + brush * 1.05);
        const weight = Math.round((400 + 400 * clamp(depth * 1.12)) / 10) * 10;
        const angle = -0.18 * Math.cos((6 * x) / w) * rest - 0.3 * brush;
        const faceSize = stepY * (0.93 + 0.46 * depth + 0.36 * brush);
        const fadeX = clamp((w / 2 - Math.abs(x)) / (w * 0.21));
        const fadeY = clamp((156 - Math.abs(y)) / 71);
        const progress = ease(enter * 2.15 - column / cols);
        c.save();
        c.globalAlpha =
          progress *
          clamp(0.17 + depth * 0.89 + brush) *
          clamp(fadeX * fadeY + brush * 0.9);
        c.fillStyle =
          brush > 0.62
            ? ink
            : dark
              ? v[5 - Math.round(depth * 2)]
              : v[4 + Math.round(depth * 3)];
        c.translate(
          x + (p ? (x - p.x) * next * 0.36 : 0),
          y - 11 * brush + 5 * rest,
        );
        c.rotate(angle);
        c.scale(faceSize / 80, faceSize / 80);
        c.font = weight + ' 80px "Study Lato",' + s.lato;
        c.fillText("a", 0, 20);
        c.restore();
      }
    }
    return settling;
  };
};

export const echo: Study = () => (s) => {
  const {
    ctx: c,
    w,
    violet: v,
    ink,
    paper,
    dark,
    drag,
    offset,
    pointer: p,
    hover,
    tap,
    enter,
  } = s;
  const size = Math.min(w * 0.56, 266);
  const spread = Math.min(w * 0.25, 158);
  const pulse = Math.sin(Math.PI * ease(tap));
  const unfold = ease(enter) + Math.sin(enter * Math.PI) * 0.19;
  const reach = w * 0.5 - size * 0.42;
  const dx = clamp(
    spread * unfold +
      offset.x * drag +
      (p ? p.x * hover * 0.13 : 0) -
      spread * 1.8 * pulse,
    -reach,
    reach,
  );
  const dy = clamp(
    -14 * unfold +
      offset.y * drag * 0.8 +
      (p ? p.y * hover * 0.15 : 0) +
      pulse * 55,
    -53,
    32,
  );
  const angle = clamp(dx / 350 - dy / 380, -0.95, 0.95);
  c.font = "800 " + size + "px " + s.lato;
  c.textAlign = "center";
  const metrics = c.measureText("&");
  const base =
    (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
  const count = w < 440 ? 13 : 19;
  c.lineJoin = "round";
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const phase = (t - 0.5) * 2;
    const arc = Math.sin(Math.PI * t);
    const x = phase * dx * 0.88;
    const y = phase * dy + unfold * (15 - arc * 38);
    const sizeFactor = 0.8 + t * 0.2;
    c.globalAlpha = ease(enter * 3);
    c.save();
    c.translate(x, y);
    c.rotate(angle * (phase - 0.65) * 0.8 + unfold * 0.075);
    c.scale(sizeFactor, sizeFactor);
    c.fillStyle = i === count ? ink : paper;
    c.fillText("&", 0, base);
    if (i < count) {
      c.strokeStyle = dark
        ? v[6 - Math.floor(4 * t)]
        : v[3 + Math.floor(t * 5)];
      c.lineWidth = w < 440 ? 2.2 : 1.55;
      c.strokeText("&", 0, base);
    }
    c.restore();
  }
};
