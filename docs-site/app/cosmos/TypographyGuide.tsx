import { useId, useMemo, useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { SelectItem } from "@/components/ui/select";
import {
  PLATFORMS,
  type BrandData,
  type FlatToken,
  type Platform,
  type TypeVariant,
} from "@/lib/types";
import typeGroups from "@/data/cosmos/typeGroups.json";
import typography from "@/data/cosmos/typography.json";
import { readSlice } from "./tokenSlice";
import { useTokenFilter, type PlatformProps } from "./useTokenFilter";
import { BrandPicker, SectionLinks, brands } from "./FoundationControls";
import { GuideSelect } from "./GuideSelect";
import { scrollToSection } from "./coverHelpers";
import { CopyValue } from "./Specimens";
import { TokenGroup, useTokenToolbar } from "./TokenGroup";
import { TokenPanel } from "./TokenPanel";
import { TabLine } from "./TabLine";
// Shared foundation rows, panels, and controls.
import "./colours.css";
import "./typography.css";

const sections = [
  ["cg-text-styles", "Text styles"],
  ["cg-type-scale", "Type scale"],
  ["cg-type-usage", "Usage guidelines"],
  ["cg-typefaces", "Typefaces & weights"],
  ["cg-type-tokens", "Typography tokens"],
];

const roles = [
  {
    id: "headline",
    example: "Account settings",
    variant: "large.heavy",
    usage: "Page and screen headings in Heavy",
  },
  {
    id: "title",
    example: "Personal information",
    variant: "medium.bold",
    usage: "Headings in cards, sheets and dialogs",
  },
  {
    id: "body",
    example: "Manage your account details.",
    variant: "medium.regular",
    usage: "Short messages and details inside components",
  },
  {
    id: "paragraph",
    example:
      "Your profile stores the details you use most often. You can review and update them at any time.",
    variant: "medium.regular",
    usage: "Descriptions, reviews and policies people read in full",
  },
  {
    id: "label",
    example: "Save changes",
    variant: "medium.bold",
    usage: "Buttons, tabs, chips and other controls",
  },
].map((role) => ({
  ...role,
  ...typeGroups.find((group) => group.id === role.id)!,
}));

type Role = (typeof roles)[number];
type Metrics = TypeVariant["value"];
type Specimen = (path: string) => Metrics;
const capitalise = (text: string) => text[0].toUpperCase() + text.slice(1);
function face(family: string) {
  return family === "Lato" ? "var(--font-lato)" : family + ", sans-serif";
}
function specimenStyle(metrics: Metrics) {
  return { ...metrics, fontFamily: face(metrics.fontFamily) };
}

function Toggle({
  children,
  checked,
  onChange,
}: {
  children: ReactNode;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="cg-type-toggle inline-flex gap-2.5 items-center min-h-11 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {children}
    </label>
  );
}

function TextStyles({
  specimen,
  choose,
  brand,
  onBrand,
}: {
  specimen: Specimen;
  choose: (role: Role) => void;
  brand: BrandData;
  onBrand: (brand: BrandData) => void;
}) {
  return (
    <section aria-labelledby="cg-text-styles">
      <div className="cg-palette-head flex items-center justify-between gap-site-md flex-wrap mb-3.5">
        <div>
          <h2 id="cg-text-styles" tabIndex={-1}>
            Text styles
          </h2>
          <p>Choose a role to compare its sizes and weights.</p>
        </div>
        <BrandPicker label="Typography brand" brand={brand} onBrand={onBrand} />
      </div>
      <div className="cg-type-roles">
        <div
          className="cg-role-columns grid grid-cols-(--columns) items-center gap-site-md py-3.5 px-site-xs border-be border-be-site-border w-full text-start font-[510] text-site-secondary"
          aria-hidden
        >
          <span>Role</span>
          <span>Example</span>
          <span>When to use</span>
        </div>
        {roles.map((role) => (
          <button
            key={role.id}
            className="cg-role-row"
            onClick={() => {
              choose(role);
              scrollToSection("cg-type-scale");
            }}
          >
            <strong>{role.title}</strong>
            <span style={specimenStyle(specimen(role.id + "." + role.variant))}>
              {role.example}
            </span>
            <span className="cg-type-note text-site-secondary leading-[1.5]">
              {role.usage}
            </span>
            <ChevronRight size={16} aria-hidden />
          </button>
        ))}
      </div>
    </section>
  );
}

type Inspect = (path: string, sample?: string) => void;
function TypeScale({
  role,
  choose,
  specimen,
  inspect,
  panelId,
}: {
  role: Role;
  choose: (role: Role) => void;
  specimen: Specimen;
  inspect: Inspect;
  panelId: string;
}) {
  const [preview, edit] = useState("");
  const [weight, setWeight] = useState("");
  const [guides, showGuides] = useState(false);
  const weights = role.sizes[0].variants.map((v) => v.weightKey);
  const active = weights.includes(weight) ? weight : role.variant.split(".")[1];
  const sample = preview.trim() || role.example;
  return (
    <section
      className="cg-type-scale"
      aria-labelledby="cg-type-scale"
      data-role={role.id}
    >
      <div className="cg-palette-head flex items-center justify-between gap-site-md flex-wrap mb-3.5">
        <h2 id="cg-type-scale" tabIndex={-1}>
          Type scale
        </h2>
        <div className="cg-role-pickers">
          <GuideSelect
            label="Text role"
            value={role.id}
            onValueChange={(id) => choose(roles.find((r) => r.id === id)!)}
          >
            {roles.map((r) => (
              <SelectItem key={r.id} value={r.id}>
                {r.title}
              </SelectItem>
            ))}
          </GuideSelect>
          <GuideSelect
            label="Style weight"
            value={active}
            onValueChange={setWeight}
          >
            {weights.map((w) => (
              <SelectItem key={w} value={w}>
                {capitalise(w)}
              </SelectItem>
            ))}
          </GuideSelect>
        </div>
      </div>
      <div className="cg-role-options" role="group" aria-label="Text role">
        {roles.map((r) => (
          <button
            key={r.id}
            aria-pressed={r.id === role.id}
            onClick={() => choose(r)}
          >
            {r.title}
          </button>
        ))}
        <TabLine value={role.id} />
      </div>
      <div className="cg-role-tools">
        <input
          aria-label="Preview text"
          placeholder="Type to preview all three sizes"
          maxLength={120}
          value={preview}
          onChange={(e) => edit(e.target.value)}
        />
        <Toggle checked={guides} onChange={showGuides}>
          Show guides
        </Toggle>
      </div>
      <div
        className="cg-role-columns grid grid-cols-(--columns) items-center gap-site-md py-3.5 px-site-xs border-be border-be-site-border w-full text-start font-[510] text-site-secondary"
        aria-hidden
      >
        <span>Preview</span>
        <span>Size</span>
        <span>Line height</span>
        <span>Weight</span>
      </div>
      {role.sizes.map((size) => {
        const path = size.variants.find((v) => v.weightKey === active)!.path;
        const metrics = specimen(path);
        return (
          <button
            className="cg-role-row"
            key={size.size}
            aria-haspopup="dialog"
            popoverTarget={panelId}
            popoverTargetAction="show"
            onClick={() => inspect(path, sample)}
          >
            <span className="cg-size-sample grid gap-2.5 min-w-0 py-site-xs normal-nums">
              <span className="cg-type-note text-site-secondary leading-[1.5]">
                {role.title} {capitalise(size.size)}
              </span>
              <span
                className="cg-guided-text overflow-clip wrap-anywhere"
                data-guides={guides}
                style={specimenStyle(metrics)}
              >
                {guides && <span aria-hidden className="cg-baseline" />}
                {sample}
              </span>
            </span>
            <span>
              <span className="cg-metric-label hidden">Size </span>
              {metrics.fontSize}
            </span>
            <span>
              <span className="cg-metric-label hidden">Line height </span>
              {metrics.lineHeight}
            </span>
            <span>
              <span className="cg-metric-label hidden">Weight </span>
              {metrics.fontWeight}
            </span>
            <ChevronRight size={16} aria-hidden />
          </button>
        );
      })}
      {guides && (
        <p className="cg-guide-key text-site-secondary leading-[1.5] text-site-md mt-site-md">
          Solid lines mark the baselines. The shaded bands show the line height.
        </p>
      )}
    </section>
  );
}

const description =
  "Choose how you receive updates about your account. You can change these preferences whenever you like.";
const hierarchy = [
  "Notifications",
  "Email updates",
  "Get a weekly summary of your activity.",
];
type Comparison = {
  title: string;
  tip: string;
  samples: { label: string; lines: [string, string][]; weight?: string }[];
};
const comparisons: Comparison[] = [
  {
    title: "Headline or title",
    tip: "Use a headline for the page and a title for a section within it.",
    samples: [
      {
        label: "Page heading",
        lines: [["headline.medium.heavy", "Account settings"]],
      },
      {
        label: "Card heading",
        lines: [["title.medium.bold", "Notifications"]],
      },
    ],
  },
  {
    title: "Body or paragraph",
    tip: "Use body inside a component, even when the text wraps. Give longer reading passages more space between lines.",
    samples: [
      { label: "Body", lines: [["body.medium.regular", description]] },
      {
        label: "Paragraph",
        lines: [["paragraph.medium.regular", description]],
      },
    ],
  },
  {
    title: "Body or label",
    tip: "Use body to explain what happens and a label to name the action.",
    samples: [
      {
        label: "Supporting text",
        lines: [["body.medium.regular", "Changes apply to all your devices."]],
      },
      {
        label: "Button label",
        lines: [["label.medium.bold", "Save changes"]],
        weight: "weight.button-label",
      },
    ],
  },
  {
    title: "Choosing a weight",
    tip: "Use regular for everyday text, bold for emphasis and heavy for promotions.",
    samples: ["regular", "bold", "heavy"].map((w) => ({
      label: capitalise(w),
      lines: [["title.medium." + w, "Member benefits"]],
    })),
  },
  {
    title: "Visual hierarchy",
    tip: "Give the main heading the most emphasis. Use a smaller title and regular body text to make the details easy to scan.",
    samples: [
      {
        label: "Uniform styling",
        lines: hierarchy.map((text) => ["body.medium.regular", text]),
      },
      {
        label: "With hierarchy",
        lines: [
          ["headline.small.heavy", hierarchy[0]],
          ["title.medium.bold", hierarchy[1]],
          ["body.medium.regular", hierarchy[2]],
        ],
      },
    ],
  },
];

function Usage({
  specimen,
  weightOf,
}: {
  specimen: Specimen;
  weightOf: (path: string) => number;
}) {
  const [measure, show] = useState(false);
  return (
    <section aria-labelledby="cg-type-usage">
      <div className="cg-palette-head flex items-center justify-between gap-site-md flex-wrap mb-3.5">
        <h2 tabIndex={-1} id="cg-type-usage">
          Usage guidelines
        </h2>
        <Toggle checked={measure} onChange={show}>
          Show measurements
        </Toggle>
      </div>
      {measure && (
        <p className="cg-type-note text-site-secondary leading-[1.5]">
          Measurements show font size / line height · weight.
        </p>
      )}
      {comparisons.map(({ title, tip, samples }) => (
        <div
          className="cg-type-comparison grid grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] gap-[4cqi] items-start py-8"
          key={title}
        >
          <div>
            <h3 className="text-[1.1875rem] font-[580] leading-[1.3] mb-site-xs">
              {title}
            </h3>
            <p className="cg-type-note text-site-secondary leading-[1.5]">
              {tip}
            </p>
          </div>
          <div className="cg-compare-samples grid gap-site-md">
            {samples.map(({ label, lines, weight }) => (
              <div key={label}>
                <div className="cg-type-note text-site-secondary leading-[1.5]">
                  {label}
                </div>
                {lines.map(([path, text]) => {
                  const metrics = weight
                    ? { ...specimen(path), fontWeight: weightOf(weight) }
                    : specimen(path);
                  return (
                    <div key={text}>
                      <p style={specimenStyle(metrics)}>{text}</p>
                      {measure && (
                        <code className="cg-measure block text-(--type-accent) mt-1.5">
                          {metrics.fontSize} / {metrics.lineHeight} ·{" "}
                          {metrics.fontWeight}
                        </code>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function Typefaces({
  specimen,
  brand,
  onBrand,
}: {
  specimen: Specimen;
  brand: BrandData;
  onBrand: (brand: BrandData) => void;
}) {
  const [weight, setWeight] = useState("regular");
  const [text, edit] = useState("");
  const metric = (w: string) => specimen("title.large." + w);
  const { fontFamily, fontWeight } = metric(weight);
  const family = face(fontFamily);
  return (
    <section aria-labelledby="cg-typefaces">
      <div className="cg-palette-head flex items-center justify-between gap-site-md flex-wrap mb-3.5">
        <div>
          <h2 id="cg-typefaces" tabIndex={-1}>
            Typefaces &amp; weights
          </h2>
          <p>
            MakeMyTrip and myBiz use Lato. Goibibo uses Rubik. All three share
            the same sizes and line heights.
          </p>
        </div>
        <BrandPicker label="Typeface brand" brand={brand} onBrand={onBrand} />
      </div>
      <div
        className="cg-face-specimen mt-8 p-[clamp(1.25rem,4cqi,4rem)] bg-site-surface rounded-site-md grid grid-cols-[2fr_3fr] gap-[3cqi] items-center text-[clamp(1rem,2.25cqi,2rem)] leading-[1.65]"
        style={{ fontFamily: family, fontWeight }}
      >
        <span>{fontFamily}</span>
        <div>
          <p>ABCDEFGHIJKLMNOPQRSTUVWXYZ</p>
          <p>abcdefghijklmnopqrstuvwxyz</p>
          <p>0123456789 &amp; @ # % ₹ $ € ? !</p>
        </div>
      </div>
      <div className="cg-role-tools">
        <input
          aria-label="Typeface preview text"
          maxLength={96}
          value={text}
          placeholder="Try your own text"
          onChange={(e) => edit(e.target.value)}
        />
        <div
          role="group"
          className="cg-face-weights flex items-stretch gap-site-xl"
          aria-label="Typeface weight"
        >
          {["regular", "bold", "heavy"].map((w) => (
            <button
              key={w}
              aria-pressed={w === weight}
              onClick={() => setWeight(w)}
              style={{ fontFamily: family, fontWeight: metric(w).fontWeight }}
            >
              {capitalise(w)} {metric(w).fontWeight}
            </button>
          ))}
        </div>
      </div>
      <p
        className="cg-face-preview text-[clamp(1.5rem,3.4cqi,3rem)] leading-[1.3]"
        style={{ fontFamily: family, fontWeight }}
      >
        {text.trim() || "The quick brown fox jumps over the lazy dog."}
      </p>
    </section>
  );
}

const groups = [
  ["typography", "Text styles"],
  ["fontFamilies", "Font families"],
  ["fontWeights", "Font weights"],
  ["fontSizes", "Font sizes"],
  ["lineHeights", "Line heights"],
];

const typeTokens = readSlice(typography);
export default function TypographyChapter(props: PlatformProps) {
  const [brand, setBrand] = useState(brands[0]);
  const { resolved, content, filter, controls } = useTokenFilter(
    typeTokens,
    brand,
    props,
  );
  return (
    <TypographyGuide
      brand={brand}
      onBrand={setBrand}
      tokens={resolved}
      results={content}
      filter={filter}
      controls={controls}
      {...props}
    />
  );
}

type GuideProps = {
  brand: BrandData;
  onBrand: (brand: BrandData) => void;
  tokens: FlatToken[];
  results: FlatToken[];
  filter: string;
  controls: ReactNode;
  platform: Platform;
  onPlatform: (platform: Platform) => void;
};

export function TypographyGuide({
  brand,
  onBrand,
  tokens,
  results,
  filter,
  controls,
  platform,
  onPlatform,
}: GuideProps) {
  const [role, choose] = useState(roles[0]);
  const [selection, select] = useState<{ path: string; sample?: string }>();
  const panelId = useId();
  const { reference, toolbar } = useTokenToolbar(filter);
  const byPath = useMemo(
    () => new Map(tokens.map((t) => [t.path, t])),
    [tokens],
  );
  const specimen: Specimen = (path) => byPath.get(path)!.value as Metrics;
  const inspect: Inspect = (path, sample) => select({ path, sample });
  const token = selection ? byPath.get(selection.path) : null;
  const metrics = token?.type === "typography" ? specimen(token.path) : null;
  const sample =
    selection?.sample ??
    roles.find((r) => r.id === token?.path.split(".")[0])?.example;
  return (
    <>
      <div className="cg-foundation-guide px-site-gutter cg-typography-guide @container wrap-anywhere">
        <SectionLinks sections={sections} />
        <TextStyles
          brand={brand}
          onBrand={onBrand}
          specimen={specimen}
          choose={choose}
        />
        <TypeScale
          role={role}
          choose={choose}
          specimen={specimen}
          panelId={panelId}
          inspect={inspect}
        />
        <Usage
          specimen={specimen}
          weightOf={(path) => Number(byPath.get(path)!.value)}
        />
        <Typefaces specimen={specimen} brand={brand} onBrand={onBrand} />
      </div>
      <div className="cg-data cg-type-reference @container border-b border-b-site-border px-12 py-8 site-mobile:p-site-xl">
        <div className="cg-reference mt-0 mx-0 mb-8">
          <h2 id="cg-type-tokens" tabIndex={-1}>
            Typography tokens
          </h2>
          <p>
            Find a {brand.name} text style or one of its properties and copy it
            for your platform.
          </p>
        </div>
        <div className="cg-token-tiers scroll-mbs-site-header" ref={reference}>
          <div
            className="cg-tier-bar sticky top-(--cg-header) z-1 bg-site-canvas border-be border-be-site-border"
            ref={toolbar}
          >
            {controls}
          </div>
          {groups.map(([type, title]) => {
            const items = results.filter((t) => t.type === type);
            return (
              items.length > 0 && (
                <TokenGroup
                  key={type}
                  title={title}
                  tokens={items}
                  filter={filter}
                  renderToken={(t) => (
                    <button
                      className="cg-token-row"
                      key={t.path}
                      aria-haspopup="dialog"
                      popoverTarget={panelId}
                      popoverTargetAction="show"
                      onClick={() => inspect(t.path)}
                    >
                      <code>{t.path}</code>
                      {t.type === "typography" ? (
                        <span style={specimenStyle(specimen(t.path))}>Aa</span>
                      ) : (
                        <span>{String(t.value)}</span>
                      )}
                      <ChevronRight size={16} aria-hidden />
                    </button>
                  )}
                />
              )
            );
          })}
          {!results.length && (
            <p role="status">No matching tokens. Try a role, size or weight.</p>
          )}
        </div>
        <TokenPanel id={panelId} context={brand.name} token={token ?? null}>
          {token && (
            <>
              <div className="cg-role-copy mbs-site-lg pbs-site-md border-bs border-bs-site-border">
                {metrics ? (
                  <>
                    <div style={specimenStyle(metrics)}>{sample}</div>
                    <dl className="cg-type-metrics grid grid-cols-[1fr_1fr] gap-site-sm mt-site-lg">
                      <div>
                        <dt>Typeface</dt>
                        <dd>{metrics.fontFamily}</dd>
                      </div>
                      <div>
                        <dt>Size</dt>
                        <dd>{metrics.fontSize}</dd>
                      </div>
                      <div>
                        <dt>Line height</dt>
                        <dd>{metrics.lineHeight}</dd>
                      </div>
                      <div>
                        <dt>Weight</dt>
                        <dd>{metrics.fontWeight}</dd>
                      </div>
                    </dl>
                  </>
                ) : (
                  <code>{String(token.value)}</code>
                )}
                {token.reference && (
                  <p>
                    References{" "}
                    <a
                      className="font-site-mono text-site-sm"
                      href={"#token/" + token.reference}
                    >
                      {token.reference}
                    </a>
                  </p>
                )}
              </div>
              <div
                className="cg-tier-tabs flex items-center gap-site-sm flex-wrap gap-y-site-2xs gap-x-site-xl border-be border-be-site-border"
                role="group"
                aria-label="Copy format"
              >
                {PLATFORMS.map(({ id, label }) => (
                  <button
                    key={id}
                    aria-pressed={id === platform}
                    onClick={() => onPlatform(id)}
                  >
                    {label}
                  </button>
                ))}
                <TabLine value={platform} />
              </div>
              <div className="cg-detail-code flex items-center gap-site-sm mbs-site-xs pt-1.5 pr-1.5 pb-1.5 pl-site-sm bg-site-surface rounded-site-md justify-between">
                <code>{token.copy[platform]}</code>
                <CopyValue key={platform} value={token.copy[platform]} />
              </div>
            </>
          )}
        </TokenPanel>
      </div>
    </>
  );
}
