"use client";
import { GuideSelect } from "../GuideSelect";
import { SelectItem } from "@/components/ui/select";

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
  const followArt = useRef(false);
  const current = ideas[index];
  const restart = useCallback(() => {
    setPaused(false);
    setReplay((r) => r + 1);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  const choose = useCallback(
    (i: number) => {
      const next = (i + ideas.length) % ideas.length;
      if (index === next) return;
      const url = new URL(location.href);
      url.searchParams.set("variant", ideas[next].key);
      history.replaceState(null, "", url);
      restart();
    },
    [ideas, index, restart],
  );
  useEffect(() => {
    function cycle(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        (event.target as HTMLElement).closest(
          "input,textarea,select,[contenteditable],dialog,[role=dialog],[role=listbox],[role=combobox]",
        ) ||
        document.querySelector(".visible-menu,dialog[open],[role=listbox]")
      )
        return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        followArt.current = !!(event.target as HTMLElement).closest(".tp-art, .cg-curve-editor");
        choose(index + (event.key === "ArrowRight" ? 1 : -1));
      }
    }
    window.addEventListener("keydown", cycle);
    return () => window.removeEventListener("keydown", cycle);
  }, [index, choose]);
  useLayoutEffect(() => {
    if (followArt.current) {
      followArt.current = false;
      document.querySelector<HTMLButtonElement>(".tp-art, .cg-curve-editor button")
        ?.focus({ preventScroll: true });
    }
  }, [index]);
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
                className="tp-art absolute w-[49%] h-full text-site-primary select-none touch-pinch-zoom border-0 bg-transparent"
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
          <div
            className="tp-instruction flex items-center justify-center bg-site-canvas border border-site-border rounded-[2rem] gap-[0.55rem] py-[0.48rem] px-site-md text-site-md text-center"
            aria-live="polite"
            aria-atomic
          >
            <span className="sr-only">{current.name}. </span>
            {!reduced && <Hand size={16} aria-hidden />}
            {reduced
              ? "Reduced motion is on. Showing each design at rest."
              : current.hint}
          </div>
        )}
        {options}
        <div className="tp-controls flex items-center justify-center border rounded-[2rem] gap-[0.14rem] bg-(--color-neutral-950) text-(--color-neutral-0) border-(--color-neutral-800) p-[0.32rem] max-w-full">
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
          <GuideSelect
            label="Choose a direction"
            value={String(index)}
            onValueChange={(value) => choose(Number(value))}
          >
            {ideas.map(({ key, name }, i) => (
              <SelectItem key={key} value={String(i)}>
                {key} · {name}
              </SelectItem>
            ))}
          </GuideSelect>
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
                onClick={restart}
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
