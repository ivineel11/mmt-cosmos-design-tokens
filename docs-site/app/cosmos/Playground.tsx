import { directory } from "./directory";
import { useRef, useState } from "react";
import { Check, Link2, RotateCcw } from "lucide-react";
import { examples, type Example, type Settings } from "./examples";

const display = (s: string) => s[0].toUpperCase() + s.slice(1);

function initial(example: Example, config: string) {
  const params = new URLSearchParams(config);
  const values: Settings = {};
  for (const [key, field] of Object.entries(example.fields)) {
    const value = params.get(key);
    values[key] =
      typeof field === "boolean"
        ? value === "true" || (value !== "false" && field)
        : value && field.includes(value)
          ? value
          : field[0];
  }
  return values;
}

function inactive(topic: string, v: Settings, key: string) {
  if (topic === "badge")
    return (
      (key === "Count" && v.Type !== "count") ||
      (key === "Emphasis" && v.Type === "dot")
    );
  if (key === "Image shape")
    return (
      v.Leading !== "image" ||
      (topic === "chip" && Boolean(v.Selected) && !v.Bordered)
    );
  if (topic === "chip" && key === "Leading" && v.Selected && !v.Bordered)
    return true;
  if (topic === "slider") return key === "Ticks" && v.Scale === "continuous";
  if (topic === "snackbar")
    return key === "Close" && v.Duration === "indefinite" && !v.Action;
  return false;
}

export function Playground({
  topic,
  config,
}: {
  topic: string;
  config: string;
}) {
  const example = examples[topic];
  const [values, set] = useState(() => initial(example, config));
  const [version, restart] = useState(0);
  const [notice, notify] = useState("");
  const preview = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const change = (patch: Settings) => {
    notify("");
    set((v) => ({ ...v, ...patch }));
  };
  const fields = Object.entries(example.fields);
  const selected = values[example.variant];
  const family = directory[topic].family;

  async function copy() {
    const url = new URL(location.href);
    const params = new URLSearchParams();
    const defaults = initial(example, "");
    for (const [name, value] of Object.entries(values)) {
      if (value !== defaults[name]) params.set(name, String(value));
    }
    url.hash = topic + (params.size ? "?" + params : "");
    try {
      await navigator.clipboard.writeText(url.href);
      notify("Copied");
    } catch {
      notify(url.href);
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => notify(""), 3000);
  }

  return (
    <>
      <div className="cg-play" ref={preview}>
        <div className="cg-bar">
          <h2 id="cg-Playground" tabIndex={-1}>
            Playground
          </h2>
          <button
            onClick={() => {
              set(initial(example, ""));
              restart((v) => v + 1);
              notify("");
            }}
          >
            <RotateCcw size={14} />
            Reset
          </button>
          <button
            onClick={copy}
            aria-label="Copy link"
            title="Copy a link to these controls"
          >
            {notice === "Copied" ? <Check size={14} /> : <Link2 size={14} />}
            <span role="status">
              {notice === "Copied" ? "Copied" : "Copy link"}
            </span>
          </button>
        </div>
        {notice && notice !== "Copied" && (
          <input
            aria-label="Playground link"
            readOnly
            value={notice}
            onFocus={(e) => e.target.select()}
          />
        )}
        <div className="cg-bench">
          <div
            key={version}
            className="cg-demo"
            data-inverse={values.Inverse}
            data-tint={
              values.Bordered === false || values.Variant === "grouped"
            }
          >
            {example.render(values, change)}
          </div>
          <div
            className="cg-fields"
            role="group"
            aria-label="Playground controls"
          >
            {fields.map(
              ([name, field]) =>
                typeof field !== "boolean" && (
                  <label key={name}>
                    <span>{name}</span>
                    <select
                      value={
                        name === "Emphasis" && values.Type === "dot"
                          ? "strong"
                          : String(values[name])
                      }
                      disabled={inactive(topic, values, name)}
                      onChange={(e) => change({ [name]: e.target.value })}
                    >
                      {field.map((option) => (
                        <option key={option} value={option}>
                          {display(option)}
                        </option>
                      ))}
                    </select>
                  </label>
                ),
            )}
            {fields.some(([, field]) => typeof field === "boolean") && (
              <div className="cg-checks">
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
                          onChange={(e) => change({ [name]: e.target.checked })}
                        />
                        {name}
                      </label>
                    ),
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <section className="cg-notes">
        <h2 id="cg-Variants" tabIndex={-1}>
          Variants
        </h2>
        <div className="cg-variants">
          {Object.entries(example.variants).map(([key, description]) => (
            <button
              key={key}
              aria-pressed={selected === key}
              aria-label={display(key) + " variant"}
              aria-describedby={"variant-" + key}
              onClick={() => {
                change({ [example.variant]: key });
                if ((preview.current?.getBoundingClientRect().top ?? 0) < 60)
                  preview.current?.scrollIntoView({
                    behavior: "instant",
                    block: "start",
                  });
              }}
            >
              <span>
                {display(key)}
                {selected === key && <Check size={14} />}
              </span>
              <span id={"variant-" + key}>{description}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="cg-notes">
        <h2 id="cg-Usage" tabIndex={-1}>
          Usage guidelines
        </h2>
        <p>{example.usage}</p>
        <p>{example.interaction}</p>
        {example.experimental && (
          <p className="cg-experimental">{example.experimental}</p>
        )}
      </section>
      <section className="cg-notes">
        <h2 id="cg-Tokens" tabIndex={-1}>
          Tokens
        </h2>
        {family && (
          <p>
            {family === "chip"
              ? "Vertical sizing and spacing"
              : "Country picker values"}{" "}
            appear first, followed by the shared{" "}
            <a href={"#" + family}>{directory[family].title}</a> tokens.
          </p>
        )}
      </section>
    </>
  );
}
