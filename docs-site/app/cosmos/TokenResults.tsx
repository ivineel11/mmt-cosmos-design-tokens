import { memo, useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { BrandData, FlatToken } from "@/lib/types";
import { componentRole, componentRoles } from "./componentRoles";
import { TokenTabs } from "./TokenTabs";
import { useTokenToolbar } from "./TokenGroup";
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
  const { content, controls, filter, limit, more } = useTokenFilter(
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
  const [active, setActive] = useState(0);
  const { reference, toolbar } = useTokenToolbar(filter, active);
  // Keep all roles available when a search has no hits in the current tab.
  const roles = useMemo(() => {
    if (!example) return [];
    const present = new Set(tokens.map(componentRole));
    return componentRoles.filter((name) => present.has(name));
  }, [example, tokens]);
  const matches = new Map<string, FlatToken[]>();
  if (example) {
    for (const t of content) {
      const role = componentRole(t);
      if (!matches.has(role)) matches.set(role, []);
      matches.get(role)!.push(t);
    }
  }
  const results = [
    { name: "All", count: content.length },
    ...roles.map((name) => ({ name, count: matches.get(name)?.length ?? 0 })),
  ];
  const rows =
    active === 0 ? content : (matches.get(results[active].name) ?? []);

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
  const list = (
    <>
      {!rows.length && (
        <p role="status" className="py-site-md text-site-secondary">
          {content.length
            ? "No matches in " +
              results[active].name +
              ". Select All to see matching tokens."
            : "No tokens match. Try a shorter name or colour value."}
        </p>
      )}
      {rows.slice(0, limit).map(renderToken)}
      {limit < rows.length && (
        <button className="cg-more" onClick={showMore}>
          Show more ({rows.length - limit} left)
        </button>
      )}
    </>
  );
  if (!example)
    return (
      <>
        {controls}
        {list}
      </>
    );
  return (
    <div className="cg-component-tokens scroll-mbs-site-header" ref={reference}>
      <div
        className="sticky top-(--cg-header) z-1 bg-site-canvas"
        ref={toolbar}
      >
        <div className="overflow-x-auto">
          <TokenTabs
            label="Component token role"
            prefix="role"
            className="cg-token-role-tabs relative flex w-max gap-site-lg pe-site-md"
            results={results}
            active={active}
            setActive={(index) => {
              setActive(index);
              more(35);
            }}
          />
        </div>
        {controls}
      </div>
      {results.map(({ name }, index) => (
        <div
          key={name}
          role="tabpanel"
          id={"role-panel-" + index}
          aria-labelledby={"role-" + index}
          hidden={index !== active}
        >
          {index === active && list}
        </div>
      ))}
    </div>
  );
});
