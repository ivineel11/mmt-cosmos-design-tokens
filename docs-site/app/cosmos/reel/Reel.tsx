"use client";

import { useLayoutEffect, useRef, type ComponentProps } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Cover } from "../Cover";
import { Explore, type HeroProps } from "../[direction]/shared";
import { Specimen, TypeStudy } from "./Specimens";
import { dissolveIcons } from "./dissolveIcons";
import { latoHandwriting, reelOutlines } from "./handwriting";
import { prepareProjection } from "./projection";
import { useReel, type Scene } from "./useReel";
import "@/vendor/transitions/ui-generation.css";
import "@/vendor/transitions/text-image-generation.css";
import "./reel.css";
import "./projection.css";
import "./studies.css";

type Player = ReturnType<typeof useReel>;
const dotGap = 6.4;

function Controls({
  scenes,
  frame,
  jump,
  active,
  toggle,
  reduced,
  engine,
}: Player) {
  const { index, playing, sequence } = frame;
  return (
    <div
      className="reel-controls flex items-center gap-[clamp(0.4rem,1.25vw,1.6rem)] w-full"
      role="group"
      aria-label="Demo reel"
    >
      {!reduced && (
        <button
          className="reel-icon grid place-items-center rounded-[50%] size-11 shrink-0"
          disabled={!engine}
          aria-label={playing ? "Pause reel" : "Play reel"}
          onClick={toggle}
        >
          {playing ? (
            <Pause size={18} fill="currentColor" />
          ) : (
            <Play size={18} fill="currentColor" />
          )}
        </button>
      )}
      <span
        className="reel-scene flex items-baseline gap-[0.7rem] min-w-48 font-site text-[1.0625rem] font-[510] leading-[1.25]"
        key={index}
      >
        <span>{String(index + 1).padStart(2, "0")}</span>
        {scenes[index].name}
      </span>
      <div className="reel-timeline flex flex-1 items-center">
        {scenes.map(({ name, duration }, i) => (
          <button
            key={name}
            aria-label={"Show " + name}
            aria-current={index === i ? "step" : undefined}
            data-label={name}
            onClick={() => jump(i)}
            data-complete={i < index}
          >
            <span>
              <i
                key={sequence}
                style={{
                  animationDuration: duration + "ms",
                  animationPlayState: active ? "running" : "paused",
                }}
              />
            </span>
          </button>
        ))}
      </div>
      {!reduced && (
        <button
          className="reel-icon grid place-items-center rounded-[50%] size-11 shrink-0"
          disabled={!engine}
          aria-label="Replay reel"
          onClick={() => jump(0, true)}
        >
          <RotateCcw size={19} />
        </button>
      )}
    </div>
  );
}

// The palette and fare range use real flex and slider layouts. Read each
// settled pose once per cue, then animate the difference on the compositor.
// Local offsets stay independent of the split screen's tilt and CSS zoom.
function useCueMotion(scene: Scene, cue: number, sequence: number) {
  const sample = useRef<HTMLDivElement>(null);
  const pose = useRef(new Map<HTMLElement, { left: number; width: number }>());
  useLayoutEffect(() => {
    const before = pose.current;
    const after = new Map<HTMLElement, { left: number; width: number }>();
    pose.current = after;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = sample.current!;
    if (scene === "colours") {
      for (const el of root.querySelectorAll<HTMLElement>(".reel-ramp > div")) {
        after.set(el, { left: el.offsetLeft, width: el.offsetWidth });
      }
    } else if (scene === "range") {
      // Translated thumbs have a constant offsetLeft. The active rail ends
      // at their centres and retains fractional positions in local CSS px.
      const rail = root.querySelector<HTMLElement>(
        "[data-tooltip] > div > span:nth-child(2)",
      )!;
      const style = getComputedStyle(rail);
      const left = parseFloat(style.left);
      const width = parseFloat(style.width);
      after.set(rail, { left, width });
      const thumbs = root.querySelectorAll<HTMLElement>('[role="slider"]');
      thumbs.forEach((thumb, index) => {
        after.set(thumb, {
          left: left + index * width,
          width: thumb.offsetWidth,
        });
      });
    } else {
      return;
    }
    const animations: Animation[] = [];
    for (const [el, { left, width }] of after) {
      const old = before.get(el);
      if (!old?.width || !width || (old.left === left && old.width === width))
        continue;
      animations.push(
        el.animate(
          [
            {
              transform: `translateX(${old.left - left}px) scaleX(${old.width / width})`,
            },
            { transform: "translateX(0) scaleX(1)" },
          ],
          {
            composite: "add",
            duration: 320,
            easing: "cubic-bezier(0.44, 0, 0.24, 1)",
          },
        ),
      );
    }
    return () => animations.forEach((animation) => animation.cancel());
  }, [scene, cue, sequence]);
  return sample;
}

function Reel({
  immersive,
  tokens,
}: Pick<HeroProps, "tokens"> & { immersive: boolean }) {
  const player = useReel(immersive);
  const { scenes, stage, active, engine, frame, reduced } = player;
  const { index, sequence, cue, draw, automatic, playing } = frame;
  const previous = useRef<HTMLDivElement>(null);
  const current = useCueMotion(scenes[index].id, cue, sequence);
  // Pause the current specimen on the same frame as its progress bar.
  // This also holds in-flight CSS transitions such as the weight marker.
  useLayoutEffect(() => {
    if (active) return;
    const paused = current.current!.getAnimations({ subtree: true })
      .filter((animation) => animation.playState === "running");
    for (const animation of paused) animation.pause();
    return () => {
      for (const animation of paused)
        if (animation.playState === "paused") animation.play();
    };
  }, [active, current, sequence]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dissolve = useRef<ReturnType<typeof dissolveIcons>>(undefined);
  const drawing = draw && active;
  const scene = scenes[index];
  const prior = scenes[index - 1];
  const morph = automatic && "morph" in scene;
  const returning = scene.id === "icons" && cue > 0;
  const wrapped = drawing && automatic && scene.id === "type" && immersive;

  useLayoutEffect(() => {
    if (!drawing || !engine) return;
    const projection = immersive
      ? null
      : prepareProjection(current.current!, previous.current);
    const el = projection?.target ?? current.current!;
    const wide = el.clientWidth > 400;
    const trace = current.current!.querySelector<HTMLElement>("[data-trace]");
    const prior = projection?.from ?? previous.current;
    // Keep both geometries in the same grid cell while the old wireframe
    // becomes the new one. A local scan keeps the rest of the page live.
    const run = prior
      ? engine.transform(prior, el, {
          duration: "morph" in scene ? scene.morph : 2000,
          dotGap,
          labels: false,
          morph: false,
        })
      : trace
        ? engine.generate(trace, {
            variant: "text",
            parent: projection?.parent,
            duration: scenes[0].traceDuration,
            sequentialStroke: immersive,
            outlines: immersive ? reelOutlines : undefined,
            strokePlan: immersive ? latoHandwriting : undefined,
            fontLabel: immersive ? "Lato" : undefined,
            fade: 160,
            dotScale: 0.78,
            dotGap,
            guides: !immersive || wide,
            edgeLabels: true,
            focus: wide,
            readout: wide,
            particles: true,
          })
        : engine.generate(el, {
            variant: "ui",
            mode: "skeleton",
            edgeLabels: true,
            duration: "sketch" in scene ? scene.sketch : 1700,
            dotGap,
            fieldDot: 0.75,
            fieldGap: 20,
            guideDot: 1.2,
            guideGap: 8,
            headSize: 1.8,
            flyerSize: 1.2,
            keys: wide ? 2 : 1,
          });
    const typeStudy = trace?.closest<HTMLElement>(".reel-type");
    // Wait for the actual trace, including its last glyph and guides. The
    // engine also resolves finished on cancellation, so ignore stale runs.
    let cancelled = false;
    if (typeStudy) typeStudy.dataset.reveal = "waiting";
    void run.finished.then(() => {
      if (cancelled) return;
      projection?.finish();
      if (typeStudy) typeStudy.dataset.reveal = "playing";
    });
    function settle() {
      cancelled = true;
      run.cancel();
      if (typeStudy) delete typeStudy.dataset.reveal;
      projection?.finish();
    }
    window.addEventListener("resize", settle, { once: true });
    return () => {
      window.removeEventListener("resize", settle);
      settle();
    };
  }, [current, drawing, engine, immersive, scene, sequence, scenes]);

  useLayoutEffect(() => {
    if (!returning || !engine || scene.id !== "icons") return;
    const target = canvas.current!.parentElement!.querySelector<HTMLElement>(
      immersive ? ".reel-destination .reel-glyph" : ".reel-intro h1",
    )!;
    dissolve.current = dissolveIcons(
      engine,
      canvas.current!,
      current.current!,
      target,
      scene.duration - scene.cues[0],
    );
    return () => {
      dissolve.current?.destroy();
      dissolve.current = undefined;
    };
  }, [current, engine, returning, immersive, scene]);

  useLayoutEffect(() => {
    if (returning && active) return dissolve.current?.play();
  }, [active, returning]);

  const identity = (
    <div className="reel-intro">
      <h1 className="text-[min(9.2vw,10.1rem)] font-[655] leading-none">
        Cosmos
      </h1>
      <p className="font-[440] text-[clamp(1.4rem,2.1vw,2.35rem)] max-w-[20ch] leading-[1.22] mt-site-xl text-balance">
        MakeMyTrip’s design language for travel.
      </p>
      {!immersive && <Explore colours={false} />}
    </div>
  );

  return (
    <section
      className="cosmos-reel relative grid grid-cols-[40%_minmax(0,1fr)] grid-rows-[1fr_auto] items-center min-h-[clamp(38rem,calc(100svh_-_var(--cg-header)_-_var(--reel-tray)),69rem)] py-(--reel-bottom) px-(--reel-rail) gap-y-site-md gap-x-0 border-b border-b-site-border"
      data-layout={immersive ? "immersive" : "split"}
      data-playing={playing}
      aria-label="Cosmos in motion"
    >
      {identity}
      <div
        className="reel-stage grid grid-cols-1 @container place-items-center self-stretch min-h-120"
        ref={stage}
        data-waiting={draw && !engine && !reduced}
        inert
        aria-hidden="true"
      >
        {morph && drawing && prior && (
          <div
            key={"from" + sequence}
            className="reel-sample"
            data-study={prior.id}
            ref={previous}
            inert
            aria-hidden="true"
          >
            <Specimen
              immersive={immersive}
              scene={prior.id}
              cue={prior.cues.length}
              tokens={tokens}
            />
          </div>
        )}
        <div
          className="reel-sample"
          key={sequence}
          data-study={scene.id}
          ref={current}
        >
          <Specimen
            immersive={immersive}
            scene={scene.id}
            cue={cue}
            tokens={tokens}
          />
        </div>
        {returning && immersive && (
          <div className="reel-sample reel-destination" data-study="type">
            <TypeStudy immersive cue={0} />
          </div>
        )}
      </div>
      {(returning || wrapped) && (
        <canvas
          className="reel-return"
          ref={canvas}
          data-wrapped={wrapped}
          aria-hidden
        />
      )}
      {immersive && <Explore colours={false} />}
      <Controls {...player} />
    </section>
  );
}

type Props = ComponentProps<typeof Cover>;
export function SplitReel(props: Props) {
  return props.colours ? (
    <Cover {...props} />
  ) : (
    <Reel immersive={false} tokens={props.tokens} />
  );
}

export function ImmersiveReel(props: Props) {
  return props.colours ? (
    <Cover {...props} />
  ) : (
    <Reel immersive tokens={props.tokens} />
  );
}
