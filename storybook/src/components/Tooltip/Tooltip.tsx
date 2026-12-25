import { forwardRef, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Icon, type IconName } from "../Icon/Icon";
import { placeTooltip, type Side, type Caret } from "./placement";
import "../label-alignment.css";
import styles from "./Tooltip.module.css";

type Action = { label: string; onAction?: () => void };

export type TooltipBubbleProps = {
  type?: "plain" | "rich";
  surface?: "dark" | "light" | "info";
  /** Where the bubble sits relative to its trigger. */
  side?: Side;
  caret?: Caret;
  /** Plain text. */
  label?: string;
  /** Rich only. */
  title?: string;
  message?: string;
  icon?: IconName;
  /** Rich only: an image across the top, 2:1. Decorative. */
  media?: string;
  step?: { current: number; total: number };
  secondaryAction?: Action;
  primaryAction?: Action;
  showClose?: boolean;
  onClose?: () => void;
  id?: string;
  /** Caret position along the edge, set by the floating wrapper to aim at the trigger. */
  caretPosition?: number;
  style?: CSSProperties;
};

/** The bubble with its caret: components/tooltip.md (Figma 881:362). */
export const TooltipBubble = forwardRef<HTMLDivElement, TooltipBubbleProps>(function TooltipBubble(
  { type = "plain", surface = "dark", side = "top", caret = "center", label, title, message, icon, media, step, secondaryAction, primaryAction, showClose = true, onClose, id: idProp, caretPosition, style },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const rich = type === "rich";
  const titleId = `${id}-title`;
  const messageId = `${id}-message`;
  const stepId = step ? `${id}-step` : undefined;
  const caretStyle = caretPosition === undefined ? undefined : ({ "--_caret-pos": `${caretPosition}px` } as CSSProperties);
  return (
    <div
      ref={ref}
      id={id}
      role={rich ? "dialog" : "tooltip"}
      // A tour step is part of the name: "1 of 3, New: Filter by airline".
      aria-labelledby={rich ? [stepId, title ? titleId : messageId].filter(Boolean).join(" ") : undefined}
      aria-describedby={rich && title && message ? messageId : undefined}
      tabIndex={rich ? -1 : undefined}
      className={styles.bubble}
      data-type={type}
      data-surface={surface}
      data-side={side}
      data-caret={caret}
      style={{ ...caretStyle, ...style }}
    >
      <span className={styles.caret} aria-hidden="true" />
      {!rich && <span className={styles.label}>{label}</span>}
      {rich && (
        <>
          {media && <img className={styles.media} src={media} alt="" />}
          <div className={styles.body}>
            <div className={styles.header}>
              {icon && <Icon name={icon} size="var(--tooltip-icon-size)" className={styles.icon} />}
              <div className={styles.text}>
                {title && (
                  <span id={titleId} className={styles.title}>
                    {title}
                  </span>
                )}
                {message && <span id={messageId} className={styles.message}>{message}</span>}
              </div>
            </div>
            {(step || secondaryAction || primaryAction) && (
              <div className={styles.footer}>
                {step && <span id={stepId} className={styles.step}>{`${step.current} of ${step.total}`}</span>}
                {(secondaryAction || primaryAction) && (
                  <div className={styles.actions}>
                    {secondaryAction && (
                      <button type="button" className={`${styles.control} ${styles.action} ${styles.secondary}`} onClick={secondaryAction.onAction}>
                        <span>{secondaryAction.label}</span>
                      </button>
                    )}
                    {primaryAction && (
                      <button type="button" className={`${styles.control} ${styles.action} ${styles.primary}`} onClick={primaryAction.onAction}>
                        <span>{primaryAction.label}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
            {/* Last in the markup, so the tab order is secondary, primary, close; CSS places it in the header. */}
            {showClose && (
              <button type="button" className={`${styles.control} ${styles.close}`} aria-label="Close" onClick={onClose}>
                <Icon name="close" size="var(--tooltip-close-icon-size)" />
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
});

export type TooltipTriggerProps = {
  ref: RefObject<HTMLButtonElement | null>;
  "aria-describedby"?: string;
  "aria-expanded"?: boolean;
  "aria-controls"?: string;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
  onPointerDown: (event: { pointerType: string }) => void;
  onFocus: (event: FocusEvent<HTMLButtonElement>) => void;
  onBlur: () => void;
  onClick: () => void;
};

export type TooltipProps = Omit<TooltipBubbleProps, "id" | "caretPosition" | "style" | "onClose"> & {
  /** Renders the trigger. Spread the props onto a real button with an accessible name. */
  children: (props: TooltipTriggerProps) => ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Web hover delay for Plain. Focus opens at once. */
  delay?: number;
  /** Auto-dismiss for Plain opened by touch. Rich never auto-dismisses. */
  duration?: number;
};

const OPEN_EVENT = "cosmos-tooltip-open";

/**
 * Tooltip with its trigger and behaviour (components/tooltip.md, Behaviour). Plain opens on
 * hover after `delay`, on focus at once, and on tap; it stays open while the pointer is over
 * the bubble. Rich opens on click, moves focus in, and closes on Esc, outside click, close
 * or a finishing action. A tour's intermediate primary action advances in place.
 */
export function Tooltip({ children, open, onOpenChange, delay = 300, duration = 4000, ...bubble }: TooltipProps) {
  const rich = bubble.type === "rich";
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const announcement = useRef<HTMLSpanElement>(null);
  const [innerOpen, setInnerOpen] = useState(false);
  const isOpen = open ?? innerOpen;
  const timer = useRef<number | undefined>(undefined);
  const [place, setPlace] = useState<ReturnType<typeof placeTooltip>>(null);
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const focusOnOpen = useRef(false);
  const touchOpened = useRef(false);

  // Server rendering and the first hydration pass both render just the trigger.
  useLayoutEffect(() => {
    setPortal(triggerRef.current?.ownerDocument.body ?? document.body);
    return () => window.clearTimeout(timer.current);
  }, []);

  const setOpen = useCallback(
    (next: boolean) => {
      window.clearTimeout(timer.current);
      if (open === undefined) setInnerOpen(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );
  const dismiss = useCallback(() => {
    setOpen(false);
    if (rich) triggerRef.current?.focus({ preventScroll: true });
  }, [rich, setOpen]);
  const later = (next: boolean, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(next), ms);
  };

  // One at a time: close when another tooltip opens.
  useEffect(() => {
    const onOther = (event: Event) => {
      if ((event as CustomEvent).detail === id) return;
      window.clearTimeout(timer.current);
      if (isOpen) setOpen(false);
    };
    window.addEventListener(OPEN_EVENT, onOther);
    return () => window.removeEventListener(OPEN_EVENT, onOther);
  }, [id, isOpen, setOpen]);

  useEffect(() => {
    if (isOpen) window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id }));
  }, [id, isOpen]);

  // Esc closes; Rich returns focus to the trigger. Rich also closes on an outside press.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!bubbleRef.current?.contains(target) && !triggerRef.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    if (rich) document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [isOpen, rich, setOpen, dismiss]);

  // Controlled tours opened by the user behave like any other dialog. Automatically
  // shown steps leave focus alone, and changing steps keeps focus on the same button.
  useLayoutEffect(() => {
    if (!portal || !rich || !isOpen || !focusOnOpen.current) return;
    bubbleRef.current?.focus({ preventScroll: true });
    focusOnOpen.current = false;
  }, [portal, rich, isOpen]);

  // When focus stays on Next or outside an automatic tour, announce the new content.
  // A newly focused dialog already supplies its own name and description.
  const { primaryAction, secondaryAction, step, title, message } = bubble;
  const stepText = rich && step && isOpen ? [`${step.current} of ${step.total}`, title, message].filter(Boolean).join(", ") : "";
  useEffect(() => {
    if (portal && announcement.current) {
      announcement.current.textContent = document.activeElement === bubbleRef.current ? "" : stepText;
    }
  }, [portal, stepText]);

  useLayoutEffect(() => {
    const trigger = triggerRef.current;
    const node = bubbleRef.current;
    if (!isOpen || !portal || !trigger || !node) return;

    // A portal under body would otherwise lose a nested preview's brand and direction.
    const layer = node.parentElement!;
    const update = () => {
      const scope = trigger.closest<HTMLElement>("[data-brand]");
      const brand = scope !== document.documentElement ? scope?.dataset.brand : undefined;
      if (brand) layer.dataset.brand = brand;
      else delete layer.dataset.brand;
      layer.dir = getComputedStyle(trigger).direction;
      const next = placeTooltip(trigger.getBoundingClientRect(), node, bubble.side, bubble.caret);
      if (!next) {
        setOpen(false);
        return;
      }
      setPlace(prev => prev && prev.left === next.left && prev.top === next.top &&
        prev.caret === next.caret && prev.side === next.side ? prev : next);
    };
    update();
    const resize = new ResizeObserver(update);
    resize.observe(trigger);
    resize.observe(node);
    const context = new MutationObserver(update);
    for (let parent: HTMLElement | null = trigger; parent; parent = parent.parentElement) {
      context.observe(parent, { attributeFilter: ["data-brand", "dir"] });
    }
    const onScroll = () => {
      if (!rich && touchOpened.current) setOpen(false);
      else update();
    };
    window.addEventListener("resize", update);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      resize.disconnect();
      context.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [portal, isOpen, rich, bubble.side, bubble.caret, setOpen]);

  // Plain on touch auto-dismisses.
  useEffect(() => {
    if (!isOpen || rich || !touchOpened.current) return;
    const t = window.setTimeout(() => setOpen(false), duration);
    return () => window.clearTimeout(t);
  }, [isOpen, rich, duration, setOpen]);

  const triggerProps: TooltipTriggerProps = {
    ref: triggerRef,
    "aria-describedby": rich ? undefined : id,
    "aria-expanded": rich ? isOpen : undefined,
    "aria-controls": rich && isOpen ? id : undefined,
    onPointerEnter: () => {
      if (!rich && !touchOpened.current) later(true, delay);
    },
    onPointerLeave: () => {
      if (!rich && !touchOpened.current) later(false, 100);
    },
    onPointerDown: (event) => {
      touchOpened.current = event.pointerType === "touch";
    },
    onFocus: (event) => {
      if (!rich && event.currentTarget.matches(":focus-visible")) setOpen(true);
    },
    onBlur: () => {
      if (!rich) setOpen(false);
    },
    onClick: () => {
      if (rich) focusOnOpen.current = !isOpen;
      if (rich || touchOpened.current) setOpen(!isOpen);
    },
  };

  const finish = (item: Action) => {
    item.onAction?.();
    dismiss();
  };
  const advance = step && step.current < step.total && primaryAction?.onAction;
  const side = place?.side ?? bubble.side ?? "top";
  const enter: CSSProperties = side === "top" ? { "--_enter-y": "var(--tooltip-offset)" } as CSSProperties : side === "bottom" ? { "--_enter-y": "calc(-1 * var(--tooltip-offset))" } as CSSProperties : side === "left" ? { "--_enter-x": "var(--tooltip-offset)" } as CSSProperties : { "--_enter-x": "calc(-1 * var(--tooltip-offset))" } as CSSProperties;

  return (
    <>
      {children(triggerProps)}
      {rich && step && <span ref={announcement} className={styles.announcement} role="status" />}
      {/* Both stay mounted and hidden when closed: Plain so aria-describedby always resolves,
          and both so the bubble can fade out (CSS keeps it displayed until the fade ends).
          A closed Rich bubble is inert, so its buttons leave the tab order at once. */}
      {portal && createPortal(
        <div
          className={styles.floating}
          hidden={!isOpen}
          inert={(rich && !isOpen) || undefined}
          style={{ left: place?.left ?? 0, top: place?.top ?? 0, opacity: place ? undefined : 0, ...enter }}
          onPointerEnter={() => !rich && window.clearTimeout(timer.current)}
          onPointerLeave={() => !rich && later(false, 100)}
        >
          <TooltipBubble
            {...bubble}
            ref={bubbleRef}
            id={id}
            side={side}
            caretPosition={place?.caret}
            onClose={dismiss}
            secondaryAction={secondaryAction && { ...secondaryAction, onAction: () => finish(secondaryAction) }}
            primaryAction={primaryAction && { ...primaryAction, onAction: advance || (() => finish(primaryAction)) }}
          />
        </div>,
        portal,
      )}
    </>
  );
}
