import { useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { HeroProps } from "./[direction]/shared";
import { ICON_PATHS } from "../../../storybook/src/components/Icon/paths";
import { Button } from "../../../storybook/src/components/Button/Button";
import { Switch } from "../../../storybook/src/components/Switch/Switch";
import { Chip } from "../../../storybook/src/components/Chip/Chip";
import { CopyValue } from "./Specimens";
import { ink, scrollToSection } from "./coverHelpers";
import { ColourHorizon } from "./ColourHorizon";
import { CurveEditor } from "./CurveEditor";
import "./foundation-hero.css";

const families = ["red", "orange", "amber", "green", "azure", "blue", "violet"];
const capitalise = (name: string) => name[0].toUpperCase() + name.slice(1);

// The same baseline and coordinates keep the route aligned with the counters
// at every width. The word remains text, even when the local font is absent.
function FlightTitle() {
  return (
    <h1 className="cg-flight" aria-label="Cosmos">
      <svg viewBox="0 0 1440 423" aria-hidden="true">
        <defs>
          <path
            id="cg-course"
            pathLength="1"
            d="M165 242 C329 135 428 73 540 81 S697 164 606 156 C515 148 525 10 705 51 S957 339 1124 264 Q1197 230 1318 84"
          />
          <mask id="cg-reveal">
            <use
              href="#cg-course"
              strokeWidth="12"
              stroke="white"
              fill="none"
              className="cg-trace"
            />
          </mask>
        </defs>
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        >
          <use
            href="#cg-course"
            className="cg-trail"
            mask="url(#cg-reveal)"
            strokeDasharray="0.006 0.008"
          />
          <circle cx="149" cy="251" r="17" />
          <circle cx="149" cy="251" r="7" fill="currentColor" stroke="none" />
        </g>
        <text
          x="0"
          y="380"
          textLength="1440"
          lengthAdjust="spacingAndGlyphs"
          fill="var(--cg-ink)"
          fontSize="380"
          fontWeight="690"
        >
          Cosmos
        </text>
        <g className="cg-aircraft">
          <path
            transform="translate(42 0) rotate(90) scale(5) translate(-12 -12)"
            d={ICON_PATHS.flight}
            fill="currentColor"
          />
        </g>
      </svg>
    </h1>
  );
}

const samples = [
  { name: "Button", keys: ["radius-lg", "min-height-lg"] },
  { name: "Switch", keys: ["thumb-size-md", "track-height-md"] },
  { name: "Chip", keys: ["radius-lg", "min-height-lg"] },
];

function Specimen({ tokens }: { tokens: HeroProps["tokens"] }) {
  const [index, select] = useState(0);
  const [added, add] = useState(false);
  const [enabled, enable] = useState(true);
  const [selected, pick] = useState(true);
  const { name, keys } = samples[index];
  const slug = name.toLowerCase();
  function measure(key: string) {
    const path = slug + "." + key;
    const token = tokens.find((t) => t.path === path);
    return (
      <a className="cg-measure" href={"#token/" + path}>
        <code>{path}</code>
        <strong>{String(token?.value)}</strong>
      </a>
    );
  }
  return (
    <div
      data-specimen={slug}
      className="cg-specimen grid place-items-center min-h-[clamp(30rem,42vw,47rem)] @container scheme-light bg-(--color-azure-100) text-(--color-azure-950) relative"
      role="group"
      aria-label="Component samples"
    >
      <div className="cg-diagram" key={slug}>
        {measure(keys[0])}
        <div className="cg-sample">
          <div className="cg-sample-control">
            {slug === "button" ? (
              <Button
                size="large"
                label={added ? "Trip added" : "Add a trip"}
                leadingIcon={added ? "check" : "plus"}
                aria-pressed={added}
                onClick={() => add(!added)}
              />
            ) : slug === "switch" ? (
              <Switch
                aria-label="Price alerts"
                showIcon
                checked={enabled}
                onChange={enable}
              />
            ) : (
              <Chip
                label="Non-stop"
                size="large"
                leadingIcon="flight"
                selected={selected}
                onSelectedChange={pick}
              />
            )}
          </div>
        </div>
        {measure(keys[1])}
      </div>
      <div className="cg-sample-nav absolute bottom-[6%] gap-site-lg">
        <button
          aria-label="Previous component"
          onClick={() => select((index + samples.length - 1) % samples.length)}
        >
          <ChevronLeft />
        </button>
        <a href={"#" + slug} aria-live="polite">
          {name} <ArrowUpRight size={18} />
        </a>
        <button
          aria-label="Next component"
          onClick={() => select((index + 1) % samples.length)}
        >
          <ChevronRight />
        </button>
      </div>
    </div>
  );
}

function ColourSample({ tokens }: { tokens: HeroProps["tokens"] }) {
  const [selected, pick] = useState("azure");
  const swatches = families.map((name) => {
    const path = "color." + name + (name === "azure" ? ".700" : ".500");
    const token = tokens.find((t) => t.path === path)!;
    return { name, value: String(token.value), shade: token.key };
  });
  const sample = swatches.find((s) => s.name === selected)!;
  return (
    <div
      className="cg-inkwell grid grid-rows-[1fr_20%] min-h-[clamp(26rem,38vw,40rem)] @container"
      style={{ backgroundColor: sample.value, color: ink(sample.value) }}
    >
      <div
        className="cg-ink-detail grid place-content-center justify-items-start gap-site-sm"
        aria-live="polite"
      >
        <button onClick={() => scrollToSection("ramp-" + sample.name)}>
          {capitalise(sample.name)} {sample.shade}
          <ArrowDown size={22} />
        </button>
        <div>
          <strong>{sample.value}</strong>
          <CopyValue value={sample.value} key={sample.name} />
        </div>
      </div>
      <div role="group" aria-label="Colour samples" className="cg-inks flex">
        {swatches.map(({ name, value, shade }) => (
          <button
            key={name}
            style={{ background: value, color: ink(value) }}
            aria-label={capitalise(name) + " " + shade}
            aria-pressed={name === selected}
            onClick={() => pick(name)}
          />
        ))}
      </div>
    </div>
  );
}

export const introductions = {
  Tokens:
    "Choose colours, spacing and text styles that work across brands in Figma and code.",
  Colours:
    "Choose a colour by role, check text contrast and compare shades across brands.",
  Typography: (
    <>
      Use size, weight and spacing to create a clear{" "}
      <span>visual hierarchy</span> and make text easier to read.
    </>
  ),
};

export const tokenHeading = "Design Tokens";

export function FoundationHero({
  topic,
  heading = topic,
  children,
}: {
  topic: keyof typeof introductions;
  heading?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={`cg-foundation-hero cg-${topic === "Colours" ? "colour" : topic.toLowerCase()}-hero`}
    >
      <h1>{heading}</h1>
      <p>{introductions[topic]}</p>
      {children ??
        (topic === "Colours" ? (
          <ColourHorizon />
        ) : topic === "Typography" ? (
          <CurveEditor />
        ) : null)}
    </div>
  );
}

type Props = { lab: boolean; colours: boolean; tokens: HeroProps["tokens"] };

export function Cover({ lab, colours, tokens }: Props) {
  if (colours && !lab) return <FoundationHero topic="Colours" />;
  return (
    <div className={lab ? "cg-lab" : "cg-poster"}>
      {!lab && <FlightTitle />}
      <div className="cg-caption flex items-center justify-between gap-site-xl mt-[clamp(2.5rem,4vw,5rem)]">
        {lab && <h1>{colours ? "Colours" : "Cosmos"}</h1>}
        <p>
          {colours
            ? "Pick a swatch to copy its value or open its full palette."
            : lab
              ? "Try the components behind MakeMyTrip and inspect the tokens that shape them."
              : "MakeMyTrip’s shared language for designing and building travel experiences."}
        </p>
        <button
          className="cg-explore inline-flex items-center gap-3.5 min-h-11 text-[clamp(1rem,1.36vw,1.375rem)] font-[530] text-site-accent whitespace-nowrap"
          onClick={() =>
            scrollToSection(colours ? "cg-colour-tokens" : "cg-index")
          }
        >
          {colours ? "Colour tokens" : "Explore Cosmos"} <ArrowDown size={22} />
        </button>
      </div>
      {lab &&
        (colours ? (
          <ColourSample tokens={tokens} />
        ) : (
          <Specimen tokens={tokens} />
        ))}
    </div>
  );
}
