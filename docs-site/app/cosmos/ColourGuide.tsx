import { SearchField } from "@/components/ui/input";
import { useId, useRef, useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { TokenPanel } from "./TokenPanel";
import { useShowMore } from "./useShowMore";
import { TabLine } from "./TabLine";
import { SelectItem } from "@/components/ui/select";
import { GuideSelect } from "./GuideSelect";
import type { BrandData, ContrastPair, FlatToken, Platform } from "@/lib/types";
import { Button } from "../../../storybook/src/components/Button/Button";
import { BrandPicker, SectionLinks } from "./FoundationControls";
import { CopyValue } from "./Specimens";
import { colourRoles as groups, roleHeading } from "./roleOrder";
import records from "@/data/cosmos/colours.json";
import { readSlice } from "./tokenSlice";
import "./colours.css";

type ColorGroup = (typeof groups)[number];
export const colourTokens = readSlice(records);
const tokens = new Map(colourTokens.map((token) => [token.path, token]));
const previewSize = 7;
const sections = [
  ["cg-roles", "Roles and contrast"],
  ["cg-brand-example", "Brand example"],
  ["cg-palettes", "Palettes"],
  ["cg-colour-tokens", "Colour tokens"],
];
const guidance: Record<string, string> = {
  text: "Check each text colour against its background. WCAG AA requires 4.5:1 for normal text and 3:1 for large text.",
  canvas:
    "Choose a canvas for the page. Pair canvas with surface and canvas-secondary with surface-secondary.",
  surface:
    "Use a surface behind content in a card, sheet or banner. A button inside the card takes a control token.",
  control:
    "Use a control token for a control or mark, such as a chip or badge. Pair its label with the matching text-on token.",
  border:
    "Use borders to separate rows, outline controls and show keyboard focus.",
  icon: "Use an icon token for symbols, even when the label beside them uses the same shade.",
  other:
    "Use transparent when an element needs a colour token but its background should show through.",
};

function resolve(path: string, brand: BrandData): FlatToken {
  const token = tokens.get(path)!;
  return { ...token, ...brand.tokens[token.set + ":" + path] };
}

export function ColourTokenRow({
  token,
  pair,
  brand,
  label,
  platform,
  children,
}: {
  token: FlatToken;
  pair?: ContrastPair;
  brand: BrandData;
  label: string;
  platform?: Platform;
  children: ReactNode;
}) {
  // A semantic token can be visible in the role browser and the reference at once.
  const id = useId();
  // Keep a native popover target for focus restoration. Only construct
  // its contrast, references and copy controls when this row is inspected.
  const [inspected, inspect] = useState(false);
  return (
    <>
      <button
        type="button"
        className={platform ? "cg-token-row" : "cg-role-row"}
        popoverTarget={id}
        onClick={() => inspect(true)}
        aria-haspopup="dialog"
      >
        {children}
        <ChevronRight size={16} aria-hidden />
      </button>
      <TokenPanel id={id} context={brand.name} token={inspected ? token : null}>
        {inspected && (
          <>
            {pair && (
              <div className="cg-detail-contrast flex items-center gap-site-sm mbs-site-lg">
                <span
                  className="cg-contrast-sample"
                  aria-hidden="true"
                  style={{
                    color: pair.text.value,
                    background: pair.background.value,
                  }}
                >
                  Aa
                </span>
                <div>
                  <strong>{pair.ratio.toFixed(2)}:1</strong>
                  <p>
                    {pair.aa
                      ? "Meets AA for normal and large text"
                      : pair.aaLarge
                        ? "Meets AA for large text only"
                        : "Below AA for both text sizes"}
                  </p>
                </div>
              </div>
            )}
            {(pair
              ? [token, resolve(pair.background.path, brand)]
              : [token]
            ).map((item, index) => (
              <div
                className="cg-role-copy mbs-site-lg pbs-site-md border-bs border-bs-site-border"
                key={item.path}
              >
                <div className="cg-colour-value flex items-center gap-site-sm">
                  <i style={{ background: String(item.value) }} />
                  <span>
                    {pair ? (index === 0 ? "Text" : "Background") : label}
                  </span>
                  <code>{String(item.value)}</code>
                </div>
                {item.reference &&
                  (platform ? (
                    <p>
                      References{" "}
                      <a href={"#token/" + item.reference}>
                        <code>{item.reference}</code>
                      </a>
                    </p>
                  ) : (
                    <code>{item.reference}</code>
                  ))}
                <div className="cg-detail-code flex items-center gap-site-sm mbs-site-xs pt-1.5 pr-1.5 pb-1.5 pl-site-sm bg-site-surface rounded-site-md justify-between">
                  <code>{item.copy[platform ?? "css"]}</code>
                  <CopyValue value={item.copy[platform ?? "css"]} />
                </div>
              </div>
            ))}
          </>
        )}
      </TokenPanel>
    </>
  );
}

function RoleList({ group, brand }: { group: ColorGroup; brand: BrandData }) {
  const [filter, setFilter] = useState("");
  const [expanded, expand] = useState(false);
  const showAll = useShowMore(() => expand(true));
  const text = group.id === "text";
  const query = filter.trim().toLowerCase();
  const rows = group.tokens
    .map(({ path, key }) => ({
      token: resolve(path, brand),
      heading: roleHeading(group.id, key),
      pair: brand.contrastPairs.find((p) => p.text.path === path),
    }))
    .filter(({ token, pair }) =>
      [token.path, token.reference, token.value, pair?.background.path]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  // Never cut the preview between a base colour and its interaction states.
  let initial = previewSize;
  const family = (key: string) => key.replace(/-(hover|pressed)(-.*)?$/, "");
  while (
    initial < rows.length &&
    family(rows[initial].token.key) === family(rows[initial - 1].token.key)
  ) {
    initial++;
  }
  return (
    <div className="cg-role-list" data-pairs={text} data-expanded={expanded}>
      <div className="cg-role-tools">
        <p>{guidance[group.id] ?? group.description}</p>
        {group.tokens.length > previewSize && (
          <SearchField
            aria-label="Filter colour roles"
            placeholder={"Filter " + group.title.toLowerCase() + " tokens"}
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          />
        )}
      </div>
      {rows.length > 0 ? (
        <div
          className="cg-role-columns grid grid-cols-(--columns) items-center gap-site-md py-3.5 px-site-xs border-be border-be-site-border w-full text-start font-[510] text-site-secondary"
          aria-hidden="true"
        >
          <span>Token</span>
          <span>{text ? "Background" : "Primitive"}</span>
          <span>{text ? "Contrast" : "Value"}</span>
          {text && <span>WCAG AA</span>}
        </div>
      ) : (
        <p role="status">No matching roles. Try another name or value.</p>
      )}
      {rows
        .slice(0, expanded ? rows.length : initial)
        .map(({ token, pair, heading }, index) => (
          <div className="cg-role-entry" key={token.path}>
            {expanded && rows[index - 1]?.heading !== heading && (
              <h3 className="cg-role-heading pt-site-xl px-site-xs pb-0.5 text-site-secondary text-site-md font-semibold leading-[1.4] scroll-mbs-site-header">
                {heading}
              </h3>
            )}
            <ColourTokenRow
              token={token}
              pair={pair}
              brand={brand}
              label={group.title}
            >
              <span className="cg-colour-value flex items-center gap-site-sm">
                {pair ? (
                  <span
                    className="cg-contrast-sample"
                    aria-hidden="true"
                    style={{
                      color: pair.text.value,
                      background: pair.background.value,
                    }}
                  >
                    Aa
                  </span>
                ) : (
                  <i style={{ background: String(token.value) }} />
                )}
                <code>{token.path}</code>
              </span>
              <code>
                {pair ? (
                  <>
                    <span className="cg-pair-on hidden">on </span>
                    {pair.background.path}
                  </>
                ) : (
                  token.reference
                )}
              </code>
              {pair ? (
                <>
                  <strong>{pair.ratio.toFixed(2)}:1</strong>
                  <span className="cg-rating">
                    <span className="sr-only">WCAG AA </span>
                    {pair.aa
                      ? "Normal and large"
                      : pair.aaLarge
                        ? "Large only"
                        : "Below AA"}
                  </span>
                </>
              ) : (
                <code>{String(token.value)}</code>
              )}
            </ColourTokenRow>
          </div>
        ))}
      {rows.length > initial && (
        <button className="cg-role-more" onClick={expanded ? () => expand(false) : showAll}>
          {expanded ? "Show fewer" : "Show all " + rows.length + " tokens"}
        </button>
      )}
    </div>
  );
}

export function ColourGuide({
  brand,
  onBrand,
}: {
  brand: BrandData;
  onBrand: (brand: BrandData) => void;
}) {
  const [group, setGroup] = useState(groups[0]);
  const roleTitle = useRef<HTMLHeadingElement>(null);
  function choose(next: ColorGroup) {
    if (group.id === next.id) return;
    // A sticky tab can change a long list to just a few rows.
    const title = roleTitle.current;
    if (title && title.getBoundingClientRect().top < 0)
      title.scrollIntoView({ block: "start", behavior: "instant" });
    setGroup(next);
  }
  const component = resolve("button.bg-primary-default", brand);
  const role = resolve(component.reference!, brand);
  const primitive = resolve(role.reference!, brand);
  return (
    <div className="cg-foundation-guide px-site-gutter @container wrap-anywhere">
      <SectionLinks sections={sections} />
      <section className="cg-roles" aria-labelledby="cg-roles">
        <div className="cg-palette-head flex items-center justify-between gap-site-md flex-wrap mb-3.5">
          <h2 ref={roleTitle} id="cg-roles" tabIndex={-1}>
            Roles and contrast
          </h2>
          <div className="cg-role-pickers">
            <GuideSelect
              label="Colour role"
              value={group.id}
              onValueChange={(id) => choose(groups.find((g) => g.id === id)!)}
            >
              {groups.map((g) => (
                <SelectItem key={g.id} value={g.id}>
                  {g.title}
                </SelectItem>
              ))}
            </GuideSelect>
            <BrandPicker label="Colour brand" brand={brand} onBrand={onBrand} />
          </div>
        </div>
        <div className="cg-role-options" role="group" aria-label="Colour role">
          {groups.map((g) => (
            <button
              key={g.id}
              aria-pressed={group.id === g.id}
              onClick={() => choose(g)}
            >
              {g.title}
            </button>
          ))}
          <TabLine value={group.id} />
        </div>
        <RoleList key={group.id} group={group} brand={brand} />
      </section>
      <section aria-labelledby="cg-brand-example">
        <div className="cg-palette-head flex items-center justify-between gap-site-md flex-wrap mb-3.5">
          <div>
            <h2 id="cg-brand-example" tabIndex={-1}>
              Brand example
            </h2>
            <p>
              A primary button uses the brand fill. Switch brands to see how the
              same role points to a different shade in the palette.
            </p>
          </div>
          <BrandPicker label="Example brand" brand={brand} onBrand={onBrand} />
        </div>
        <div className="cg-colour-example grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] gap-[4cqi] mbs-8">
          <div
            className="cg-colour-sample grid place-items-center bg-site-surface min-h-40 rounded-site-md"
            data-brand={brand.id}
            inert
          >
            <Button size="large" label="Search flights" />
          </div>
          <dl aria-live="polite">
            <div>
              <dt>Component</dt>
              <dd>
                <code>{component.path}</code>
              </dd>
            </div>
            <div>
              <dt>Semantic role</dt>
              <dd>
                <code>{role.path}</code>
              </dd>
            </div>
            <div>
              <dt>Primitive</dt>
              <dd>
                <code>{primitive.path}</code>
                <div className="cg-colour-value flex items-center gap-site-sm">
                  <i style={{ background: String(primitive.value) }} />
                  <code>{String(primitive.value)}</code>
                  <CopyValue
                    value={String(primitive.value)}
                    key={primitive.path}
                  />
                </div>
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}
