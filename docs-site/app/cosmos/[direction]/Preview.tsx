"use client";
import { GuideSelect } from "../GuideSelect";
import { SelectItem } from "@/components/ui/select";
import { useEffect, useRef, useState } from "react";
import { useInputMethod } from "@/lib/useInputMethod";
import { ArrowUpRight } from "lucide-react";
import Guide from "../Guide";
import { Cover } from "../Cover";
import { ImmersiveReel, SplitReel } from "../reel/Reel";
import Altitude from "./Altitude";
import Departures from "./Departures";
import Tags from "./Tags";
import "./comparison.css";

const heroes = {
  split: SplitReel,
  immersive: ImmersiveReel,
  altitude: Altitude,
  departures: Departures,
  tags: Tags,
  typography: Cover,
};
const choices = [
  { label: "Split screen", path: "/cosmos/split", Hero: SplitReel },
  { label: "Immersive", path: "/cosmos/immersive", Hero: ImmersiveReel },
  { label: "Altitude", path: "/cosmos/altitude", Hero: Altitude },
  { label: "Departures", path: "/cosmos/departures", Hero: Departures },
  { label: "Travel tags", path: "/cosmos/tags", Hero: Tags },
  { label: "Typography", path: "/cosmos/typography", Hero: Cover },
  { label: "Live samples", path: "/cosmos/lab", lab: true },
];

function Comparison() {
  const controls = useInputMethod();
  const home = useRef<HTMLAnchorElement>(null);
  const [page, setPage] = useState("Introduction");
  const [index, setIndex] = useState(0);
  useEffect(() => {
    function sync() {
      setPage(location.hash.slice(1) || "Introduction");
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  function choose(next: number) {
    setIndex(next);
    if (page !== "Introduction" && page !== "Colours") home.current?.click();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }
  const current = choices[index];
  return (
    <>
      <Guide Hero={current.Hero} lab={current.lab} />
      <div
        className="cg-comparison fixed inset-x-0 z-2 bottom-0 flex items-center gap-[clamp(0.75rem,2vw,2.5rem)] pt-[0.6rem] px-[3vw] pb-[calc(0.6rem_+_env(safe-area-inset-bottom))] bg-(--color-neutral-0) border-t border-t-(--color-neutral-200) text-(--color-neutral-950) font-site text-site-base font-[530] leading-[1.2]"
        role="region"
        ref={controls}
        aria-label="Compare covers"
      >
        <div
          role="group"
          aria-label="Direction"
          className="compare-options site-segments"
        >
          {choices.map(({ label }, i) => (
            <button
              key={label}
              aria-pressed={index === i}
              onClick={() => choose(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <GuideSelect
          label="Direction"
          value={String(index)}
          onValueChange={(value) => choose(Number(value))}
        >
          {choices.map(({ label }, i) => (
            <SelectItem key={label} value={String(i)}>
              {label}
            </SelectItem>
          ))}
        </GuideSelect>
        <nav aria-label="Preview page">
          {["Introduction", "Colours"].map((name) => (
            <a
              href={"#" + name}
              ref={name === "Introduction" ? home : undefined}
              key={name}
              aria-current={page === name ? "page" : undefined}
              onClick={() => window.scrollTo({ top: 0, behavior: "instant" })}
            >
              {name === "Introduction" ? "Home" : name}
            </a>
          ))}
        </nav>
        <a
          href={current.path + (page === "Introduction" ? "" : "#" + page)}
          aria-label={"Open " + current.label + " preview"}
          title="Open standalone preview"
        >
          <span>Open</span> <ArrowUpRight size={19} />
        </a>
      </div>
    </>
  );
}

export default function Preview({
  direction,
}: {
  direction: keyof typeof heroes | "compare" | "inter" | "geist";
}) {
  if (direction === "inter" || direction === "geist") {
    return (
      <div data-typeface={direction} className="font-site">
        <Guide Hero={ImmersiveReel} tokensOverview />
      </div>
    );
  }
  return direction === "compare" ? (
    <Comparison />
  ) : (
    <Guide Hero={heroes[direction]} />
  );
}
