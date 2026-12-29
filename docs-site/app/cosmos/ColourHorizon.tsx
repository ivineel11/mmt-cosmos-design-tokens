import { useLayoutEffect, useRef } from "react";

const spectrum = [
  "pomegranate",
  "fuchsia",
  "violet",
  "indigo",
  "blue",
  "azure",
  "green",
  "lime",
  "yellow",
  "amber",
  "orange",
  "red",
];
const azure = spectrum.indexOf("azure");
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const falloff = (x: number, y: number) => Math.exp(-x * x - y * y);
function approach(value: number, target: number, amount: number) {
  const next = value + (target - value) * amount;
  return Math.abs(target - next) < 0.002 ? target : next;
}
type Point = { x: number; y: number };

// Spectrum horizon keeps the rows level and the azure column on a fixed
// axis. Project once per resize so lifting a tile never moves its hit area.
function projectGrid(
  width: number,
  height: number,
  style: CSSStyleDeclaration,
) {
  const colours = spectrum.map((name) => ({
    face: style.getPropertyValue(`--color-${name}-500`),
    edge: style.getPropertyValue(`--color-${name}-800`),
  }));
  const phone = width <= 409;
  const axis = phone ? 0.82 : width <= 575 ? 0.76 : 0.727;
  const columnWidth = phone ? 0.029 : 0.03;
  const perspective = 0.71;
  const rows = 11;
  function project(column: number, row: number) {
    const t = row / rows;
    const scale = 1 / (1 - perspective * t);
    const depth = (1 - perspective) * t * scale;
    return {
      x: (axis + (column - 0.5) * columnWidth * scale) * width,
      y: (0.008 + 1.04 * depth) * height,
    };
  }
  const centre = width < 640 ? 0.835 : 0.745;
  const tiles = [];
  for (let row = 0; row < rows; row++) {
    for (let col = -20; col <= 10; col++) {
      const a = project(col, row);
      const b = project(col + 1, row);
      const c = project(col + 1, row + 1);
      const d = project(col, row + 1);
      if (a.x > width || b.x < width * 0.2) continue;
      const x = (a.x + c.x) / 2;
      const y = (a.y + c.y) / 2;
      const face = new Path2D();
      // Leave a fine seam between swatches, even in the distant rows.
      for (const p of [a, b, c, d]) {
        p.x += (x - p.x) * 0.026;
        p.y += (y - p.y) * 0.055;
        face.lineTo(p.x, p.y);
      }
      face.closePath();
      const rim = [c, d];
      if (b.x > c.x) rim.unshift(b);
      if (a.x < d.x) rim.push(a);
      const base = falloff(
        (x / width - centre) / 0.25,
        (y / height - 0.55 + (x / width - centre) * 0.55) / 0.33,
      );
      const index = (col + azure) % colours.length;
      const colour = colours.at(index)!;
      const delay = 2 * clamp((x / width - 0.35) / 0.65);
      tiles.push({ x, y, face, rim, colour, base, delay, light: 0 });
    }
  }
  return tiles;
}

function mountHorizon(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
) {
  const hero = canvas.parentElement!;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const style = getComputedStyle(canvas);
  // CSS optimisation can turn 250ms into .25s. Canvas time is always in ms.
  function milliseconds(name: string) {
    const value = style.getPropertyValue("--duration-" + name).trim();
    return parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
  }
  const reveal = milliseconds("loop");
  const fade = milliseconds("scale-500");
  const rise = milliseconds("xl");
  const hold = milliseconds("lg");
  const events = new AbortController();
  const options = { signal: events.signal };
  let tiles: ReturnType<typeof projectGrid> = [];
  let width = 0,
    height = 0,
    scale = 1;
  let pointer: Point | null = null;
  let focus = 0;
  let frame = 0,
    last = 0,
    tap = 0;
  let entering = !motion.matches && !hero.closest('[data-input="keyboard"]');
  const start = performance.now();

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function paint(now: number) {
    frame = 0;
    const dt = last ? Math.min(64, now - last) : 16;
    const progress = entering ? clamp((now - start) / reveal) : 1;
    entering = progress < 1;
    const radius = Math.max(48, Math.min(width * 0.13, height * 0.44));
    const reach = pointer ? clamp((pointer.x / width - 0.32) * 4) : 0;
    // Six time constants bring each swatch within 0.25% of its target.
    const up = 1 - Math.exp((-6 * dt) / rise);
    const down = 1 - Math.exp((-6 * dt) / fade);
    focus = approach(focus, reach, down);
    let moving = entering || focus !== reach;
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const tile of tiles) {
      const { x, y, face, rim, colour, base } = tile;
      const target = pointer
        ? reach *
          falloff((x - pointer.x) / radius, (y - pointer.y) / (radius * 0.8))
        : 0;
      // Ease each swatch independently. Stop requesting frames once settled.
      tile.light = approach(
        tile.light,
        target,
        target > tile.light ? up : down,
      );
      if (tile.light !== target) moving = true;

      const wave = clamp(progress * 3 - tile.delay);
      const light = Math.max(tile.light, 4 * wave * (1 - wave) * 0.68);
      const opacity =
        wave * clamp(0.07 + base * 0.75 * (1 - 0.55 * focus) + light);
      const lift = Math.min(6, 3.2 * base + 5 * light);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      if (lift > 0.25) {
        // Shade only the exposed sides, keeping the translucent top pure.
        ctx.beginPath();
        for (const p of rim) ctx.lineTo(p.x, p.y);
        for (let i = rim.length - 1; i >= 0; i--) {
          ctx.lineTo(rim[i].x, rim[i].y - lift);
        }
        ctx.globalAlpha = opacity * 0.86;
        ctx.fillStyle = colour.edge;
        ctx.fill();
      }
      ctx.translate(0, -lift);
      ctx.globalAlpha = opacity;
      ctx.fillStyle = colour.face;
      ctx.fill(face);
    }
    last = moving ? now : 0;
    if (moving) schedule();
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) {
      tiles = [];
      settle();
      return;
    }
    scale = Math.min(2, window.devicePixelRatio);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    tiles = projectGrid(width, height, style);
    schedule();
  }
  function release() {
    window.clearTimeout(tap);
    pointer = null;
    schedule();
  }
  function illuminate(event: PointerEvent) {
    if (motion.matches || !event.isPrimary || !width || !height) return;
    const touch = event.pointerType === "touch";
    if (touch !== (event.type === "pointerup")) return;
    const rect = canvas.getBoundingClientRect();
    pointer = {
      x: ((event.clientX - rect.left) * width) / rect.width,
      y: ((event.clientY - rect.top) * height) / rect.height,
    };
    window.clearTimeout(tap);
    if (touch) tap = window.setTimeout(release, hold);
    schedule();
  }
  function settle() {
    entering = false;
    focus = 0;
    for (const tile of tiles) tile.light = 0;
    release();
  }
  const size = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) settle();
  });
  size.observe(canvas);
  visibility.observe(canvas);
  hero.addEventListener("pointermove", illuminate, options);
  hero.addEventListener("pointerup", illuminate, options);
  hero.addEventListener(
    "pointerleave",
    (event) => {
      if (event.pointerType !== "touch") release();
    },
    options,
  );
  hero.addEventListener("pointercancel", release, options);
  motion.addEventListener("change", settle, options);
  document.addEventListener("visibilitychange", settle, options);
  return () => {
    events.abort();
    size.disconnect();
    visibility.disconnect();
    window.clearTimeout(tap);
    cancelAnimationFrame(frame);
  };
}

export function ColourHorizon() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const element = canvas.current!;
    const ctx = element.getContext("2d");
    if (ctx) return mountHorizon(element, ctx);
  }, []);
  return (
    <canvas
      ref={canvas}
      className="cg-colour-horizon absolute inset-0 -z-1 pointer-events-none inline-full block-[calc(100%_+_2rem)]"
      aria-hidden
    />
  );
}
