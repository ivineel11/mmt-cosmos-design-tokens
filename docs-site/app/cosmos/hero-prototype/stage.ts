import { clamp } from "../clamp";
export { clamp };

// The shorter side of the stage is 320 units, centred at (0, 0).
export type Point = { x: number; y: number };
export type Stage = {
  ctx: CanvasRenderingContext2D;
  w: number;
  ink: string;
  paper: string;
  violet: string[];
  dark: boolean;
  lato: string;
  mono: string;
  start: Point | null;
  pointer: Point | null;
  offset: Point;
  drag: number;
  hover: number;
  enter: number;
  tap: number;
  origin: Point;
  dt: number;
};
export type Study = () => ((stage: Stage) => boolean | void) & {
  dispose?: () => void;
};
export const ease = (n: number) => 1 - (1 - clamp(n)) ** 3;

export function mount(
  canvas: HTMLCanvasElement,
  study: Study,
  reduced: boolean,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const button = canvas.parentElement!;
  const surface = canvas.closest(".cg-surface")!;
  const events = new AbortController();
  const opts = { signal: events.signal };
  const draw = study();
  const state: Stage = {
    ctx,
    w: 0,
    ink: "",
    paper: "",
    dark: false,
    violet: [],
    lato: "",
    mono: "",
    start: null,
    pointer: null,
    offset: { x: 0, y: 0 },
    hover: 0,
    drag: 0,
    enter: 0,
    tap: 1,
    origin: { x: 0, y: 0 },
    dt: 0,
  };
  let begun = 0,
    last = 0,
    id = 0,
    tapped = -Infinity;
  let scale = 1,
    pressed = false,
    inView = true,
    ready = false;
  let point: Point | null = null;
  const system = matchMedia("(prefers-color-scheme: dark)");
  function paintTheme() {
    const css = getComputedStyle(canvas);
    state.ink = css.color;
    state.paper = getComputedStyle(surface).backgroundColor;
    state.dark =
      css.colorScheme === "dark" ||
      (css.colorScheme.includes(" ") && system.matches);
    state.violet = Array.from({ length: 11 }, (_, i) =>
      css
        .getPropertyValue(
          "--color-violet-" + (i === 0 ? 50 : i === 10 ? 950 : i * 100),
        )
        .trim(),
    );
    state.lato = css.getPropertyValue("--font-lato").trim() || "sans-serif";
    state.mono =
      css.getPropertyValue("--font-geist-mono").trim() || "monospace";
    queue();
  }
  function queue() {
    if (!id && ready && inView && !document.hidden && !events.signal.aborted)
      id = requestAnimationFrame(paint);
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const ratio = Math.min(2, Math.max(1.5, devicePixelRatio));
    scale = Math.min(w, h) / 320;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    state.w = w / scale;
    ctx!.setTransform(
      scale * ratio,
      0,
      0,
      scale * ratio,
      canvas.width / 2,
      canvas.height / 2,
    );
    queue();
  }
  function paint(now: number) {
    id = 0;
    if (!begun) begun = now;
    const dt = last ? Math.min(48, now - last) : 16;
    last = now;
    state.dt = dt;
    state.enter = reduced ? 1 : clamp((now - begun) / 920);
    state.tap = reduced ? 1 : clamp((now - tapped) / 850);
    let moving = false;
    function approach(n: number, target: number, rate: number) {
      if (Math.abs(n - target) < 0.001) return target;
      moving = true;
      return n + (target - n) * (1 - Math.exp(-dt / rate));
    }
    state.drag = pressed ? 1 : approach(state.drag, 0, 92);
    state.hover = approach(state.hover, point ? 1 : 0, point ? 44 : 95);
    if (point) state.pointer = point;
    if (!state.drag && !pressed) state.start = null;
    if (!point && !state.hover) state.pointer = null;
    ctx!.clearRect(
      -state.w / 2 - 1,
      -canvas.height / scale,
      state.w + 2,
      (2 * canvas.height) / scale,
    );
    ctx!.save();
    const active = draw(state);
    ctx!.restore();
    if (!reduced && (active || moving || state.enter < 1 || state.tap < 1))
      queue();
    else last = 0;
  }
  function position(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - box.left - box.width / 2) / scale,
      y: (event.clientY - box.top - box.height / 2) / scale,
    };
  }
  function tap(p: Point) {
    state.origin = p;
    tapped = performance.now();
    queue();
  }
  function release(event: PointerEvent) {
    if (!event.isPrimary || !pressed) return;
    pressed = false;
    if (event.pointerType === "touch" || event.type !== "pointerup")
      point = null;
    if (
      event.type === "pointerup" &&
      Math.hypot(state.offset.x, state.offset.y) < 5
    )
      tap(position(event));
    queue();
  }
  function visibility() {
    if (!inView || document.hidden) {
      cancelAnimationFrame(id);
      id = 0;
      point = null;
      pressed = false;
      last = 0;
    } else queue();
  }
  if (!reduced) {
    button.addEventListener(
      "pointerdown",
      (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.preventDefault();
        pressed = true;
        button.setPointerCapture(e.pointerId);
        point = position(e);
        state.start = point;
        state.offset = { x: 0, y: 0 };
        queue();
      },
      opts,
    );
    button.addEventListener(
      "pointermove",
      (e) => {
        if (!e.isPrimary || (e.pointerType === "touch" && !pressed)) return;
        point = position(e);
        if (pressed && state.start)
          state.offset = {
            x: point.x - state.start.x,
            y: point.y - state.start.y,
          };
        queue();
      },
      opts,
    );
    button.addEventListener("pointerup", release, opts);
    button.addEventListener("pointercancel", release, opts);
    button.addEventListener("lostpointercapture", release, opts);
    button.addEventListener(
      "pointerleave",
      () => {
        if (!pressed) {
          point = null;
          queue();
        }
      },
      opts,
    );
    button.addEventListener(
      "click",
      (e) => {
        if (!e.detail) tap({ x: 0, y: -82 });
      },
      opts,
    );
  }
  const size = new ResizeObserver(resize);
  const theme = new MutationObserver(paintTheme);
  const viewport = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    visibility();
  });
  size.observe(canvas);
  viewport.observe(canvas);
  theme.observe(surface, { attributes: true, attributeFilter: ["data-mode"] });
  system.addEventListener("change", paintTheme, opts);
  document.addEventListener("visibilitychange", visibility, opts);
  paintTheme();
  resize();
  Promise.allSettled([
    document.fonts.load("500 16px " + state.mono, "8px"),
    document.fonts.load("800 80px " + state.lato, "&"),
    document.fonts.load('400 48px "Study Lato"', "a"),
  ]).then(() => {
    ready = true;
    queue();
  });
  return () => {
    events.abort();
    size.disconnect();
    viewport.disconnect();
    theme.disconnect();
    cancelAnimationFrame(id);
    draw.dispose?.();
  };
}
