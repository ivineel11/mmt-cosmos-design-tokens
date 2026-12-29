import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { CodeXml, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SelectItem } from "@/components/ui/select";
import type { BrandData } from "@/lib/types";
import { Button } from "../../../storybook/src/components/Button/Button";
import { Icon } from "../../../storybook/src/components/Icon/Icon";
import { BrandPicker } from "./FoundationControls";
import { GuideSelect } from "./GuideSelect";
import { token } from "./tokens-hero/token";
import { CopyValue } from "./Specimens";
import { buttonCode, buttonFields, sampleLabel } from "./buttonSettings";
import type { Settings, Values } from "./examples";

type ButtonValues = Values<typeof buttonFields>;

export function ButtonStage({
  brand,
  onBrand,
  values,
  children,
}: {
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
  const snippet = buttonCode(values as ButtonValues, brand.id);
  const size =
    values.Size === "small" ? "sm" : values.Size === "large" ? "lg" : "md";
  const height = token("button.min-height-" + size);
  const radius = token("button.radius-" + (size === "sm" ? "md" : size));
  return (
    <div
      ref={stage}
      className="bi-stage grid grid-rows-[auto_1fr_auto] grid-cols-1 scroll-mt-(--cg-header)"
    >
      <div className="bi-tools flex items-center gap-site-xs justify-between py-site-sm px-site-md border-b border-b-site-border">
        <BrandPicker label="Button brand" brand={brand} onBrand={onBrand} />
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
          <a className="py-site-xs" href={"#token/" + height.path}>
            Height {String(height.value)}
          </a>
          <a className="py-site-xs" href={"#token/" + radius.path}>
            Radius {String(radius.value)}
          </a>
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
        <pre>
          <code ref={code} translate="no">
            {snippet}
          </code>
        </pre>
        <p>
          Use the Cosmos Button and token stylesheet. Hover, press and focus
          come from the browser.
        </p>
      </div>
    </div>
  );
}

export function ButtonProperties({
  values,
  change,
}: {
  values: Settings;
  change: (patch: Settings) => void;
}) {
  const v = values as ButtonValues;
  return (
    <>
      <h3>Properties</h3>
      {(["Hierarchy", "Intent", "Size", "State"] as const).map((key) => {
        const disabled = key === "State" && v.Disabled;
        return (
          <div key={key} className="cg-choice has-disabled:text-site-secondary">
            <span>{key}</span>
            <GuideSelect
              label={key}
              disabled={disabled}
              value={disabled ? "disabled" : v[key]}
              onValueChange={(option) => {
                if (key === "Intent" && v.Label === sampleLabel(v.Intent))
                  change({ Intent: option, Label: sampleLabel(option) });
                else change({ [key]: option });
              }}
            >
              {buttonFields[key].map((item) => (
                <SelectItem key={item} value={item}>
                  {item[0].toUpperCase() + item.slice(1)}
                </SelectItem>
              ))}
              {disabled && <SelectItem value="disabled">Disabled</SelectItem>}
            </GuideSelect>
          </div>
        );
      })}
      <label
        className="bi-label border-t border-t-site-border pt-3.5 mt-1.5"
        htmlFor="bi-label"
      >
        Label
        <Input
          id="bi-label"
          name="label"
          autoComplete="off"
          type="text"
          maxLength={80}
          value={v.Label}
          placeholder={sampleLabel(v.Intent) + "…"}
          onChange={(e) => change({ Label: e.target.value })}
        />
      </label>
      {(["Leading icon", "Trailing icon"] as const).map((key) => (
        <div
          className="bi-icon grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-site-sm"
          key={key}
        >
          <span>{key}</span>
          <GuideSelect
            label={key}
            value={v[key]}
            onValueChange={(name) => change({ [key]: name })}
          >
            {buttonFields[key].map((name) => (
              <SelectItem key={name} value={name}>
                <span className="bi-glyph flex items-center gap-site-xs whitespace-nowrap text-site-md">
                  {name !== "none" && <Icon name={name} size="1rem" />}
                  {name === "none" ? "None" : name}
                </span>
              </SelectItem>
            ))}
          </GuideSelect>
        </div>
      ))}
      <div className="bi-toggles border-t border-t-site-border pt-3.5 mt-1.5">
        {(["Inverse", "Loading", "Disabled"] as const).map((key) => (
          <label key={key}>
            {key === "Inverse" ? "Inverse surface" : key}
            <input
              className="appearance-none relative w-8.5 h-5 rounded-site-lg bg-site-secondary cursor-pointer"
              name={key}
              type="checkbox"
              checked={v[key]}
              onChange={(e) => change({ [key]: e.target.checked })}
            />
          </label>
        ))}
      </div>
    </>
  );
}

const labels = {
  primary: "Search flights",
  secondary: "Edit dates",
  tertiary: "Apply coupon",
  text: "Skip",
};

export function HierarchySample({
  hierarchy,
  brand,
}: {
  hierarchy: string;
  brand: BrandData;
}) {
  const kind = hierarchy as keyof typeof labels;
  return (
    <div
      className="bi-sample grid place-items-center border border-site-border rounded-site-md bg-(--color-neutral-50) min-h-30 scheme-light"
      aria-hidden
      inert
      data-brand={brand.id}
    >
      <Button hierarchy={kind} label={labels[kind]} />
    </div>
  );
}

export function ButtonUsage() {
  return (
    <>
      <dl className="bi-usage mt-site-xl">
        <div>
          <dt className="font-[570]">Choose a size</dt>
          <dd className="max-w-[68ch] text-site-secondary">
            Use medium (40 px) in forms and large (48 px) for a mobile checkout.
            Keep small (32 px) for dense rows and allow extra space for touch.
          </dd>
        </div>
        <div>
          <dt className="font-[570]">Make the choice clear</dt>
          <dd className="max-w-[68ch] text-site-secondary">
            Pair one primary action with a secondary alternative. In a
            cancellation dialog, put “Keep booking” before “Cancel booking” and
            give the latter destructive intent.
          </dd>
        </div>
        <div>
          <dt className="font-[570]">Keep the label visible</dt>
          <dd className="max-w-[68ch] text-site-secondary">
            Use a short, single-line label. Put a search icon before “Search
            flights” or an arrow after “Continue”. A spinner appears before both
            the icon and label.
          </dd>
        </div>
        <div>
          <dt className="font-[570]">Choose the surface</dt>
          <dd className="max-w-[68ch] text-site-secondary">
            Use inverse on dark banners and photos with a dark overlay. Check
            the focus ring against the surrounding background.
          </dd>
        </div>
        <div>
          <dt className="font-[570]">When to use another control</dt>
          <dd className="max-w-[68ch] text-site-secondary">
            Use a link for navigation, a <a href="#switch">Switch</a> for an
            immediate setting and a <a href="#chip">Chip</a> for a filter. Group
            related commands in a <a href="#menu">Menu</a>.
          </dd>
        </div>
      </dl>
      <a
        className="bi-figma"
        href="https://www.figma.com/design/byPBTSedTYOO0AYwmIlncH/Cosmos?node-id=58-202"
      >
        Open Button in Figma <ExternalLink size={15} aria-hidden />
      </a>
    </>
  );
}
