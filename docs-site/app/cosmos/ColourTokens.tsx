import { memo, useState, type ReactNode } from "react";
import { TokenGroup, useTokenToolbar } from "./TokenGroup";
import { TabLine } from "./TabLine";
import type { BrandData, FlatToken, Platform } from "@/lib/types";
import { palettes, expressive } from "@/data/cosmos/colourGroups.json";
import { ColourTokenRow, colourTokens } from "./ColourGuide";
import { colourRoles } from "./roleOrder";
import { directory } from "./directory";

const components = new Map<string, FlatToken[]>();
for (const token of colourTokens) {
  if (token.type !== "color" || token.set !== "component") continue;
  const key = token.path.startsWith("input.country-")
    ? "phone-input"
    : token.path.split(".")[0];
  const name = directory[key]?.title ?? key;
  if (!components.has(name)) components.set(name, []);
  components.get(name)!.push(token);
}

// Keep the reference in the same order as the role browser. Paths identify
// the visible, brand-resolved values supplied by the shared token search.
const tiers = [
  {
    name: "Primitive",
    groups: palettes.map(({ name, steps }) => ({
      title: name[0].toUpperCase() + name.slice(1),
      tokens: steps,
    })),
  },
  {
    name: "Semantic",
    groups: [
      ...colourRoles,
      {
        title: "Expressive",
        tokens: expressive,
      },
    ],
  },
  {
    name: "Component",
    groups: [...components]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([title, tokens]) => ({ title, tokens })),
  },
];

const TokenRow = memo(function TokenRow({
  token,
  tier,
  brand,
  platform,
}: {
  token: FlatToken;
  tier: string;
  brand: BrandData;
  platform: Platform;
}) {
  return (
    <ColourTokenRow
      label={tier}
      token={token}
      brand={brand}
      platform={platform}
    >
      <i style={{ background: String(token.value) }} />
      <code>{token.path}</code>
      <span>{String(token.value)}</span>
    </ColourTokenRow>
  );
});

export function ColourTokens({
  tokens,
  filter,
  controls,
  brand,
  platform,
}: {
  tokens: FlatToken[];
  filter: string;
  controls: ReactNode;
  brand: BrandData;
  platform: Platform;
}) {
  const [active, setActive] = useState(0);
  const { reference, toolbar } = useTokenToolbar(filter, active);
  const visible = new Map(tokens.map((token) => [token.path, token]));
  const results = tiers.map(({ name, groups }) => {
    const matches = groups
      .map(({ title, tokens }) => ({
        title,
        tokens: tokens
          .map(({ path }) => visible.get(path))
          .filter((t): t is FlatToken => !!t),
      }))
      .filter((group) => group.tokens.length);
    return {
      name,
      groups: matches,
      count: matches.reduce((sum, group) => sum + group.tokens.length, 0),
    };
  });

  return (
    <div className="cg-token-tiers scroll-mbs-site-header" ref={reference}>
      <div
        className="cg-tier-bar sticky top-(--cg-header) z-1 bg-site-canvas border-be border-be-site-border"
        ref={toolbar}
      >
        <div
          className="cg-tier-tabs flex items-center gap-site-sm flex-wrap gap-y-site-2xs gap-x-site-xl border-be border-be-site-border"
          role="tablist"
          aria-label="Colour token tier"
        >
          {results.map(({ name, count }, index) => (
            <button
              key={name}
              role="tab"
              id={"tier-" + name}
              aria-controls={"tokens-" + name}
              aria-selected={active === index}
              tabIndex={active === index ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={(event) => {
                const next = (
                  {
                    ArrowLeft: (index + results.length - 1) % results.length,
                    ArrowRight: (index + 1) % results.length,
                    Home: 0,
                    End: results.length - 1,
                  } as Record<string, number>
                )[event.key];
                if (next === undefined) return;
                event.preventDefault();
                setActive(next);
                document
                  .getElementById("tier-" + results[next].name)
                  ?.focus({ preventScroll: true });
              }}
            >
              {name}
              <span className="cg-token-count text-site-secondary font-site-mono text-site-sm font-normal leading-[1.5] tabular-nums">
                {count}
                <span className="sr-only">
                  {" "}
                  {count === 1 ? "token" : "tokens"}
                </span>
              </span>
            </button>
          ))}
          <TabLine value={active} />
        </div>
        {controls}
      </div>
      {results.map((tier, index) => (
        <div
          key={tier.name}
          role="tabpanel"
          id={"tokens-" + tier.name}
          aria-labelledby={"tier-" + tier.name}
          hidden={index !== active}
        >
          {index === active &&
            (tier.count ? (
              tier.groups.map((group) => (
                <TokenGroup
                  key={group.title}
                  {...group}
                  strip={tier.name === "Primitive"}
                  filter={filter}
                  renderToken={(token) => (
                    <TokenRow
                      key={token.path}
                      token={token}
                      tier={tier.name}
                      brand={brand}
                      platform={platform}
                    />
                  )}
                />
              ))
            ) : (
              <p role="status">
                {tokens.length
                  ? "No matches in " +
                    tier.name +
                    ". Try " +
                    results
                      .filter((t) => t.count)
                      .map((t) => t.name)
                      .join(" or ") +
                    "."
                  : "No tokens match. Try a shorter name or colour value."}
              </p>
            ))}
        </div>
      ))}
    </div>
  );
}
