import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  roles,
  scenes,
  duration,
  position,
  curve,
  sheet,
  type Layout,
  type View,
  type ReelNode,
} from "../tokens-hero/network";
import { label, pan, References } from "../tokens-hero/Labels";
import "./network.css";

type Props = {
  layout: Layout;
  variant: string;
  material: "ring" | "sphere" | "circle";
  paused: boolean;
};

function Lighting() {
  return (
    <defs>
      <radialGradient id="tp-light" cx="30%" cy="21%" r="82%">
        <stop stopColor="#fff" stopOpacity=".9" />
        <stop offset=".16" stopColor="#fff" stopOpacity=".56" />
        <stop offset=".5" stopColor="#fff" stopOpacity=".08" />
        <stop offset=".62" stopColor="#10121b" stopOpacity=".08" />
        <stop offset=".89" stopColor="#090a12" stopOpacity=".6" />
        <stop offset="1" stopColor="#15161d" stopOpacity=".23" />
      </radialGradient>
      <radialGradient id="tp-rim" cx="50%" cy="50%" r="50%">
        <stop offset=".74" stopColor="#fff" stopOpacity="0" />
        <stop offset=".95" stopColor="#fff" stopOpacity=".18" />
        <stop offset="1" stopColor="#fff" stopOpacity=".5" />
      </radialGradient>
    </defs>
  );
}

export function NodeNetwork({ layout, variant, material, paused }: Props) {
  const [view, resizeView] = useState<View>({ width: 800, height: 300 });
  const [offscreen, setOffscreen] = useState(false);
  const [index, setIndex] = useState(0);
  const host = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = host.current!;
    function measure() {
      const { width, height } = el.getBoundingClientRect();
      if (height) resizeView({ width, height });
    }
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    const visibility = new IntersectionObserver(([entry]) =>
      setOffscreen(!entry.isIntersecting),
    );
    visibility.observe(el);
    return () => {
      resize.disconnect();
      visibility.disconnect();
    };
  }, []);

  const story = scenes[index];
  const { nodes, value } = story;
  const ring = material === "ring";
  const spheres = material === "sphere";
  function project(node: ReelNode, eye: number) {
    const point = position(node, story, view, layout, eye);
    return ring ? { ...point, r: 12 } : point;
  }
  const points = nodes.map((node) => project(node, -1));
  const ends = nodes.map((node) => project(node, 1));
  const name = ring ? layout : layout + " " + material + "s";
  return (
    <div
      className="tp-art tp-network absolute w-[49%] h-full text-site-primary select-none touch-pinch-zoom border-0 bg-transparent"
      ref={host}
      data-layout={layout}
      data-variant={variant}
      data-study={name}
      data-paused={paused || offscreen}
      data-material={material}
      style={
        {
          "--duration": duration + "ms",
          "--accent": value.startsWith("#") ? value : undefined,
        } as CSSProperties
      }
    >
      <div
        className="tn-scene"
        aria-hidden
        key={index}
        data-source={nodes[0].path}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget)
            setIndex((i) => (i + 1) % scenes.length);
        }}
      >
        <svg aria-hidden viewBox={`0 0 ${view.width} ${view.height}`}>
          {spheres && <Lighting />}
          {layout === "Spatial" && view.width >= 590 && (
            <g className="tn-sheets">
              {roles.map((role, level) => {
                const ids = nodes
                  .filter((n) => n.level === level)
                  .map((n) => n.id);
                const column = ids.reduce(
                  (total, id) => total + points[id].x / ids.length,
                  0,
                );
                const first = ids[0];
                return (
                  <path
                    key={role}
                    className="tn-pan"
                    d={sheet({ ...points[first], x: column }, level, view)}
                    style={pan(points[first], ends[first]) as CSSProperties}
                  />
                );
              })}
            </g>
          )}
          {nodes.map((node) => {
            const { id, parent, path, delay } = node;
            if (parent < 0) return null;
            const d = curve(layout, points[parent], points[id], node, view);
            const finish = curve(layout, ends[parent], ends[id], node, view);
            return (
              <g
                className="tn-link"
                key={path}
                style={
                  {
                    "--delay": delay + "ms",
                    "--finish": `path('${finish}')`,
                  } as CSSProperties
                }
              >
                <path d={d} pathLength="1" className="tn-line" />
                <path d={d} pathLength="1" className="tn-tip" />
              </g>
            );
          })}
          {nodes.map(({ id, path, level, delay }) => {
            const point = points[id];
            const { x, y, r } = point;
            return (
              <g
                key={path}
                data-level={level}
                transform={`translate(${x} ${y})`}
                style={
                  {
                    ...pan(point, ends[id]),
                    "--delay": delay + "ms",
                  } as CSSProperties
                }
              >
                <g className="tn-pan">
                  {!ring && <circle className="tn-ripple" r={r} />}
                  <g className="tn-bead">
                    {ring ? (
                      <>
                        <circle
                          r={11.25}
                          stroke="currentColor"
                          strokeWidth={1.5}
                          fill="var(--cg-page)"
                        />
                        <circle r={7.5} fill="currentColor" />
                      </>
                    ) : (
                      <circle r={r} fill="currentColor" />
                    )}
                    {spheres && (
                      <>
                        <circle r={r} fill="url(#tp-light)" />
                        <circle r={r} fill="url(#tp-rim)" />
                      </>
                    )}
                  </g>
                </g>
              </g>
            );
          })}
        </svg>
        {nodes.map((node) =>
          label(
            node,
            points[node.id],
            ends[node.id],
            view,
            value,
            story.branches === 1,
          ),
        )}
      </div>
      <References />
    </div>
  );
}
