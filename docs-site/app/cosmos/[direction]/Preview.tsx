"use client";
import { useEffect, useRef, useState } from "react";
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
      <div className="cg-comparison" role="region" aria-label="Compare covers">
        <div role="group" aria-label="Direction" className="compare-options">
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
        <select
          aria-label="Direction"
          value={index}
          onChange={(e) => choose(Number(e.target.value))}
        >
          {choices.map(({ label }, i) => (
            <option key={label} value={i}>
              {label}
            </option>
          ))}
        </select>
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
  direction: keyof typeof heroes | "compare";
}) {
  return direction === "compare" ? (
    <Comparison />
  ) : (
    <Guide Hero={heroes[direction]} />
  );
}
