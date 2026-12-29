"use client";

import { useSearchParams } from "next/navigation";
import { HeroComparison } from "../hero-prototype/HeroComparison";
import { fluid } from "./fluid";
import { tactile } from "./tactile";
import { magnetic } from "./magnetic";
import { experimental } from "./experimental";
import { firstRound } from "./firstRound";
import { CameraReel } from "../tokens-hero/CameraReel";
import { cameras } from "../tokens-hero/camera";
import { NodeNetwork } from "./NodeNetwork";
import "./tokens.css";

const secondRound = [
  {
    key: "A",
    name: "Fluid",
    hint: "Brush through the silk or tap to send a wave.",
    draw: fluid,
  },
  {
    key: "B",
    name: "Tactile",
    hint: "Pull a disc and let go, or tap to make it bounce.",
    draw: tactile,
  },
  {
    key: "C",
    name: "Magnetic",
    hint: "Draw the particles together. Tap to scatter them.",
    draw: magnetic,
  },
  {
    key: "D",
    name: "Experimental",
    hint: "Drag to twist the knot or tap to turn it inside out.",
    draw: experimental,
  },
];

const layouts = ["Structured", "Organic", "Spatial"] as const;

function reel(
  layout: (typeof layouts)[number],
  key: string,
  material: "circle" | "sphere" | "ring",
) {
  return {
    key,
    name: material === "ring" ? layout : layout + " " + material + "s",
    hint: "",
    draw: null,
    reel: (paused: boolean) => (
      <NodeNetwork
        key={key}
        variant={key}
        layout={layout}
        material={material}
        paused={paused}
      />
    ),
  };
}

const thirdRound = layouts.flatMap((layout, i) => [
  reel(layout, "ACE"[i], "circle"),
  reel(layout, "BDF"[i], "sphere"),
]);
const fourthRound = layouts.map((layout, i) => reel(layout, "ABC"[i], "ring"));
const archive = [firstRound, secondRound, thirdRound, fourthRound];

export default function Comparison() {
  const params = useSearchParams();
  const saved = archive[Number(params.get("round")) - 1];
  if (saved) return <HeroComparison topic="Tokens" ideas={saved} />;
  const dramatic = params.get("focus") === "dramatic";
  const angled = params.get("view") === "perspective";
  const flight = (params.get("variant") ?? "E") === "E";
  function select(key: string, value?: string) {
    const url = new URL(location.href);
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    history.replaceState(null, "", url);
  }
  const studies = cameras.map((camera, index) => {
    const key = "ABCDE"[index];
    return {
      key,
      name: camera,
      hint: "",
      draw: null,
      reel: (paused: boolean, reduced: boolean) => (
        <CameraReel
          key={key}
          variant={key}
          camera={camera}
          dramatic={dramatic}
          angled={angled}
          paused={paused}
          reduced={reduced}
        />
      ),
    };
  });
  return (
    <HeroComparison
      topic="Tokens"
      defaultVariant="E"
      ideas={studies}
      options={
        <div
          className="tc-switch flex gap-[2px] bg-site-canvas border border-site-border rounded-[2rem] p-[3px]"
          role="group"
          aria-label="Camera treatment"
        >
          {flight && (
            <>
              <button
                type="button"
                aria-pressed={!angled}
                onClick={() => select("view")}
              >
                Front
              </button>
              <button
                type="button"
                aria-pressed={angled}
                onClick={() => select("view", "perspective")}
              >
                Perspective
              </button>
              <span
                className="tc-divider w-px h-4 self-center mx-site-2xs bg-site-border"
                aria-hidden
              />
            </>
          )}
          <button
            type="button"
            aria-pressed={!dramatic}
            onClick={() => select("focus")}
          >
            Readable
          </button>
          <button
            type="button"
            aria-pressed={dramatic}
            onClick={() => select("focus", "dramatic")}
          >
            Dramatic
          </button>
        </div>
      }
    />
  );
}
