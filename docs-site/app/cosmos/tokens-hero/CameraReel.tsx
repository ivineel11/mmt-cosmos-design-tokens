import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { cueSpan, ramp, secondsPerMap, shot, type Camera } from "./camera";
import { curve, scenes, type Scene, type View } from "./network";
import { label, References } from "./Labels";
import { journey, travel } from "./journey";
import { curveBetween } from "./flight";
import "./camera.css";

type Props = {
  camera: Camera;
  dramatic: boolean;
  angled: boolean;
  paused: boolean;
  reduced: boolean;
  variant?: string;
};

const blur = (px: number) =>
  px < 0.18 ? undefined : `blur(${px.toFixed(1)}px)`;

const traceArrival = 0.07;
type Destination = {
  since: number;
  r: number;
  x: number;
  y: number;
  axes: number[] | null;
};

// Use the same arrival cue as the end of the stroke. The ring stays centred
// on the projected node as the camera travels, including across the loop.
function arrivalRipple({ since, r, x, y, axes }: Destination) {
  const t = (since - traceArrival) / 0.7;
  if (t <= 0 || t >= 1) return null;
  const spread = 1 - (1 - t) ** 2;
  return (
    <circle
      className="tc-ripple"
      transform={
        axes ? `matrix(${axes.join(" ")} ${x} ${y})` : `translate(${x} ${y})`
      }
      r={r * (0.75 + 1.4 * spread)}
      fill="none"
      stroke="var(--accent)"
      strokeWidth={1.2}
      opacity={0.42 * ramp(0, 0.15, t) * (1 - ramp(0.15, 1, t))}
    />
  );
}

// A round dash on the same unit-length curve follows the drawing tip even
// as the camera changes the projected shape. The halo expands under the ring.
function TraceLight({
  d,
  length,
  destination,
}: {
  d: string;
  length: number;
  destination: Destination;
}) {
  const { since, r } = destination;
  if (since >= 0.56) return null;
  const tip = {
    d,
    pathLength: 1,
    strokeDasharray: "0.001 2",
    strokeDashoffset: -Math.min(length, 0.999),
  };
  return (
    <g
      className="tc-glow"
      opacity={ramp(0, 0.12, length) * (1 - ramp(0.02, 0.56, since))}
    >
      <path
        {...tip}
        className="tc-halo"
        strokeWidth={12 + 1.65 * r * ramp(-0.04, 0.36, since)}
      />
      <path {...tip} strokeWidth={5.5} />
      <path {...tip} strokeWidth={2.5} stroke="white" />
    </g>
  );
}

function Wire({
  d,
  length,
  tint,
  soft,
  destination,
}: {
  d: string;
  length: number;
  tint: number;
  soft: number;
  destination?: Destination;
}) {
  return (
    <g style={{ filter: blur(soft * 0.78) }}>
      <path
        className="tc-wire"
        d={d}
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset={1 - length}
      />
      {tint > 0 && (
        <path
          className="tc-trace"
          d={d}
          pathLength={1}
          opacity={tint}
          strokeDasharray="1"
          strokeDashoffset={1 - length}
        />
      )}
      {length < 1 && (
        <path
          className="tc-head"
          d={d}
          pathLength={1}
          strokeDasharray=".09 1.02"
          strokeDashoffset={0.09 - length}
        />
      )}
      {destination && arrivalRipple(destination)}
      {destination && (
        <TraceLight d={d} length={length} destination={destination} />
      )}
    </g>
  );
}

function Ring({
  path,
  point,
}: {
  path: string;
  point: {
    axes?: number[] | null;
    x: number;
    y: number;
    r: number;
    scale: number;
    blur: number;
  };
}) {
  const { x, y, r, scale, blur: soft } = point;
  return (
    <g
      data-path={path}
      className="tc-ring"
      transform={`translate(${x} ${y}) scale(${(r / 12) * scale})${point.axes ? " matrix(" + point.axes.join(" ") + " 0 0)" : ""}`}
      opacity={scale}
      style={{ filter: blur(soft) }}
    >
      <circle
        r={11.25}
        stroke="currentColor"
        strokeWidth={1.5}
        fill="var(--cg-page)"
      />
      <circle r={7.5} fill="currentColor" />
    </g>
  );
}

function MapLayer({
  story,
  view,
  camera,
  dramatic,
  time,
  still,
}: {
  story: Scene;
  view: View;
  camera: Camera;
  dramatic: boolean;
  time: number;
  still: boolean;
}) {
  const { nodes, value } = story;
  const { points, fade, plane } = shot(
    story,
    view,
    camera,
    dramatic,
    time,
    still,
  );
  const accent = value.startsWith("#") ? value : undefined;
  const layout = camera === "Orbit" ? "Spatial" : "Structured";
  return (
    <div
      className="tc-map"
      data-source={nodes[0].path}
      style={{ opacity: fade, "--accent": accent } as CSSProperties}
    >
      <svg viewBox={`0 0 ${view.width} ${view.height}`}>
        {plane && (
          <path
            className="tc-plane"
            d={plane}
            opacity={0.14 * ramp(-0.1, 0.6, time) * (1 - ramp(3.25, 4, time))}
          />
        )}
        {nodes.map((node) => {
          const { id, parent, path } = node;
          if (parent < 0) return null;
          const a = points[parent],
            b = points[id];
          const start = Math.max(a.cue + 0.025, b.cue - 0.455);
          const end = b.cue + 0.065;
          const length = still ? 1 : ramp(start, end, time);
          if (length === 0) return null;
          const d = curve(layout, a, b, node, view);
          const tint = still ? 0 : 1 - ramp(end + 0.3, end + 1.34, time);
          return (
            <Wire
              key={path}
              d={d}
              length={length}
              tint={tint}
              soft={Math.min(a.blur, b.blur)}
            />
          );
        })}
        {points.map(
          (p, i) =>
            p.scale > 0 && (
              <Ring key={nodes[i].path} path={nodes[i].path} point={p} />
            ),
        )}
      </svg>
      {nodes.map((node) => {
        const p = points[node.id];
        if (p.labelFade === 0) return null;
        return label(node, p, p, view, value, story.branches === 1, {
          opacity: p.labelFade,
          filter: blur(p.labelBlur),
        });
      })}
    </div>
  );
}

// One SVG for the whole journey. Alias lines can grow either way.
// Dotted joins link properties of the same component across branches.
function Network({
  view,
  time,
  dramatic,
  angled,
}: {
  angled: boolean;
  view: View;
  time: number;
  dramatic: boolean;
}) {
  const { points, project } = travel(view, time, dramatic, angled);
  const byPath = new Map(points.map((p) => [p.node.path, p]));
  const mobile = view.width < 590;
  return (
    <div className="tc-journey">
      <svg viewBox={`0 0 ${view.width} ${view.height}`}>
        {points.map((b) => {
          function join(from: string, dotted: boolean, duration: number) {
            const a = byPath.get(from);
            if (!a) return null;
            // Never start a fork in mid-air, even on the shortest route.
            const start = Math.max(-duration, b.since - a.since + 0.04);
            const length = ramp(start, traceArrival, b.since);
            if (!length) return null;
            const d = curveBetween(a, b, project, dotted);
            const soft = Math.min(a.blur, b.blur);
            const { value } = b.story;
            const count = mobile ? 15 : 30;
            const dot = mobile ? "0.002 0.064 " : "0.001 0.032 ";
            return (
              <g
                key={from}
                data-from={from}
                data-to={b.node.path}
                style={
                  {
                    "--accent": value.startsWith("#") ? value : undefined,
                  } as CSSProperties
                }
              >
                {dotted ? (
                  <path
                    className="tc-bridge"
                    d={d}
                    pathLength={1}
                    strokeDasharray={
                      dot.repeat(Math.ceil(length * count)) + "0 1"
                    }
                    style={{ filter: blur(soft) }}
                  />
                ) : (
                  <Wire
                    d={d}
                    length={length}
                    tint={b.tint}
                    soft={soft}
                    destination={b}
                  />
                )}
              </g>
            );
          }
          return (
            <g key={b.node.path}>
              {join(b.from, b.bridge, b.bridge && !mobile ? 1.45 : 1.03)}
              {!mobile && b.sibling && join(b.sibling, true, 2.26)}
            </g>
          );
        })}
        {points.map(
          (p) =>
            p.scale > 0 && (
              <Ring key={p.node.path} path={p.node.path} point={p} />
            ),
        )}
      </svg>
      {points.map(
        (p) =>
          p.labelFade > 0 &&
          label(
            p.node,
            { ...p, x: p.labelX },
            { ...p, x: p.labelX },
            view,
            p.story.value,
            true,
            {
              opacity: p.labelFade,
              filter: blur(p.labelBlur),
              maxWidth: p.blockWidth,
            },
            p.side,
            p.caption,
          ),
      )}
    </div>
  );
}

// Render only the nearby maps on one continuous clock. Changing the lens
// keeps its playhead, even if the comparison is paused halfway down a line.
export function CameraReel({
  camera,
  dramatic,
  angled,
  paused,
  reduced,
  variant,
}: Props) {
  const continuous = camera === "Dolly + focus" && !reduced;
  const examples = continuous ? journey : scenes;
  const cycle = secondsPerMap * examples.length;
  // Allow 42 seconds for the longer route. Slow the drawing and the camera
  // together so each glow still reaches its ring on the same frame.
  const playbackRate = continuous ? 5 / 6 : 1;
  const host = useRef<HTMLDivElement>(null);
  const [view, resize] = useState<View>({ width: 800, height: 300 });
  const [time, setTime] = useState(0);
  const elapsed = useRef(0);
  useLayoutEffect(() => {
    const el = host.current!;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width && height) resize({ width, height });
    };
    const observer = new ResizeObserver(measure);
    measure();
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (reduced || paused) return;
    let frame = 0,
      previous = 0,
      visible = false;
    const tick = (now: number) => {
      if (previous)
        elapsed.current =
          (elapsed.current + ((now - previous) * playbackRate) / 1000) % cycle;
      previous = now;
      setTime(elapsed.current);
      frame = requestAnimationFrame(tick);
    };
    function sync() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(host.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [reduced, paused, cycle, playbackRate]);
  const now = reduced ? 2.9 : (time * cueSpan) / secondsPerMap;
  const index = Math.floor(now / cueSpan);
  return (
    <div
      ref={host}
      className="tp-art tp-network tc-reel absolute w-[49%] h-full text-site-primary select-none touch-pinch-zoom border-0 bg-transparent"
      data-variant={variant}
      data-study={camera}
      data-layout={camera}
      data-material="ring"
      data-view={continuous ? (angled ? "perspective" : "front") : undefined}
      data-lens={dramatic ? "dramatic" : "readable"}
      data-paused={paused || reduced}
      data-source={examples[index].nodes[0].path}
    >
      <div className="tc-frame" aria-hidden>
        {continuous ? (
          <Network
            view={view}
            time={time}
            dramatic={dramatic}
            angled={angled}
          />
        ) : (
          [-1, 0, 1].map((step) => {
            const t = now - (index + step) * cueSpan;
            if (t < -0.78 || t >= 5.06) return null;
            const i = (index + step + scenes.length) % scenes.length;
            return (
              <MapLayer
                key={i}
                story={scenes[i]}
                camera={camera}
                dramatic={dramatic}
                view={view}
                time={t}
                still={reduced}
              />
            );
          })
        )}
      </div>
      <References examples={examples} />
    </div>
  );
}
