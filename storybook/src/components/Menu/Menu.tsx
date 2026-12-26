import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Icon, type IconName } from "../Icon/Icon";
import { usePresence } from "../presence";
import { followAnchor, type Placement } from "./placement";
import "../label-alignment.css";
import styles from "./Menu.module.css";

export type MenuEntry =
  | {
      type?: "item";
      id: string;
      label: string;
      supportingText?: string;
      icon?: IconName;
      /** Keep a blank leading column when an icon comes from a different group. */
      reserveIconSpace?: boolean;
      /** A shortcut such as ⌘D, or a short value. Hidden on touch. */
      meta?: string;
      /** For a shortcut meta: the aria-keyshortcuts value, such as "Meta+D". */
      keyShortcuts?: string;
      destructive?: boolean;
      disabled?: boolean;
      onSelect?: () => void;
      /** Opens a submenu; the row never runs an action itself. One level deep. */
      submenu?: MenuEntry[];
    }
  | { type: "header"; label: string }
  | { type: "divider" };

export type MenuTriggerProps = {
  ref: RefObject<HTMLButtonElement | null>;
  "aria-haspopup": "menu";
  "aria-expanded": boolean;
  "aria-controls"?: string;
  id: string;
  onClick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
};

export type MenuProps = {
  /** Renders the trigger button. Spread the props onto a real button. */
  trigger: (props: MenuTriggerProps) => ReactNode;
  items: MenuEntry[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Compact is web only. */
  density?: "comfortable" | "compact";
  /** Aligns the panel to the trigger's start edge, or its end edge for an overflow (⋮) menu. */
  align?: "start" | "end";
  /** single makes the rows radio items with a trailing check. */
  selectionMode?: "none" | "single";
  value?: string;
  onValueChange?: (id: string) => void;
};

const coarsePointer = () => window.matchMedia("(pointer: coarse)");
function subscribePointer(changed: () => void) {
  const query = coarsePointer();
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
}

/** Menu: components/menu.md (Figma 781:3973 and 781:4046). */
export function Menu({ trigger, items, open, onOpenChange, density = "comfortable", align = "start", selectionMode = "none", value, onValueChange }: MenuProps) {
  const [innerOpen, setInnerOpen] = useState(false);
  const isOpen = open ?? innerOpen;
  // Wait for the browser before mounting a portal, even for a controlled open menu.
  const touch = useSyncExternalStore<boolean | null>(subscribePointer, () => coarsePointer().matches, () => null);
  const hoverTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(hoverTimer.current), [isOpen]);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const triggerId = useId();
  const menuId = useId();
  const [focusOn, setFocusOn] = useState<"first" | "last">("first");
  // The panel stays mounted while it fades out, then unmounts.
  const { mounted, exiting } = usePresence(isOpen, () => document.getElementById(menuId));

  const setOpen = useCallback(
    (next: boolean, restoreFocus = true) => {
      if (open === undefined) setInnerOpen(next);
      onOpenChange?.(next);
      if (!next && restoreFocus) triggerRef.current?.focus({ preventScroll: true });
    },
    [open, onOpenChange],
  );

  const triggerProps: MenuTriggerProps = {
    ref: triggerRef,
    id: triggerId,
    "aria-haspopup": "menu",
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? menuId : undefined,
    onClick: () => {
      setFocusOn("first");
      setOpen(!isOpen, false);
    },
    onKeyDown: (event) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setFocusOn(event.key === "ArrowUp" ? "last" : "first");
        setOpen(true, false);
      }
    },
  };

  return (
    <>
      {trigger(triggerProps)}
      {mounted && touch !== null && (
        <Panel
          id={menuId}
          exiting={exiting}
          labelledBy={triggerId}
          getAnchor={() => triggerRef.current}
          placement={align === "end" ? "bottom-end" : "bottom-start"}
          items={items}
          density={touch ? "comfortable" : density}
          touch={touch}
          hoverTimer={hoverTimer}
          selectionMode={selectionMode}
          value={value}
          focusOn={focusOn}
          onSelect={(id) => {
            if (id !== undefined) onValueChange?.(id);
            setOpen(false);
          }}
          onClose={(restore) => setOpen(false, restore)}
        />
      )}
    </>
  );
}

type PanelProps = {
  id: string;
  labelledBy: string;
  /** The element the panel is placed against, read after render. */
  getAnchor: () => HTMLElement | null;
  placement: Placement;
  touch: boolean;
  /** A child panel cancels the parent's delayed hover when the pointer arrives. */
  hoverTimer: RefObject<number | undefined>;
  items: MenuEntry[];
  density: "comfortable" | "compact";
  selectionMode: "none" | "single";
  value?: string;
  /** Where focus lands on open; "none" for a submenu opened by hover. */
  focusOn: "first" | "last" | "none";
  onSelect: (selectedId?: string) => void;
  onClose: (restoreFocus: boolean) => void;
  /** Submenus close back to their parent row instead of closing everything. */
  onBack?: () => void;
  /** Fading out after close: inert, and no longer listening for outside presses. */
  exiting?: boolean;
};

function Panel({ id, labelledBy, getAnchor, placement, items, density, touch, hoverTimer, selectionMode, value, focusOn, onSelect, onClose, onBack, exiting = false }: PanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [submenu, setSubmenu] = useState<{ id: string; focusOn: "first" | "none" } | null>(null);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const returnTo = useRef<string | null>(null);
  const openEntry = submenu ? items.find((entry): entry is Extract<MenuEntry, { id: string }> =>
    "id" in entry && entry.id === submenu.id && !entry.disabled && !!entry.submenu) : undefined;
  const inline = touch ? openEntry : undefined;
  // Keep the current view for the exit fade, but always reopen at the root.
  const [wasExiting, setWasExiting] = useState(exiting);
  if (wasExiting !== exiting) {
    setWasExiting(exiting);
    if (!exiting) setSubmenu(null);
  }

  const cancelHover = () => window.clearTimeout(hoverTimer.current);

  useLayoutEffect(() => {
    const panel = ref.current;
    const anchor = getAnchor();
    if (exiting || !panel || !anchor) return;
    return followAnchor(panel, anchor, placement, touch, () => {
      if (onBack) onBack();
      else onClose(false);
    });
  }, [exiting, getAnchor, placement, touch, onClose, onBack, inline?.id]);

  const back = () => {
    if (!openEntry) return;
    returnTo.current = openEntry.id;
    setSubmenu(null);
  };

  const rows = () => [...(ref.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])];

  // Move focus into the panel on open, and again if it reopens while fading out.
  useLayoutEffect(() => {
    if (exiting || returnTo.current || focusOn === "none") return;
    ref.current?.removeAttribute("data-pointer");
    const list = rows();
    const target = inline?.id !== undefined ? list[1] ?? list[0] : focusOn === "last" ? list.at(-1) : list[0];
    (target ?? ref.current)?.focus();
  }, [focusOn, exiting, inline?.id]);
  useLayoutEffect(() => {
    if (returnTo.current && !submenu) {
      ref.current?.removeAttribute("data-pointer");
      rowRefs.current.get(returnTo.current)?.focus({ preventScroll: true });
      returnTo.current = null;
    }
  }, [submenu]);

  // Close on a pointer press outside every open panel.
  useEffect(() => {
    if (onBack || exiting) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (getAnchor()?.contains(target)) return;
      if ([...document.querySelectorAll("[data-cosmos-menu]")].some((panel) => panel.contains(target))) return;
      onClose(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [getAnchor, onBack, onClose, exiting]);

  const activate = (entry: Extract<MenuEntry, { id: string }>, viaKeyboard: boolean, radio: boolean) => {
    cancelHover();
    if (entry.disabled) return;
    if (entry.submenu) return setSubmenu({ id: entry.id, focusOn: viaKeyboard ? "first" : "none" });
    entry.onSelect?.();
    onSelect(radio ? entry.id : undefined);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const list = rows();
    const index = list.indexOf(document.activeElement as HTMLElement);
    const move = (i: number) => {
      if (!inline && submenu) setSubmenu(null);
      list[(i + list.length) % list.length]?.focus();
    };
    switch (event.key) {
      case "ArrowDown": event.preventDefault(); move(index + 1); break;
      case "ArrowUp": event.preventDefault(); move(index - 1); break;
      case "Home": event.preventDefault(); move(0); break;
      case "End": event.preventDefault(); move(list.length - 1); break;
      case "Escape":
      case "ArrowLeft":
        if (event.key === "ArrowLeft" && !openEntry && !onBack) return;
        event.preventDefault();
        event.stopPropagation();
        if (openEntry) back();
        else if (onBack) onBack();
        else onClose(true);
        break;
      case "Tab":
        // Let the browser continue from the trigger, not the portal at the end of body.
        onClose(true);
        break;
      default: {
        if (event.ctrlKey || event.altKey || event.metaKey || event.key.length !== 1) return;
        const letter = event.key.toLocaleLowerCase();
        for (let step = 1; step <= list.length; step++) {
          const next = (index + step) % list.length;
          if (list[next].querySelector(`.${styles.label}`)?.textContent?.trimStart().toLocaleLowerCase().startsWith(letter)) {
            event.preventDefault();
            move(next);
            break;
          }
        }
      }
    }
  };

  let group: ReactNode[] = [];
  const groups: ReactNode[] = [];
  let groupLabel: string | undefined;
  const flush = (key: string) => {
    if (!group.length) return;
    const labelId = groupLabel ? `${id}-${key}-label` : undefined;
    groups.push(
      <div key={key} role="group" aria-labelledby={labelId} className={styles.group}>
        {groupLabel && (
          <div id={labelId} className={styles.header}>
            {groupLabel}
          </div>
        )}
        {group}
      </div>,
    );
    group = [];
    groupLabel = undefined;
  };

  // Back shares the first group's leading column with its commands.
  if (inline) {
    group.push(
      <div
        key="back"
        role="menuitem"
        tabIndex={-1}
        className={styles.item}
        onClick={back}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            back();
          }
        }}
      >
        <Icon name="arrow-back" size="var(--_lead)" className={styles.icon} />
        <span className={styles.label}>Back</span>
      </div>,
    );
  }

  const visibleItems = inline?.submenu ?? items;
  visibleItems.forEach((entry, index) => {
    if (entry.type === "header") {
      flush(`g${index}`);
      groupLabel = entry.label;
      return;
    }
    if (entry.type === "divider") {
      flush(`g${index}`);
      groups.push(<div key={`d${index}`} role="separator" className={styles.divider} />);
      return;
    }
    const radio = !inline && selectionMode === "single" && !entry.submenu && !entry.destructive;
    const checked = radio && entry.id === value;
    const expanded = !inline && openEntry?.id === entry.id;
    group.push(
      <div
        key={`item-${entry.id}`}
        id={`${id}-${entry.id}-row`}
        ref={(el) => {
          if (el) rowRefs.current.set(entry.id, el);
          else rowRefs.current.delete(entry.id);
        }}
        role={radio ? "menuitemradio" : "menuitem"}
        aria-checked={radio ? checked : undefined}
        aria-disabled={entry.disabled || undefined}
        aria-haspopup={entry.submenu ? "menu" : undefined}
        aria-expanded={entry.submenu ? expanded : undefined}
        aria-keyshortcuts={touch ? undefined : entry.keyShortcuts}
        tabIndex={-1}
        className={styles.item}
        data-destructive={entry.destructive || undefined}
        data-reserve-icon={entry.reserveIconSpace || undefined}
        onClick={() => activate(entry, false, radio)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " " || (event.key === "ArrowRight" && entry.submenu)) {
            event.preventDefault();
            event.stopPropagation();
            activate(entry, true, radio);
          }
        }}
        onPointerMove={(event) => {
          if (touch || event.pointerType === "touch") return;
          // The pointer and the keyboard share one highlight.
          if (document.activeElement !== event.currentTarget) event.currentTarget.focus({ preventScroll: true });
          cancelHover();
          if (entry.submenu && !expanded && !entry.disabled) hoverTimer.current = window.setTimeout(() => setSubmenu({ id: entry.id, focusOn: "none" }), 100);
          else if (!expanded && submenu) hoverTimer.current = window.setTimeout(() => setSubmenu(null), 100);
        }}
      >
        {entry.icon && <Icon name={entry.icon} size="var(--_lead)" className={styles.icon} />}
        <span className={styles.main}>
          <span className={styles.text}>
            <span className={styles.label}>{entry.label}</span>
            {entry.supportingText && <span className={styles.supporting}>{entry.supportingText}</span>}
          </span>
          {!touch && entry.meta && (
            <span className={styles.meta} aria-hidden={entry.keyShortcuts ? true : undefined}>
              {entry.meta}
            </span>
          )}
          {entry.submenu && <Icon name="chevron-right" size="var(--_trail)" className={styles.chevron} />}
          {checked && <Icon name="check" size="var(--_trail)" className={styles.check} />}
        </span>
      </div>,
    );
  });
  flush("end");

  return createPortal(
    <>
      <div
        ref={ref}
        id={id}
        role="menu"
        tabIndex={-1}
        aria-labelledby={inline ? undefined : labelledBy}
        aria-label={inline?.label}
        data-cosmos-menu=""
        className={styles.panel}
        data-density={density}
        data-exiting={exiting || undefined}
        inert={exiting || undefined}
        onPointerEnter={cancelHover}
        onPointerLeave={submenu ? undefined : cancelHover}
        onPointerMove={(event) => {
          // Programmatic focus can retain :focus-visible after arrow navigation.
          if (!touch && event.pointerType !== "touch" && !event.currentTarget.hasAttribute("data-pointer")) {
            event.currentTarget.dataset.pointer = "";
          }
        }}
        onKeyDownCapture={(event) => {
          event.currentTarget.removeAttribute("data-pointer");
          cancelHover();
        }}
        onKeyDown={onKeyDown}
      >
        {groups}
      </div>
      {!touch && openEntry?.submenu && (
        <Panel
          id={`${id}-${openEntry.id}`}
          labelledBy={`${id}-${openEntry.id}-row`}
          getAnchor={() => rowRefs.current.get(openEntry.id) ?? null}
          placement="right-start"
          touch={false}
          hoverTimer={hoverTimer}
          items={openEntry.submenu}
          density={density}
          selectionMode="none"
          focusOn={submenu!.focusOn}
          onSelect={onSelect}
          onClose={onClose}
          exiting={exiting}
          onBack={back}
        />
      )}
    </>,
    document.body,
  );
}
