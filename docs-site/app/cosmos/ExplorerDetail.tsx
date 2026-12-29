import { GuideSelect } from "./GuideSelect";
import { SelectItem } from "@/components/ui/select";
import { useLayoutEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight, Clock3, Link2, X } from "lucide-react";
import type { BrandData, FlatToken } from "@/lib/types";
import { brands } from "./FoundationControls";
import { CopyValue } from "./Specimens";
import {
  copyText,
  displayValue,
  platforms,
  resolveToken,
  shadowValue,
  tiers,
  type Catalogue,
  type Format,
  type Row,
} from "./explorerData";

export function Preview({
  item,
  large = false,
}: {
  item: FlatToken;
  large?: boolean;
}) {
  const value = String(item.value);
  const number = parseFloat(value);
  const style = item.value as Record<string, string>;
  const sample = () => {
    switch (item.type) {
      case "color":
        return (
          <i
            className="ex-swatch absolute inset-0 rounded-[inherit]"
            style={{ backgroundColor: value }}
          />
        );
      case "boxShadow":
        return (
          <i className="ex-shadow" style={{ boxShadow: shadowValue(item) }} />
        );
      case "opacity":
        return (
          <i
            className="ex-opacity block w-[80%] bg-current max-w-full max-h-full rounded-[0.12rem] h-7"
            style={{ opacity: value }}
          />
        );
      case "borderRadius":
        return (
          <i
            className="ex-radius max-h-18 max-w-full"
            style={{ borderTopLeftRadius: value }}
          />
        );
      case "borderWidth":
        return (
          <i className="ex-stroke w-[90%]" style={{ borderTopWidth: value }} />
        );
      case "sizing":
        return (
          <i
            className="ex-size block bg-current max-w-full rounded-[0.12rem] max-h-18"
            style={{ width: value, height: value }}
          />
        );
      case "dimension":
      case "spacing":
        return (
          <i
            className="ex-space block w-[80%] bg-current max-w-full max-h-full rounded-[0.12rem] h-2.5"
            style={{ width: Math.abs(number) + "px" }}
          />
        );
      case "cubicBezier": {
        const [x, y, x2, y2] = item.value as number[];
        return (
          <svg viewBox="-2 -2 34 34" fill="none">
            <path
              d={`M0 30 C${30 * x} ${30 - 30 * y} ${30 * x2} ${30 - 30 * y2} 30 0`}
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        );
      }
      case "spring":
      case "duration":
        return <Clock3 size={large ? 32 : 18} />;
      case "number":
        return <span>{value}</span>;
      default: {
        const family = item.type === "fontFamilies" ? value : style.fontFamily;
        const fontSize = item.type === "fontSizes" ? value : style.fontSize;
        const fontWeight =
          item.type === "fontWeights" ? value : style.fontWeight;
        return (
          <span
            style={{
              fontFamily:
                family === "Rubik" ? "Rubik, sans-serif" : "var(--font-lato)",
              fontSize: large ? fontSize : undefined,
              fontWeight,
              lineHeight: large ? style.lineHeight : undefined,
            }}
          >
            {large ? "Your trip to Goa" : "Aa"}
          </span>
        );
      }
    }
  };
  return (
    <span
      aria-hidden
      className="ex-preview size-8.5 grid place-items-center flex-none overflow-hidden rounded-site-md text-site-accent bg-site-surface text-[1.15rem] leading-none"
      data-kind={item.type}
      data-large={large}
    >
      {sample()}
    </span>
  );
}

export function ExplorerDetail({
  row,
  exiting,
  brand,
  platform,
  chooseFormat,
  data,
  close,
  mobile,
  graphParams,
}: {
  row: Row;
  exiting: boolean;
  brand: BrandData;
  platform: Format;
  chooseFormat: (value: string) => void;
  data: Catalogue;
  close: () => void;
  mobile: boolean;
  graphParams: string;
}) {
  const panel = useRef<HTMLDialogElement>(null);
  const article = useRef<HTMLElement>(null);
  const { item } = row;
  const copies = copyText(item, platform);
  const params = new URLSearchParams({ brand: brand.id, platform });
  const href = (name: string) =>
    "#token/" + name + (graphParams ? graphParams + "&details=1" : "");
  if (graphParams) {
    new URLSearchParams(graphParams).forEach((value, key) =>
      params.set(key, value),
    );
    params.set("details", "1");
  }
  const link =
    location.href.split("#")[0] + "#token/" + item.path + "?" + params;
  const consumers = data.usedBy.get(item.path) ?? [];
  const references: FlatToken[] = [];
  let next = item.reference;
  while (next) {
    const target = data.byName.get(next)?.item;
    if (!target) break;
    references.push(target);
    next = target.reference;
  }
  useLayoutEffect(() => {
    const element = panel.current;
    if (!element || exiting) return;
    element.showModal();
    return () => element.close();
  }, [mobile, exiting]);
  useLayoutEffect(() => {
    if (!exiting) article.current?.focus({ preventScroll: true });
  }, [item.path, mobile, exiting]);
  const details = (
    <article
      ref={article}
      tabIndex={-1}
      className="ex-details overflow-y-auto overscroll-contain min-w-0 pb-8 ps-(--gap) scroll-pt-16 wrap-anywhere"
      key={item.path}
      aria-labelledby="ex-token-name"
    >
      <div className="ex-detail-bar flex items-center text-site-md font-[540] text-site-secondary min-h-[3.6rem] bg-site-canvas sticky top-0 z-1 justify-end gap-site-2xs">
        <span>
          {tiers[item.set]} · {row.category}
        </span>
        <CopyValue
          value={link}
          label="Copy link to token"
          icon={<Link2 size={17} />}
        />
        <button
          className="ex-close flex items-center size-9 justify-center rounded-site-md"
          aria-label="Close token details"
          onClick={close}
        >
          <X size={19} />
        </button>
      </div>
      <h2 id="ex-token-name">{item.path}</h2>
      <Preview item={item} large />
      <div className="ex-full-value mbs-3.5 mbe-2.5">
        {displayValue(item, true)}
      </div>
      <p>{item.description ?? row.usage}</p>
      {mobile ? (
        <div className="ex-copy-as text-site-lg font-[570] mbs-[1.55rem] mbe-2.5 flex justify-between items-center">
          Copy as
          <GuideSelect
            label="Copy as"
            value={platform}
            onValueChange={chooseFormat}
          >
            {Object.entries(platforms).map(([key, label]) => (
              <SelectItem value={key} key={key}>
                {label}
              </SelectItem>
            ))}
          </GuideSelect>
        </div>
      ) : (
        <h3>
          {platforms[platform]} {platform === "figma" ? "name" : ""}
        </h3>
      )}
      <div className="ex-copy flex items-center rounded-site-md pt-[0.65rem] pr-2.5 pb-[0.65rem] pl-3.5 gap-2.5 bg-site-surface justify-between">
        <code className="whitespace-pre-wrap min-w-0">{copies}</code>
        <CopyValue key={copies} value={copies} />
      </div>
      <h3>Brand values</h3>
      {brands.map((b) => {
        const resolved = resolveToken(row.base, b);
        return (
          <div
            className="ex-brand-value"
            key={b.id}
            data-current={brand.id === b.id}
          >
            <span>{b.name}</span>
            {resolved.type === "color" && (
              <i
                className="size-4 rounded-[0.2rem] flex-none"
                style={{ background: String(resolved.value) }}
              />
            )}
            <span>{displayValue(resolved, true)}</span>
          </div>
        );
      })}
      {references.length > 0 && (
        <>
          <h3>References</h3>
          {references.map((t, i) => (
            <div
              className="ex-reference flex items-center gap-site-xs py-site-sm text-[0.9rem]"
              key={t.path}
            >
              {i > 0 && <ArrowDown size={14} aria-hidden />}
              <a href={href(t.path)}>{t.path}</a>
              <small>{tiers[t.set]}</small>
            </div>
          ))}
        </>
      )}
      {row.parts.length > 0 && (
        <>
          <h3>References</h3>
          {row.parts.map(({ label, target }) => (
            <div
              className="ex-reference flex items-center gap-site-xs py-site-sm text-[0.9rem]"
              key={label}
            >
              <a href={href(target)}>{target}</a>
              <small>{label}</small>
            </div>
          ))}
        </>
      )}
      {consumers.length > 0 && (
        <details className="ex-consumers" open={consumers.length <= 6}>
          <summary>
            Referenced by {consumers.length}{" "}
            {consumers.length === 1 ? "token" : "tokens"}
          </summary>
          {consumers.map((name) => (
            <a href={href(name)} key={name}>
              {name}
              <ArrowUpRight size={14} aria-hidden />
            </a>
          ))}
        </details>
      )}
    </article>
  );
  return mobile ? (
    <dialog
      className="ex-sheet"
      inert={exiting}
      closedby="any"
      ref={panel}
      aria-labelledby="ex-token-name"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      {details}
    </dialog>
  ) : (
    details
  );
}
