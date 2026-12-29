import { ink, scrollToSection } from "./coverHelpers";
import {
  memo,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { ArrowUpRight } from "lucide-react";
import { SelectItem } from "@/components/ui/select";
import type { FlatToken } from "@/lib/types";
import { TokenPanel } from "./TokenPanel";
import { GuideSelect } from "./GuideSelect";
import { CopyValue } from "./Specimens";

function families(tokens: FlatToken[]) {
  const byName = new Map<string, FlatToken[]>();
  for (const token of tokens) {
    if (token.set !== "primitives" || token.type !== "color") continue;
    const name = token.path.split(".")[1];
    if (!byName.has(name)) byName.set(name, []);
    byName.get(name)?.push(token);
  }
  const azure = byName.get("azure");
  if (azure) byName.delete("azure");
  return [...(azure ? [["azure", azure] as const] : []), ...byName];
}

// The cards on the left fan out gradually. The ones on the right fall
// away faster so the active card can reveal its label underneath them.
function lift(distance: number, reach = 4.4) {
  const proximity = Math.max(0, 1 - Math.abs(distance) / reach);
  const phase =
    distance < 0 ? Math.sin((proximity ** 3 * Math.PI) / 2) ** 2 : proximity;
  return Math.sin((phase ** 2 * Math.PI) / 2) ** 2;
}

// The hit areas never move. Paint the cards directly so a pointer sweep
// does not rerender the row, its labels or the open token panel.
function paintFan(row: HTMLElement, position: number | null, reach?: number) {
  const last = row.children.length - 1;
  const raised = position === null ? -1 : Math.min(last, Math.round(position));
  for (let i = 0; i <= last; i++) {
    const button = row.children[i] as HTMLButtonElement;
    const tile = button.firstElementChild as HTMLElement;
    const distance = (position ?? 0) - i;
    const rise =
      position === null
        ? 0
        : lift(i === last ? Math.min(0, distance) : distance, reach);
    const transform = rise
      ? `translateY(${-50 * rise}%) rotate(calc(var(--angle) * ${rise}))`
      : "";
    if (transform || tile.style.transform) tile.style.transform = transform;
    const active = String(i === raised);
    if (button.dataset.raised !== active) button.dataset.raised = active;
  }
}

function Ramp({ name, steps }: { name: string; steps: FlatToken[] }) {
  const pointer = useRef<{ position: number; reach: number } | null>(null);
  const frame = useRef(0);
  const [focus, highlight] = useState<number | null>(null);
  const [selected, pin] = useState<number | null>(null);
  const [stop, tab] = useState(0);
  const deck = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const last = steps.length - 1;
  // Keep the last contents in place while the popover fades out.
  const [inspected, inspect] = useState<number | null>(null);
  const token = inspected !== null ? steps[inspected] : null;
  useLayoutEffect(() => {
    const row = deck.current!;
    const preview = focus ?? selected;
    if (
      !pointer.current &&
      (preview !== null || row.querySelector('[data-raised="true"]'))
    ) {
      paintFan(row, preview);
    }
  }, [focus, selected]);
  useLayoutEffect(() => () => cancelAnimationFrame(frame.current), []);
  function resetPointer() {
    if (!pointer.current) return;
    pointer.current = null;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    deck.current!.dataset.hovering = "false";
    paintFan(deck.current!, focus ?? selected);
  }
  const label = name.charAt(0).toUpperCase() + name.slice(1);
  function preview(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    const row = event.currentTarget;
    if (!(event.target as Element).closest("button")) {
      resetPointer();
      return;
    }
    // Work in stationary strip widths, independent of the number of shades.
    // At a 1200px row the reference reaches 4.4 strips on either side.
    const first = row.firstElementChild!.getBoundingClientRect();
    const offset = (event.clientX - first.left) / first.width - 0.5;
    const position = Math.max(-0.5, offset);
    if (pointer.current?.position === position) return;
    pointer.current = { position, reach: 4 * (1 + 120 / row.clientWidth) };
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const hover = pointer.current;
      if (!hover) return;
      if (row.dataset.hovering !== "true") row.dataset.hovering = "true";
      paintFan(row, hover.position, hover.reach);
    });
  }
  function move(i: number) {
    deck.current?.querySelectorAll("button")[i]?.focus({ preventScroll: true });
  }
  return (
    <section className="cg-ramp" aria-labelledby={"ramp-" + name}>
      <h3 id={"ramp-" + name} tabIndex={-1}>
        {label}
      </h3>
      <div
        className="cg-deck"
        role="group"
        aria-label={label + " palette"}
        ref={deck}
        data-hovering="false"
        onPointerMove={preview}
        onPointerLeave={resetPointer}
        onPointerCancel={resetPointer}
      >
        {steps.map((s, i) => {
          const value = String(s.value);
          const short =
            name === "alpha"
              ? i === 0
                ? "0%"
                : s.key.split("-").at(-1) + "%"
              : s.key;
          return (
            <button
              key={s.path}
              aria-label={label + " " + short + ", " + value}
              type="button"
              aria-expanded={selected === i}
              aria-haspopup="dialog"
              popoverTarget={panelId}
              popoverTargetAction="show"
              tabIndex={stop === i ? 0 : -1}
              data-raised="false"
              data-edge={i < steps.length / 2 ? "left" : "right"}
              style={
                {
                  "--paint": value,
                  "--type": ink(value),
                } as CSSProperties
              }
              onFocus={(e) => {
                tab(i);
                if (e.currentTarget.matches(":focus-visible")) {
                  resetPointer();
                  highlight(i);
                }
              }}
              onBlur={() => highlight(null)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  resetPointer();
                  highlight(null);
                  return;
                }
                const next = (
                  {
                    ArrowLeft: i - 1,
                    ArrowRight: i + 1,
                    Home: 0,
                    End: steps.length - 1,
                  } as Record<string, number>
                )[e.key];
                if (next === undefined) return;
                e.preventDefault();
                resetPointer();
                move((next + steps.length) % steps.length);
              }}
              onClick={(event) => {
                const shade =
                  event.detail && pointer.current
                    ? Math.min(last, Math.round(pointer.current.position))
                    : i;
                tab(shade);
                if (selected === shade) {
                  event.preventDefault();
                  document.getElementById(panelId)?.hidePopover();
                } else {
                  inspect(shade);
                  pin(shade);
                }
              }}
            >
              <span aria-hidden="true" className="cg-tile">
                <span className="cg-tile-info">
                  <strong>
                    {label} {short}
                  </strong>
                  <span>{value}</span>
                </span>
              </span>
              <span aria-hidden="true" className="cg-step">
                {short}
              </span>
            </button>
          );
        })}
      </div>
      <TokenPanel
        id={panelId}
        context={label + " palette"}
        token={token}
        onClose={() => pin(null)}
      >
        {token && (
          <div className="cg-role-copy mbs-site-lg pbs-site-md border-bs border-bs-site-border">
            <div className="cg-colour-value flex items-center gap-site-sm">
              <i style={{ background: String(token.value) }} />
              <span>Primitive</span>
              <code>{String(token.value)}</code>
              <CopyValue key={token.path} value={String(token.value)} />
            </div>
            <a
              className="cg-view-token inline-flex items-center gap-1.5 text-site-accent font-[540] py-site-xs px-0"
              href={"#token/" + token.path}
            >
              View token <ArrowUpRight size={16} aria-hidden />
            </a>
          </div>
        )}
      </TokenPanel>
    </section>
  );
}

export const Palettes = memo(function Palettes({
  tokens,
}: {
  tokens: FlatToken[];
}) {
  const groups = families(tokens);
  const menuOpen = useRef(false);
  const destination = useRef("");
  return (
    <>
      <div className="cg-palettes py-[clamp(2.5rem,4vw,5rem)] px-site-gutter @container">
        <div className="cg-palette-head flex items-center justify-between gap-site-md flex-wrap mb-3.5">
          <div>
            <h2 id="cg-palettes" tabIndex={-1}>
              Palettes
            </h2>
            <p>
              Hover or focus to preview. Select a shade to see its use and copy
              its value.
            </p>
          </div>
          <GuideSelect
            value=""
            label="Jump to palette"
            onOpenChange={(open) => {
              menuOpen.current = open;
            }}
            onValueChange={(name) => {
              // Typeahead can select a palette while the menu is closed.
              if (menuOpen.current) destination.current = name;
              else scrollToSection("ramp-" + name);
            }}
            onCloseAutoFocus={(event) => {
              // Escape should restore the trigger. A selection should focus the heading.
              if (!destination.current) return;
              event.preventDefault();
              scrollToSection("ramp-" + destination.current);
              destination.current = "";
            }}
          >
            {groups.map(([name]) => (
              <SelectItem key={name} value={name}>
                {name[0].toUpperCase() + name.slice(1)}
              </SelectItem>
            ))}
          </GuideSelect>
        </div>
        {groups.map(([name, steps]) => (
          <Ramp key={name} name={name} steps={steps} />
        ))}
      </div>
    </>
  );
});
