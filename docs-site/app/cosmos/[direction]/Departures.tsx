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
        <span className="dp-half dp-top dp-back">
          <span>{reverse}</span>
        </span>
        <span className="dp-half dp-base">
          <span>{letter}</span>
        </span>
        <span className="dp-leaf">
          <span className="dp-half dp-top">
            <span>{letter}</span>
          </span>
          <span className="dp-half dp-back dp-base">
            <span>{reverse}</span>
          </span>
        </span>
        <span className="dp-spindle" />
      </span>
      <span className="dp-label">
        {label}
        {colour ? <ArrowDown /> : <ArrowUpRight />}
      </span>
    </>
  );
}

export default function Departures({ colours, tokens }: HeroProps) {
  const title = colours ? "Colours" : "Cosmos";
  return (
    <div className="dp-cover">
      <h1 className="sr-only">{title}</h1>
      <div
        role="group"
        aria-label={colours ? "Palette board" : "Chapter board"}
        className="dp-board"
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
      <div className="dp-bottom">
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
