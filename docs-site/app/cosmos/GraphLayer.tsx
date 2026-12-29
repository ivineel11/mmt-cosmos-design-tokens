import { Component, createRef, type ReactNode, type RefObject } from "react";
import { connector, type GraphNode, type Scene } from "./graphLayout";

type Props = {
  scene: Scene;
  focus?: string;
  stage: RefObject<HTMLDivElement | null>;
  size: { w: number; h: number };
  wide: boolean;
  details: boolean;
  children: ReactNode;
};
type Position = { element: HTMLElement; box: DOMRect; opacity: number };
type Positions = Map<string, Position>;
type Plane = { left: number; top: number; zoom: number };
type TokenZoom = {
  token: string;
  clip: DOMRect;
  wires: { element: SVGSVGElement; box: DOMRect };
};
type Snapshot = { cards: Positions; trip?: TokenZoom };

// A brand can change token values without moving either end of a wire.
// Compare layout data before taking any DOM snapshots.
function sameLayout(a: Scene, b: Scene) {
  if (a === b) return true;
  if (
    a.vertical !== b.vertical || a.width !== b.width || a.height !== b.height ||
    a.nodes.size !== b.nodes.size || a.links.length !== b.links.length
  ) return false;
  for (const [id, node] of a.nodes) {
    const other = b.nodes.get(id);
    if (!other || node.x !== other.x || node.y !== other.y ||
        node.w !== other.w || node.h !== other.h) return false;
  }
  return a.links.every(({ from, to, kind, parallel }, i) => {
    const edge = b.links[i];
    return from === edge.from && to === edge.to && kind === edge.kind && parallel === edge.parallel;
  });
}

function visible(
  layer: HTMLElement,
  clip: DOMRect,
  interrupted = false,
  priority?: string,
) {
  const positions: Positions = new Map();
  const cards = layer.querySelectorAll<HTMLElement>(
    ":scope > [data-node], :scope > [data-heading]",
  );
  for (const element of cards) {
    if (positions.size > 64 && element.dataset.node !== priority) continue;
    const box = element.getBoundingClientRect();
    if (
      box.right < clip.left ||
      box.left > clip.right ||
      box.bottom < clip.top ||
      box.top > clip.bottom
    )
      continue;
    // During a reversal a new card can still be transparent. Don't flash it
    // fully opaque just to dismiss it.
    const opacity =
      interrupted || element.dataset.muted === "true"
        ? Number(getComputedStyle(element).opacity)
        : 1;
    positions.set(element.dataset.node ?? element.dataset.heading!, {
      element,
      box,
      opacity,
    });
    if (positions.size > 64 && (!priority || positions.has(priority))) break;
  }
  return positions;
}

// React calls getSnapshotBeforeUpdate before it changes the DOM. Capture the
// actual, possibly mid-transition positions once per layout change. Panning,
// highlighting and zooming never need a per-card measurement.
export class GraphLayer extends Component<Props, object, Snapshot | null> {
  layer = createRef<HTMLDivElement>();
  exits = createRef<HTMLDivElement>();
  pending: Snapshot | null = null;
  entryToken?: string;
  camera?: Animation;
  running = new Set<Animation>();

  stop = () => {
    this.pending = null;
    this.camera = undefined;
    for (const animation of this.running) animation.cancel();
    this.running.clear();
    this.exits.current?.replaceChildren();
    this.props.stage.current?.removeAttribute("data-reframing");
  };

  componentWillUnmount() {
    this.stop();
  }

  getSnapshotBeforeUpdate(prev: Props) {
    const { scene, wide, details, stage, focus } = this.props;
    if (
      wide === prev.wide && details === prev.details &&
      focus === prev.focus && sameLayout(scene, prev.scene)
    )
      return null;
    const layer = this.layer.current!;
    // A detour through other Focus tokens must still lead back to the
    // original selection in Overview.
    if (!prev.focus && focus)
      this.entryToken = prev.scene.nodes.has(focus) ? focus : undefined;
    if (
      !layer.animate ||
      layer.closest('[data-input="keyboard"]') ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      this.stop();
      return null;
    }
    const token = !!prev.focus !== !!focus ? this.entryToken : undefined;
    const clip = stage.current!.getBoundingClientRect();
    // On a quick reversal the inspector may still be partway offscreen.
    if (this.camera && stage.current!.hasAttribute("data-reframing")) {
      const panel = layer.closest(".ex-layout")?.querySelector(".ex-details");
      if (panel) clip.width = panel.getBoundingClientRect().left - clip.left;
    }
    const cards = visible(layer, clip, this.running.size > 0, token);
    if (token && scene.nodes.has(token) && (!focus || cards.has(token))) {
      const svg = layer.querySelector<SVGSVGElement>(":scope > .tg-wires")!;
      // Large overviews only need the highlighted connections in the exit.
      const full = svg.childElementCount <= 160;
      const element = svg.cloneNode(full) as SVGSVGElement;
      if (!full) {
        const id = CSS.escape(token);
        for (const path of svg.querySelectorAll(
          `path[data-from="${id}"], path[data-to="${id}"]`,
        ))
          element.append(path.cloneNode());
      }
      const wires = { element, box: svg.getBoundingClientRect() };
      return { cards, trip: { token, clip, wires } };
    }
    return { cards };
  }

  play(
    element: Element,
    frames: Keyframe[],
    options: KeyframeAnimationOptions,
  ) {
    const animation = element.animate(frames, options);
    this.running.add(animation);
    animation.onfinish = () => this.running.delete(animation);
    return animation;
  }

  componentDidUpdate(_prev: Props, _state: object, snapshot: Snapshot | null) {
    const update = snapshot ?? this.pending;
    if (!update) return;
    const { cards: before, trip } = update;
    const { size, stage, scene } = this.props;
    const clip = stage.current!.getBoundingClientRect();
    // A new breadcrumb or details panel can resize the stage in the same
    // commit. Wait for the corresponding camera before measuring destinations.
    if (
      Math.abs(clip.width - size.w) > 1 ||
      Math.abs(clip.height - size.h) > 1
    ) {
      this.pending = update;
      return;
    }
    this.pending = null;
    this.stop();
    const layer = this.layer.current!;
    const world = layer.getBoundingClientRect();
    const zoom = world.width / scene.width;
    const after = visible(layer, clip, false, trip?.token);
    const style = getComputedStyle(layer);
    const duration = (name: string) => {
      const value = style.getPropertyValue(name).trim();
      return parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
    };
    const move = {
      duration: duration("--duration-md"),
      easing: style.getPropertyValue("--easing-move"),
    };
    const enter = {
      duration: duration("--duration-sm"),
      easing: "ease",
      delay: move.duration * 0.55,
      fill: "backwards" as const,
    };
    if (trip && after.has(trip.token)) {
      this.zoomToToken(
        trip,
        before,
        after,
        { left: world.left, top: world.top, zoom },
        clip,
        duration("--duration-2xl"),
      );
      return;
    }
    // At fit-to-screen zoom, dozens of tiny moving labels add visual noise.
    if (zoom < 0.4 || after.size > 64 || before.size > 64) {
      this.play(layer, [{ opacity: 0.4 }, { opacity: 1 }], {
        ...enter,
        delay: 0,
      });
      return;
    }
    const starts = new Map<string, GraphNode>();
    for (const [id, { element, box }] of after) {
      const previous = before.get(id);
      const old = previous?.box;
      if (!old || Math.abs(old.top - box.top) > clip.height * 0.85) {
        // Let the parent clear the space first. A whole branch enters as a
        // unit, including when there are hundreds of nodes below the fold.
        const shift =
          scene.headings.length || scene.vertical
            ? "translateY(7px)"
            : "translateX(-8px)";
        this.play(
          element,
          [
            { opacity: 0, transform: shift + " scale(0.98)" },
            { opacity: 1, transform: "none" },
          ],
          enter,
        );
        continue;
      }
      const dx = (old.left - box.left) / zoom;
      const dy = (old.top - box.top) / zoom;
      const sx = old.width / box.width,
        sy = old.height / box.height;
      const node = scene.nodes.get(id);
      if (node)
        starts.set(id, {
          ...node,
          x: node.x + dx,
          y: node.y + dy,
          w: node.w * sx,
          h: node.h * sy,
        });
      if (previous.opacity < 1)
        this.play(element, [{ opacity: previous.opacity }, {}], {
          ...enter,
          delay: 0,
        });
      if (
        Math.abs(dx) + Math.abs(dy) + Math.abs(1 - sx) + Math.abs(1 - sy) <
        0.01
      )
        continue;
      this.play(
        element,
        [
          {
            transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
            zIndex: 1,
          },
          { transform: "none", zIndex: 1 },
        ],
        move,
      );
      // Compensate for the wider column so category labels stay legible.
      if (Math.abs(sx - sy) > 0.1) {
        const label = element.querySelector(".tg-group > span");
        if (label)
          this.play(
            label,
            [{ transform: `scaleX(${sy / sx})` }, { transform: "none" }],
            move,
          );
      }
    }

    this.fadeOut(
      before,
      (id) => !after.has(id),
      { left: world.left, top: world.top, zoom },
      duration("--duration-xs"),
    );

    // Shared cubic curves follow both endpoints with the same easing. New
    // connections fade in together, preserving the solid/dashed distinction.
    const wires = layer.querySelector<SVGSVGElement>(":scope > .tg-wires")!;
    const paths = wires.querySelectorAll("path");
    const reveal = { ...enter, duration: 120, delay: move.duration * 0.72 };
    // New links only fade in. Count those separately so expanding a branch
    // doesn't detach the existing curves from cards that are still moving.
    const limit = 160;
    let shared = 0;
    if (paths.length > limit) {
      for (const path of paths) {
        if (starts.has(path.dataset.from!) && starts.has(path.dataset.to!))
          shared++;
      }
    }
    if (
      shared > limit ||
      paths.length - shared > limit ||
      scene.vertical ||
      !CSS.supports("d", 'path("M0 0")')
    ) {
      this.play(wires, [{ opacity: 0 }, { opacity: 1 }], reveal);
      return;
    }
    for (const path of paths) {
      const a = starts.get(path.dataset.from!),
        b = starts.get(path.dataset.to!);
      const end = path.getAttribute("d")!;
      if (a && b) {
        const start = connector(scene, a, b, path.dataset.parallel === "true");
        if (start === end) continue;
        if (start.includes("H") === end.includes("H")) {
          this.play(
            path,
            [{ d: `path("${start}")` }, { d: `path("${end}")` }],
            move,
          );
          continue;
        }
      }
      this.play(path, [{ opacity: 0 }, {}], reveal);
    }
  }

  // Both scenes ride the same camera. Map the destination token's centre
  // to the clicked card in screen coordinates, accounting for the inspector
  // changing the canvas width and the breadcrumb changing its top edge.
  zoomToToken(
    trip: TokenZoom,
    before: Positions,
    after: Positions,
    end: Plane,
    clip: DOMRect,
    duration: number,
  ) {
    // If the user panned away or followed a reference, zoom out from the
    // viewport centre instead of transforming a different token into this one.
    const shared = before.get(trip.token);
    const source = shared?.box ?? trip.clip;
    const { element, box } = after.get(trip.token)!;
    const layer = this.layer.current!;
    const scale = this.props.focus ? 0.72 : 1 / 0.72;
    const start = {
      left:
        source.left +
        source.width / 2 -
        (box.left + box.width / 2 - end.left) * scale,
      top:
        source.top +
        source.height / 2 -
        (box.top + box.height / 2 - end.top) * scale,
      zoom: end.zoom * scale,
    };
    const transform = (frame: Plane) =>
      `translate(${frame.left - clip.left}px, ${frame.top - clip.top}px) scale(${frame.zoom})`;
    const timing = { duration, easing: "cubic-bezier(0.45, 0, 0.2, 1)" };
    // Keep a right-hand token visible as the inspector takes its place.
    // Clipping the old extent avoids resizing and remeasuring the canvas.
    const stage = this.props.stage.current!;
    const extra = trip.clip.right - clip.right;
    const slide = [{ translate: `${extra}px 0` }, { translate: "0 0" }];
    const map = stage.parentElement?.querySelector(".tg-map");
    if (map && Math.abs(extra) > 1) this.play(map, slide, timing);
    if (extra > 1) {
      stage.dataset.reframing = "";
      const panel = stage.closest(".ex-layout")?.querySelector(".ex-details");
      if (panel) this.play(panel, slide, timing);
      this.play(
        stage,
        [
          { clipPath: `inset(0 ${-extra}px 0 0)` },
          { clipPath: "inset(0 0 0 0)" },
        ],
        timing,
      );
    }
    const camera = this.play(
      layer.parentElement!,
      [{ transform: transform(start) }, { transform: transform(end) }],
      timing,
    );
    this.camera = camera;
    camera.addEventListener("finish", () => {
      if (this.camera !== camera) return;
      this.camera = undefined;
      stage.removeAttribute("data-reframing");
    });

    if (shared)
      this.resizeToken(
        element,
        source.width / (box.width * scale),
        source.height / (box.height * scale),
        timing,
      );
    this.fadeOut(
      before,
      (id) => id !== trip.token,
      start,
      duration * 0.46,
      trip.wires,
    );
    const reveal = {
      duration: duration * 0.5,
      delay: duration * 0.32,
      fill: "backwards" as const,
      easing: "ease",
    };
    // A card outside the final viewport can still cross it mid-zoom.
    for (const card of layer.querySelectorAll<HTMLElement>(
      ":scope > [data-node], :scope > [data-heading]",
    )) {
      if (shared && card === element) continue;
      const node = this.props.scene.nodes.get(card.dataset.node!);
      if (
        node &&
        (Math.max(
          start.top + (node.y + node.h) * start.zoom,
          end.top + (node.y + node.h) * end.zoom,
        ) < clip.top ||
          Math.min(
            start.top + node.y * start.zoom,
            end.top + node.y * end.zoom,
          ) > clip.bottom)
      )
        continue;
      this.play(card, [{ opacity: 0 }, {}], reveal);
    }
    this.play(
      layer.querySelector(":scope > .tg-wires")!,
      [{ opacity: 0 }, { opacity: 1 }],
      reveal,
    );
  }

  // The selected card gets taller when Focus adds its tier and value.
  // Compensate for that change so the text and swatch scale uniformly.
  resizeToken(
    element: HTMLElement,
    sx: number,
    sy: number,
    timing: KeyframeAnimationOptions,
  ) {
    this.play(
      element,
      [
        {
          transformOrigin: "center",
          transform: `scale(${sx}, ${sy})`,
          zIndex: 2,
        },
        { transformOrigin: "center", transform: "none", zIndex: 2 },
      ],
      timing,
    );
    const correction = sx > sy ? `scaleX(${sy / sx})` : `scaleY(${sx / sy})`;
    for (const label of element.querySelectorAll(".tg-token > span")) {
      this.play(
        label,
        [
          { transform: correction, transformOrigin: "left" },
          { transform: "none", transformOrigin: "left" },
        ],
        timing,
      );
    }
  }

  // Outgoing cards are inert, invisible to screen readers and discarded
  // as soon as the fade completes or another interaction takes over.
  fadeOut(
    before: Positions,
    include: (id: string) => boolean,
    plane: Plane,
    duration: number,
    wires?: TokenZoom["wires"],
  ) {
    const exits = this.exits.current!;
    const place = (
      node: HTMLElement | SVGSVGElement,
      box: DOMRect,
      width: number,
    ) => {
      Object.assign(node.style, {
        left: (box.left - plane.left) / plane.zoom + "px",
        top: (box.top - plane.top) / plane.zoom + "px",
        transformOrigin: "0 0",
        transform: `scale(${box.width / plane.zoom / width})`,
      });
      exits.append(node);
    };
    if (wires)
      place(wires.element, wires.box, wires.element.width.baseVal.value);
    for (const [id, { element, box, opacity }] of before) {
      if (!include(id) || opacity === 0) continue;
      const ghost = element.cloneNode(true) as HTMLElement;
      ghost.removeAttribute("data-node");
      ghost.style.opacity = String(opacity);
      place(ghost, box, parseFloat(element.style.width));
    }
    if (!exits.childElementCount) return;
    const exit = this.play(exits, [{ opacity: 1 }, { opacity: 0 }], {
      duration,
      easing: "ease",
      fill: "forwards",
    });
    exit.onfinish = () => {
      if (this.running.delete(exit)) exits.replaceChildren();
      exit.cancel();
    };
  }

  render() {
    return (
      <div className="tg-reveal size-full" ref={this.layer}>
        <div className="tg-exits" aria-hidden="true" inert ref={this.exits} />
        {this.props.children}
      </div>
    );
  }
}
