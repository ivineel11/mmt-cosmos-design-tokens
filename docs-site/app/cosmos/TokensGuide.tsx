import { useEffect, useState } from "react";
import { ArrowRight, Check, Pause, Play, X } from "lucide-react";
import { PLATFORMS, type BrandData, type FlatToken } from "@/lib/types";
import { Badge } from "../../../storybook/src/components/Badge/Badge";
import { Button } from "../../../storybook/src/components/Button/Button";
import { Checkbox } from "../../../storybook/src/components/Checkbox/Checkbox";
import { Icon } from "../../../storybook/src/components/Icon/Icon";
import { Input } from "../../../storybook/src/components/Input/Input";
import { all } from "./catalog";
import { BrandPicker, brands } from "./FoundationControls";
import TokensHero from "./tokens-hero/TokensHero";
import { useReducedMotion } from "./useReducedMotion";
import { scrollToSection } from "./coverHelpers";
import { CopyValue } from "./Specimens";
import { token } from "./tokens-hero/token";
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

const secondary = token("color.text-secondary");
const button = token("button.bg-primary-default");
const fill = token(button.reference!);
const hoverFill = token("color.control-brand-hover");
const ring = token(token("checkbox.focus-ring").reference!);
const gap = token("space.md");

function resolveRole(role: FlatToken, brand: BrandData) {
  return brand.tokens["semantic:" + role.path] ?? role;
}

function Tiers({ brand }: { brand: BrandData }) {
  const primitive = token(resolveRole(fill, brand).reference!);
  const prefix = primitive.path.slice(0, primitive.path.lastIndexOf(".") + 1);
  const palette = all.filter((step) => step.path.startsWith(prefix));
  const selected = palette.indexOf(primitive);
  const nearby = palette.slice(Math.max(0, selected - 2), selected + 3);
  return (
    <section aria-labelledby="cg-tiers">
      <h2 id="cg-tiers" tabIndex={-1}>
        The three tiers
      </h2>
      <p>
        A token can get its value from another token. This link is called a{" "}
        <strong>reference</strong>. Here’s how three tokens work together to set
        the colour of the “Search flights” button.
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
                  data-selected={step === primitive}
                  style={{ background: String(step.value) }}
                />
              ))}
            </div>
          </div>
          <h3>Primitive</h3>
          <code className="inline-block mt-site-xs">{primitive.path}</code>
          <p>
            A primitive stores a raw value. Here, the number identifies a shade
            in the palette and its value is{" "}
            <code className="inline-block mt-site-xs">
              {String(primitive.value)}
            </code>
            .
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
          <p>
            A semantic token gives a value a purpose. {brand.name} uses this
            shade as the brand fill for buttons and selected checkboxes.
          </p>
        </li>
        <li className="relative text-center">
          <div className="cg-tier-visual grid h-34 place-items-center" inert>
            <Button label="Search flights" />
          </div>
          <h3>Component</h3>
          <code className="inline-block mt-site-xs">{button.path}</code>
          <p>
            A component token applies a role to a specific part of a control.
            Here, the primary button uses the brand fill for its background at
            rest.
          </p>
        </li>
      </ol>
      <p>
        When you add a primary <a href="#button">Button</a> to a screen, Cosmos
        follows these references for you. You choose the button variant and the
        brand determines its colour.
      </p>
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
  function role(item: FlatToken, label: string) {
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
      <ul className="cg-token-benefits mt-3.5 pl-[1.3em]">
        <li>
          <strong>Keep screens consistent.</strong> A flight’s duration and a
          hotel’s address are both supporting details. Using{" "}
          <code>{secondary.path}</code> gives them the same emphasis.
        </li>
        <li>
          <strong>Share a common language.</strong> When a designer specifies{" "}
          <code>{gap.path}</code> for a gap, an engineer can use the same
          spacing token without measuring the design.
        </li>
        <li>
          <strong>Update a style in one place.</strong> Change the brand fill
          once and every button and checkbox that references it picks up the new
          colour.
        </li>
      </ul>
      <div className="cg-palette-head flex items-center justify-between gap-site-md flex-wrap mb-3.5">
        <div>
          <h3>How brand themes work</h3>
          <p>
            Switch brands to compare the button and checkbox fill with the ring
            that shows keyboard focus.
          </p>
        </div>
        <BrandPicker label="Example brand" brand={brand} onBrand={onBrand} />
      </div>
      <div className="cg-token-pair grid gap-[clamp(1.5rem,3cqi,2.5rem)] mt-8 grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] items-center">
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
      <p>
        In MakeMyTrip, the fill and focus ring use the same blue. In Goibibo,
        the fill turns orange and the ring stays blue. Giving each role its own
        name lets a brand change one without changing the other.
      </p>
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
    role: token("color.control-brand-pressed"),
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
        Read a semantic token from left to right. For example,{" "}
        <code>{hoverFill.path}</code> names the solid brand fill for hover.
        Switch states to compare the solid palette.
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
      <p>
        The live <a href="#button">Button</a> on the web starts from the resting
        fill and adds a layer. Hover uses <code>opacity.state-layer-hover</code>
        . Press replaces it with <code>button.state-layer-opacity-pressed</code>
        .
      </p>
      <dl className="cg-token-choices">
        <div>
          <dt>Foundation</dt>
          <dd>
            <code>color</code> tells you the token holds a colour. Other
            foundations include <code>space</code> for distances and{" "}
            <code>shadow</code> for elevation.
          </dd>
        </div>
        <div>
          <dt>Property</dt>
          <dd>
            <code>control</code> colours the inside of a control. Look for{" "}
            <code>text</code> to colour its label or <code>border</code> to
            colour its outline.
          </dd>
        </div>
        <div>
          <dt>Role</dt>
          <dd>
            <code>brand</code> gives the control the brand colour. Other roles
            describe what the colour communicates, such as <code>success</code>{" "}
            for a confirmed booking.
          </dd>
        </div>
        <div>
          <dt>State</dt>
          <dd>
            <code>hover</code> and <code>pressed</code> describe an interaction.
            The default fill uses the shorter name <code>{fill.path}</code>.
          </dd>
        </div>
      </dl>
      <p>
        The spelling depends on the tool. Look for{" "}
        <code>color/control-brand-hover</code> in Figma and use{" "}
        <code>{hoverFill.copy.css}</code> in CSS. Both refer to the same token.
      </p>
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
        Use a Cosmos component when one fits. For a custom layout, choose
        semantic tokens by purpose. Use component tokens when building the
        component itself and primitives when defining the palette or scale.
      </p>
      <p>
        For example, a booking confirmation can appear in a banner or a badge.
        Both communicate success. The background determines which text colour
        keeps the message legible.
      </p>
      <div className="cg-token-comparison grid gap-[clamp(1.5rem,3cqi,2.5rem)] mt-8 grid-cols-2">
        <div>
          <div className="cg-token-stage">
            <span className="cg-confirmation">
              <Icon name="check-circle" />
              Booking confirmed
            </span>
          </div>
          <h3 className="mt-site-lg flex items-center gap-site-xs">
            On a tinted surface
          </h3>
          <p>
            Use <code>color.text-success</code> for the message and{" "}
            <code>color.icon-success</code> for the tick. Both appear green
            against the pale <code>color.surface-success</code> background.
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
          <h3 className="mt-site-lg flex items-center gap-site-xs">
            On a solid fill
          </h3>
          <p>
            Choose the strong success <a href="#badge">Badge</a>. It pairs{" "}
            <code>color.control-success</code> with{" "}
            <code>color.text-on-success</code> so the label appears white. The
            green message text would disappear on this fill.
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
            Use <code>body.medium.regular</code> for the duration on a flight
            card. This one token sets the font family, size, weight and line
            height together.
          </dd>
        </div>
        <div>
          <dt>
            <a href="#Spacing">Spacing</a>
          </dt>
          <dd>
            Use <code>space.xs</code> between a label and its field. Give
            separate fields more room with <code>{gap.path}</code> so each label
            stays close to the field it describes.
          </dd>
        </div>
        <div>
          <dt>
            <a href="#Motion">Motion</a>
          </dt>
          <dd>
            For a colour change on hover, <code>duration.xs</code> sets how long
            the change takes and <code>easing.state</code> controls how quickly
            it starts and finishes.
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
        To build a flight search form, start with two Cosmos{" "}
        <a href="#input">Input</a> components. Each one already includes the
        padding, border and text styles for its states. You only need to set the
        gap between them.
      </p>
      <p>
        <a href="#TokenExplorer">Open Token Explorer</a>, search for{" "}
        <code>space</code> and compare the usage descriptions.{" "}
        <a href="#token/space.md">
          <code>{gap.path}</code>
        </a>{" "}
        is the default gap between form fields. The name combines the foundation
        (<code>space</code>) with the size (<code>md</code> for medium).
      </p>
      <div className="cg-token-pair grid gap-[clamp(1.5rem,3cqi,2.5rem)] mt-8 grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] items-center">
        <div className="cg-token-stage">
          <div className="cg-route-fields" inert>
            <Input label="From" defaultValue="New Delhi (DEL)" />
            <Input label="To" defaultValue="Mumbai (BOM)" />
          </div>
          <code>
            {gap.path} = {String(gap.value)}
          </code>
        </div>
        <div className="cg-token-instructions">
          <h3>In Figma</h3>
          <ol className="mt-3.5 pl-[1.3em]">
            <li>Add two Input instances and label them “From” and “To”.</li>
            <li>Select both inputs and apply vertical auto layout.</li>
            <li>
              On the parent frame, open the variable picker for the gap. Choose{" "}
              <code>space/md</code> from the Cosmos library.
            </li>
          </ol>
          <h3>In code</h3>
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
          </div>
          <p>{instructions[platform]}</p>
          <div className="cg-snippet mt-site-md flex items-start gap-site-sm justify-between p-site-md bg-site-surface">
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
  { label: "Message", component: token("input.supporting-error") },
  { label: "Icon", component: token("input.supporting-icon-error") },
  { label: "Outline", component: token("input.border-error-default") },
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
  const errorText = token("color.text-danger");
  const red = token(errorText.reference!);
  return (
    <section aria-labelledby="cg-practices">
      <h2 id="cg-practices" tabIndex={-1}>
        Best practices
      </h2>
      <p>
        A guest selects 18 June for check-in, then 17 June for check-out. To
        choose between <code>danger</code> and <code>caution</code>, ask whether
        the guest can complete the booking with those dates.
      </p>
      <div className="cg-token-comparison grid gap-[clamp(1.5rem,3cqi,2.5rem)] mt-8 grid-cols-2">
        <div>
          <DateExample invalid />
          <h3 className="cg-token-do mt-site-lg flex items-center gap-site-xs">
            <Check aria-hidden /> Do
          </h3>
          <p>
            Mark the check-out field as invalid. The guest must fix the date, so
            the message uses <code>{errorText.path}</code>. The outline and
            error icon show which field needs attention.
          </p>
        </div>
        <div>
          <DateExample invalid={false} />
          <h3 className="cg-token-dont mt-site-lg flex items-center gap-site-xs">
            <X aria-hidden /> Don’t
          </h3>
          <p>
            Don’t leave the field looking valid with an amber hint. Use{" "}
            <code>color.text-caution</code> when the guest can still book, as in
            “Late check-out costs extra.”
          </p>
        </div>
      </div>
      <h3>Use the Input’s error state</h3>
      <p>
        In Figma, select the check-out <a href="#input">Input</a> and set{" "}
        <strong>Intent</strong> to <strong>Error</strong>. In code, set{" "}
        <code>invalid</code> and pass “Choose a date after 18 June.” as{" "}
        <code>supportingText</code>.
      </p>
      <p>
        The Input picks the colours for you. Follow each component token to the
        semantic token that defines its colour.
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
        . Separate roles let Cosmos darken the error message for readability
        without changing the icon or outline.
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
          <section aria-labelledby="cg-what">
            <h2 id="cg-what" tabIndex={-1}>
              What are design tokens?
            </h2>
            <p>
              A design token is a named value you can reuse in Figma and code.
              It can represent a colour, the space between two fields, a text
              style or how long an animation lasts.
            </p>
            <p>
              On a flight result, “Non-stop · 2h 10m” is a supporting detail
              below the route. Use <code>{secondary.path}</code> for that line.
              The name describes the role of the text. The value,{" "}
              <code className="cg-ink-example whitespace-nowrap">
                <i style={{ background: String(secondary.value) }} />
                {String(secondary.value)}
              </code>
              , tells the app which shade of grey to display.
            </p>
          </section>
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
