import {
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { CodeXml } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SelectItem } from "@/components/ui/select";
import type { BrandData } from "@/lib/types";
import {
  Icon,
  type IconName,
} from "../../../storybook/src/components/Icon/Icon";
import { BrandPicker } from "./FoundationControls";
import { GuideSelect } from "./GuideSelect";
import { token } from "./tokens-hero/token";
import { CopyValue } from "./Specimens";
import { brandedCode } from "./playgroundCode";
import { editors } from "./playgroundState";
import { available, locked } from "./propertyControls";
import { sampleCopy, textLimit, countries } from "./playgroundSettings";
import { directory } from "./directory";
import type { Example, Settings } from "./examples";

export function measurements(topic: string, v: Settings, touch = false) {
  const size = v.Size === "small" ? "sm" : v.Size === "large" ? "lg" : "md";
  const density = touch ? "comfortable" : v.Density;
  const rich = v.Type === "rich" ? "rich-" : "";
  switch (topic) {
    case "badge":
      if (v.Type === "dot")
        return [
          ["Dot", "dot-size-" + size],
          ["Radius", "radius"],
        ];
      return [
        ["Height", "height-" + size],
        v.Type === "text"
          ? ["Padding", "padding-x-text-" + size]
          : ["Min width", "min-width-" + size],
      ];
    case "chip-vertical":
      return [
        ["Padding", "vertical-padding-y-" + size],
        ["Gap", "vertical-gap-" + size],
      ];
    case "phone-input":
      return [
        ["Height", "height"],
        v["Show Country"]
          ? ["Flag", "country-flag-width"]
          : ["Radius", "radius"],
      ];
    case "list":
      return [
        ["Min height", "min-height-" + density],
        ["Gap", "gap-" + density],
      ];
    case "menu":
      return [
        ["Min height", "item-min-height-" + density],
        ["Radius", "radius-" + density],
      ];
    case "segmented-control":
      return [
        ["Height", "height-" + size],
        ["Radius", v.Shape === "pill" ? "pill-radius" : "track-radius-" + size],
      ];
    case "slider":
      return [
        ["Track", "track-height-" + size],
        ["Thumb", "thumb-size-" + size],
      ];
    case "switch":
      return [
        ["Width", "track-width-" + size],
        ["Height", "track-height-" + size],
      ];
    case "tab":
      return [
        ["Min height", v.Type + "-min-height"],
        ["Indicator", "indicator-height"],
      ];
    case "tooltip":
      return [
        ["Max width", rich + "max-width"],
        ["Radius", rich + "radius"],
      ];
    case "checkbox":
    case "radio":
      return [
        ["Frame", "control-size-" + size],
        ["Halo", "state-layer-size-" + size],
      ];
    case "input":
      return [
        ["Height", "height"],
        ["Radius", "radius"],
      ];
    case "snackbar":
      return [
        ["Min height", "min-height"],
        ["Radius", "radius"],
      ];
    case "chip":
      return [
        ["Min height", "min-height-" + size],
        ["Radius", "radius-" + size],
      ];
    default:
      return [
        ["Height", "min-height-" + size],
        ["Radius", "radius-" + (size === "sm" ? "md" : size)],
      ];
  }
}

function codeNote(topic: string, v: Settings) {
  switch (topic) {
    case "badge":
      return "If a button or tab owns the badge, include the update in that control’s accessible name and omit the separate accessibilityLabel.";
    case "chip-vertical":
      return v.Leading === "image"
        ? "Replace the image path with your own. The visible label names the destination."
        : "Use the toggle role for independent filters. For one choice per group, manage the selected value on the parent.";
    case "list":
      return "Use React and the Cosmos List and ListItem components. Replace sample actions and image paths with your own. Divider visibility applies to the whole list in React.";
    case "menu":
      return "Use React and the Cosmos Menu and Button components. Replace the result messages with your own commands.";
    case "segmented-control":
      return "Connect setView to the selected view ID. Keep each item’s ID stable when translating its label.";
    case "slider":
      return "Connect applyFare to update results on release. The live tooltip displays the formatted thumb value.";
    case "switch":
      return "Use setPriceAlerts to apply the new value immediately. Pass checked when your app owns the setting.";
    case "tab":
      return "Use React and the Cosmos Tabs component. Give each group a unique ID prefix and keep its tab and panel IDs paired.";
    case "tooltip":
      return (
        "Spread the trigger props onto a focusable control." +
        (v.Type === "rich" && v["Show media"]
          ? " Replace the media path with your own image."
          : "")
      );
    case "phone-input":
    case "input":
      return "The snippet uses the sample value. Text you type in the preview stays private.";
    case "checkbox":
      return "For a mixed parent, derive indeterminate from the child selections and update them together on change.";
    case "radio":
      return "Use the same name within each group and a unique value for each option.";
    case "chip":
      return (
        "Use defaultSelected for the initial choice." +
        (v.Type === "removable"
          ? " Connect removeFilter to your filter list."
          : "") +
        (v["Show leading image"]
          ? " Replace the image path with your own."
          : "")
      );
    case "snackbar":
      return (
        "Use handleDismiss to hide the message." +
        (v["Show action"]
          ? " Connect handleAction to the action named on the button."
          : "")
      );
    default:
      return v["Show Loading"]
        ? "Loading keeps the button active. Ignore repeat submissions in your handler while the request is pending."
        : "Use the Cosmos Button and token stylesheet. Hover, press and focus come from the browser.";
  }
}

function subscribePointer(notify: () => void) {
  const pointer = window.matchMedia("(pointer: coarse)");
  pointer.addEventListener("change", notify);
  return () => pointer.removeEventListener("change", notify);
}

export function InspectorStage({
  topic,
  codeFor,
  brand,
  onBrand,
  values,
  children,
}: {
  topic: string;
  codeFor: Example["code"];
  brand: BrandData;
  onBrand: (brand: BrandData) => void;
  values: Settings;
  children: ReactNode;
}) {
  const [showCode, setShowCode] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // The phone preview stops sticking when the snippet needs the extra room.
    const panel = stage.current;
    if (!showCode || !panel) return;
    if (
      panel.getBoundingClientRect().top <
      parseFloat(getComputedStyle(panel).scrollMarginTop)
    )
      panel.scrollIntoView({ behavior: "instant", block: "start" });
  }, [showCode]);
  const code = useRef<HTMLElement>(null);
  const snippet = showCode ? brandedCode(codeFor(values), brand.id) : "";
  useLayoutEffect(() => {
    const content = code.current;
    const viewport = content?.parentElement;
    if (!showCode || !content || !viewport) return;
    // Only add a keyboard stop when there is code to scroll. A change to
    // either the example or the available height can cause overflow.
    const observer = new ResizeObserver(() => {
      if (viewport.scrollHeight > viewport.clientHeight) viewport.tabIndex = 0;
      else viewport.removeAttribute("tabindex");
    });
    observer.observe(content);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [showCode]);
  const touch = useSyncExternalStore(
    subscribePointer,
    () => window.matchMedia("(pointer: coarse)").matches,
    () => false,
  );
  const prefix = directory[topic].family ?? topic;
  return (
    <div
      ref={stage}
      data-code-open={showCode}
      className="bi-stage grid grid-rows-[auto_1fr_auto] grid-cols-1 scroll-mt-(--cg-header)"
    >
      <div className="bi-tools flex items-center gap-site-xs justify-between py-site-sm px-site-md border-b border-b-site-border">
        <BrandPicker
          label={directory[topic].title + " brand"}
          brand={brand}
          onBrand={onBrand}
        />
        <button
          aria-expanded={showCode}
          aria-controls="bi-code"
          onClick={() => setShowCode(!showCode)}
        >
          <CodeXml size={17} aria-hidden />
          {showCode ? "Hide code" : "Show code"}
        </button>
      </div>
      <div className="bi-canvas grid grid-cols-1 relative scheme-light">
        {children}
        <div className="bi-spec absolute flex gap-site-lg justify-center text-site-md tabular-nums">
          {measurements(topic, values, touch).map(([label, key]) => {
            const dimension = token(prefix + "." + key);
            return (
              <a
                className="py-site-xs"
                key={key}
                href={
                  "#token/" +
                  dimension.path +
                  (brand.id === "mmt" ? "" : "?brand=" + brand.id)
                }
              >
                {label} {String(dimension.value)}
              </a>
            );
          })}
        </div>
      </div>
      <div id="bi-code" hidden={!showCode}>
        <div className="bi-code-head flex items-center gap-site-xs justify-between font-[570]">
          React
          <CopyValue
            key={snippet}
            value={snippet}
            label="Copy React code"
            onCopyError={() => {
              if (code.current)
                window.getSelection()?.selectAllChildren(code.current);
              return "Copy manually";
            }}
          />
        </div>
        <pre
          role="region"
          aria-label={directory[topic].title + " React example"}
        >
          <code ref={code} className="block" translate="no">
            {snippet}
          </code>
        </pre>
        <p>{codeNote(topic, values)}</p>
      </div>
    </div>
  );
}

const extras = [
  "Full width",
  "Clearable",
  "Validate on blur",
  "Duration",
  "Track",
  "Layout",
  "Ticks",
  "Align",
  "Legend",
  "Second label",
  "Second description",
  "Select second",
  "Select Trains",
];
function webOnly(topic: string, key: string) {
  return extras.includes(key) && !(key === "Layout" && topic === "snackbar");
}

export function InspectorProperties({
  topic,
  fields,
  values: v,
  change,
}: {
  topic: string;
  fields: Example["fields"];
  values: Settings;
  change: (patch: Settings) => void;
}) {
  const defaults = sampleCopy(topic, v);
  const groups = editors(topic, v);
  const [chosen, choose] = useState("");
  const current = groups.includes(chosen) ? chosen : groups[0];
  const entries = Object.entries(fields).filter(([key]) =>
    available(topic, v, key),
  );
  const main = entries.filter(
    ([key]) => !/^(Item \d|Segment \d|Destructive item)\./.test(key),
  );
  const extra = main.filter(([key]) => webOnly(topic, key));
  const properties = main.filter(([key]) => !webOnly(topic, key));
  function controls(entries: typeof main) {
    return entries.map(([key, field]) => {
      const name = key.startsWith(current + ".")
        ? key.slice(current.length + 1)
        : key.replace(/\.(.)/, (_, first: string) => " " + first.toLowerCase());
      const id = "bi-" + key.replaceAll(" ", "-").replace(".", "-");
      if (typeof field === "boolean") {
        const forced = locked(key, v);
        return (
          <label className="bi-switch" key={key} htmlFor={id}>
            {name}
            <input
              className="appearance-none relative w-8.5 h-5 shrink-0 rounded-site-lg bg-site-secondary cursor-pointer disabled:cursor-default disabled:opacity-50"
              id={id}
              name={key}
              type="checkbox"
              disabled={forced !== undefined}
              checked={forced ?? Boolean(v[key])}
              onChange={(e) => change({ [key]: e.target.checked })}
            />
          </label>
        );
      }
      if (typeof field === "string") {
        return (
          <label key={key} htmlFor={id} className="bi-label">
            {name}
            <Input
              id={id}
              name={key}
              autoComplete="off"
              type="text"
              inputMode={name.endsWith("Count") ? "numeric" : undefined}
              maxLength={textLimit(key)}
              value={String(v[key])}
              placeholder={String(defaults[key] ?? field) + "…"}
              onChange={(e) => change({ [key]: e.target.value })}
            />
          </label>
        );
      }
      const icon = /(^| )icon$/i.test(name);
      const flag = key === "Country.Flag";
      return (
        <div key={key} className={"cg-choice" + (icon ? " bi-icon" : "")}>
          <span>{flag ? "Flag & code" : name}</span>
          <GuideSelect
            label={flag ? "Flag & code" : name}
            value={String(v[key])}
            onValueChange={(value) => change({ [key]: value })}
          >
            {field.map((item) => {
              if (
                item === "open" &&
                v[key.replace(".State", ".Intent")] === "destructive"
              )
                return null;
              return (
                <SelectItem key={item} value={item}>
                  {icon ? (
                    <span className="bi-glyph flex items-center gap-site-xs whitespace-nowrap text-site-md">
                      <Icon name={item as IconName} size="1rem" />
                      {item}
                    </span>
                  ) : flag ? (
                    item + " " + countries[item as keyof typeof countries]
                  ) : (
                    item[0].toUpperCase() + item.slice(1)
                  )}
                </SelectItem>
              );
            })}
          </GuideSelect>
        </div>
      );
    });
  }
  return (
    <>
      <h3>Properties</h3>
      {topic === "tab" && <p>These properties apply to the middle tab.</p>}
      {topic === "radio" && (
        <p>Selection and text apply to the first option.</p>
      )}
      {(topic === "input" || topic === "phone-input") &&
        v.Value === "populated" && (
          <p>
            Copy link includes the sample input text. Use the preview to try
            private values.
          </p>
        )}
      {controls(properties)}
      {current && (
        <>
          <h3>
            {topic === "segmented-control" ? "Segment" : "Item"} properties
          </h3>
          <div className="cg-choice">
            <span>Edit</span>
            <GuideSelect label="Edit" value={current} onValueChange={choose}>
              {groups.map((group) => (
                <SelectItem key={group} value={group}>
                  {group}
                </SelectItem>
              ))}
            </GuideSelect>
          </div>
          {controls(entries.filter(([key]) => key.startsWith(current + ".")))}
        </>
      )}
      {extra.length > 0 && (
        <>
          <h3>Example settings</h3>
          {controls(extra)}
        </>
      )}
    </>
  );
}
