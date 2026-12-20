import { handwriting, reelOutlines } from "./handwriting";
import type { useReel } from "./useReel";

type Engine = NonNullable<ReturnType<typeof useReel>["engine"]>;

// Rasterise each 24-unit glyph once. Walking the curves with getPointAtLength
// for every particle can stall the first frame on these detailed icon paths.
function iconPoints(grid: HTMLElement, count: number) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 96;
  const paint = tile.getContext("2d", { willReadFrequently: true });
  if (!paint) return [];
  paint.scale(4, 4);
  const paths = grid.querySelectorAll<SVGPathElement>(".reel-icons path");
  const points: DOMPoint[] = [];
  paths.forEach((path, i) => {
    paint.clearRect(0, 0, 24, 24);
    paint.fill(new Path2D(path.getAttribute("d")!));
    const { data } = paint.getImageData(0, 0, 96, 96);
    const pixels = [];
    for (let k = 3; k < data.length; k += 4)
      if (data[k] > 127) pixels.push((k - 3) / 4);
    // The screen matrix includes the tilt of the split stage.
    const matrix = DOMMatrix.fromMatrix(path.getScreenCTM()!);
    const n = Math.round((count * (i + 1)) / paths.length) - points.length;
    for (let k = 0; k < n; k++) {
      const pixel = pixels[Math.floor(((k + 0.5) * pixels.length) / n)];
      points.push(
        matrix.transformPoint({
          x: ((pixel % 96) + 0.5) / 4,
          y: (Math.floor(pixel / 96) + 0.5) / 4,
        }),
      );
    }
  });
  return points.sort((a, b) => a.x - b.x);
}

// Walk each contour once instead of asking the DOM to walk a path from
// the start for every particle. Keep separate contours disconnected.
function outlinePoints(loops: number[][][], bounds: DOMRect, count: number) {
  const edges = loops.flatMap((loop) =>
    loop.map(([x, y], i) => {
      const [x1, y1] = loop[(i + 1) % loop.length];
      const dx = x1 - x,
        dy = y1 - y;
      return { x, y, dx, dy, length: Math.hypot(dx, dy) };
    }),
  );
  const step = edges.reduce((sum, edge) => sum + edge.length, 0) / count;
  if (!step) return [];
  const points = [];
  let offset = step / 2;
  for (const { x, y, dx, dy, length } of edges) {
    for (; offset < length; offset += step) {
      const t = offset / length;
      points.push({ x: bounds.left + x + t * dx, y: bounds.top + y + t * dy });
    }
    offset -= length;
  }
  return points.sort((a, b) => a.x - b.x);
}

export function dissolveIcons(
  engine: Engine,
  canvas: HTMLCanvasElement,
  grid: HTMLElement,
  word: HTMLElement,
  duration: number,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const heading = word.matches("h1");
  const drawing = grid.querySelector<HTMLElement>(".reel-blueprint")!;
  const root = canvas.parentElement!;
  const bounds = canvas.getBoundingClientRect();
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  ctx.scale(ratio, ratio);
  ctx.fillStyle = getComputedStyle(canvas).color;

  const wordBounds = word.getBoundingClientRect();
  const count = Math.round(
    Math.min(1100, Math.max(240, wordBounds.width * 0.86)),
  );
  const from = iconPoints(grid, count);
  // Immersive hands these contours to the full opening trace. In Split
  // screen we can also scrub the pen strokes on the existing heading.
  const trace = heading
    ? engine.timeline(word, {
        parent: root,
        sequentialStroke: true,
        strokePlan: handwriting,
        guides: false,
        focus: false,
        readout: false,
        particles: false,
      })
    : null;
  trace?.seek(0);
  const outline = root.querySelector<HTMLElement>(":scope > .t-tig");
  const contours = trace?.contours ?? engine.textContours(word, reelOutlines);
  const to = outlinePoints(contours, wordBounds, count);
  if (!to.length || !from.length) {
    trace?.destroy();
    return;
  }

  const bend = Math.min(bounds.height * 0.12, bounds.width * 0.09);
  const dots = to.map((end, i) => {
    const start = from[i % from.length];
    return {
      x: start.x - bounds.x,
      y: start.y - bounds.y,
      dx: end.x - start.x,
      dy: end.y - start.y,
      delay: 0.08 + (0.19 * i) / count + 0.045 * Math.sin(i * 13),
      lift: bend * (0.6 * Math.sin(i * 0.024) + 0.35 * Math.sin(i * 7) - 0.32),
    };
  });
  const radius = bounds.width < 600 ? 0.85 : 1.08;

  const clamp = (t: number) => Math.max(0, Math.min(1, t));
  let frame = 0;
  let start = 0;
  let elapsed = 0;
  let disposed = false;
  const draw = (now: number) => {
    elapsed = Math.max(0, now - start);
    const time = elapsed / duration;
    drawing.style.opacity = String(1 - clamp(time / 0.13));
    const fill = clamp((time - 0.89) / 0.11);
    if (trace && outline) {
      trace.seek(clamp((time - 0.5) / 0.42) * trace.duration);
      word.style.opacity = String(1 - clamp((time - 0.22) / 0.27) + fill);
      outline.style.opacity = String(1 - fill);
    }
    ctx.clearRect(0, 0, bounds.width, bounds.height);
    ctx.globalAlpha = clamp(time * 10) * (heading ? 1 - fill : 1);
    ctx.beginPath();
    for (const dot of dots) {
      const t = clamp((time - dot.delay) / (heading ? 0.46 : 0.58));
      const progress = t * t * (3 - 2 * t);
      const arc = 4 * progress * (1 - progress) * dot.lift;
      const x = dot.x + progress * dot.dx + arc * 0.28;
      const y = dot.y + progress * dot.dy + arc;
      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
    }
    ctx.fill();
    if (time < 1) frame = requestAnimationFrame(draw);
  };

  // Pause at the last painted frame, including when the tab goes offscreen.
  function play() {
    if (disposed) return;
    start = performance.now() - elapsed;
    draw(performance.now());
    return () => cancelAnimationFrame(frame);
  }
  function destroy() {
    if (disposed) return;
    disposed = true;
    window.removeEventListener("resize", resize);
    cancelAnimationFrame(frame);
    drawing.style.opacity = "";
    trace?.destroy();
  }
  const resize = () => {
    destroy();
    ctx.clearRect(0, 0, bounds.width, bounds.height);
  };
  window.addEventListener("resize", resize, { once: true });
  return { play, destroy };
}
