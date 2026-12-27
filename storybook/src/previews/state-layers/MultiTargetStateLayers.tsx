import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import tokens from "../../../../dist/web/tokens";
import { Chip } from "../../components/Chip/Chip";
import { Icon } from "../../components/Icon/Icon";
import { SegmentedControl } from "../../components/SegmentedControl/SegmentedControl";
import { Tabs, type TabItem } from "../../components/Tabs/Tabs";
import { StateLayerBoard, Ratio, type Row } from "./StateLayerBoard";
import { PreviewSelect } from "./StateLayerPreview";
import type { Levels, Phase } from "./materialPaint";
import { kinds, treatments, multiTargetPaint, type Kind, type Treatment } from "./multiTargetPaint";
import menu from "../../components/Menu/Menu.module.css";
import board from "./StateLayerBoard.module.css";
import controls from "./NestedStateLayers.module.css";
import styles from "./MultiTargetStateLayers.module.css";

const modes = ["Hover", "Pressed", "Focus", "Live"] as const;
type Mode = typeof modes[number];
const destinations = ["Goa", "Delhi"];
const tabs: TabItem[] = ["Trips", "Stays", "Flights", "Trains", "Cabs"].map((label, index) =>
  ({ label, id: label, badge: { count: [2, 3, 1, 4, 2][index] } }));
const targets = {
  "Removable Chip": ["Chip body", "Remove"],
  "Submenu": ["Parent row", "Submenu item"],
  "Scrollable Tabs": ["Selected tab", "Other tab"],
};
const instructions = {
  "Removable Chip": "Toggle the chip, remove it with × and try Undo.",
  "Submenu": "Use → to enter, ↑ or ↓ to move and Esc to return.",
  "Scrollable Tabs": "Scroll or use ← and → to move focus. Enter selects a tab.",
};
type Props = {
  kind: Kind;
  row: Row;
  treatment: Treatment;
  mode: Mode;
  levels: Levels;
  other: boolean;
  selected: boolean;
  onSelectedChange: (value: boolean) => void;
  tab: string;
  onTab: (id: string) => void;
  destination: number;
  onDestination: (index: number) => void;
};

// The production menu uses a dismissible portal. Keep each pair inline so
// opening a submenu in one comparison never dismisses the other eight.
function Submenu({ open, onOpen, destination, onDestination, target, ring }: Pick<Props, "destination" | "onDestination"> & {
  open: boolean; onOpen: (open: boolean) => void; target: number; ring: boolean;
}) {
  const parent = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const pending = useRef<number | null>(null);
  const focusItem = (index: number) => panel.current?.querySelectorAll("button")[index]?.focus();
  useLayoutEffect(() => {
    if (open && pending.current !== null) {
      focusItem(pending.current);
      pending.current = null;
    }
  }, [open]);
  const enter = (index: number) => {
    if (open) return focusItem(index);
    pending.current = index;
    onOpen(true);
  };
  const close = () => { onOpen(false); parent.current?.focus(); };
  function navigate(e: KeyboardEvent, index: number) {
    const count = destinations.length;
    switch (e.key) {
      case "ArrowRight": if (index < 0) enter(0); break;
      case "Home": enter(0); break;
      case "End": enter(count - 1); break;
      case "ArrowDown": enter((index + 1) % count); break;
      case "ArrowUp": enter(index <= 0 ? count - 1 : index - 1); break;
      case "ArrowLeft": case "Escape": close(); break;
      default: return;
    }
    e.preventDefault();
  }
  const panelClass = menu.panel + " " + board.panel;
  const itemClass = menu.item + " " + board.item;
  return (
    <div className={styles.menus}>
      <div className={panelClass} data-density="compact">
        <button className={itemClass} type="button" ref={parent} aria-haspopup="menu" aria-controls={open ? id : undefined}
          aria-expanded={open} data-ring={ring && target === 0} onKeyDown={e => navigate(e, -1)}
          onPointerEnter={e => { if (e.pointerType === "mouse") onOpen(true); }} onClick={() => enter(0)}>
          <span className={menu.label}>Move to</span>
          <Icon name="chevron-right" className={menu.chevron} size="var(--_trail)" />
        </button>
      </div>
      {open && <div className={panelClass} data-density="compact" id={id} role="menu" aria-label="Move to" ref={panel}>
        {destinations.map((name, index) => (
          <button type="button" key={name} className={itemClass} role="menuitemradio" aria-checked={destination === index}
            tabIndex={-1} data-target={target === index + 1} data-ring={ring && target === index + 1}
            onKeyDown={e => navigate(e, index)} onClick={() => { onDestination(index); close(); }}>
            <span className={menu.label}>{name}</span>
            {destination === index && <Icon name="check" className={menu.check} size="var(--_trail)" />}
          </button>
        ))}
      </div>}
    </div>
  );
}

function Sample({ kind, row, treatment, mode, levels, other, selected, onSelectedChange, tab, onTab, destination, onDestination }: Props) {
  const demo = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState(-1);
  const [down, setDown] = useState(-1);
  const [focus, setFocus] = useState(-1);
  const [expanded, setExpanded] = useState(true);
  const [removed, setRemoved] = useState(false);
  const isChip = kind === "Removable Chip";
  const isMenu = kind === "Submenu";
  const isTabs = kind === "Scrollable Tabs";
  const live = mode === "Live";
  const open = !live || expanded;
  const primary = isTabs ? tabs.findIndex(item => item.id === tab) : 0;
  const neighbor = isTabs ? (primary === tabs.length - 1 ? primary - 1 : primary + 1) : destination + 1;
  const pinned = other ? (isChip ? 1 : neighbor) : primary;
  const active = down >= 0 ? down : focus >= 0 ? focus : live ? over : pinned;
  const target = active < 0 ? primary : active;
  const phase: Phase = down >= 0 ? "Pressed" : focus >= 0 ? "Focus" : !live ? mode : over >= 0 ? "Hover" : "Default";
  const ring = phase === "Focus" || (focus >= 0 && focus === target);
  const secondary = target !== primary;
  const paint = multiTargetPaint({ kind, treatment, brand: row.brand, phase, levels, secondary, selected, open });
  const indexOf = (node: EventTarget) => {
    const button = (node as Element).closest("button");
    return button && demo.current ? [...demo.current.querySelectorAll("button")].indexOf(button) : -1;
  };
  const resetPointer = () => { setOver(-1); setDown(-1); };
  const toggleRemoval = (next: boolean) => {
    resetPointer();
    setFocus(-1);
    setRemoved(next);
    requestAnimationFrame(() => demo.current?.querySelector("button")?.focus());
  };

  // Keep both ends of the comparison visible, including when the last tab
  // is selected and its neighbor precedes it. Never scroll the outer page.
  useLayoutEffect(() => {
    if (!isTabs || live) return;
    const list = demo.current?.querySelector<HTMLElement>('[role="tablist"]');
    const buttons = list?.querySelectorAll("button");
    const button = buttons?.[pinned];
    const current = buttons?.[primary];
    if (!list || !button || !current) return;
    const reveal = () => {
      const viewport = list.getBoundingClientRect();
      const item = button.getBoundingClientRect();
      const selection = current.getBoundingClientRect();
      const left = Math.min(item.left, selection.left);
      const right = Math.max(item.right, selection.right);
      const fits = right - left <= viewport.width;
      const start = (fits ? left : item.left) - viewport.left;
      const end = (fits ? right : item.right) - viewport.right;
      list.scrollTo({ left: list.scrollLeft + Math.min(0, start) + Math.max(0, end), behavior: "instant" });
    };
    const observer = new ResizeObserver(reveal);
    observer.observe(list);
    observer.observe(button);
    observer.observe(current);
    reveal();
    return () => observer.disconnect();
  }, [isTabs, live, pinned, primary]);

  const label = isTabs ? tabs[target].label : isMenu && secondary ? destinations[target - 1] : targets[kind][Number(secondary)];
  const first = isChip ? "Body" : isMenu ? "Parent" : "Selected";
  const second = isChip ? "Remove" : isMenu ? "Item" : "Other";
  const showSecond = isChip || (isMenu ? open : secondary);
  const checkFill = target === destination + 1 ? paint.child : undefined;
  return (
    <td data-state={treatment} data-phase={phase} data-target={label} className={styles.cell}>
      <div className={board.sample + " " + styles.demo} ref={demo} role="group" aria-label={row.title + " " + treatment}
        data-index={target} data-ring={ring} data-secondary={secondary}
        style={{ "--first": paint.primary, "--second": paint.child, "--first-ink": paint.firstInk,
          "--second-ink": paint.secondInk, "--ring": paint.ring } as CSSProperties}
        onPointerOver={e => { if (e.pointerType !== "touch") setOver(indexOf(e.target)); }}
        onPointerDown={e => { if (e.button === 0) setDown(indexOf(e.target)); }}
        onPointerUp={e => { setDown(-1); if (e.pointerType === "touch") setOver(-1); }}
        onPointerLeave={resetPointer} onPointerCancel={resetPointer}
        onFocusCapture={e => setFocus(e.target.matches(":focus-visible") ? indexOf(e.target) : -1)}
        onBlurCapture={e => { setFocus(-1); if (indexOf(e.target) === down) setDown(-1); }}
        onKeyDownCapture={e => { if (e.key === " " || e.key === "Enter") setDown(indexOf(e.target)); }}
        onKeyUpCapture={() => setDown(-1)}>
        {isChip && (removed ? <button className={controls.restore} type="button" onClick={() => toggleRemoval(false)}>Undo removal</button>
          : <Chip className={styles.chip} label="Non-stop" selected={selected} onSelectedChange={onSelectedChange}
            onRemove={() => toggleRemoval(true)} />)}
        {isMenu && <Submenu open={open} onOpen={next => { setExpanded(next); if (!next) resetPointer(); }}
          destination={destination} onDestination={onDestination} target={target} ring={ring} />}
        {isTabs && <Tabs aria-label="Bookings" layout="scrollable" items={tabs} value={tab} onChange={onTab} />}
      </div>
      {removed ? <p role="status">Non-stop removed</p> : <>
        {live && <div className={styles.status}>{phase === "Default" ? "At rest" : label + " · " + phase}</div>}
        <div className={board.fill + " " + styles.fills}>
          <bdi style={{ "--sample-bg": paint.primary } as CSSProperties}>{first} {paint.primary}</bdi>
          {showSecond && <bdi style={{ "--sample-bg": paint.child } as CSSProperties}>{second} {paint.child}</bdi>}
        </div>
        <div className={board.ratios + " " + styles.metrics}>
          <Ratio label={isChip ? "Label" : first} fg={paint.firstInk} bg={paint.primary} min={4.5} />
          {showSecond && <Ratio label={second} fg={paint.secondInk} bg={paint.child} min={isChip ? 3 : 4.5} />}
          {isMenu && open && <Ratio label="Check" fg={paint.check} bg={checkFill ?? tokens.menu.bg} />}
          {isTabs && <>
            <Ratio label="Badge" fg={paint.badgeLabel} bg={paint.badgeBg} min={4.5} />
            <Ratio label="Line" fg={paint.indicator} bg={paint.primary} />
          </>}
          {ring && <Ratio label="Ring" fg={paint.ring} bg={paint.ringBg} />}
        </div>
      </>}
    </td>
  );
}

export function MultiTargetStateLayers({ initial }: { initial: Kind }) {
  const [kind, setKind] = useState<Kind>(initial);
  const [mode, setMode] = useState<Mode>("Hover");
  const [other, setOther] = useState(true);
  const [selected, setSelected] = useState(true);
  const [tab, setTab] = useState("Trips");
  const [destination, setDestination] = useState(0);
  return (
    <StateLayerBoard kind={kind} kinds={kinds} onKindChange={setKind} columns={treatments} title="Pilot 7 · State layers"
      targetComparison={{ preview: setMode, controls:
        <div className={controls.states}>
          <div className={controls.tabs}>
            <SegmentedControl aria-label="Preview state" items={modes.map(id => ({ id, label: id }))}
              value={mode} onChange={id => setMode(id as Mode)} />
          </div>
          <PreviewSelect className={controls.compact} aria-label="Preview state" value={mode} onChange={e => setMode(e.target.value as Mode)}>
            {modes.map(id => <option key={id}>{id}</option>)}
          </PreviewSelect>
          <span>{mode === "Live" ? instructions[kind] : mode === "Focus"
            ? "A 2 px ring marks the target. Choose Live to try keyboard focus."
            : "Choose Live to try the targets with a pointer or keyboard."}</span>
        </div> }}
      sample={(row, treatment, levels) => <Sample key={kind + treatment} {...{ kind, row, treatment, mode, levels, other, selected, tab, destination }}
        onSelectedChange={setSelected} onTab={setTab} onDestination={setDestination} />}
      guidance={<div className={controls.notes}>
        <p><strong>Combined</strong> tints both surfaces. <strong>Independent</strong> tints only the target.
          {" "}<strong>Contextual</strong> {kind === "Scrollable Tabs" ? "uses a subtle brand fill under the selected tab while another tab is active. Badges stay passive."
            : kind === "Submenu" ? "keeps the parent’s open fill while you move through the submenu."
            : "keeps the chip’s selected fill under the Remove circle."}</p>
        <p>↓ marks contrast below 4.5:1 for text or 3:1 for icons, indicators and rings. Hover over a ratio to inspect its colour pair.</p>
      </div>}>
      {mode !== "Live" && <PreviewSelect aria-label="Preview target" value={Number(other)} onChange={e => setOther(e.target.value === "1")}>
        {targets[kind].map((label, index) => <option key={label} value={index}>{label}</option>)}
      </PreviewSelect>}
    </StateLayerBoard>
  );
}
