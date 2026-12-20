import type { CSSProperties } from "react";
import { roles, scenes, type Point, type ReelNode, type View } from "./network";
import "./network.css";

// The two projected positions use the same camera motion for the wires,
// spheres, planes and text. Other layouts have identical start and end poses.
export function pan(a: Point, b: Point) {
  return { "--dx": b.x - a.x + "px", "--dy": b.y - a.y + "px" };
}

export function label(
  node: ReelNode,
  point: Point,
  end: Point,
  view: View,
  value: string,
  single: boolean,
  appearance?: CSSProperties,
  side?: "above" | "below" | "right" | "left",
  caption?: string,
) {
  const { x, y, r } = point;
  const { width, height } = view;
  const { level, path } = node;
  const split = path.indexOf(".") + 1;
  const above = appearance ? node.row === 0 : y <= height / 2;
  const mobile = width < 590;
  const direction =
    side ??
    (mobile || level === 2
      ? "right"
      : level === 0
        ? "left"
        : above
          ? "above"
          : "below");
  const gap = r + (mobile ? 7 : 10);
  const center = direction === "above" || direction === "below";
  const style = {
    ...pan(point, end),
    "--delay": node.delay + "ms",
    left: center ? x : direction === "left" ? x - gap : x + gap,
    top: center ? y + (direction === "above" ? -gap : gap) : y,
    maxWidth: mobile
      ? level === 0 || single
        ? width - x - gap - 8
        : width * 0.5 - (level === 1 ? 44 : 65)
      : undefined,
    ...appearance,
  } as CSSProperties;
  return (
    <div
      className="tn-pan tn-label"
      data-side={direction}
      data-caption={caption ? path : undefined}
      key={path}
      style={style}
    >
      <div className="tn-caption">
        <span>{roles[level]}</span>
        <code>
          {caption ?? (
            <>
              {path.slice(0, split)}
              <wbr />
              {path.slice(split)}
            </>
          )}
        </code>
        {level === 0 && <b>{value}</b>}
      </div>
    </div>
  );
}

export function References({
  examples = scenes,
}: {
  examples?: typeof scenes;
}) {
  return (
    <div className="sr-only">
      {examples.map(({ nodes, value: valueForScene }) =>
        nodes
          .filter((n) => n.level === 2)
          .map((leaf) => (
            <span key={leaf.path}>
              {leaf.path} uses {nodes[leaf.parent].path}, which references{" "}
              {nodes[0].path} ({valueForScene}).{" "}
            </span>
          )),
      )}
    </div>
  );
}
