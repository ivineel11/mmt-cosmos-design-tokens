import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  Plus,
  RotateCcw,
  Play,
  Pause,
  Repeat2,
  SkipBack,
  LockKeyhole,
  Check,
  X,
  MousePointer2,
} from "lucide-react";
import { Preview } from "./Preview";
import {
  base,
  pilots,
  sample,
  scenarios,
  sequence,
  type Brand,
  type Comparison,
  type Scenario,
  type Sequence,
  type Treatment,
} from "./motion";

type Props = {
  comparison: Comparison;
  brand: Brand;
  index: number;
  reduced: boolean;
  select: (index: number) => void;
  edit: (patch: Partial<Comparison>) => void;
  add: () => void;
  remove: () => void;
};
const rates = [0.1, 0.25, 0.5, 1, 1.5, 2];
function graph(
  v: Treatment,
  s: Sequence,
  pilot: Comparison["component"],
  reduced: boolean,
) {
  const steps = 160;
  const times = Array.from(
    { length: steps + 1 },
    (_, i) => (s.end * i) / steps,
  );
  times.push(s.start - 0.01, s.start, s.turn - 0.01, s.turn);
  return times
    .sort((a, b) => a - b)
    .map(
      (t, i) =>
        (i ? "L" : "M") +
        ((t / s.end) * 1000).toFixed(2) +
        " " +
        (94 - 86 * sample(v, s, t, pilot, reduced)).toFixed(2),
    )
    .join(" ");
}
function Tracks({
  comparison,
  seq,
  reduced,
  index,
}: {
  comparison: Comparison;
  seq: Sequence;
  reduced: boolean;
  index: number;
}) {
  const paths = useMemo(
    () =>
      [base, ...comparison.versions].map((v) =>
        graph(v, seq, comparison.component, reduced),
      ),
    [comparison, seq, reduced],
  );
  return (
    <svg
      className="ml-paths"
      viewBox="0 0 1000 100"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="ml-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity=".16" />
          <stop offset="100%" stopColor="currentColor" stopOpacity=".018" />
        </linearGradient>
      </defs>
      <path
        d={paths[index + 1] + " L1000 100 L0 100 Z"}
        fill="url(#ml-shade)"
      />
      {paths.map((d, i) => (
        <path
          d={d}
          key={i}
          className={"ml-track ml-v" + i}
          fill="none"
          stroke="currentColor"
          strokeWidth={i === index + 1 ? 2.25 : 1.55}
          strokeDasharray={
            i === 0 ? "4 4" : i !== index + 1 ? "5 5" : undefined
          }
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
export function Stage({
  comparison: c,
  brand,
  index,
  reduced,
  select,
  edit,
  add,
  remove,
}: Props) {
  const [ms, setMs] = useState<number | null>(null);
  const [playing, play] = useState(false);
  const [loop, setLoop] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [cycle, restart] = useState(0);
  const seq = useMemo(() => sequence(c), [c]);
  const time = Math.min(seq.end, ms ?? 0);
  const position = useRef(0);
  const scrub = (v: number | null) => {
    position.current = v ?? 0;
    setMs(v);
  };
  const stop = () => {
    play(false);
    scrub(null);
  };
  const reset = () => {
    stop();
    restart((x) => x + 1);
  };
  const toggle = () => {
    if (!playing && (time >= seq.end || ms === null)) scrub(0);
    play(!playing);
  };
  useEffect(() => {
    if (!playing) return;
    let prev = performance.now(),
      raf: number;
    function tick(now: number) {
      const next = position.current + Math.max(0, now - prev) * speed;
      prev = now;
      if (next >= seq.end && !loop) {
        scrub(seq.end);
        play(false);
        return;
      }
      scrub(next % seq.end);
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, seq.end, speed, loop]);
  useEffect(() => {
    function pause() {
      if (document.hidden) play(false);
    }
    document.addEventListener("visibilitychange", pause);
    return () => document.removeEventListener("visibilitychange", pause);
  }, []);
  const pilot = pilots[c.component];
  const options = [base, ...c.versions];
  const count = options.length;
  return (
    <section
      aria-label="Comparison"
      className="ml-stage grid grid-rows-[60px_minmax(0,1fr)_auto] min-w-0"
      data-pilot={c.component}
      data-count={count}
    >
      <div className="ml-bar flex items-center gap-[8px] border-b border-b-(--line) h-[60px] py-0 px-(--pad)">
        <h2>{pilot.title}</h2>
        <label className="ml-choice">
          {c.scenario === "normal" ? pilot.action : scenarios[c.scenario]}
          <ChevronDown />
          <select
            aria-label="Replay scenario"
            value={c.scenario}
            onChange={(e) => {
              reset();
              edit({ scenario: e.target.value as Scenario });
            }}
          >
            {Object.entries(scenarios)
              .filter(([id]) => id !== "drag" || c.component === "segmented")
              .map(([id, name]) => (
                <option key={id} value={id}>
                  {id === "normal" ? pilot.action : name}
                </option>
              ))}
          </select>
        </label>
        <div className="ml-spacer flex-1" />
        {count === 2 ? (
          <button
            className="ml-tool"
            onClick={() => {
              stop();
              add();
            }}
          >
            <Plus />
            Add version
          </button>
        ) : (
          <button
            className="ml-tool"
            onClick={() => {
              stop();
              remove();
            }}
          >
            <X />
            Remove third
          </button>
        )}
        <button
          className="ml-icon"
          onClick={reset}
          title="Reset preview"
          aria-label="Reset preview"
        >
          <RotateCcw />
        </button>
      </div>
      <div className="ml-canvas flex relative min-h-0 isolate">
        <div className="ml-lanes flex-1 grid">
          {options.map((v, i) => {
            const chosen = i === index + 1;
            const progress =
              ms === null ? null : sample(v, seq, time, c.component, reduced);
            return (
              <div
                key={i}
                className={
                  "ml-lane relative min-w-0 flex items-center justify-center py-0 px-(--pad) ml-v" +
                  i
                }
                data-editing={chosen}
              >
                <div className="ml-caption flex items-center justify-between absolute top-(--pad) left-(--pad) right-(--pad) gap-[6px]">
                  {i === 0 ? (
                    <div className="ml-ref flex items-center max-w-[75%] gap-[7px] text-[12px] leading-[20px] font-[540] bg-(--paper) border border-(--line) rounded-[7px] py-[4px] px-[10px] text-(--color-neutral-600)">
                      <LockKeyhole />
                      Reference
                    </div>
                  ) : (
                    <button
                      className="ml-version flex items-center max-w-[75%] gap-[7px] text-[12px] leading-[20px] font-[540] bg-(--paper) border border-(--line) rounded-[7px] py-[4px] px-[10px] text-(--color-neutral-600)"
                      onClick={() => select(i - 1)}
                      aria-pressed={chosen}
                    >
                      <span className="ml-dot size-[8px] bg-(--ml-trace) rounded-full flex-none" />
                      <span>{v.name}</span>
                      {chosen && count === 3 && <Check />}
                    </button>
                  )}
                  <span className="ml-duration">
                    {i === 0 || reduced
                      ? "Instant"
                      : (seq.drag ? v.outMs : v.inMs) + " ms"}
                  </span>
                </div>
                <div
                  data-brand={brand}
                  className="ml-target w-full grid place-items-center"
                  role="group"
                  aria-label={v.name}
                >
                  <Preview
                    key={cycle}
                    pilot={c.component}
                    version={v}
                    reduced={reduced}
                    active={time >= seq.start && time < seq.turn}
                    frame={progress}
                    wide={c.wide}
                    stop={stop}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="ml-hint flex items-center absolute pointer-events-none bottom-[22px] left-1/2 text-(--color-neutral-600) text-[12px] w-max max-w-[94%] text-center py-[5px] px-[9px] rounded-[6px] bg-(--color-neutral-50) gap-[6px]">
          <MousePointer2 />
          {pilot.hint}
        </div>
      </div>
      <div
        className={
          "ml-transport border-t border-t-(--line) pt-0 px-(--pad) pb-(--pad) min-w-0 ml-v" +
          (index + 1)
        }
      >
        <div className="ml-playbar flex items-center h-[70px] gap-[5px]">
          <button
            className="ml-icon"
            aria-label="Go to start"
            title="Go to start"
            onClick={() => {
              play(false);
              scrub(0);
            }}
          >
            <SkipBack />
          </button>
          <button
            className="ml-play flex items-center gap-[8px] size-[36px] justify-center bg-(--ink) text-(--paper) rounded-[50%]"
            onClick={toggle}
            aria-label={
              playing
                ? "Pause"
                : time > 0 && time < seq.end
                  ? "Resume"
                  : "Play comparison"
            }
            title={playing ? "Pause" : "Play comparison"}
          >
            {playing ? (
              <Pause fill="currentColor" />
            ) : (
              <Play fill="currentColor" />
            )}
          </button>
          <button
            className="ml-icon"
            title="Loop"
            aria-label="Loop playback"
            aria-pressed={loop}
            onClick={() => setLoop(!loop)}
          >
            <Repeat2 />
          </button>
          <span className="ml-clock">
            {Math.round(time)} <span>/ {seq.end} ms</span>
          </span>
          <span className="ml-spacer flex-1" />
          <span className="ml-property text-(--muted) text-[12px] mr-[8px]">
            {pilot.property}
          </span>
          <label className="ml-choice">
            {speed}×<ChevronDown />
            <select
              aria-label="Playback speed"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            >
              {rates.map((r) => (
                <option key={r} value={r}>
                  {r}×
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="ml-ruler">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} style={{ left: i * 20 + "%" }}>
              {Math.round((seq.end * i) / 5)}
              <span> ms</span>
            </span>
          ))}
        </div>
        <div className="ml-plot">
          <Tracks seq={seq} comparison={c} reduced={reduced} index={index} />
          <div
            className="ml-head"
            style={{ left: (time / seq.end) * 100 + "%" }}
          >
            {ms !== null && (
              <span
                style={{
                  bottom:
                    6 +
                    86 *
                      sample(
                        c.versions[index],
                        seq,
                        time,
                        c.component,
                        reduced,
                      ) +
                    "%",
                }}
              />
            )}
          </div>
          <input
            type="range"
            aria-label="Timeline"
            min="0"
            max={seq.end}
            value={Math.round(time)}
            aria-valuetext={Math.round(time) + " milliseconds"}
            onPointerDown={() => play(false)}
            onChange={(e) => {
              play(false);
              scrub(Number(e.target.value));
            }}
          />
        </div>
      </div>
    </section>
  );
}
