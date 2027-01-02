import { useEffect, useState } from "react";
import { ArrowRight, Check, ChevronDown, Pause, Play, X } from "lucide-react";
import { PLATFORMS, type BrandData } from "@/lib/types";
import { Badge } from "../../../storybook/src/components/Badge/Badge";
import { Button } from "../../../storybook/src/components/Button/Button";
import { Checkbox } from "../../../storybook/src/components/Checkbox/Checkbox";
import { Icon } from "../../../storybook/src/components/Icon/Icon";
import { Input } from "../../../storybook/src/components/Input/Input";
import cover from "@/data/cosmos/cover.json";
import { BrandPicker, brands } from "./FoundationControls";
import TokensHero from "./tokens-hero/TokensHero";
import { useReducedMotion } from "./useReducedMotion";
import { scrollToSection } from "./coverHelpers";
import { CopyValue } from "./Specimens";
import { TabLine } from "./TabLine";
import { guide } from "./tokens-hero/examples.json";
import { guideToken as token } from "./tokens-hero/guideTokens";
import type { PlatformProps } from "./useTokenFilter";
import "./colours.css";
import "./tokens-guide.css";

const sections = [
  ["cg-what", "What are tokens?"],
  ["cg-tiers", "The three tiers"],
  ["cg-why", "Why use tokens?"],
  ["cg-names", "Token names"],
  ["cg-choose", "Choosing tokens"],
  ["cg-workflows", "Figma and code"],
  ["cg-practices", "Best practices"],
];

type GuideToken = ReturnType<typeof token>;
const secondary = token(guide.secondary);
const button = token(guide.button);
const fill = token(button.reference!);
const hoverFill = token(guide.hover);
const ring = token(token(guide.focus).reference!);
const gap = token(guide.gap);

function resolveRole(role: GuideToken, brand: BrandData) {
  return brand.tokens["semantic:" + role.path] ?? role;
}

function Definition() {
  return (
    <section aria-labelledby="cg-what">
      <h2 id="cg-what" tabIndex={-1}>
        What are design tokens?
      </h2>
      <p>
        A design token is a named value you can reuse in Figma and code. Tokens
        define colours, spacing, text styles and motion.
      </p>
      <dl className="cg-token-definition">
        <div>
          <dt>Flight result</dt>
          <dd>
            <strong>
              New Delhi <ArrowRight size={18} aria-label="to" /> Mumbai
            </strong>
            <span>Non-stop · 2h 10m</span>
          </dd>
        </div>
        <div>
          <dt>Token for supporting text</dt>
          <dd>
            <a href={"#token/" + secondary.path}>
              <code>{secondary.path}</code>
            </a>
          </dd>
        </div>
        <div>
          <dt>Colour value</dt>
          <dd>
            <code className="cg-ink-example">
              <i style={{ background: String(secondary.value) }} />
              {String(secondary.value)}
            </code>
          </dd>
        </div>
      </dl>
    </section>
  );
}

function Tiers({ brand }: { brand: BrandData }) {
  const primitive = token(resolveRole(fill, brand).reference!);
  const prefix = primitive.path.slice(0, primitive.path.lastIndexOf(".") + 1);
  const palette = cover.tokens.filter((step) => step.path.startsWith(prefix));
  const selected = palette.findIndex((step) => step.path === primitive.path);
  const nearby = palette.slice(Math.max(0, selected - 2), selected + 3);
  return (
    <section aria-labelledby="cg-tiers">
      <h2 id="cg-tiers" tabIndex={-1}>
        The three tiers
      </h2>
      <p>
        A <strong>reference</strong> lets one token use another token’s value.
        Follow the fill of the primary <a href="#button">Button</a> from the
        palette to the screen.
      </p>
      <ol className="cg-tier-flow grid gap-[clamp(1.5rem,3cqi,2.5rem)] mt-8 grid-cols-3">
        <li className="relative text-center">
          <div
            className="cg-tier-visual grid h-34 place-items-center"
            aria-hidden
          >
            <div className="cg-tier-ramp flex items-center gap-0.5">
              {nearby.map((step) => (
                <i
                  key={step.path}
                  data-selected={step.path === primitive.path}
                  style={{ background: String(step.value) }}
                />
              ))}
            </div>
          </div>
          <h3>Primitive</h3>
          <code className="inline-block mt-site-xs">{primitive.path}</code>
          <p>
            Stores the raw value of this shade,{" "}
            <code>{String(primitive.value)}</code>.
          </p>
        </li>
        <li className="relative text-center">
          <div
            className="cg-tier-visual grid h-34 place-items-center"
            aria-hidden
          >
            <i className="cg-tier-fill size-12 rounded-[50%] bg-(--color-control-brand) outline-offset-[0.375rem]" />
          </div>
          <h3>Semantic</h3>
          <code className="inline-block mt-site-xs">{fill.path}</code>
          <p>Defines the shade that {brand.name} uses for its brand fill.</p>
        </li>
        <li className="relative text-center">
          <div className="cg-tier-visual grid h-34 place-items-center" inert>
            <Button label="Search flights" />
          </div>
          <h3>Component</h3>
          <code className="inline-block mt-site-xs">{button.path}</code>
          <p>
            Applies the brand fill to the primary button’s default background.
          </p>
        </li>
      </ol>
    </section>
  );
}

function BrandExample({
  brand,
  onBrand,
}: {
  brand: BrandData;
  onBrand: (brand: BrandData) => void;
}) {
  function role(item: GuideToken, label: string) {
    const { value, reference } = resolveRole(item, brand);
    return (
      <div>
        <dt>{label}</dt>
        <dd>
          <code>{item.path}</code>
          <span>
            <i style={{ background: String(value) }} />
            <code>{reference}</code>
          </span>
        </dd>
      </div>
    );
  }
  return (
    <section aria-labelledby="cg-why">
      <h2 id="cg-why" tabIndex={-1}>
        Why use tokens?
      </h2>
      <ul className="cg-token-benefits">
        <li>
          <h3>Keep screens consistent</h3>
          <p>
            Give flight times and hotel addresses the same emphasis with{" "}
            <code>{secondary.path}</code>.
          </p>
        </li>
        <li>
          <h3>Simplify handoff</h3>
          <p>
            Specify <code>{gap.path}</code> in Figma so an engineer can use the
            same gap without measuring it.
          </p>
        </li>
        <li>
          <h3>Update a style once</h3>
          <p>
            Change the brand fill and every button and checkbox that uses it
            picks up the new colour.
          </p>
        </li>
      </ul>
      <div className="cg-palette-head flex items-center justify-between">
        <div>
          <h3>How brand themes work</h3>
          <p>
            Switch brands to see the fill change while the keyboard focus ring
            stays blue.
          </p>
        </div>
        <BrandPicker label="Example brand" brand={brand} onBrand={onBrand} />
      </div>
      <div className="cg-token-pair">
        <div className="cg-token-stage" inert>
          <div className="cg-flight-controls">
            <Checkbox label="Non-stop flights" defaultChecked />
            <Button label="Search flights" />
          </div>
        </div>
        <dl className="cg-token-roles" aria-live="polite" aria-atomic="true">
          {role(fill, "Button and checkbox fill")}
          {role(ring, "Checkbox focus ring")}
        </dl>
      </div>
    </section>
  );
}

const states = [
  {
    name: "Default",
    role: fill,
    description: "At rest, the button uses the name without a state.",
  },
  {
    name: "Hover",
    role: hoverFill,
    description: "Hover applies while the pointer is over the button.",
  },
  {
    name: "Pressed",
    role: token(guide.pressed),
    description: "Pressed applies while someone holds the button down.",
  },
];

function TokenName({ brand }: { brand: BrandData }) {
  const [state, setState] = useState(states[1]);
  const { role, description } = state;
  const background = resolveRole(role, brand);
  const parts = [
    ["Foundation", "color"],
    ["Property", "control"],
    ["Role", "brand"],
  ];
  if (role !== fill) parts.push(["State", state.name.toLowerCase()]);
  return (
    <section aria-labelledby="cg-names">
      <h2 id="cg-names" tabIndex={-1}>
        How to read token names
      </h2>
      <p>
        Read a semantic token from left to right. Switch states to see how the
        name and shade change in the solid palette.
      </p>
      <div className="cg-name-example mt-7">
        <div className="cg-role-options" role="group" aria-label="Button state">
          {states.map((option) => (
            <button
              key={option.name}
              aria-pressed={state === option}
              onClick={() => setState(option)}
            >
              {option.name}
            </button>
          ))}
          <TabLine value={state.name} />
        </div>
        <div className="cg-name-content flex items-center justify-evenly flex-wrap gap-8 py-[clamp(2rem,4cqi,4rem)] px-0 bg-site-surface">
          <dl className="cg-name-parts flex text-center text-[clamp(0.875rem,3cqi,1.875rem)]">
            {parts.map(([label, part]) => (
              <div
                className="flex flex-col-reverse gap-[0.7rem] relative"
                key={label}
              >
                <dt>{label}</dt>
                <dd>
                  <code>{part}</code>
                </dd>
              </div>
            ))}
          </dl>
          <span className="cg-state-sample" inert>
            <Button
              label="Search flights"
              style={{ background: role.copy.css }}
            />
          </span>
        </div>
        <div
          className="cg-name-result flex gap-site-sm items-center flex-wrap py-site-md"
          aria-live="polite"
        >
          <code>{role.path}</code>
          <ArrowRight size={16} aria-hidden />
          <code>{background.reference}</code>
          <span className="text-site-secondary ms-auto">{description}</span>
        </div>
      </div>
      <dl className="cg-name-key">
        <div>
          <dt>Foundation</dt>
          <dd>
            The kind of value, such as <code>color</code>, <code>space</code> or{" "}
            <code>shadow</code>.
          </dd>
        </div>
        <div>
          <dt>Property</dt>
          <dd>
            The part you’re styling. Use <code>control</code> for the fill or{" "}
            <code>text</code> for the label.
          </dd>
        </div>
        <div>
          <dt>Role</dt>
          <dd>
            What the colour communicates, such as <code>brand</code> or{" "}
            <code>success</code>.
          </dd>
        </div>
        <div>
          <dt>State</dt>
          <dd>
            The interaction, such as <code>hover</code> or <code>pressed</code>.
            Omit it for the default fill.
          </dd>
        </div>
      </dl>
      <details className="cg-name-implementation">
        <summary>
          Figma names and CSS variables <ChevronDown size={18} aria-hidden />
        </summary>
        <dl className="cg-name-formats">
          <div>
            <dt>Figma</dt>
            <dd>
              <code>{role.path.replace(".", "/")}</code>
            </dd>
          </div>
          <div>
            <dt>CSS</dt>
            <dd>
              <code>{role.copy.css}</code>
            </dd>
          </div>
        </dl>
        <p>
          The web <a href="#button">Button</a> layers colour over its default
          fill. It uses <code>opacity.state-layer-hover</code> on hover and{" "}
          <code>button.state-layer-opacity-pressed</code> on press.
        </p>
      </details>
    </section>
  );
}

function ChoosingTokens() {
  return (
    <section aria-labelledby="cg-choose">
      <h2 id="cg-choose" tabIndex={-1}>
        Choosing the right token
      </h2>
      <p>
        Start with a Cosmos component. For custom layouts, choose semantic
        tokens by purpose. Reserve component tokens for building components and
        primitives for defining palettes and scales.
      </p>
      <div className="cg-token-comparison">
        <div>
          <div className="cg-token-stage">
            <span className="cg-confirmation">
              <Icon name="check-circle" />
              Booking confirmed
            </span>
          </div>
          <h3>On a tinted surface</h3>
          <p>
            Pair <code>color.text-success</code> and{" "}
            <code>color.icon-success</code> with the pale{" "}
            <code>color.surface-success</code> background.
          </p>
        </div>
        <div>
          <div className="cg-token-stage">
            <Badge
              type="text"
              label="Confirmed"
              intent="success"
              size="medium"
            />
          </div>
          <h3>On a solid fill</h3>
          <p>
            The strong success <a href="#badge">Badge</a> uses{" "}
            <code>color.text-on-success</code> for a white label on{" "}
            <code>color.control-success</code>.
          </p>
        </div>
      </div>
      <h3>Beyond colour</h3>
      <dl className="cg-token-choices">
        <div>
          <dt>
            <a href="#Typography">Typography</a>
          </dt>
          <dd>
            Set a flight’s duration in <code>body.medium.regular</code> for a
            consistent font, size, weight and line height.
          </dd>
        </div>
        <div>
          <dt>
            <a href="#Spacing">Spacing</a>
          </dt>
          <dd>
            Keep labels close to their fields with <code>space.xs</code> and
            separate the fields with <code>{gap.path}</code>.
          </dd>
        </div>
        <div>
          <dt>
            <a href="#Motion">Motion</a>
          </dt>
          <dd>
            For a hover transition, use <code>duration.xs</code> for timing and{" "}
            <code>easing.state</code> for acceleration.
          </dd>
        </div>
      </dl>
    </section>
  );
}

const snippets = {
  css: `.route {\n  display: grid;\n  gap: ${gap.copy.css};\n}`,
  js: `const routeStyle = {\n  display: "grid",\n  gap: ${gap.copy.js}\n};`,
  swift: `VStack(spacing: ${gap.copy.swift}) {\n    fromField\n    toField\n}`,
  kotlin: `Column(\n    verticalArrangement = Arrangement.spacedBy(\n        ${gap.copy.kotlin}\n    )\n) {\n    FromField()\n    ToField()\n}`,
};

const instructions = {
  css: "Load the Cosmos token stylesheet and put both inputs in a grid. Set the gap on the grid.",
  js: "Import the Cosmos tokens object and apply this style to the container that holds both inputs.",
  swift:
    "Put both fields in a SwiftUI vertical stack. Its spacing takes the token value in points.",
  kotlin:
    "Place both fields in a Compose column. Use the spacing token in the column’s vertical arrangement.",
};

function Workflows({ platform, onPlatform }: PlatformProps) {
  return (
    <section aria-labelledby="cg-workflows">
      <h2 id="cg-workflows" tabIndex={-1}>
        Using tokens in Figma and code
      </h2>
      <p>
        Use{" "}
        <a href="#token/space.md">
          <code>{gap.path}</code>
        </a>{" "}
        for the gap between two <a href="#input">Input</a> fields.{" "}
        <a href="#TokenExplorer">Open Token Explorer</a> to compare spacing
        options.
      </p>
      <div className="cg-token-workflows">
        <div className="cg-token-instructions">
          <h3>In Figma</h3>
          <ol>
            <li>Add two inputs labelled “From” and “To”.</li>
            <li>Apply vertical auto layout to the pair.</li>
            <li>
              Bind the gap to <code>space/md</code> in the Cosmos library.
            </li>
          </ol>
          <div className="cg-token-stage">
            <div className="cg-route-fields" inert>
              <Input label="From" defaultValue="New Delhi (DEL)" />
              <Input label="To" defaultValue="Mumbai (BOM)" />
            </div>
            <code>
              {gap.path} = {String(gap.value)}
            </code>
          </div>
        </div>
        <div className="cg-token-instructions">
          <h3>In code</h3>
          <div>
            <div
              className="cg-role-options"
              role="group"
              aria-label="Code platform"
            >
              {PLATFORMS.map(({ id, label }) => (
                <button
                  key={id}
                  aria-pressed={id === platform}
                  onClick={() => onPlatform(id)}
                >
                  {id === "js" ? "JavaScript" : label}
                </button>
              ))}
              <TabLine value={platform} />
            </div>
            <p>{instructions[platform]}</p>
          </div>
          <div className="cg-snippet flex items-start gap-site-sm justify-between bg-site-surface">
            <pre
              className="min-w-0 overflow-x-auto whitespace-pre leading-[1.5]"
              aria-live="polite"
            >
              <code>{snippets[platform]}</code>
            </pre>
            <CopyValue key={platform} value={snippets[platform]} />
          </div>
        </div>
      </div>
    </section>
  );
}

const errorParts = [
  { label: "Message", component: token(guide.message) },
  { label: "Icon", component: token(guide.icon) },
  { label: "Outline", component: token(guide.outline) },
];

function DateExample({ invalid }: { invalid: boolean }) {
  return (
    <div className="cg-token-stage">
      <div className="cg-stay-dates" inert>
        <Input
          label="Check-in"
          defaultValue="18 June"
          readOnly
          trailingIcon="calendar"
        />
        <Input
          label="Check-out"
          defaultValue="17 June"
          readOnly
          trailingIcon="calendar"
          invalid={invalid}
          className={invalid ? undefined : "cg-date-advisory"}
          supportingText="Choose a date after 18 June."
        />
      </div>
    </div>
  );
}

function BestPractices() {
  const errorText = token(guide.error);
  const red = token(errorText.reference!);
  return (
    <section aria-labelledby="cg-practices">
      <h2 id="cg-practices" tabIndex={-1}>
        Best practices
      </h2>
      <p>
        Can the guest still book? A check-out date before check-in blocks the
        booking. Mark the field as invalid and explain how to fix it.
      </p>
      <div className="cg-token-comparison">
        <div>
          <DateExample invalid />
          <h3 className="cg-token-do">
            <Check aria-hidden /> Do
          </h3>
          <p>
            Use <code>{errorText.path}</code> for the message. The error icon
            and outline identify the field to fix.
          </p>
        </div>
        <div>
          <DateExample invalid={false} />
          <h3 className="cg-token-dont">
            <X aria-hidden /> Don’t
          </h3>
          <p>
            Reserve <code>color.text-caution</code> for advice that still lets
            the guest book, like “Late check-out costs extra.”
          </p>
        </div>
      </div>
      <h3>Use the Input’s error state</h3>
      <p>
        Set the <a href="#input">Input</a> intent to <strong>Error</strong> in
        Figma. In code, set <code>invalid</code> and pass the message as{" "}
        <code>supportingText</code>. The component applies these tokens.
      </p>
      <dl className="cg-token-choices cg-error-tokens">
        {errorParts.map(({ label, component }) => (
          <div key={component.path}>
            <dt>{label}</dt>
            <dd>
              <a href={"#token/" + component.path}>
                <code>{component.path}</code>
              </a>
              <ArrowRight size={16} aria-hidden />
              <span className="sr-only">references</span>
              <a href={"#token/" + component.reference}>
                <code>{component.reference}</code>
              </a>
            </dd>
          </div>
        ))}
      </dl>
      <p>
        All three roles currently use <code>{red.path}</code>{" "}
        <code className="cg-ink-example whitespace-nowrap">
          <i style={{ background: String(red.value) }} />
          {String(red.value)}
        </code>
        . Separate roles let the message change colour independently.
      </p>
    </section>
  );
}

function GuideLinks() {
  const [current, setCurrent] = useState(sections[0][0]);
  useEffect(() => {
    const headings = sections.map(([id]) => document.getElementById(id)!);
    // Observe only the top third. Recompute on crossings, including jumps
    // back to the cover where no section intersects the reading area.
    let observer: IntersectionObserver;
    function watchSections() {
      observer?.disconnect();
      const line = Math.round(window.innerHeight * 0.3);
      observer = new IntersectionObserver(
        () => {
          const active = headings.findLast(
            (heading) =>
              heading.parentElement!.getBoundingClientRect().top <= line,
          );
          setCurrent(active?.id ?? headings[0].id);
        },
        { rootMargin: "0px 0px -" + (window.innerHeight - line) + "px 0px" },
      );
      for (const heading of headings) observer.observe(heading.parentElement!);
    }
    watchSections();
    window.addEventListener("resize", watchSections);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", watchSections);
    };
  }, []);
  return (
    <div
      className="cg-tokens-links sticky top-[calc(var(--cg-header)_+_2rem)] grid content-start ps-site-xl max-h-[calc(100dvh_-_var(--cg-header)_-_3rem)] overflow-y-auto"
      role="group"
      aria-label="On this page"
    >
      <strong>On this page</strong>
      {sections.map(([id, label]) => (
        <button
          key={id}
          aria-current={id === current ? "location" : undefined}
          onClick={() => scrollToSection(id)}
        >
          {label}
        </button>
      ))}
      <a href="#TokenExplorer">
        Token Explorer <ArrowRight size={16} aria-hidden />
      </a>
    </div>
  );
}

export default function TokensGuide(props: PlatformProps) {
  const [brand, setBrand] = useState(brands[0]);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  return (
    <>
      <TokensHero paused={paused} reduced={reduced} />
      <div
        className="cg-foundation-guide px-site-gutter cg-tokens-guide @container wrap-anywhere relative grid grid-cols-[minmax(0,1fr)_13rem] gap-x-[clamp(2rem,5vw,5rem)] mbs-site-section items-start"
        data-brand={brand.id}
      >
        <GuideLinks />
        {!reduced && (
          <button
            className="cg-pause-network"
            onClick={() => setPaused(!paused)}
            aria-label={
              paused ? "Play token animation" : "Pause token animation"
            }
          >
            {paused ? (
              <Play size={16} aria-hidden />
            ) : (
              <Pause size={16} aria-hidden />
            )}
          </button>
        )}
        <div className="cg-tokens-content @container">
          <Definition />
          <Tiers brand={brand} />
          <BrandExample brand={brand} onBrand={setBrand} />
          <TokenName brand={brand} />
          <ChoosingTokens />
          <Workflows {...props} />
          <BestPractices />
        </div>
      </div>
    </>
  );
}
