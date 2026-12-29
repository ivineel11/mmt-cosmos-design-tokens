import { GuideSelect } from "./GuideSelect";
import { SelectItem } from "@/components/ui/select";
import { directory } from "./directory";
import { useRef, useState } from "react";
import { useCopyNotice } from "@/lib/useCopyFeedback";
import { Check, Link2, RotateCcw } from "lucide-react";
import { examples, type Example, type Settings } from "./examples";
import {
  ButtonProperties,
  ButtonStage,
  ButtonUsage,
  HierarchySample,
} from "./ButtonInspector";
import { sampleLabel } from "./buttonSettings";
import { BrandPicker, brands } from "./FoundationControls";
import type { BrandData } from "@/lib/types";
import type { PlatformProps } from "./useTokenFilter";
import TokenResults from "./TokenResults";

const display = (s: string) => s[0].toUpperCase() + s.slice(1);

function initial(example: Example, config: string) {
  const params = new URLSearchParams(config);
  // Original shared links used one icon position instead of two glyphs.
  if (example === examples.button) {
    if (params.get("Icon") === "leading" && !params.has("Leading icon"))
      params.set(
        "Leading icon",
        params.get("Intent") === "destructive" ? "delete" : "search",
      );
    if (params.get("Icon") === "trailing" && !params.has("Trailing icon"))
      params.set("Trailing icon", "arrow-right");
  }
  const values: Settings = {};
  for (const [key, field] of Object.entries(example.fields)) {
    const value = params.get(key);
    values[key] =
      typeof field === "boolean"
        ? value === "true" || (value !== "false" && field)
        : typeof field === "string"
          ? (value?.replace(/[\r\n]/g, " ").slice(0, 80) ?? field)
          : value && field.includes(value)
            ? value
            : field[0];
  }
  if (example === examples.button && !params.has("Label")) {
    values.Label = sampleLabel(String(values.Intent));
  }
  return values;
}

function inactive(topic: string, v: Settings, key: string) {
  if (topic === "badge")
    return (
      (key === "Count" && v.Type !== "count") ||
      (key === "Emphasis" && v.Type === "dot")
    );
  if (key === "Image shape") return v.Leading !== "image";
  if (key === "Match image height") return v.Leading !== "icon";
  if (topic === "slider") return key === "Ticks" && v.Scale === "continuous";
  if (topic === "snackbar")
    return key === "Close" && v.Duration === "indefinite" && !v.Action;
  return false;
}

// Leave room for MakeMyTrip at the larger touch input size.
const choiceClass =
  "cg-choice grid grid-cols-[minmax(0,1fr)_minmax(0,max(53%,8.5rem))] items-center gap-2.5 has-disabled:text-site-secondary";

export function Playground({
  topic,
  config,
  ...platformProps
}: PlatformProps & {
  topic: string;
  config: string;
}) {
  const example = examples[topic];
  const button = topic === "button";
  const [brand, setBrand] = useState(() => {
    const id = new URLSearchParams(config).get("brand");
    return brands.find((item) => item.id === id) ?? brands[0];
  });
  const [values, set] = useState(() => initial(example, config));
  const [version, restart] = useState(0);
  const { notice, copy, clear } = useCopyNotice(3000);
  const preview = useRef<HTMLDivElement>(null);
  const change = (patch: Settings) => {
    clear();
    set((v) => ({ ...v, ...patch }));
  };
  function changeBrand(item: BrandData) {
    setBrand(item);
    clear();
  }
  const fields = Object.entries(example.fields);
  const selected = values[example.variant];
  const family = directory[topic].family;

  function copyLink() {
    const url = new URL(location.href);
    const params = new URLSearchParams();
    const defaults = initial(example, "");
    for (const [name, value] of Object.entries(values)) {
      const baseline =
        name === "Label" ? sampleLabel(String(values.Intent)) : defaults[name];
      if (value !== baseline) params.set(name, String(value));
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
      data-state={button && !values.Disabled ? values.State : undefined}
      data-inverse={values.Inverse}
      data-tint={values.Bordered === false || values.Variant === "grouped"}
    >
      {example.render(values, change)}
    </div>
  );
  return (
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
              set(initial(example, ""));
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
        <div className="cg-bench grid grid-cols-[minmax(0,1fr)_16.5rem] rounded-[0.625rem] border border-site-border bg-site-surface">
          {button ? (
            <ButtonStage brand={brand} onBrand={changeBrand} values={values}>
              {demo}
            </ButtonStage>
          ) : (
            demo
          )}
          <div
            className="cg-fields grid content-center gap-3.5 border-l border-l-site-border p-site-lg text-site-sm"
            role="group"
            aria-label="Playground controls"
          >
            {button ? (
              <ButtonProperties values={values} change={change} />
            ) : (
              <>
                {fields.map(
                  ([name, field]) =>
                    Array.isArray(field) && (
                      <div className={choiceClass} key={name}>
                        <span>{name}</span>
                        <GuideSelect
                          label={name}
                          value={
                            name === "Emphasis" && values.Type === "dot"
                              ? "strong"
                              : String(values[name])
                          }
                          disabled={inactive(topic, values, name)}
                          onValueChange={(value) => change({ [name]: value })}
                        >
                          {field.map((option) => (
                            <SelectItem key={option} value={option}>
                              {display(option)}
                            </SelectItem>
                          ))}
                        </GuideSelect>
                      </div>
                    ),
                )}
                <div className={choiceClass}>
                  <span>Brand</span>
                  <BrandPicker
                    label={directory[topic].title + " brand"}
                    brand={brand}
                    onBrand={changeBrand}
                  />
                </div>
                {fields.some(([, field]) => typeof field === "boolean") && (
                  <div className="cg-checks flex flex-wrap gap-x-site-md gap-y-site-2xs">
                    {fields.map(
                      ([name, field]) =>
                        typeof field === "boolean" && (
                          <label key={name}>
                            <input
                              type="checkbox"
                              checked={
                                inactive(topic, values, name)
                                  ? name === "Close"
                                  : Boolean(values[name])
                              }
                              disabled={inactive(topic, values, name)}
                              onChange={(e) =>
                                change({ [name]: e.target.checked })
                              }
                            />
                            {name}
                          </label>
                        ),
                    )}
                  </div>
                )}
              </>
            )}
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
        <div className="cg-variants mt-site-xl border-t border-t-site-border">
          {Object.entries(example.variants).map(([key, description]) => (
            <div className="cg-variant relative" key={key}>
              {button && <HierarchySample hierarchy={key} brand={brand} />}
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
      <section className="cg-notes mt-site-section mb-site-md">
        <h2
          className="font-semibold text-site-3xl leading-[1.5] tracking-normal"
          id="cg-Usage"
          tabIndex={-1}
        >
          Usage guidelines
        </h2>
        <p>{example.usage}</p>
        <p>{example.interaction}</p>
        {button && <ButtonUsage />}
        {example.experimental && (
          <p className="cg-experimental">{example.experimental}</p>
        )}
      </section>
      <section className="cg-notes mt-site-section mb-site-md">
        <h2
          className="font-semibold text-site-3xl leading-[1.5] tracking-normal"
          id="cg-Tokens"
          tabIndex={-1}
        >
          Tokens
        </h2>
        {family && (
          <p>
            {family === "chip"
              ? "Vertical sizing and spacing"
              : "Country picker values"}{" "}
            appear first, followed by the shared{" "}
            <a
              href={
                "#" + family + (brand === brands[0] ? "" : "?brand=" + brand.id)
              }
            >
              {directory[family].title}
            </a>{" "}
            tokens.
          </p>
        )}
        <p>
          Showing resolved values for {brand.name}. Change the brand in the
          playground to compare.
        </p>
      </section>
      <TokenResults
        topic={topic}
        focused=""
        componentBrand={brand}
        {...platformProps}
      />
    </>
  );
}
