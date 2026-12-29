"use client";
import { useState, useRef, useEffect } from "react";
import {
  Monitor,
  Tablet,
  Smartphone,
  RotateCcw,
  ArrowUpRight,
  SunMoon,
} from "lucide-react";
import { concepts } from "./concepts";

export default function Review() {
  const [index, setIndex] = useState(0);
  const [size, setSize] = useState(0);
  const [run, replay] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    function next(e: MessageEvent) {
      if (
        e.origin === location.origin &&
        e.source === frame.current?.contentWindow &&
        e.data === "next-concept"
      ) {
        setIndex((current) => (current + 1) % concepts.length);
      }
    }
    window.addEventListener("message", next);
    return () => window.removeEventListener("message", next);
  }, []);
  const src = "/concepts/" + concepts[index].slug;
  return (
    <main className="review flex flex-col items-center h-dvh bg-(--color-neutral-800) text-(--white)">
      <div className="review-bar bg-(--color-neutral-950) flex items-center justify-between w-full py-[0.45rem] px-site-lg gap-site-md text-[0.82rem]">
        <b>
          Cosmos <span>/ Review</span>
        </b>
        <div className="switcher flex items-center justify-center gap-[0.2rem]">
          {concepts.map((c, i) => (
            <button
              key={c.slug}
              aria-label={c.name}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              {"ABC"[i]}
              <span> · {c.name}</span>
            </button>
          ))}
        </div>
        <div className="tools flex items-center justify-center">
          {[Monitor, Tablet, Smartphone].map((Icon, i) => (
            <button
              key={i}
              aria-pressed={size === i}
              title={["Full width", "Tablet", "Phone"][i]}
              onClick={() => setSize(i)}
            >
              <Icon />
            </button>
          ))}
          <button
            title="Toggle theme"
            onClick={() =>
              frame.current?.contentWindow?.postMessage(
                "theme",
                location.origin,
              )
            }
          >
            <SunMoon />
          </button>
          <button title="Replay" onClick={() => replay((x) => x + 1)}>
            <RotateCcw />
          </button>
          <a
            title="Open standalone"
            href={src}
            target="_blank"
            rel="noreferrer"
          >
            <ArrowUpRight />
          </a>
        </div>
      </div>
      <iframe
        name="cosmos-review"
        key={run}
        src={src}
        style={{ width: ["100%", "820px", "390px"][size] }}
        title={concepts[index].name}
        ref={frame}
      />
    </main>
  );
}
