"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Hand,
  Pause,
  Play,
} from "lucide-react";
import { mount, type Study } from "./stage";
import { FoundationHero } from "../Cover";
import { useReducedMotion } from "../useReducedMotion";
import "./prototype.css";

type Direction = {
  key: string;
  name: string;
  hint: string;
  draw: Study | null;
  reel?: (paused: boolean, reduced: boolean) => ReactNode;
};

export function HeroComparison({
  topic,
  ideas,
  options,
  defaultVariant,
}: {
  options?: ReactNode;
  defaultVariant?: string;
  topic: "Tokens" | "Typography";
  ideas: Direction[];
}) {
  const variant = useSearchParams().get("variant") ?? defaultVariant;
  const index = Math.max(
    0,
    ideas.findIndex((idea) => idea.key === variant),
  );
  const [replay, setReplay] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const current = ideas[index];
  const choose = useCallback(
    (i: number) => {
      const next = (i + ideas.length) % ideas.length;
      const url = new URL(location.href);
      url.searchParams.set("variant", ideas[next].key);
      history.replaceState(null, "", url);
      setPaused(false);
      setReplay((r) => r + 1);
      window.scrollTo({ top: 0, behavior: "instant" });
    },
    [ideas],
  );
  useEffect(() => {
    function cycle(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        (event.target as HTMLElement).closest(
          "input,textarea,select,[contenteditable],dialog,[role=listbox]",
        ) ||
        document.querySelector(".visible-menu,dialog[open],[role=listbox]")
      )
        return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        choose(index + (event.key === "ArrowRight" ? 1 : -1));
      }
    }
    window.addEventListener("keydown", cycle);
    return () => window.removeEventListener("keydown", cycle);
  }, [index, choose]);
  useLayoutEffect(() => {
    if (canvas.current && current.draw)
      return mount(canvas.current, current.draw, reduced);
  }, [current, replay, reduced]);

  return (
    <>
      <FoundationHero
        topic={topic}
        key={topic === "Typography" || current.reel ? replay : topic}
      >
        {current.reel
          ? current.reel(paused, reduced)
          : current.draw && (
              <button
                type="button"
                className="tp-art"
                data-variant={current.key}
                data-study={current.name}
                aria-label={
                  current.name + ". " + current.hint + " Press Enter to try it."
                }
                aria-hidden={reduced}
                disabled={reduced}
              >
                <canvas ref={canvas} aria-hidden />
              </button>
            )}
      </FoundationHero>
      <div
        className="tp-switch"
        role="region"
        aria-label={`Compare ${topic} heroes`}
        data-topic={topic}
        data-count={ideas.length}
      >
        {!current.reel && (
          <div className="tp-instruction" aria-live="polite" aria-atomic>
            <span className="sr-only">{current.name}. </span>
            {!reduced && <Hand size={16} aria-hidden />}
            {reduced
              ? "Reduced motion is on. Showing each design at rest."
              : current.hint}
          </div>
        )}
        {options}
        <div className="tp-controls">
          <button
            type="button"
            title="Previous direction (←)"
            aria-label="Previous direction"
            onClick={() => choose(index - 1)}
          >
            <ChevronLeft size={19} />
          </button>
          {ideas.map(({ key, name }, i) => (
            <button
              className="tp-choice"
              type="button"
              key={key}
              aria-pressed={index === i}
              onClick={() => choose(i)}
            >
              <span>{key}</span> {name}
            </button>
          ))}
          <select
            aria-label="Choose a direction"
            value={index}
            onChange={(e) => choose(Number(e.target.value))}
          >
            {ideas.map(({ key, name }, i) => (
              <option key={key} value={i}>
                {key} · {name}
              </option>
            ))}
          </select>
          <button
            type="button"
            title="Next direction (→)"
            aria-label="Next direction"
            onClick={() => choose(index + 1)}
          >
            <ChevronRight size={19} />
          </button>
          {!reduced && (
            <>
              <i />
              {current.reel && (
                <button
                  type="button"
                  onClick={() => setPaused((value) => !value)}
                  title={paused ? "Play reel" : "Pause reel"}
                  aria-label={paused ? "Play reel" : "Pause reel"}
                >
                  {paused ? <Play size={17} /> : <Pause size={17} />}
                </button>
              )}
              <button
                type="button"
                title={current.reel ? "Replay reel" : "Replay entrance"}
                aria-label={current.reel ? "Replay reel" : "Replay entrance"}
                onClick={() => choose(index)}
              >
                <RotateCcw size={17} />
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
