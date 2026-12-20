import { useEffect, useRef, useState } from "react";

// Milliseconds from the start of each scene, shared by playback and the timeline.
const typography = { id: "type", name: "Typography" } as const;
const shortStudy = { morph: 1200, sketch: 1050, showFinalPose: true } as const;
const studies = [
  { id: "colours", name: "Colours", duration: 3000, cues: [2050, 2580] },
  { id: "button", name: "Button", duration: 3000, cues: [2230], morph: 2000 },
  {
    id: "segmented",
    name: "Segmented control",
    duration: 3000,
    cues: [2240],
    morph: 2000,
  },
  { id: "tabs", name: "Tabs", duration: 3000, cues: [2080, 2550] },
  {
    id: "chips",
    name: "Chips",
    duration: 3000,
    cues: [2260, 2640],
    morph: 2000,
  },
  { id: "snackbar", name: "Snackbar", duration: 3000, cues: [], morph: 2000 },
  { id: "switch", name: "Switch", duration: 2200, cues: [1420], ...shortStudy },
  {
    id: "range",
    name: "Range Slider",
    duration: 2400,
    cues: [1360, 1720],
    ...shortStudy,
  },
  {
    id: "input",
    name: "Input",
    duration: 2400,
    cues: [1330, 1570, 1710, 1850],
    ...shortStudy,
  },
  {
    id: "menu",
    name: "Menu",
    duration: 2450,
    cues: [1430, 1870],
    ...shortStudy,
  },
  {
    id: "icons",
    name: "Iconography",
    duration: 3100,
    cues: [1650],
    sketch: 1050,
  },
] as const;

// The trace includes a short cleanup beat (~1.06 × traceDuration). Keep
// the same time for the route and weight changes after either opening.
const splitScenes = [
  { ...typography, traceDuration: 2600, duration: 6000, cues: [4300, 5150] },
  ...studies,
] as const;
const immersiveScenes = [
  { ...typography, traceDuration: 3200, duration: 6700, cues: [5000, 5850] },
  ...studies,
] as const;

export type Scene = (typeof splitScenes)[number]["id"];

type Engine = typeof import("@/vendor/transitions/ui-generation");
const initial = {
  index: 0,
  sequence: 0,
  playing: true,
  draw: true,
  automatic: false,
  cue: 0,
};

export function useReel(immersive: boolean) {
  const scenes = immersive ? immersiveScenes : splitScenes;
  const stage = useRef<HTMLDivElement>(null);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [frame, setFrame] = useState(initial);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const { index, playing, sequence } = frame;
  const active = visible && playing && !reduced && !!engine;

  useEffect(() => {
    const target = stage.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    function visibility() {
      const show = inView && !document.hidden;
      setVisible(show);
      if (!show) setFrame((f) => ({ ...f, draw: false }));
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.3;
        visibility();
      },
      { threshold: [0, 0.3] },
    );
    observer.observe(target);
    document.addEventListener("visibilitychange", visibility);
    function preference() {
      setReduced(motion.matches);
      if (motion.matches) {
        setFrame((f) => ({
          ...initial,
          sequence: f.sequence + 1,
          playing: false,
          draw: false,
        }));
      }
    }
    preference();
    motion.addEventListener("change", preference);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      motion.removeEventListener("change", preference);
    };
  }, []);

  // A deep link into the guide can unmount the reel before it is ever seen.
  useEffect(() => {
    if (!visible || reduced || engine) return;
    let disposed = false;
    Promise.all([
      import("@/vendor/transitions/ui-generation"),
      document.fonts.ready,
    ])
      .then(([library]) => {
        if (!disposed) setEngine(library);
      })
      .catch(() => {
        // An unavailable animation chunk must leave a usable guide and samples.
        if (!disposed) setFrame((f) => ({ ...f, playing: false, draw: false }));
      });
    return () => {
      disposed = true;
    };
  }, [visible, reduced, engine]);

  // Only wake for scene changes and the selection or weight changes within them.
  // The CSS progress bars pause against the same clock.
  const clock = useRef({ sequence: 0, elapsed: 0 });
  useEffect(() => {
    if (!active) return;
    if (clock.current.sequence !== sequence)
      clock.current = { sequence, elapsed: 0 };
    const start = performance.now();
    const { elapsed } = clock.current;
    const { cues, duration } = scenes[index];
    const timers: number[] = [];
    cues.forEach((at, i) => {
      if (at > elapsed)
        timers.push(
          window.setTimeout(
            () => setFrame((f) => ({ ...f, cue: i + 1 })),
            at - elapsed,
          ),
        );
    });
    timers.push(
      window.setTimeout(() => {
        const next = (index + 1) % scenes.length;
        setFrame({
          ...initial,
          index: next,
          sequence: sequence + 1,
          automatic: true,
        });
      }, duration - elapsed),
    );
    return () => {
      timers.forEach(clearTimeout);
      clock.current.elapsed += performance.now() - start;
    };
  }, [active, sequence, index, scenes]);

  function pause() {
    setFrame((f) =>
      f.playing || f.draw ? { ...f, playing: false, draw: false } : f,
    );
  }
  function jump(next: number, play = playing) {
    const scene = scenes[next];
    const animate = play && !reduced;
    setFrame({
      ...initial,
      sequence: sequence + 1,
      index: next,
      playing: animate,
      draw: animate,
      // Static previews should show a completed example, including the typed value.
      cue: !animate && "showFinalPose" in scene ? scene.cues.length : 0,
    });
  }
  function toggle() {
    if (playing) pause();
    else if (clock.current.sequence !== sequence) jump(index, true);
    else setFrame((f) => ({ ...f, playing: true, draw: false }));
  }
  return { scenes, stage, engine, frame, active, reduced, toggle, jump };
}
