import { memo, useMemo } from "react";
import { ChevronDown } from "lucide-react";
import type { BrandData, FlatToken } from "@/lib/types";
import { all } from "./catalog";
import { directory } from "./directory";
import { brands } from "./FoundationControls";
import { format } from "./matchToken";
import { CopyValue } from "./Specimens";
import { useShowMore } from "./useShowMore";
import { useTokenFilter, type PlatformProps } from "./useTokenFilter";

export default memo(function TokenResults({
  topic,
  focused,
  prefixes,
  componentBrand,
  platform,
  onPlatform,
}: PlatformProps & {
  topic: string;
  focused: string;
  prefixes?: string;
  componentBrand?: BrandData;
}) {
  const brand = brands.find((b) => b.name === topic);
  const example = directory[topic];
  const family = example?.family ?? topic;
  const specific =
    topic === "chip-vertical"
      ? "chip.vertical-"
      : topic === "phone-input"
        ? "input.country-"
        : "";
  const tokens = useMemo(
    () =>
      all.filter((t) => {
        if (brand) return t.set === "semantic" && t.path.includes("brand");
        if (prefixes) return prefixes.split(" ").includes(t.path.split(".")[0]);
        if (example) {
          if (topic === "phone-input" && t.path === "input.prefix-default")
            return false;
          if (topic === "chip" && t.path.startsWith("chip.vertical-"))
            return false;
          // The vertical layout reuses Chip colours and focus, with its own
          // sizing and no remove action or large variant.
          if (
            topic === "chip-vertical" &&
            (/^chip\.(remove-|min-height-|padding-y-|gap-|icon-size-|image-size-|radius-md|focus-ring-radius-md)/.test(
              t.path,
            ) ||
              t.path.endsWith("-lg"))
          )
            return false;
          if (topic === "input" && t.path.startsWith("input.country-"))
            return false;
          return t.set === "component" && t.path.startsWith(family + ".");
        }
        return (
          topic === "Tokens" || topic === "TokenExplorer" || t.set === topic
        );
      }),
    [topic, brand, example, family, prefixes],
  );
  const { content, controls, limit, more } = useTokenFilter(
    tokens,
    componentBrand ?? brand,
    { platform, onPlatform },
    focused ? { path: focused, topic } : undefined,
  );
  const showMore = useShowMore(() => more(limit + 50));
  if (specific)
    content.sort(
      (a, b) =>
        Number(b.path.startsWith(specific)) -
        Number(a.path.startsWith(specific)),
    );
  function renderToken(t: FlatToken) {
    return (
      <details key={t.path} open={focused ? true : undefined}>
        <summary>
          {t.type === "color" && <i style={{ background: format(t.value) }} />}
          <code>{t.path}</code>
          <span>
            {t.type === "typography" ? (
              <b
                style={{
                  fontFamily: "var(--font-lato)",
                  fontWeight: (t.value as { fontWeight: number }).fontWeight,
                }}
              >
                Aa
              </b>
            ) : (
              format(t.value)
            )}
          </span>
          <ChevronDown size={15} />
        </summary>
        <article>
          {t.description && <p>{t.description}</p>}
          {t.type === "typography" && (
            <p
              style={{
                ...(t.value as React.CSSProperties),
                fontFamily: "var(--font-lato)",
              }}
            >
              Your trip to Goa
            </p>
          )}
          {t.reference && (
            <p>
              References{" "}
              <a
                className="font-site-mono text-site-sm"
                href={
                  "#token/" +
                  t.reference +
                  (componentBrand && componentBrand !== brands[0]
                    ? "?brand=" + componentBrand.id
                    : "")
                }
              >
                {t.reference}
              </a>
            </p>
          )}
          <div className="cg-row flex items-center justify-between gap-site-md">
            <code>{t.copy[platform]}</code>
            <CopyValue value={t.copy[platform]} />
          </div>
        </article>
      </details>
    );
  }
  return (
    <>
      {controls}
      {!content.length && (
        <p>No tokens match. Try a shorter name or colour value.</p>
      )}
      {content.slice(0, limit).map(renderToken)}
      {limit < content.length && (
        <button className="cg-more" onClick={showMore}>
          Show more ({content.length - limit} left)
        </button>
      )}
    </>
  );
});
