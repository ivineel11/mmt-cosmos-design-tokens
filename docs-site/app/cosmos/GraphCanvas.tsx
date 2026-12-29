import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Maximize, Minus, Plus, Scan, Minimize } from "lucide-react";
import { GraphLayer } from "./GraphLayer";
import type { Scene } from "./graphLayout";

type Point = { x: number; y: number };
type Camera = Point & { zoom: number };
const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(n, max));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const midpoint = (a: Point, b: Point) => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});

// Update a single transform, keeping the point under the pointer stationary.
function magnify(view: Camera, point: Point, zoom: number) {
  const ratio = zoom / view.zoom;
  return {
    zoom,
    x: point.x + (view.x - point.x) * ratio,
    y: point.y + (view.y - point.y) * ratio,
  };
}

export function GraphCanvas({
  scene,
  focus,
  overviewKey,
  details,
  anchor,
  child,
  children,
  onDive,
  wide,
  toggleWide,
}: {
  scene: Scene;
  focus?: string;
  overviewKey: string;
  details: boolean;
  anchor?: string;
  child?: string;
  children: ReactNode;
  onDive?: (id: string) => boolean;
  wide: boolean;
  toggleWide: () => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const layer = useRef<GraphLayer>(null);
  const world = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const bounds = stage.current!.getBoundingClientRect();
    setSize((prev) =>
      prev.w === bounds.width && prev.h === bounds.height
        ? prev
        : { w: bounds.width, h: bounds.height },
    );
  }, [scene, details, wide]);
  useLayoutEffect(() => {
    const element = stage.current!;
    const observer = new ResizeObserver(([entry]) => {
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const { w, h } = size;
  const compact = w < 650;
  // Leave room for floating controls whenever the outer nodes extend
  // into their corners. On phones open the lens on its token column.
  const fullScale = Math.min(
    (h - 24) / scene.height,
    (w - 32) / scene.width,
    1.18,
  );
  const sideSpace = (w - scene.width * fullScale) / 2;
  const overlapsControls = [...scene.nodes.values()].some(
    (n) =>
      (scene.height - n.y - n.h) * fullScale < 74 &&
      (sideSpace + n.x * fullScale < 260 ||
        sideSpace + (scene.width - n.x - n.w) * fullScale < 120),
  );
  const corner = compact ? 64 : overlapsControls ? 74 : 0;
  const center = { x: w / 2, y: (h - corner) / 2 };
  const fit = Math.min(
    (w - 32) / scene.width,
    (h - corner - 24) / scene.height,
  );
  const main = anchor ? scene.nodes.get(anchor) : undefined;
  const scale = clamp(
    fit,
    compact ? 0.85 : main ? 0.84 : 0.71,
    main?.cluster ? 1 : 1.18,
  );
  const left =
    main && scene.width * scale > w
      ? clamp(
          main.x + main.w / 2,
          (center.x - 16) / scale,
          scene.width - (center.x - 16) / scale,
        )
      : scene.width / 2;
  // Frame the expanded token and its first consumer together whenever
  // possible. On a tall branch the expansion control stays within reach.
  const first = child ? scene.nodes.get(child) : undefined;
  const halfHeight = (center.y - 12) / scale;
  let aim = main ? main.y + main.h / 2 : scene.height / 2;
  if (first && main) {
    const room = Math.max(0, halfHeight - main.h / 2);
    aim += clamp((first.y + first.h / 2 - aim) / 2, -room, room);
  }
  const top =
    main && !scene.headings.length && scene.height * scale > h - corner
      ? clamp(aim, halfHeight, scene.height - halfHeight)
      : scene.height / 2;
  const initial: Camera = {
    x: center.x - left * scale,
    y:
      main?.cluster && fit < scale
        ? clamp(
            108 - main.y * scale,
            h - corner - scene.height * scale - 10,
            12,
          )
        : center.y - top * scale,
    zoom: scale,
  };
  // Focus gets a fresh frame for each token. Keep Overview's camera separate:
  // the inspector and breadcrumb resize the stage twice during a mode change.
  const [overview, setOverview] = useState<{
    key: string;
    camera: Camera;
    w: number;
    h: number;
  } | null>(null);
  const [manualFocus, setManualFocus] = useState<Camera | null>(null);
  const [animated, setAnimated] = useState(false);
  const [dragging, setDragging] = useState(false);
  // Reframe when the layout changes. Do not discard a user's position
  // for brand changes where only token values have changed.
  const layoutKey = [
    focus,
    w,
    h,
    scene.width,
    scene.height,
    anchor,
    main?.x,
    main?.y,
  ].join("/");
  const [lastLayout, setLastLayout] = useState(layoutKey);
  if (layoutKey !== lastLayout) {
    setLastLayout(layoutKey);
    setManualFocus(null);
    setAnimated(false);
  }
  const restored =
    overview?.key === overviewKey
      ? {
          x: overview.camera.x + (w - overview.w) / 2,
          y: overview.camera.y + (h - overview.h) / 2,
          zoom: overview.camera.zoom,
        }
      : null;
  const view = (focus ? manualFocus : restored) ?? initial;
  const { x, y, zoom } = view;
  const min = Math.min(0.25, fit);
  // Button zooms can be interrupted. Pick up the displayed transform at
  // pointer-down or wheel time, before handing control back to the user.
  function displayedCamera() {
    if ((!animated && !layer.current?.camera) || !world.current) return view;
    const matrix = new DOMMatrixReadOnly(
      getComputedStyle(world.current).transform,
    );
    return { x: matrix.e, y: matrix.f, zoom: matrix.a };
  }
  function move(next: Camera, animate = false) {
    if (layer.current?.camera) layer.current.stop();
    const margin = Math.min(w, h, 320) * 0.32;
    setAnimated(animate);
    const camera = {
      ...next,
      x: clamp(next.x, margin - scene.width * next.zoom, w - margin),
      y: clamp(next.y, margin - scene.height * next.zoom, h - margin),
    };
    if (focus) setManualFocus(camera);
    else setOverview({ key: overviewKey, camera, w, h });
  }
  function zoomAt(factor: number, point: Point, animate = false, base = view) {
    if (layer.current?.camera) base = displayedCamera();
    const next = clamp(base.zoom * factor, min, 3);
    // Cross the threshold once per gesture. Zooming back out never
    // closes a branch the reader has opened.
    if (onDive && next >= 1.7 && base.zoom < 1.7) {
      const gx = (point.x - base.x) / base.zoom,
        gy = (point.y - base.y) / base.zoom;
      const node = [...scene.nodes.values()].find(
        (n) =>
          gx >= n.x - 24 &&
          gx <= n.x + n.w + 24 &&
          gy >= n.y - (n.h < 40 ? 3 : 7) &&
          gy <= n.y + n.h + (n.h < 40 ? 3 : 7),
      );
      if (node?.cluster && onDive(node.id)) return;
    }

    move(magnify(base, point, next), animate);
  }
  const keyboard = useEffectEvent((e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const amount = e.shiftKey ? 180 : 64;
    switch (e.key) {
      case "ArrowUp":
        move({ x, y: y + amount, zoom });
        break;
      case "ArrowDown":
        move({ x, y: y - amount, zoom });
        break;
      case "ArrowLeft":
        move({ x: x + amount, y, zoom });
        break;
      case "ArrowRight":
        move({ x: x - amount, y, zoom });
        break;
      case "+":
      case "=":
        zoomAt(1.25, center);
        break;
      case "-":
        zoomAt(0.8, center);
        break;
      case "0":
        frame(false);
        break;
      default:
        return;
    }
    e.preventDefault();
  });
  const wheel = useEffectEvent((event: WheelEvent) => {
    event.preventDefault();
    const camera = displayedCamera();
    if (event.shiftKey) {
      move({ ...camera, y: camera.y - (event.deltaY || event.deltaX) });
      return;
    }
    const bounds = stage.current!.getBoundingClientRect();
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
    const factor = Math.exp(
      clamp(-delta * (event.ctrlKey ? 0.009 : 0.0018), -0.4, 0.4),
    );
    zoomAt(
      factor,
      {
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      },
      false,
      camera,
    );
  });
  useEffect(() => {
    const element = stage.current!;
    const handle = (e: WheelEvent) => wheel(e);
    const key = (e: KeyboardEvent) => keyboard(e);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => layer.current?.stop();
    media.addEventListener("change", stop);
    window.addEventListener("keydown", stop);
    element.addEventListener("wheel", handle, { passive: false });
    element.addEventListener("keydown", key);
    return () => {
      element.removeEventListener("wheel", handle);
      element.removeEventListener("keydown", key);
      media.removeEventListener("change", stop);
      window.removeEventListener("keydown", stop);
    };
  }, []);

  const pointers = useRef(new Map<number, Point>());
  const start = useRef<Point>({ x: 0, y: 0 });
  const dragged = useRef(false);
  function pointerPosition(e: PointerEvent) {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }
  function handleMove(e: PointerEvent<HTMLDivElement>) {
    const points = pointers.current;
    const prev = points.get(e.pointerId);
    if (!prev) return;
    const p = pointerPosition(e);
    if (!dragged.current && distance(start.current, p) < 4) return;
    dragged.current = true;
    setDragging(true);
    const other = [...points.entries()].find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      const before = midpoint(other, prev),
        after = midpoint(other, p);
      const next = magnify(
        view,
        before,
        clamp(
          (zoom * distance(other, p)) / Math.max(1, distance(other, prev)),
          min,
          3,
        ),
      );
      move({
        ...next,
        x: next.x + after.x - before.x,
        y: next.y + after.y - before.y,
      });
    } else {
      move({ x: x + p.x - prev.x, y: y + p.y - prev.y, zoom });
    }
    points.set(e.pointerId, p);
  }
  function end(e: PointerEvent) {
    pointers.current.delete(e.pointerId);
    if (!pointers.current.size) setDragging(false);
  }
  function frame(animate: boolean) {
    const z = Math.min(1.18, fit);
    move(
      {
        x: center.x - (scene.width * z) / 2,
        y: center.y - (scene.height * z) / 2,
        zoom: z,
      },
      animate,
    );
  }
  const mapScale = Math.min(120 / scene.width, 70 / scene.height);
  const grid = 22 * clamp(zoom, 0.64, 1.6);
  return (
    <div className="tg-frame relative min-h-0 flex-1">
      <div
        className="tg-stage"
        ref={stage}
        role="region"
        tabIndex={-1}
        aria-label="Token graph"
        aria-describedby="tg-instructions"
        data-dragging={dragging}
        data-animate={animated}
        style={{
          backgroundSize: grid + "px " + grid + "px",
          backgroundPosition: x + "px " + y + "px",
        }}
        onFocus={(e) => {
          // Keyboard users must be able to reach nodes outside the clipped area.
          const target = e.target.closest<HTMLElement>("[data-node]");
          if (!target || !e.target.matches(":focus-visible")) return;
          const node = scene.nodes.get(target.dataset.node!);
          if (!node) return;
          const cx = x + (node.x + node.w / 2) * zoom,
            cy = y + (node.y + node.h / 2) * zoom;
          if (
            cx - (node.w * zoom) / 2 < 0 ||
            cy - (node.h * zoom) / 2 < 0 ||
            cx + (node.w * zoom) / 2 > w ||
            cy + (node.h * zoom) / 2 > h - 50
          )
            move({ x: x + center.x - cx, y: y + center.y - cy, zoom });
        }}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          if (
            layer.current?.camera ||
            (animated && world.current?.getAnimations().length)
          )
            move(displayedCamera());
          const p = pointerPosition(e);
          start.current = p;
          dragged.current = !!pointers.current.size;
          pointers.current.set(e.pointerId, p);
          (e.target as Element).setPointerCapture(e.pointerId);
        }}
        onPointerMove={handleMove}
        onPointerCancel={end}
        onLostPointerCapture={end}
        onPointerUp={end}
        onClickCapture={(e) => {
          if (dragged.current && e.detail) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        <span className="sr-only" id="tg-instructions">
          Drag or use arrow keys to pan. Scroll, pinch or press plus and minus
          to zoom. Press 0 to fit the graph.
        </span>
        {w > 0 && (
          <div
            className="tg-world"
            ref={world}
            data-animate={animated}
            style={{
              width: scene.width,
              height: scene.height,
              transform: `translate(${x}px, ${y}px) scale(${zoom})`,
            }}
          >
            <GraphLayer
              ref={layer}
              stage={stage}
              size={size}
              scene={scene}
              focus={focus}
              wide={wide}
              details={details}
            >
              {children}
            </GraphLayer>
          </div>
        )}
      </div>
      <div
        className="tg-controls start-3.5 flex items-center p-[0.16rem]"
        role="group"
        aria-label="Graph controls"
      >
        <button
          type="button"
          title="Zoom out (−)"
          aria-label="Zoom out"
          disabled={zoom <= min}
          onClick={(e) => zoomAt(0.8, center, !!e.detail)}
        >
          <Minus />
        </button>
        <button
          type="button"
          title="Reset to 100%"
          aria-label="Reset zoom"
          onClick={(e) =>
            move(magnify(displayedCamera(), center, 1), !!e.detail)
          }
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          title="Zoom in (+)"
          aria-label="Zoom in"
          disabled={zoom >= 3}
          onClick={(e) => zoomAt(1.25, center, !!e.detail)}
        >
          <Plus />
        </button>
        <button
          type="button"
          aria-label="Fit view"
          title="Fit view (0)"
          onClick={(e) => frame(!!e.detail)}
        >
          <Scan />
        </button>
        <button
          type="button"
          aria-pressed={wide}
          title={wide ? "Exit expanded canvas" : "Expand canvas"}
          aria-label={wide ? "Exit expanded canvas" : "Expand canvas"}
          onClick={toggleWide}
        >
          {wide ? <Minimize /> : <Maximize />}
        </button>
      </div>
      <button
        type="button"
        className="tg-map"
        aria-label="Graph minimap"
        title="Click to move around the graph"
        onClick={(e) => {
          if (!e.detail) return frame(false);
          const rect = e.currentTarget.getBoundingClientRect();
          const factor = (mapScale * rect.width) / e.currentTarget.offsetWidth;
          move(
            {
              x:
                center.x -
                zoom *
                  ((e.clientX - rect.left - rect.width / 2) / factor +
                    scene.width / 2),
              y:
                center.y -
                zoom *
                  ((e.clientY - rect.top - rect.height / 2) / factor +
                    scene.height / 2),
              zoom,
            },
            true,
          );
        }}
      >
        <svg width="136" height="86" aria-hidden>
          <g
            transform={`translate(${68 - (scene.width * mapScale) / 2} ${43 - (scene.height * mapScale) / 2}) scale(${mapScale})`}
          >
            {[...scene.nodes.values()].map((n) => (
              <rect
                key={n.id}
                x={n.x}
                y={n.y}
                width={n.w}
                height={n.h}
                rx={8}
                fill={n.id === anchor ? "var(--cg-accent)" : "currentColor"}
              />
            ))}
            <rect
              className="tg-window"
              width={w}
              height={h}
              style={
                {
                  "--tg-zoom": zoom,
                  transform: `translate(${-x}px, ${-y}px)`,
                } as CSSProperties
              }
              data-animate={animated}
              vectorEffect="non-scaling-stroke"
            />
          </g>
        </svg>
      </button>
    </div>
  );
}
