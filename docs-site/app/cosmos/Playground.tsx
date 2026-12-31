import { directory, type ComponentName } from "./directory";
import { useRef, useState, type ReactNode } from "react";
import { useCopyNotice } from "@/lib/useCopyFeedback";
import { Check, Link2, RotateCcw } from "lucide-react";
import { examples, type Settings } from "./examples";
import { InspectorProperties, InspectorStage } from "./Inspector";
import { VariantSample } from "./VariantSample";
import { ButtonGuidelines, ButtonAccessibility } from "./ButtonGuide";
import { ComponentGuide } from "./ComponentGuide";
import { FigmaLink } from "./FigmaLink";
import { guides } from "./UsageGuide";
import { Accessibility } from "./Accessibility";
import { initial, update } from "./playgroundState";
import { sampleCopy } from "./playgroundSettings";
import { brands } from "./FoundationControls";
import type { BrandData } from "@/lib/types";
import type { PlatformProps } from "./useTokenFilter";
import TokenResults from "./TokenResults";

const display = (s: string) => s[0].toUpperCase() + s.slice(1);

export function Playground({
  topic,
  config,
  heading,
  dataClass,
  ...platformProps
}: PlatformProps & {
  topic: ComponentName;
  heading: (figma: ReactNode) => ReactNode;
  dataClass: string;
  config: string;
}) {
  const example = examples[topic];
  const [brand, setBrand] = useState(() => {
    const id = new URLSearchParams(config).get("brand");
    return brands.find((item) => item.id === id) ?? brands[0];
  });
  const [values, set] = useState(() => initial(topic, config));
  const [version, restart] = useState(0);
  const { notice, copy, clear } = useCopyNotice(3000);
  const preview = useRef<HTMLDivElement>(null);
  const change = (patch: Settings) => {
    clear();
    set((v) => update(topic, v, patch));
  };
  function changeBrand(item: BrandData) {
    setBrand(item);
    clear();
  }

  const selected = values[example.variant];
  const family = directory[topic].family;

  function copyLink() {
    const url = new URL(location.href);
    const params = new URLSearchParams();
    const defaults = {
      ...initial(topic, ""),
      ...sampleCopy(topic, values),
    };
    for (const [name, value] of Object.entries(values)) {
      if (value !== defaults[name]) params.set(name, String(value));
    }
    if (brand !== brands[0]) params.set("brand", brand.id);
    url.hash = topic + (params.size ? "?" + params : "");
    void copy(url.href);
  }

  const demo = (
    <div
      key={version}
      className="cg-demo"
      data-brand={brand.id}
      data-state={values.State}
      data-remove-state={values["Remove.State"]}
      data-inverse={values.Surface === "inverse"}
      data-tint={
        values["Show border"] === false || values.Variant === "grouped"
      }
    >
      {example.render(values, change)}
    </div>
  );
  const overview = (
    <>
      <div
        className="cg-play scroll-mt-[calc(var(--cg-header)_+_1rem)]"
        ref={preview}
      >
        <div className="cg-bar mb-site-md flex items-center gap-site-2xs">
          <h2
            className="font-semibold text-site-3xl leading-[1.5] tracking-normal mr-auto"
            id="cg-Playground"
            tabIndex={-1}
          >
            Playground
          </h2>
          <button
            onClick={() => {
              set(initial(topic, ""));
              setBrand(brands[0]);
              restart((v) => v + 1);
              clear();
            }}
          >
            <RotateCcw size={14} />
            Reset
          </button>
          <button
            onClick={copyLink}
            data-copied={notice === "Copied" || undefined}
            aria-label="Copy link"
            title="Copy a link to these controls"
          >
            {notice === "Copied" ? <Check size={14} /> : <Link2 size={14} />}
            <span className="cg-copy-label">
              <span aria-hidden>Copy link</span>
              <span role="status">{notice === "Copied" && "Copied"}</span>
            </span>
          </button>
        </div>
        {notice && notice !== "Copied" && (
          <input
            aria-label="Playground link"
            name="playground-link"
            readOnly
            value={notice}
            onFocus={(e) => e.target.select()}
          />
        )}
        <div
          data-inspector
          className="cg-bench grid grid-cols-[minmax(0,1fr)_16.5rem] rounded-[0.625rem] border border-site-border bg-site-surface"
        >
          <InspectorStage
            topic={topic}
            codeFor={example.code}
            brand={brand}
            onBrand={changeBrand}
            values={values}
          >
            {demo}
          </InspectorStage>

          <div
            key={version}
            className="cg-fields grid content-center gap-3.5 border-l border-l-site-border p-site-lg text-site-sm"
            role="group"
            aria-label="Playground controls"
          >
            <InspectorProperties
              topic={topic}
              fields={example.fields}
              values={values}
              change={change}
            />
          </div>
        </div>
      </div>
      <section className="cg-notes mt-site-section mb-site-md">
        <h2
          className="font-semibold text-site-3xl leading-[1.5] tracking-normal"
          id="cg-Variants"
          tabIndex={-1}
        >
          Variants
        </h2>
        <div
          data-inspector
          className="cg-variants mt-site-xl border-t border-t-site-border"
        >
          {Object.entries(example.variants).map(([key, description]) => (
            <div className="cg-variant relative" key={key}>
              <VariantSample topic={topic} variant={key} brand={brand} />
              <div className="cg-variant-copy grid w-full grid-cols-[25%_1fr] gap-site-md border-b border-b-site-border px-site-sm py-site-md text-left leading-[1.55]">
                <button
                  className="self-start text-start"
                  aria-pressed={selected === key}
                  aria-label={display(key) + " variant"}
                  aria-describedby={"variant-" + key}
                  onClick={(event) => {
                    change({ [example.variant]: key });
                    const panel = preview.current;
                    if (panel && panel.getBoundingClientRect().top < 60) {
                      if (event.detail === 0)
                        panel
                          .querySelector("h2")
                          ?.focus({ preventScroll: true });
                      panel.scrollIntoView({
                        behavior: "instant",
                        block: "start",
                      });
                    }
                  }}
                >
                  <span>
                    {display(key)}
                    {selected === key && <Check size={14} />}
                  </span>
                </button>
                <span className="text-site-secondary" id={"variant-" + key}>
                  {description}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
  const guide = topic === "button" ? null : guides[topic];
  return (
    <>
      {heading(<FigmaLink topic={topic} values={values} />)}
      <div className={dataClass}>
        <ComponentGuide
          topic={topic}
          config={config}
          brand={brand}
          onBrand={changeBrand}
          overview={overview}
          usage={example.usage}
          interaction={example.interaction}
          guidelines={
            guide ? (
              <>
                {example.experimental && (
                  <p className="cg-experimental">{example.experimental}</p>
                )}
                {guide.guidelines}
              </>
            ) : (
              <ButtonGuidelines />
            )
          }
          accessibility={
            guide ? (
              <Accessibility guide={guide} brand={brand} />
            ) : (
              <ButtonAccessibility brand={brand} />
            )
          }
          tokens={
            <>
              {family && (
                <p className="mb-site-xl text-site-lg text-site-secondary">
                  {family === "chip"
                    ? "Vertical sizing and spacing"
                    : "Country picker values"}{" "}
                  appear first, followed by the shared{" "}
                  <a
                    className="underline"
                    href={
                      "#" +
                      family +
                      "?tab=tokens" +
                      (brand === brands[0] ? "" : "&brand=" + brand.id)
                    }
                  >
                    {directory[family].title}
                  </a>{" "}
                  tokens.
                </p>
              )}
              <TokenResults
                topic={topic}
                focused=""
                componentBrand={brand}
                {...platformProps}
              />
            </>
          }
        />
      </div>
    </>
  );
}
