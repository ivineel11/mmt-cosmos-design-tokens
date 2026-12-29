import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Icon, type IconName } from "../Icon/Icon";
import "../label-alignment";
import "../inline-direction.css";
import styles from "./SegmentedControl.module.css";

export type SegmentItem = { id: string; label: string; icon?: IconName; disabled?: boolean };

export type SegmentedControlProps = {
  /** Two to five segments. */
  items: SegmentItem[];
  /** The selected segment. Leave undefined for an uncontrolled control starting at the first enabled segment. */
  value?: string;
  defaultValue?: string;
  /** Fires once, when a tap or drag ends on a different segment. */
  onChange?: (id: string) => void;
  size?: "medium" | "small";
  /** Names the group, such as "Trip type". */
  "aria-label": string;
  /** Under test: neutral (white, raised), brand (solid) or tinted (tint and outline). */
  thumbStyle?: "neutral" | "brand" | "tinted";
  /** Under test: rounded corners or fully round. */
  shape?: "rounded" | "pill";
};

/** Pixels a press must travel before it becomes a drag. */
const DRAG_THRESHOLD = 4;

/** Return -1 when every segment is disabled. Ties go to the earlier option. */
function nearestEnabled(items: SegmentItem[], position: number) {
  let nearest = -1;
  items.forEach((item, index) => {
    if (!item.disabled && (nearest < 0 || Math.abs(index - position) < Math.abs(nearest - position))) nearest = index;
  });
  return nearest;
}

/** Segmented control: components/segmented-control.md (Figma 765:186 and 764:131). */
export function SegmentedControl({ items, value, defaultValue, onChange, size = "medium", thumbStyle = "neutral", shape = "rounded", ...rest }: SegmentedControlProps) {
  const [inner, setInner] = useState(() => defaultValue ?? items.find((item) => !item.disabled)?.id);
  const requested = items.findIndex((item) => item.id === (value ?? inner));
  const entryIndex = nearestEnabled(items, requested);
  // A controlled choice belongs to the caller, even if it is temporarily unavailable.
  const selectedIndex = value === undefined && entryIndex >= 0 ? entryIndex : requested;
  const selected = items[selectedIndex]?.id;
  if (value === undefined && selected !== undefined && selected !== inner) setInner(selected);

  const rootRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const [hideIcons, setHideIcons] = useState(false);
  const press = useRef<{ x: number; y: number; startIndex: number; onThumb: boolean; offset: number; dragging: boolean; cancelled: boolean } | null>(null);
  const [pressedIndex, setPressedIndex] = useState<number | null>(null);
  const [thumbPressed, setThumbPressed] = useState(false);
  const [drag, setDrag] = useState<number | null>(null); // thumb offset in px while dragging
  const [hoverIndex, setHoverIndex] = useState<number | null>(null); // segment under the dragged thumb centre

  // Measure the full text even when the label is ellipsised. Hidden icons stay
  // measurable outside the flex flow, so the same test also restores them.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !items.some((item) => item.icon)) return;
    const icons = Array.from(root.querySelectorAll("svg"));
    const range = document.createRange();
    const measure = () => {
      const needsSpace = icons.some((icon) => {
        const segment = icon.parentElement!;
        const css = getComputedStyle(segment);
        range.selectNodeContents(icon.nextElementSibling!);
        const insets = parseFloat(css.paddingLeft) + parseFloat(css.paddingRight) + parseFloat(css.columnGap);
        return range.getBoundingClientRect().width + icon.getBoundingClientRect().width > parseFloat(css.width) - insets;
      });
      setHideIcons(needsSpace);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    for (const icon of icons) observer.observe(icon.nextElementSibling!);
    return () => observer.disconnect();
  }, [items, size]);

  const commit = (index: number) => {
    const item = items[index];
    if (!item || item.disabled || item.id === selected) return;
    if (value === undefined) setInner(item.id);
    onChange?.(item.id);
  };

  /** Measure both the press and the drag from the first option. */
  const geometry = () => {
    const root = rootRef.current!;
    const rect = root.getBoundingClientRect();
    const style = getComputedStyle(root);
    const rtl = style.direction === "rtl";
    const pad = parseFloat(style.paddingInlineStart);
    const width = (rect.width - 2 * pad) / items.length;
    const indexAt = (x: number) => {
      const distance = rtl ? rect.right - x : x - rect.left;
      return Math.min(items.length - 1, Math.max(0, Math.floor((distance - pad) / width)));
    };
    return { width, indexAt, rtl };
  };

  const reset = () => {
    press.current = null;
    setPressedIndex(null);
    setThumbPressed(false);
    setDrag(null);
    setHoverIndex(null);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const { indexAt, rtl, width } = geometry();
    const startIndex = indexAt(event.clientX);
    if (items[startIndex]?.disabled) return;
    // Catch a settling thumb at its painted position. Its centre is stable
    // even while the press feedback scales the thumb around that centre.
    const thumb = thumbRef.current?.getBoundingClientRect();
    const hit = thumb && event.clientX >= thumb.left && event.clientX <= thumb.right;
    const onThumb = startIndex === selectedIndex || (!!hit && !items[selectedIndex].disabled);
    let offset = 0;
    if (hit && !items[selectedIndex].disabled) {
      const slot = event.currentTarget.querySelector('[aria-checked="true"]')!.getBoundingClientRect();
      offset = (thumb.left + thumb.width / 2 - slot.left - slot.width / 2) * (rtl ? -1 : 1);
      if (Math.abs(offset) > 0.5) {
        setDrag(offset);
        setHoverIndex(Math.round(selectedIndex + offset / width));
      }
    }
    press.current = { x: event.clientX, y: event.clientY, startIndex, onThumb, offset, dragging: false, cancelled: false };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (onThumb) setThumbPressed(true);
    else setPressedIndex(startIndex);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || p.cancelled) return;
    const dx = event.clientX - p.x;
    const dy = event.clientY - p.y;
    if (!p.dragging) {
      // A mostly vertical move is a scroll: cancel and return the thumb.
      if (Math.abs(dy) > DRAG_THRESHOLD * 2 && Math.abs(dy) > Math.abs(dx)) {
        p.cancelled = true;
        reset();
        return;
      }
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      p.dragging = true;
    }
    const { width, indexAt, rtl } = geometry();
    if (p.onThumb) {
      const min = -selectedIndex * width;
      const max = (items.length - 1 - selectedIndex) * width;
      const offset = Math.min(max, Math.max(min, p.offset + (rtl ? -dx : dx)));
      setDrag(offset);
      setHoverIndex(Math.round(selectedIndex + offset / width));
    } else {
      const index = indexAt(event.clientX);
      setPressedIndex(items[index]?.disabled ? null : index);
    }
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || p.cancelled) return reset();
    const { width, indexAt } = geometry();
    if (p.onThumb && p.dragging && drag !== null) commit(nearestEnabled(items, selectedIndex + drag / width));
    else if (p.startIndex !== selectedIndex) commit(indexAt(event.clientX));
    reset();
  };

  // Radio keyboard behaviour: arrows move and select, wrapping, skipping disabled segments.
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, start: number) => {
    const horizontal = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    const vertical = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    const step = horizontal && getComputedStyle(event.currentTarget).direction === "rtl" ? -horizontal : horizontal || vertical;
    if (!step) return;
    event.preventDefault();
    let index = start;
    for (let i = 0; i < items.length; i += 1) {
      index = (index + step + items.length) % items.length;
      if (!items[index].disabled) break;
    }
    commit(index);
    rootRef.current?.querySelectorAll<HTMLElement>('[role="radio"]')[index]?.focus();
  };

  const activeIndex = hoverIndex ?? selectedIndex;
  const style = { "--_count": items.length, "--_index": selectedIndex, ...(drag !== null ? { "--_drag": `${drag}px` } : {}) } as CSSProperties;

  return (
    <div
      ref={rootRef}
      role="radiogroup"
      aria-label={rest["aria-label"]}
      className={styles.root}
      style={style}
      data-size={size}
      data-hide-icons={hideIcons}
      data-style={thumbStyle}
      data-shape={shape}
      data-thumb-pressed={thumbPressed}
      data-dragging={drag !== null}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={reset}
    >
      {selectedIndex >= 0 && <span ref={thumbRef} className={styles.thumb} data-disabled={Boolean(items[selectedIndex]?.disabled)} aria-hidden="true" />}
      {items.map((item, index) => (
        <button
          key={item.id}
          type="button"
          role="radio"
          aria-checked={index === selectedIndex}
          tabIndex={index === entryIndex ? 0 : -1}
          disabled={item.disabled}
          className={styles.segment}
          data-active={index === activeIndex}
          data-pressed={pressedIndex === index}
          onKeyDown={(event) => onKeyDown(event, index)}
          // Pointer selection is handled on the track (tap and drag); this covers keyboard and assistive tech.
          onClick={(event) => {
            if (event.detail === 0) commit(index);
          }}
        >
          {item.icon && <Icon name={item.icon} size="var(--segmented-control-icon-size)" weight={500} className={styles.icon} />}
          <span className={styles.label}>{item.label}</span>
        </button>
      ))}
    </div>
  );
}
