import { RubikFont } from "@/components/RubikFont";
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
import { useTokenFilter, type PlatformProps } from "./useTokenFilter";
import { BrandPicker, SectionLinks, brands } from "./FoundationControls";
import { GuideSelect } from "./GuideSelect";
import { scrollToSection } from "./coverHelpers";
import { CopyValue } from "./Specimens";
import { TokenGroup, useTokenToolbar } from "./TokenGroup";
import { TokenPanel } from "./TokenPanel";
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
    <label className="cg-type-toggle">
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
      <div className="cg-palette-head">
        <div>
          <h2 id="cg-text-styles" tabIndex={-1}>
            Text styles
          </h2>
          <p>Choose a role to compare its sizes and weights.</p>
        </div>
        <BrandPicker label="Typography brand" brand={brand} onBrand={onBrand} />
      </div>
      <div className="cg-type-roles">
        <div className="cg-role-columns" aria-hidden>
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
            <span className="cg-type-note">{role.usage}</span>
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
      <div className="cg-palette-head">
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
      <div className="cg-role-columns" aria-hidden>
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
            <span className="cg-size-sample">
              <span className="cg-type-note">
                {role.title} {capitalise(size.size)}
              </span>
              <span
                className="cg-guided-text"
                data-guides={guides}
                style={specimenStyle(metrics)}
              >
                {guides && <span aria-hidden className="cg-baseline" />}
                {sample}
              </span>
            </span>
            <span>
              <span className="cg-metric-label">Size </span>
              {metrics.fontSize}
            </span>
            <span>
              <span className="cg-metric-label">Line height </span>
              {metrics.lineHeight}
            </span>
            <span>
              <span className="cg-metric-label">Weight </span>
              {metrics.fontWeight}
            </span>
            <ChevronRight size={16} aria-hidden />
          </button>
        );
      })}
      {guides && (
        <p className="cg-guide-key">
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
      <div className="cg-palette-head">
        <h2 tabIndex={-1} id="cg-type-usage">
          Usage guidelines
        </h2>
        <Toggle checked={measure} onChange={show}>
          Show measurements
        </Toggle>
      </div>
      {measure && (
        <p className="cg-type-note">
          Measurements show font size / line height · weight.
        </p>
      )}
      {comparisons.map(({ title, tip, samples }) => (
        <div className="cg-type-comparison" key={title}>
          <div>
            <h3>{title}</h3>
            <p className="cg-type-note">{tip}</p>
          </div>
          <div className="cg-compare-samples">
            {samples.map(({ label, lines, weight }) => (
              <div key={label}>
                <div className="cg-type-note">{label}</div>
                {lines.map(([path, text]) => {
                  const metrics = weight
                    ? { ...specimen(path), fontWeight: weightOf(weight) }
                    : specimen(path);
                  return (
                    <div key={text}>
                      <p style={specimenStyle(metrics)}>{text}</p>
                      {measure && (
                        <code className="cg-measure">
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
      <div className="cg-palette-head">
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
        className="cg-face-specimen"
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
          className="cg-face-weights"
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
      <p className="cg-face-preview" style={{ fontFamily: family, fontWeight }}>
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

const typeTokens = typography as unknown as FlatToken[];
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
      {specimen("headline.large.heavy").fontFamily === "Rubik" && <RubikFont />}
      <div className="cg-foundation-guide cg-typography-guide">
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
      <div className="cg-data cg-type-reference">
        <div className="cg-reference">
          <h2 id="cg-type-tokens" tabIndex={-1}>
            Typography tokens
          </h2>
          <p>
            Find a {brand.name} text style or one of its properties and copy it
            for your platform.
          </p>
        </div>
        <div className="cg-token-tiers" ref={reference}>
          <div className="cg-tier-bar" ref={toolbar}>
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
              <div className="cg-role-copy">
                {metrics ? (
                  <>
                    <div style={specimenStyle(metrics)}>{sample}</div>
                    <dl className="cg-type-metrics">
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
                    <a href={"#token/" + token.reference}>{token.reference}</a>
                  </p>
                )}
              </div>
              <div
                className="cg-tier-tabs"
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
              </div>
              <div className="cg-detail-code">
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
