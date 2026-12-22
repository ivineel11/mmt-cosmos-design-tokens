import type { ReactNode } from "react";
import { Card } from "@/components/Section";

const CONTROL_USES = [
  "Buttons, including the tinted secondary, tertiary and text states",
  "Checkbox and radio boxes, switch tracks and thumbs",
  "Chips, segmented control tracks and thumbs",
  "Slider tracks and halos",
  "Input field bodies",
  "Badges, counters and status dots",
  "Icon wells, such as the leading circle of a list row",
  "Skeleton blocks",
  "Rows inside a container on hover or press: list rows and menu items",
];

const SURFACE_USES = [
  "Page sections, wells and grouped areas",
  "Cards, sheets, dialogs and popovers",
  "Menu panels and list groups",
  "Banners, snackbars and tooltips",
  "A card or section that is tappable as a whole, on hover or press (those steps are retired until a component needs them)",
  "Scrims and dark overlays (surface-inverse)",
  "A disabled section or card (surface-disabled)",
];

const RULES: { title: string; body: ReactNode }[] = [
  {
    title: "Rows are controls.",
    body: (
      <>
        A menu item or list row is transparent at rest, so its container shows through. Hovered or
        pressed, it behaves like a control and takes a control token: <Code>control-hover</Code> and{" "}
        <Code>control-pressed</Code>, or <Code>control-danger-subtlest-hover</Code> for a
        destructive item. Surface hover and pressed steps are only for a card or section that is
        tappable as a whole. No component has one yet, so those steps and their text and icon pairs
        are retired until one does.
      </>
    ),
  },
  {
    title: "A control on a surface keeps its own token.",
    body: (
      <>
        A button in a snackbar or a chip on a card takes <Code>control-*</Code>, whatever it sits
        on. Dark containers follow the same rule: an inverse snackbar and a dark tooltip are{" "}
        <Code>surface-inverse</Code>, a dark badge is <Code>control-inverse</Code>.
      </>
    ),
  },
  {
    title: "Disabled follows the same split.",
    body: (
      <>
        A disabled control uses <Code>control-disabled-*</Code>; an unavailable section or card uses{" "}
        <Code>surface-disabled</Code>. The disabled chip and the disabled list icon well use the
        lightest step, <Code>control-disabled-subtlest</Code> (neutral.50), because{" "}
        <Code>control-disabled-subtle</Code> (neutral.100, the disabled input field) would vanish on
        the grey canvas.
      </>
    ),
  },
  {
    title: "Pair the foreground with the same role.",
    body: (
      <>
        On a control, use the <Code>text-on-*</Code> and <Code>icon-on-*</Code> tokens, even where one
        resolves to the same colour as the plain role, so the two can diverge later, for example in another
        brand. On a surface at rest, use the plain role: <Code>text-danger</Code> on{" "}
        <Code>surface-danger</Code>, <Code>text-brand</Code> on <Code>surface-brand</Code>.
      </>
    ),
  },
];

function Code({ children }: { children: ReactNode }) {
  return <code className="mono text-xs">{children}</code>;
}

function Tag({ kind, children }: { kind: "surface" | "control"; children: ReactNode }) {
  const control = kind === "control";
  return (
    <span
      className="mono inline-block rounded border px-1.5 py-0.5 text-[11px] leading-4"
      style={{
        borderStyle: control ? "solid" : "dashed",
        borderColor: control ? "var(--color-border-brand)" : "var(--color-border-strong)",
        color: control ? "var(--color-text-brand)" : "var(--color-text-secondary)",
      }}
    >
      {control ? "Control" : "Surface"} · {children}
    </span>
  );
}

/** A card on the grey canvas with each part labelled by the role its background takes. */
function Example() {
  return (
    <div className="rounded-xl p-6" style={{ background: "var(--color-canvas-secondary)" }}>
      <div className="mono text-xs" style={{ color: "var(--color-text-tertiary)" }}>
        canvas-secondary (canvas)
      </div>
      <div
        className="mt-3 grid gap-3 rounded-xl p-5"
        style={{ background: "var(--color-surface-secondary)" }}
      >
        <div>
          <Tag kind="surface">surface-secondary: the card holds content</Tag>
        </div>
        <div
          className="flex items-center justify-between gap-3 rounded-lg p-3"
          style={{ background: "var(--color-control-hover)" }}
        >
          <div>
            <div className="text-sm leading-5 font-bold">Mumbai to Goa</div>
            <div className="text-xs leading-4" style={{ color: "var(--color-text-secondary)" }}>
              Fri, 14 Nov · 1 traveller
            </div>
          </div>
          <span
            className="rounded px-1.5 py-0.5 text-xs leading-4 font-bold"
            style={{
              background: "var(--color-control-brand-subtlest)",
              color: "var(--color-text-brand)",
            }}
          >
            Cheapest
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Tag kind="control">control-hover: a hovered row takes a control state</Tag>
          <Tag kind="control">control-brand-subtlest: the badge is a mark</Tag>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span
            className="rounded-lg px-3 py-1.5 text-sm leading-5 font-bold"
            style={{
              background: "var(--color-control-brand-subtlest)",
              color: "var(--color-text-brand)",
            }}
          >
            Add traveller
          </span>
          <span
            className="rounded-full border px-3 py-1.5 text-sm leading-5"
            style={{
              background: "var(--color-control-brand-subtlest)",
              borderColor: "var(--color-border-brand)",
              color: "var(--color-text-brand)",
            }}
          >
            Non-stop
          </span>
          <span
            className="rounded-full border px-3 py-1.5 text-sm leading-5"
            style={{ background: "var(--color-control)", borderColor: "var(--color-border)" }}
          >
            Refundable
          </span>
        </div>
        <div>
          <Tag kind="control">control-*: each control colours its own body</Tag>
        </div>
      </div>
    </div>
  );
}

export function SurfaceOrControl() {
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          {
            title: "Control",
            body: "The colour is the body of the element itself, the shape that is the control or the mark. Take the colour away and the element loses its shape.",
          },
          {
            title: "Surface",
            body: "The colour is an area that holds other content. Take the colour away and the content is still there, just without a backdrop.",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-xl border p-4"
            style={{ borderColor: "var(--color-border-secondary)" }}
          >
            <h3 className="text-sm leading-5 font-bold">{item.title}</h3>
            <p className="mt-1 text-sm leading-6" style={{ color: "var(--color-text-secondary)" }}>
              {item.body}
            </p>
          </div>
        ))}
      </div>

      <Example />

      <Card>
        <div className="grid sm:grid-cols-2">
          {[
            { title: "Use control-* for", items: CONTROL_USES },
            { title: "Use surface-* for", items: SURFACE_USES },
          ].map((column, i) => (
            <div
              key={column.title}
              className={`p-4${i === 1 ? " border-t sm:border-t-0 sm:border-l" : ""}`}
              style={{ borderColor: "var(--color-border)" }}
            >
              <h3 className="mono text-xs font-bold">{column.title}</h3>
              <ul
                className="mt-2 list-disc space-y-1 pl-4 text-sm leading-6"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {column.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Card>

      <div className="max-w-2xl space-y-4">
        {RULES.map((rule) => (
          <p key={rule.title} className="text-sm leading-6" style={{ color: "var(--color-text-secondary)" }}>
            <strong style={{ color: "var(--color-text-primary)" }}>{rule.title}</strong> {rule.body}
          </p>
        ))}
      </div>
    </div>
  );
}
