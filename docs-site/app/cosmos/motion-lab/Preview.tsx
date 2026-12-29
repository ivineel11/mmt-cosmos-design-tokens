import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Button } from "../../../../storybook/src/components/Button/Button";
import { Switch } from "../../../../storybook/src/components/Switch/Switch";
import { SegmentedControl } from "../../../../storybook/src/components/SegmentedControl/SegmentedControl";
import { Menu } from "../../../../storybook/src/components/Menu/Menu";
import menuStyles from "../../../../storybook/src/components/Menu/Menu.module.css";
import { Icon } from "../../../../storybook/src/components/Icon/Icon";
import { cssCurve, landing, type Pilot, type Treatment } from "./motion";

const options = [
  { id: "one", label: "One way" },
  { id: "round", label: "Round trip" },
  { id: "multi", label: "Multi-city" },
];
const fares = [
  { id: "best", label: "Recommended" },
  { id: "fare", label: "Lowest fare" },
  { id: "time", label: "Shortest flight" },
];

type Props = {
  pilot: Pilot;
  version: Treatment;
  reduced: boolean;
  wide: boolean;
  frame: number | null;
  active: boolean;
  stop: () => void;
};

// The live Menu portals to document.body. Attach tuning to that exact panel
// during layout so the lab cannot restyle other menus in the guide.
function Sort({
  version,
  reduced,
  frame,
}: {
  version: Treatment;
  reduced: boolean;
  frame: number | null;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("best");
  const host = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement | null>(null);
  const live = open && frame === null;
  if (open && frame !== null) setOpen(false);
  useLayoutEffect(() => {
    const id = host.current?.querySelector("[aria-controls]")?.getAttribute("aria-controls");
    if (id) panel.current = document.getElementById(id);
    const node = panel.current;
    if (!node?.isConnected) return;
    node.dataset.motionLab = "";
    node.style.setProperty("--ml-duration", (reduced ? 0 : live ? version.inMs : version.outMs) + "ms");
    node.style.setProperty("--ml-curve", cssCurve(version.ease));
    node.style.setProperty("--ml-from", String(reduced ? 1 : 1 - version.depthPercent / 100));
  }, [live, reduced, version]);
  return (
    <div className="ml-sort" ref={host}>
      <Menu
        open={live}
        onOpenChange={setOpen}
        selectionMode="single"
        value={selected}
        onValueChange={setSelected}
        items={fares}
        trigger={(p) => (
          <Button
            {...p}
            hierarchy="secondary"
            label="Sort by"
            trailingIcon="chevron-down"
            size="large"
          />
        )}
      />
      {/* A scrubbed frame must never move keyboard focus or add outside-click
        listeners. Reuse the panel's CSS and row anatomy for that inert frame. */}
      {frame !== null && frame > 0 && (
        <div
          inert
          aria-hidden
          className={menuStyles.panel + " ml-ghost"}
          data-density="comfortable"
          style={{
            opacity: frame,
            transform: "scale(" + (1 - ((1 - frame) * version.depthPercent) / 100) + ")",
          }}
        >
          <div className={menuStyles.group}>
            {fares.map((item) => (
              <div key={item.id} className={menuStyles.item}>
                <span className={menuStyles.main}>
                  <span className={menuStyles.text}>
                    <span className={menuStyles.label}>{item.label}</span>
                  </span>
                  {item.id === selected && (
                    <Icon
                      name="check"
                      size="var(--menu-trailing-icon-size-comfortable)"
                      className={menuStyles.check}
                    />
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function Preview({ pilot, version, reduced, frame, active, wide, stop }: Props) {
  const switchId = useId();
  const [checked, setChecked] = useState(false);
  const [choice, setChoice] = useState("one");
  const [keyboard, setKeyboard] = useState(false);
  const [dragRelease, setDragRelease] = useState(false);
  const replay = frame !== null;
  const instant = reduced || keyboard || replay;
  const visibleSwitch = replay ? active : checked;
  const visibleSegment = replay ? (frame >= 0.5 ? "round" : "one") : choice;
  // Interrupting one lane stops every lane. Retain each one's displayed
  // selection, even when their curves crossed the midpoint at different times.
  if (pilot === "switch" && checked !== visibleSwitch) setChecked(visibleSwitch);
  if (pilot === "segmented" && choice !== visibleSegment) setChoice(visibleSegment);
  function takeOver(keys: boolean) {
    if (replay) stop();
    setKeyboard(keys);
    setDragRelease(false);
  }
  const vars = {
    "--ml-curve": cssCurve(version.ease),
    "--ml-in": (instant ? 0 : version.inMs) + "ms",
    "--ml-out": (instant ? 0 : version.outMs) + "ms",
    "--ml-landing": cssCurve(landing(version)),
    "--ml-press": String(reduced ? 1 : 1 - version.depthPercent / 100),
    "--ml-scale": String(reduced ? 1 : 1 - ((frame ?? 0) * version.depthPercent) / 100),
    "--ml-progress": frame ?? 0,
  } as CSSProperties;
  return (
    <div
      className="ml-example"
      style={vars}
      data-replay={replay}
      data-active={replay && active}
      data-landing={dragRelease}
      data-wide={wide}
      onPointerDownCapture={() => takeOver(false)}
      onPointerUpCapture={(event) => {
        if (pilot === "segmented")
          setDragRelease(!!event.currentTarget.querySelector('[data-dragging="true"]'));
      }}
      onKeyDownCapture={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (
          event.key === " " || event.key === "Enter" ||
          ((pilot === "segmented" || pilot === "menu") && event.key.startsWith("Arrow"))
        ) takeOver(true);
      }}
    >
      {pilot === "button" && (
        <Button
          className="ml-press"
          size="large"
          label="Show flights"
          onKeyDown={(e) => e.currentTarget.removeAttribute("data-outside")}
          onPointerDown={(e) => e.currentTarget.removeAttribute("data-outside")}
          onPointerLeave={(e) => {
            if (e.buttons) e.currentTarget.setAttribute("data-outside", "");
          }}
          onPointerMove={(e) => {
            if (!e.buttons) return;
            // Touch can retain capture outside the button. Test its stationary hit box.
            const { left, top, right, bottom } = e.currentTarget.getBoundingClientRect();
            e.currentTarget.toggleAttribute(
              "data-outside",
              e.clientX < left || e.clientX >= right || e.clientY < top || e.clientY >= bottom,
            );
          }}
        />
      )}
      {pilot === "switch" && (
        <label htmlFor={switchId} className="ml-toggle">
          Non-stop only
          <Switch id={switchId} checked={visibleSwitch} onChange={setChecked} />
        </label>
      )}
      {pilot === "segmented" && (
        <SegmentedControl
          aria-label="Trip type"
          items={options}
          value={visibleSegment}
          onChange={setChoice}
        />
      )}
      {pilot === "menu" && <Sort frame={frame} version={version} reduced={reduced || keyboard} />}
    </div>
  );
}
