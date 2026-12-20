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
        return <i className="ex-swatch" style={{ backgroundColor: value }} />;
      case "boxShadow":
        return (
          <i className="ex-shadow" style={{ boxShadow: shadowValue(item) }} />
        );
      case "opacity":
        return <i className="ex-opacity" style={{ opacity: value }} />;
      case "borderRadius":
        return (
          <i className="ex-radius" style={{ borderTopLeftRadius: value }} />
        );
      case "borderWidth":
        return <i className="ex-stroke" style={{ borderTopWidth: value }} />;
      case "sizing":
        return (
          <i className="ex-size" style={{ width: value, height: value }} />
        );
      case "dimension":
      case "spacing":
        return (
          <i className="ex-space" style={{ width: Math.abs(number) + "px" }} />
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
      className="ex-preview"
      data-kind={item.type}
      data-large={large}
    >
      {sample()}
    </span>
  );
}

export function ExplorerDetail({
  row,
  brand,
  platform,
  chooseFormat,
  data,
  close,
  mobile,
  graphParams,
}: {
  row: Row;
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
    if (!element) return;
    element.showModal();
    return () => element.close();
  }, [mobile]);
  useLayoutEffect(() => {
    article.current?.focus({ preventScroll: true });
  }, [item.path, mobile]);
  const details = (
    <article
      ref={article}
      tabIndex={-1}
      className="ex-details"
      key={item.path}
      aria-labelledby="ex-token-name"
    >
      <div className="ex-detail-bar">
        <span>
          {tiers[item.set]} · {row.category}
        </span>
        <CopyValue
          value={link}
          label="Copy link to token"
          icon={<Link2 size={17} />}
        />
        <button
          className="ex-close"
          aria-label="Close token details"
          onClick={close}
        >
          <X size={19} />
        </button>
      </div>
      <h2 id="ex-token-name">{item.path}</h2>
      <Preview item={item} large />
      <div className="ex-full-value">{displayValue(item, true)}</div>
      <p>{item.description ?? row.usage}</p>
      {mobile ? (
        <label className="ex-copy-as">
          Copy as
          <select
            value={platform}
            onChange={(e) => chooseFormat(e.target.value)}
          >
            {Object.entries(platforms).map(([key, label]) => (
              <option value={key} key={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <h3>
          {platforms[platform]} {platform === "figma" ? "name" : ""}
        </h3>
      )}
      <div className="ex-copy">
        <code>{copies}</code>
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
              <i style={{ background: String(resolved.value) }} />
            )}
            <span>{displayValue(resolved, true)}</span>
          </div>
        );
      })}
      {references.length > 0 && (
        <>
          <h3>References</h3>
          {references.map((t, i) => (
            <div className="ex-reference" key={t.path}>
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
            <div className="ex-reference" key={label}>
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
