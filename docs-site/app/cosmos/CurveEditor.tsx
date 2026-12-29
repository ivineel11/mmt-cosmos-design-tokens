import { useId, useLayoutEffect, useRef } from "react";
import { drawCurve, nearest, nodes, visiblePull, type Point } from "./latoCurve";

function mountEditor(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  button: HTMLButtonElement,
) {
  const surface = canvas.closest(".cg-surface")!;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const system = matchMedia("(prefers-color-scheme: dark)");
  const events = new AbortController();
  const options = { signal: events.signal };
  const style = getComputedStyle(canvas);
  const duration = style.getPropertyValue("--duration-loop").trim();
  const reveal = parseFloat(duration) * (duration.endsWith("ms") ? 1 : 1000);
  let width = 0,
    scale = 1;
  let frame = 0,
    last = 0,
    visible = true;
  let entering = !motion.matches && !canvas.closest('[data-input="keyboard"]');
  const opened = performance.now();
  let drag: { id: number; from: Point } | null = null;
  let node = 0,
    example = 0;
  let tapped = -Infinity;
  let hover: Point | null = null;
  const pull = { x: 0, y: 0 };

  function palette() {
    return {
      ink: getComputedStyle(button).color,
      accent: getComputedStyle(canvas.parentElement!).color,
      label: style.color,
      mono: style.getPropertyValue("--font-mono").trim(),
      paper: getComputedStyle(surface).backgroundColor,
    };
  }
  let colours = palette();
  // Canvas text needs a fresh paint when the webfont arrives, even at rest.
  document.fonts.addEventListener("loadingdone", schedule, options);
  function refresh() {
    colours = palette();
    schedule();
  }
  function schedule() {
    if (!frame && visible && width && !document.hidden)
      frame = requestAnimationFrame(paint);
  }
  function paint(now: number) {
    frame = 0;
    const dt = last ? Math.min(64, now - last) : 16;
    const progress = entering
      ? Math.max(0, Math.min(1, (now - opened) / reveal))
      : 1;
    entering = progress < 1;
    const elapsed = Math.max(0, (now - tapped) / reveal);
    let active = !!drag;
    let settling = false;
    if (!drag) {
      let x = 0,
        y = 0;
      if (elapsed < 1) {
        const anchor = nodes[node][0];
        const pulse = Math.sin(Math.PI * (1 - elapsed) ** 3) * (1 - elapsed);
        x = (anchor.x > 0 ? 60 : -60) * pulse;
        y = (anchor.y < 0 ? -24 : 24) * pulse;
        active = true;
      } else if (hover) {
        const { dist, index } = nearest(hover);
        const strength = Math.max(0, 1 - dist / 62);
        if (strength > 0) {
          node = index;
          const anchor = nodes[node][0];
          x = (hover.x - anchor.x) * 0.35 * strength;
          y = (hover.y - anchor.y) * 0.35 * strength;
          active = strength > 0.15;
        }
      }
      // Dragging tracks the pointer immediately. Only the return is eased.
      const follow = 1 - Math.exp(-dt / (active ? 40 : 84));
      pull.x += (x - pull.x) * follow;
      pull.y += (y - pull.y) * follow;
      settling = Math.hypot(pull.x - x, pull.y - y) > 0.025;
      if (!settling) {
        pull.x = x;
        pull.y = y;
      }
    }
    ctx.save();
    ctx.clearRect(-width / 2 - 1, -161, width + 2, 322);
    drawCurve(ctx, { ...colours, width, scale, progress, node, pull, active });
    ctx.restore();
    const moving = entering || elapsed < 1 || settling;
    last = moving ? now : 0;
    if (moving) schedule();
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) {
      width = 0;
      return;
    }
    const ratio = Math.min(2, Math.max(1.5, window.devicePixelRatio));
    scale = Math.min(w, h) / 320;
    width = w / scale;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(
      scale * ratio,
      0,
      0,
      scale * ratio,
      canvas.width / 2,
      canvas.height / 2,
    );
    schedule();
  }
  function point(event: PointerEvent): Point {
    const box = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - box.left - box.width / 2) / scale,
      y: (event.clientY - box.top - box.height / 2) / scale,
    };
  }
  function start(event: PointerEvent) {
    if (motion.matches || !event.isPrimary || event.button !== 0 || drag)
      return;
    const from = point(event);
    const next = nearest(from);
    const anchor = nodes[node][0];
    const held = visiblePull(node, pull, width);
    const distance = Math.hypot(from.x - anchor.x - held.x, from.y - anchor.y - held.y);
    if (next.index === node || distance < next.dist) {
      // Invert the soft drag limits so a second grab starts at the
      // displayed curve, including during a tap pulse or spring back.
      const origin = (n: number, limit: number) =>
        limit * Math.atanh(Math.max(-0.9999, Math.min(0.9999, n / limit)));
      from.x -= origin(held.x, 119);
      from.y -= origin(held.y, 90);
    } else {
      node = next.index;
      pull.x = pull.y = 0;
    }
    drag = { id: event.pointerId, from };
    button.setPointerCapture(event.pointerId);
    tapped = -Infinity;
    hover = null;
    entering = false;
    schedule();
  }
  function move(event: PointerEvent) {
    if (motion.matches || !event.isPrimary) return;
    const p = point(event);
    if (drag) {
      if (event.pointerId !== drag.id) return;
      pull.x = 119 * Math.tanh((p.x - drag.from.x) / 119);
      pull.y = 90 * Math.tanh((p.y - drag.from.y) / 90);
    } else if (event.pointerType !== "touch") hover = p;
    schedule();
  }
  function end(event: PointerEvent) {
    if (drag?.id !== event.pointerId) return;
    if (event.type === "pointerup" && Math.hypot(pull.x, pull.y) < 5)
      tapped = performance.now();
    drag = null;
    schedule();
  }
  function reset() {
    if (drag && button.hasPointerCapture(drag.id))
      button.releasePointerCapture(drag.id);
    drag = null;
    hover = null;
    tapped = -Infinity;
    pull.x = pull.y = last = 0;
    entering = false;
    button.disabled = motion.matches;
    cancelAnimationFrame(frame);
    frame = 0;
    schedule();
  }
  button.disabled = motion.matches;
  const size = new ResizeObserver(resize);
  const theme = new MutationObserver(refresh);
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
    else reset();
  });
  size.observe(canvas);
  viewport.observe(canvas);
  theme.observe(surface, { attributes: true, attributeFilter: ["data-mode"] });
  button.addEventListener("pointerdown", start, options);
  button.addEventListener("pointermove", move, options);
  button.addEventListener("pointerup", end, options);
  button.addEventListener("pointercancel", end, options);
  button.addEventListener("lostpointercapture", end, options);
  button.addEventListener(
    "pointerleave",
    () => {
      hover = null;
      schedule();
    },
    options,
  );
  button.addEventListener(
    "click",
    (event) => {
      if (event.detail || motion.matches || drag) return;
      node = example++ % nodes.length;
      hover = null;
      tapped = performance.now();
      schedule();
    },
    options,
  );
  motion.addEventListener("change", reset, options);
  system.addEventListener("change", refresh, options);
  document.addEventListener("visibilitychange", reset, options);
  resize();
  return () => {
    events.abort();
    size.disconnect();
    viewport.disconnect();
    theme.disconnect();
    cancelAnimationFrame(frame);
  };
}

export function CurveEditor() {
  const hint = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const element = canvas.current!;
    const ctx = element.getContext("2d");
    if (ctx) return mountEditor(element, ctx, button.current!);
  }, []);
  return (
    <div className="cg-curve-editor absolute w-[49%] grid place-items-center isolate">
      <canvas aria-hidden ref={canvas} />
      <button
        ref={button}
        type="button"
        aria-label="Bend the lowercase a"
        aria-describedby={hint}
      />
      <span id={hint} hidden>
        Drag a point and release it, or press Enter or Space to try a curve.
      </span>
    </div>
  );
}
