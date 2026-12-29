import type { ReactNode } from "react";
import {
  ArrowUpRight,
  ArrowDown,
  Palette,
  Type,
  Layers,
  LayoutGrid,
  Shapes,
  Spline,
} from "lucide-react";
import { Explore, swatch, type HeroProps } from "./shared";
import "./departures.css";

const chapters = [
  ["Colours", Palette],
  ["Typography", Type],
  ["Tokens", Layers],
  ["Components", LayoutGrid],
  ["Shape", Shapes],
  ["Motion", Spline],
] as const;

const route = [
  "yellow.300",
  "orange.400",
  "pomegranate.400",
  "fuchsia.400",
  "violet.400",
  "azure.400",
  "green.400",
];

// Only the hinged leaf rotates. The second half of each glyph stays on the board.
function Flap({
  letter,
  reverse,
  label,
  colour,
}: {
  letter: string;
  reverse: ReactNode;
  label: string;
  colour?: string;
}) {
  return (
    <>
      <span className="dp-frame" aria-hidden="true" style={{ color: colour }}>
        <span className="dp-half dp-top dp-back top-0 text-(--case) bg-(--sign)">
          <span>{reverse}</span>
        </span>
        <span className="dp-half dp-base bottom-0">
          <span>{letter}</span>
        </span>
        <span className="dp-leaf absolute">
          <span className="dp-half dp-top top-0">
            <span>{letter}</span>
          </span>
          <span className="dp-half dp-back dp-base bottom-0 text-(--case) bg-(--sign)">
            <span>{reverse}</span>
          </span>
        </span>
        <span className="dp-spindle absolute top-1/2 inset-x-0 h-[max(var(--cg-hair),0.16cqi)] bg-(--case)" />
      </span>
      <span className="dp-label self-stretch flex items-center justify-center gap-[0.5em] text-[clamp(0.875rem,1.38cqi,1.5rem)] font-[510] leading-[1.35]">
        {label}
        {colour ? <ArrowDown /> : <ArrowUpRight />}
      </span>
    </>
  );
}

export default function Departures({ colours, tokens }: HeroProps) {
  const title = colours ? "Colours" : "Cosmos";
  return (
    <div className="dp-cover bg-(--color-neutral-950) text-(--color-neutral-50) @container pt-[clamp(3.5rem,6.5vw,7rem)] px-site-rail pb-[clamp(2rem,4vw,4.5rem)]">
      <h1 className="sr-only">{title}</h1>
      <div
        role="group"
        aria-label={colours ? "Palette board" : "Chapter board"}
        className="dp-board grid grid-cols-6 gap-[0.72cqi]"
        data-colours={colours}
      >
        {colours
          ? route.map((id, i) => {
              const s = swatch(tokens, id);
              return (
                <button
                  key={id}
                  onClick={s.jump}
                  aria-label={`Open ${s.label} palette, ${s.shade}, ${s.hex}`}
                >
                  <Flap
                    letter={title[i].toUpperCase()}
                    reverse={
                      <code style={s.paint}>
                        <strong>{s.shade}</strong>
                        <span>
                          {s.hex.slice(0, 4)}
                          <wbr />
                          {s.hex.slice(4)}
                        </span>
                      </code>
                    }
                    label={s.label}
                    colour={s.hex}
                  />
                </button>
              );
            })
          : chapters.map(([chapter, Icon], i) => (
              <a key={chapter} href={"#" + chapter}>
                <Flap
                  letter={title[i].toUpperCase()}
                  label={chapter}
                  reverse={<Icon strokeWidth={1.65} />}
                />
              </a>
            ))}
      </div>
      <div className="dp-bottom mt-[6.6cqi] border-t border-t-(--color-neutral-700) pt-[2.4cqi] flex flex-wrap gap-site-md items-center justify-between">
        <p>
          {colours
            ? "Select a colour to see its full range of shades."
            : "The design language of MakeMyTrip."}
        </p>
        <Explore colours={colours} />
      </div>
    </div>
  );
}
