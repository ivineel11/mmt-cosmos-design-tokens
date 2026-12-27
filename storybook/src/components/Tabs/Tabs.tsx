import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { Badge, type BadgeProps } from "../Badge/Badge";
import { Icon, type IconName } from "../Icon/Icon";
import styles from "./Tabs.module.css";

export type TabItem = {
  id: string;
  label: string;
  /** Primary only, and required there in product use. */
  icon?: IconName;
  /** A count or a dot. Never shown on a disabled tab. */
  badge?: Pick<BadgeProps, "type" | "count" | "intent" | "emphasis">;
  disabled?: boolean;
};

export type TabsProps = {
  /** Primary puts an icon above the label; Secondary is label only. */
  type?: "primary" | "secondary";
  items: TabItem[];
  /** The selected tab. Leave undefined for an uncontrolled list starting at the first enabled tab. */
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** auto is fixed when every tab fits at its hug width, and scrollable otherwise. */
  layout?: "auto" | "fixed" | "scrollable";
  /** The 1px track line under the row. */
  showTrack?: boolean;
  /** Names the group for assistive tech, such as "Lines of business". */
  "aria-label": string;
  /** Prefix for tab and panel ids, so tabs can point at their panels with aria-controls. */
  idPrefix?: string;
};

/** What a badge adds to the tab name: "3 new" or "new". */
const badgeText = (badge: TabItem["badge"]) => (!badge ? "" : badge.type === "dot" ? "new" : badge.count ? `${badge.count > 99 ? "99+" : badge.count} new` : "");

/** Tabs: components/tab.md (Figma 694:2811 and 697:59). */
export function Tabs({ type = "secondary", items, value, defaultValue, onChange, layout = "auto", showTrack = true, idPrefix, ...rest }: TabsProps) {
  const [inner, setInner] = useState(defaultValue);
  const requested = items.findIndex((item) => item.id === (value ?? inner));
  // Enter at the nearest available tab, preferring the earlier one in a tie.
  // A missing choice starts at the first enabled tab. Only the host can change value.
  const entry = items.reduce((nearest, item, index) => {
    if (item.disabled) return nearest;
    return nearest < 0 || Math.abs(index - requested) < Math.abs(nearest - requested) ? index : nearest;
  }, -1);
  const selected = value ?? items[entry]?.id;
  if (value === undefined && selected !== undefined && selected !== inner) setInner(selected);
  const listRef = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);
  const [indicator, setIndicator] = useState<{ x: number; width: number } | null>(null);

  // Size the indicator to the selected tab, inset by the tab padding, and keep it in view.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const tabs = Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]'));
    const index = tabs.findIndex(item => item.getAttribute("aria-selected") === "true");
    // WebKit and older WebViews cannot round max-content in CSS. Measure
    // the unpadded text, in local coordinates, before sizing the indicator.
    const labels = layout === "scrollable" && !CSS.supports("width", "calc-size(max-content, round(up, size, 1%))")
      ? Array.from(list.querySelectorAll<HTMLElement>("." + styles.text))
      : [];
    const measure = () => {
      if (!list.clientWidth) return;
      if (labels.length) {
        const widths = labels.map(text => Math.ceil(parseFloat(getComputedStyle(text).width)));
        labels.forEach((text, i) => {
          if (widths[i] > 0) text.parentElement!.style.width = widths[i] + "px";
        });
      }
      // Tabs sit edge to edge. Sum their fractional CSS widths in the list's
      // own coordinates so ancestor zoom and rotation cannot distort the result.
      const row = getComputedStyle(list);
      const rowWidth = parseFloat(row.width);
      // The moving indicator can briefly extend scrollWidth after a resize.
      // Only the tabs determine whether Auto has become scrollable.
      if (layout === "auto") {
        const total = tabs.reduce((sum, item) => sum + parseFloat(getComputedStyle(item).width), 0);
        setOverflows(Math.round(total) > Math.round(rowWidth));
      }
      if (index < 0) return;
      const tab = tabs[index];
      const rtl = row.direction === "rtl";
      const style = getComputedStyle(tab);
      const inset = parseFloat(style.paddingLeft);
      const tabWidth = parseFloat(style.width);
      let start = 0;
      for (let i = 0; i < index; i++) start += parseFloat(getComputedStyle(tabs[i]).width);
      // Anchor at inline start. In RTL a left-based offset from the previous
      // viewport can extend the scroll range while the underline is moving.
      const x = (rtl ? -1 : 1) * (start + inset);
      const width = tabWidth - 2 * inset;
      setIndicator(previous => previous?.x === x && previous.width === width ? previous : { x, width });
      const scroll = rtl ? -list.scrollLeft : list.scrollLeft;
      if (start < scroll || start + tabWidth > scroll + rowWidth) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const target = Math.max(0, start - inset);
        list.scrollTo({ left: rtl ? -target : target, behavior: reduced ? "instant" : "smooth" });
      }
    };
    measure();
    // Defer writes triggered by font swaps until resize delivery ends.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      if (!labels.length) return measure();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    observer.observe(list);
    // Font and badge changes can move the selected tab without resizing the list.
    tabs.forEach(item => observer.observe(item));
    labels.forEach(text => observer.observe(text));
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      labels.forEach(text => text.parentElement?.style.removeProperty("width"));
    };
  }, [selected, items, type, layout]);

  const select = (id: string) => {
    if (value === undefined) setInner(id);
    onChange?.(id);
  };

  // Manual activation: arrows move focus, Enter or Space selects. Disabled tabs are skipped.
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const tabs = [...(listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)') ?? [])];
    const current = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (current < 0) return;
    const next =
      event.key === "ArrowRight" ? (current + 1) % tabs.length : event.key === "ArrowLeft" ? (current - 1 + tabs.length) % tabs.length : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : -1;
    if (next < 0) return;
    event.preventDefault();
    tabs[next].focus();
  };

  const selectedItem = items.find((item) => item.id === selected);

  return (
    <div className={styles.bar} data-track={showTrack}>
      <div ref={listRef} role="tablist" aria-label={rest["aria-label"]} className={styles.list} data-type={type} data-layout={layout}
        data-scrollable={layout === "scrollable" || (layout === "auto" && overflows)}>
        {items.map((item, index) => {
          const isSelected = item.id === selected;
          const badge = !item.disabled && item.badge && (item.badge.type === "dot" || (item.badge.count ?? 0) > 0) ? item.badge : undefined;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={idPrefix ? `${idPrefix}-tab-${item.id}` : undefined}
              aria-controls={idPrefix ? `${idPrefix}-panel-${item.id}` : undefined}
              aria-selected={isSelected}
              // A badge adds to the name: "Rooms, 3 new". The visual badge is hidden.
              aria-label={badge ? `${item.label}, ${badgeText(badge)}` : undefined}
              onKeyDown={onKeyDown}
              tabIndex={index === entry ? 0 : -1}
              disabled={item.disabled}
              className={styles.tab}
              onClick={() => select(item.id)}
            >
              {type === "primary" && item.icon && (
                <span className={styles.iconSlot}>
                  <Icon name={item.icon} size="var(--tab-primary-icon-size)" />
                  {badge && <Badge {...badge} className={styles.iconBadge} />}
                </span>
              )}
              <span className={styles.label}>
                {layout === "scrollable" ? <span className={styles.text}>{item.label}</span> : item.label}
              </span>
              {type === "secondary" && badge && <Badge {...badge} />}
            </button>
          );
        })}
        {indicator && selectedItem && (
          <span className={styles.indicator} data-disabled={Boolean(selectedItem.disabled)} style={{ width: indicator.width, transform: `translateX(${indicator.x}px)` }} />
        )}
      </div>
    </div>
  );
}
