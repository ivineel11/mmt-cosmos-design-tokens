import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "../label-alignment";
import styles from "./Slider.module.css";

type Value = number | [number, number];

export type SliderProps = {
  /** A number for a single slider; a [min, max] pair makes it a range slider. Leave undefined for uncontrolled. */
  value?: Value;
  defaultValue?: Value;
  min?: number;
  max?: number;
  /** Leave unset for Continuous. When set, thumbs snap to steps. */
  step?: number;
  /** A mark at each step. Use only with 12 steps or fewer. */
  showTicks?: boolean;
  /** Minimum distance between range thumbs. Defaults to one step or zero for a continuous range. */
  minGap?: number;
  /** Names the slider in the header and for assistive tech. */
  label: string;
  /** Formats the header, tooltip, limits and spoken value. Without a step it receives the value rounded to a whole number. Defaults to the number. */
  formatValue?: (value: number) => string;
  showHeader?: boolean;
  showLimits?: boolean;
  /** Shows the value over a thumb while it is held or focused. */
  showTooltip?: boolean;
  tooltipCaret?: boolean;
  size?: "medium" | "small";
  disabled?: boolean;
  /** Under test: a halo behind the held thumb, or the thumb grows. */
  pressStyle?: "halo" | "grow";
  /** Fires as the value changes during a drag. */
  onChange?: (value: Value) => void;
  /** Fires once per completed tap, drag or keyboard change. Cancelled gestures restore the preview without committing. */
  onChangeEnd?: (value: Value) => void;
};

type ThumbState = "default" | "hover" | "pressed" | "dragged";

// A short last interval still ends at max. Round grid arithmetic at the
// precision of its inputs so that e.g. 3 × 0.1 is announced as 0.3.
function decimalPlaces(value: number) {
  const [digits, exponent = "0"] = String(value).split("e");
  return Math.max(0, (digits.split(".")[1]?.length ?? 0) - Number(exponent));
}

const DRAG_THRESHOLD = 4;

/** Slider: components/slider.md (Figma 811:1622). */
export function Slider({
  value,
  defaultValue,
  min = 0,
  max = 100,
  step,
  showTicks = false,
  minGap,
  label,
  formatValue,
  showHeader = true,
  showLimits = false,
  showTooltip = true,
  tooltipCaret = true,
  size = "medium",
  disabled = false,
  pressStyle = "halo",
  onChange,
  onChangeEnd,
}: SliderProps) {
  // A continuous drag lands between whole numbers, so every label shows the rounded value.
  const format = (v: number) => (formatValue ?? String)(step ? v : Math.round(v));
  const [inner, setInner] = useState<Value>(defaultValue ?? min);
  const current = value ?? inner;
  const isRange = Array.isArray(current);
  const values = isRange ? current : [current];
  const gap = isRange ? Math.min(max - min, Math.max(0, minGap ?? step ?? 0)) : 0;

  const labelId = useId();
  const rowRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<{ index: number; state: "pressed" | "dragged" } | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null); // thumb showing the focus ring
  const press = useRef<{ id: number; x: number; y: number; index: number; dragging: boolean; initial: Value; latest: Value } | null>(null);

  const pct = (v: number) => (max === min ? 0 : (v - min) / (max - min));
  const precision = Math.min(100, Math.max(...[min, max, step ?? 0, gap].map(decimalPlaces)));
  const clean = (v: number) => step ? Number(v.toFixed(precision)) : v;
  const stepAt = (i: number) => clean(min + i * (step ?? 0));
  const lower = (index: number) => isRange && index === 1 ? Math.max(min, clean(values[0] + gap)) : min;
  const upper = (index: number) => isRange && index === 0 ? Math.min(max, clean(values[1] - gap)) : max;
  const snap = (index: number, raw: number) => {
    const low = lower(index);
    const high = upper(index);
    if (raw <= low) return low;
    if (raw >= high) return high;
    if (!step) return raw;
    const i = Math.floor((raw - min) / step);
    const left = Math.max(low, stepAt(i));
    const right = Math.min(high, stepAt(i + 1));
    return raw < (left + right) / 2 ? left : right;
  };

  const change = (next: Value) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  const update = (index: number, raw: number) => {
    const next = snap(index, raw);
    if (next === values[index]) return current;
    const nextValue: Value = isRange ? (index === 0 ? [next, values[1]] : [values[0], next]) : next;
    change(nextValue);
    return nextValue;
  };

  /** Value under a viewport x, mapped onto the inset travel. */
  const valueAt = (clientX: number) => {
    const row = rowRef.current!;
    const rect = row.getBoundingClientRect();
    const thumb = parseFloat(getComputedStyle(row).getPropertyValue("--_thumb")) || 0;
    const ratio = (clientX - rect.left - thumb / 2) / Math.max(1, rect.width - thumb);
    return min + Math.min(1, Math.max(0, ratio)) * (max - min);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0 || press.current) return;
    const target = valueAt(event.clientX);
    // A tap moves the nearest thumb; between two thumbs at the same point, the one that can move that way.
    const index = !isRange ? 0 : Math.abs(target - values[0]) < Math.abs(target - values[1]) || (values[0] === values[1] && target < values[0]) ? 0 : 1;
    event.currentTarget.setPointerCapture(event.pointerId);
    press.current = { id: event.pointerId, x: event.clientX, y: event.clientY, index, dragging: false, initial: current, latest: current };
    setActive({ index, state: "pressed" });
    setFocused(null); // a press hides a ring the keyboard left, as :focus-visible does
    (rowRef.current?.querySelectorAll<HTMLElement>('[role="slider"]')[index])?.focus({ preventScroll: true });
  };
  const cancelPress = (event: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || p.id !== event.pointerId) return;
    press.current = null;
    setActive(null);
    // Undo the live preview for controlled and uncontrolled sliders alike.
    if (p.latest !== p.initial) change(p.initial);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || p.id !== event.pointerId) return;
    if (!p.dragging) {
      const dx = Math.abs(event.clientX - p.x);
      const dy = Math.abs(event.clientY - p.y);
      if (dy > DRAG_THRESHOLD && dy > dx) return cancelPress(event);
      if (dx < DRAG_THRESHOLD) return;
      p.dragging = true;
      setActive({ index: p.index, state: "dragged" });
    }
    p.latest = update(p.index, valueAt(event.clientX));
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || p.id !== event.pointerId) return;
    press.current = null;
    setActive(null);
    // A tap waits for release so a vertical scroll never changes the filter.
    const result = p.dragging ? p.latest : update(p.index, valueAt(p.x));
    onChangeEnd?.(result);
  };

  const onKeyDown = (index: number) => (event: KeyboardEvent<HTMLSpanElement>) => {
    if (disabled) return;
    const unit = step ?? (max - min) / 100;
    const page = Math.max(unit, (max - min) / 10);
    const v = values[index];
    // From a partial endpoint, go back to the adjacent grid stop.
    const adjacent = (direction: number) => {
      if (!step) return v + direction * unit;
      const i = Math.round((v - min) / step);
      const nearest = stepAt(i);
      return (nearest - v) * direction > 0 ? nearest : stepAt(i + direction);
    };
    const next =
      event.key === "ArrowRight" || event.key === "ArrowUp" ? adjacent(1)
        : event.key === "ArrowLeft" || event.key === "ArrowDown" ? adjacent(-1)
          : event.key === "PageUp" ? v + page
            : event.key === "PageDown" ? v - page
              : event.key === "Home" ? min
                : event.key === "End" ? max
                  : null;
    if (next === null) return;
    event.preventDefault();
    setFocused(index); // the keyboard took over from a press, as :focus-visible does
    const result = update(index, next);
    onChangeEnd?.(result);
  };

  const headerValue = isRange ? `${format(values[0])} – ${format(values[1])}` : format(values[0]);
  const fillStart = isRange ? pct(values[0]) : 0;
  const fillEnd = pct(values[values.length - 1]);
  const at = (ratio: number, width = "100%") => `calc(var(--_thumb) / 2 + (${width} - var(--_thumb)) * ${ratio})`;
  const positionAt = (v: number) => ({ "--_center": at(pct(v), "var(--_track-width)") } as CSSProperties);
  const ticks = showTicks && step ? Array.from({ length: Math.floor((max - min) / step) + 1 }, (_, i) => stepAt(i)) : [];
  if (ticks.length && ticks[ticks.length - 1] < max) ticks.push(max);
  const thumbState = (index: number): ThumbState => (disabled ? "default" : active?.index === index ? active.state : hovered === index && active === null ? "hover" : "default");

  return (
    // A labelled group, marked disabled as a whole so its greyed text reads as an inactive control.
    <div role="group" aria-labelledby={showHeader ? labelId : undefined} aria-label={showHeader ? undefined : label} aria-disabled={disabled || undefined} className={styles.root} data-size={size} data-disabled={disabled} data-press={pressStyle}>
      {showHeader && (
        <div className={styles.header}>
          <span id={labelId} className={styles.label}>{label}</span>
          <span className={styles.value} aria-hidden="true">
            {headerValue}
          </span>
        </div>
      )}
      <div className={styles.body} data-tooltip={showTooltip}>
        <div ref={rowRef} className={styles.row} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={cancelPress} onLostPointerCapture={cancelPress}>
          <span className={styles.track} />
          {/* Single: from the track start to the thumb. Range: between the two thumbs. */}
          <span
            className={styles.fill}
            style={isRange ? { left: at(fillStart), width: `calc((100% - var(--_thumb)) * ${fillEnd - fillStart})` } : { left: 0, width: at(fillEnd) }}
          />
          {ticks.map((t) => (
            <span key={t} className={styles.tick} style={positionAt(t)} data-active={pct(t) >= fillStart && pct(t) <= fillEnd} />
          ))}
          {values.map((v, index) => {
            const state = thumbState(index);
            const name = isRange ? `${index === 0 ? "Minimum" : "Maximum"} ${label.charAt(0).toLowerCase()}${label.slice(1)}` : label;
            return (
              <span key={index} style={positionAt(v)}>
                {pressStyle === "halo" && <span className={styles.halo} data-state={state} />}
                <span
                  role="slider"
                  tabIndex={disabled ? -1 : 0}
                  aria-label={name}
                  aria-valuemin={lower(index)}
                  aria-valuemax={upper(index)}
                  aria-valuenow={v}
                  aria-valuetext={format(v)}
                  aria-disabled={disabled || undefined}
                  className={styles.thumb}
                  data-state={state}
                  data-focus-visible={focused === index}
                  onKeyDown={onKeyDown(index)}
                  onPointerEnter={event => { if (event.pointerType !== "touch") setHovered(index); }}
                  onPointerLeave={() => setHovered((h) => (h === index ? null : h))}
                  onFocus={(event) => setFocused(!press.current && event.currentTarget.matches(":focus-visible") ? index : null)}
                  onBlur={() => setFocused((f) => (f === index ? null : f))}
                />
                {showTooltip && !disabled && (active?.index === index || focused === index) && (
                  <span className={styles.tooltip} data-caret={tooltipCaret} data-lifted={active?.index === index} aria-hidden="true">
                    <span className={styles.tooltipText}>{format(v)}</span>
                  </span>
                )}
              </span>
            );
          })}
        </div>
        {showLimits && (
          <div className={styles.limits} aria-hidden="true">
            <span>{format(min)}</span>
            <span>{format(max)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
