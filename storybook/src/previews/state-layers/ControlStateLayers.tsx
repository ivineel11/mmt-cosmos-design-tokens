// Storybook only. Keep the real panels mounted so each press can be repeated.
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import tokens from "../../../../dist/web/tokens";
import { SegmentedControl, type SegmentItem, type SegmentedControlProps } from "../../components/SegmentedControl/SegmentedControl";
import { Snackbar } from "../../components/Snackbar/Snackbar";
import { TooltipBubble } from "../../components/Tooltip/Tooltip";
import { Ratio, StateLayerBoard, type Opacity, type Row } from "./StateLayerBoard";
import { PreviewSelect } from "./StateLayerPreview";
import { actionPaint, segmentPaint, type Action, type Panel, type Phase, type Surface, type Thumb, type Tone } from "./controlPaint";
import board from "./StateLayerBoard.module.css";
import styles from "./ControlStateLayers.module.css";

const kinds = ["Snackbar", "Tooltip", "Segmented Control"] as const;
type Kind = typeof kinds[number];
const actions = {
  Snackbar: ["Action", "Close"],
  Tooltip: ["Primary", "Secondary", "Close"],
} as const;
const messages: Record<Tone, [string, string]> = {
  inverse: ["Trip saved", "Undo"],
  neutral: ["Trip saved", "Undo"],
  info: ["New fares", "View"],
  success: ["Trip saved", "Undo"],
  caution: ["Fare change", "View"],
  danger: ["Save failed", "Retry"],
};
const columns = ["Default", "Hover", "Pressed", "Live"] as const;
const segmentColumns = ["Default", "Selected press", "Unselected press", "Live"] as const;
const items: SegmentItem[] = [
  { id: "flights", label: "Flights", icon: "flight" },
  { id: "trains", label: "Trains", icon: "train" },
];

type PanelProps = Row & Opacity & {
  panel: Panel;
  column: typeof columns[number];
  target: Action;
};

function PanelSample({ brand, recipe, panel, column, hover, pressed, target }: PanelProps) {
  const interactive = column === "Live";
  const [live, setLive] = useState<{ action: Action; phase: Phase } | null>(null);
  const active = live?.action ?? target;
  const phase = interactive ? live?.phase ?? "Default" : column;
  const alpha = (phase === "Hover" ? hover : pressed) / 100;
  const measurements = actions[panel.kind].map(action => ({
    action, ...actionPaint(brand, panel, action, recipe, action === active ? phase : "Default", alpha),
  }));
  const current = measurements.find(pair => pair.action === active)!;
  const colours = { "--sample-bg": current.bg, "--sample-label": current.fg } as CSSProperties;

  function track(element: EventTarget, phase: Phase) {
    const button = element instanceof Element && element.closest("button");
    if (!button) return setLive(null);
    const action = button.hasAttribute("aria-label") ? "Close"
      : panel.kind === "Snackbar" ? "Action" : button.matches(":last-child") ? "Primary" : "Secondary";
    setLive({ action, phase });
  }

  return (
    <td data-state={column} data-phase={phase} data-target={active} style={colours}>
      <div className={`${board.sample} ${styles.panel}`} inert={!interactive}
        onPointerOver={e => track(e.target, e.buttons === 1 ? "Pressed" : "Hover")}
        onPointerDown={e => { if (e.button === 0) track(e.target, "Pressed"); }}
        onPointerUp={e => e.pointerType === "mouse" ? track(e.target, "Hover") : setLive(null)}
        onPointerLeave={() => setLive(null)}
        onPointerCancel={() => setLive(null)}
        onFocus={e => { if (e.target.matches(":focus-visible")) track(e.target, "Default"); }}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setLive(null); }}
        onKeyDownCapture={e => { if (e.key === " " || e.key === "Enter") track(e.target, "Pressed"); }}
        onKeyUpCapture={e => { if (e.key === " " || e.key === "Enter") track(e.target, "Default"); }}
      >
        {panel.kind === "Snackbar" ? (
          <Snackbar message={messages[panel.tone][0]} icon={false} duration="indefinite"
            action={{ label: messages[panel.tone][1] }} showClose
            appearance={panel.tone === "inverse" ? "inverse" : "tinted"}
            intent={panel.tone === "inverse" ? "neutral" : panel.tone} />
        ) : (
          <TooltipBubble type="rich" title="Watch fares?" surface={panel.surface}
            primaryAction={{ label: "Track" }} secondaryAction={{ label: "Skip" }} showClose />
        )}
      </div>
      <small className={board.fill}><bdi dir="ltr">{active} · {current.bg}</bdi></small>
      <small className={board.ratios}>
        {measurements.map(({ action, fg, bg, min }) => <Ratio key={action} label={action} fg={fg} bg={bg} min={min} />)}
      </small>
    </td>
  );
}

type SegmentProps = Row & Pick<SegmentedControlProps, "size" | "shape"> & {
  column: typeof segmentColumns[number];
  pressed: number;
  thumb: Thumb;
  choice: string;
  onChange: (id: string) => void;
};

function SegmentSample({ brand, title, recipe, column, pressed, thumb, size, shape, choice, onChange }: SegmentProps) {
  const interactive = column === "Live";
  const ref = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState<"Default" | "Selected press" | "Unselected press">("Default");
  const [keyHeld, setKeyHeld] = useState(false);

  // Follow the component's own press and drag decisions, including cancelled
  // gestures. Reimplementing hit testing here would drift as the thumb moves.
  useLayoutEffect(() => {
    const root = ref.current;
    if (!interactive || !root) return;
    const observer = new MutationObserver(() => {
      setPointer(root.querySelector('[data-thumb-pressed="true"]') ? "Selected press" :
        root.querySelector('[data-pressed="true"][data-active="false"]') ? "Unselected press" : "Default");
    });
    observer.observe(root, { subtree: true, attributeFilter: ["data-thumb-pressed", "data-pressed"] });
    return () => observer.disconnect();
  }, [interactive]);

  // Moving focus to the other segment during pointerdown blurs the previous
  // button. Clear only a keyboard press on blur, leaving the gesture intact.
  const state = interactive ? (keyHeld ? "Selected press" : pointer) : column;
  const selected = state !== "Unselected press";
  const held = state !== "Default";
  const { bg, fg, icon, border } = segmentPaint(brand, thumb, selected, recipe, held, pressed / 100);
  const colours = {
    "--sample-bg": bg, "--sample-label": fg, "--sample-icon": icon, "--sample-border": border,
  } as CSSProperties;
  return (
    <td data-state={column} data-phase={held ? "Pressed" : "Default"} style={colours}>
      <div ref={ref} className={`${board.sample} ${styles.segments}`} inert={!interactive} data-selected={selected} dir="ltr"
        onKeyDownCapture={e => { if (e.key === " " || e.key === "Enter") setKeyHeld(true); }}
        onKeyUpCapture={() => setKeyHeld(false)} onBlur={() => setKeyHeld(false)}>
        <SegmentedControl aria-label={title + " travel services"} items={items} thumbStyle={thumb} size={size}
          shape={shape} value={choice} onChange={onChange} />
      </div>
      <small className={board.fill}><bdi dir="ltr">{selected ? "Selected" : "Unselected"} · {bg}</bdi></small>
      <small className={board.ratios}>
        <Ratio label="Label" fg={fg} bg={bg} min={selected ? 3 : 4.5} />
        <Ratio label="Icon" fg={icon} bg={bg} />
        {selected && thumb !== "neutral" &&
          <Ratio label={border ? "Outline" : "Thumb"} fg={border ?? bg} bg={tokens["segmented-control"].track} />}
      </small>
    </td>
  );
}

export function ControlStateLayers({ initial }: { initial: Kind }) {
  const [kind, setKind] = useState<Kind>(initial);
  const [tone, setTone] = useState<Tone>("neutral");
  const [surface, setSurface] = useState<Surface>("light");
  const [snackAction, setSnackAction] = useState<Action>("Action");
  const [tipAction, setTipAction] = useState<Action>("Primary");
  const [thumb, setThumb] = useState<Thumb>("neutral");
  const [size, setSize] = useState<SegmentProps["size"]>("medium");
  const [shape, setShape] = useState<SegmentProps["shape"]>("rounded");
  const [choice, setChoice] = useState("flights");
  const segments = kind === "Segmented Control";
  const target = kind === "Snackbar" ? snackAction : tipAction;

  return (
    <StateLayerBoard kind={kind} kinds={kinds} onKindChange={setKind} columns={segments ? segmentColumns : columns}
      pressOnly={segments} hint={segments ? "Press or drag" : "Hover or press"}
      sample={(row, column, opacity) => segments ? (
        <SegmentSample key={column} {...row} column={column as SegmentProps["column"]} pressed={opacity.pressed}
          {...{ thumb, size, shape, choice }} onChange={setChoice} />
      ) : (
        <PanelSample key={kind + column} {...row} {...opacity} column={column as PanelProps["column"]} target={target}
          panel={kind === "Snackbar" ? { kind, tone } : { kind, surface }} />
      )}
      guidance={<>
        <p>{segments ? "Press or drag either segment. The outline and solid thumb are measured against the track." :
          "Choose a control for the fixed samples. In Live, the swatch follows each button. Press replaces hover and the preview stays open."}</p>
        <p>↓ marks results below 3:1 for icons, brand colors and info blue, or 4.5:1 for other text. WCAG AA requires 4.5:1 for all normal text.</p>
      </>}>
      {kind === "Snackbar" && (
        <PreviewSelect aria-label="Snackbar tone" value={tone} onChange={e => setTone(e.target.value as Tone)}>
          <option value="inverse">Inverse</option>
          <option value="neutral">Tinted neutral</option>
          <option value="info">Tinted info</option>
          <option value="success">Tinted success</option>
          <option value="caution">Tinted caution</option>
          <option value="danger">Tinted danger</option>
        </PreviewSelect>
      )}
      {kind === "Tooltip" && (
        <PreviewSelect aria-label="Tooltip surface" value={surface} onChange={e => setSurface(e.target.value as Surface)}>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
          <option value="info">Info</option>
        </PreviewSelect>
      )}
      {!segments && (
        <PreviewSelect aria-label="Fixed control" value={target}
          onChange={e => (kind === "Snackbar" ? setSnackAction : setTipAction)(e.target.value as Action)}>
          {actions[kind].map(action => <option key={action} value={action}>Test {action.toLowerCase()}</option>)}
        </PreviewSelect>
      )}
      {segments && <>
        <PreviewSelect aria-label="Thumb style" value={thumb} onChange={e => setThumb(e.target.value as Thumb)}>
          <option value="neutral">Neutral thumb</option>
          <option value="brand">Brand thumb</option>
          <option value="tinted">Tinted thumb</option>
        </PreviewSelect>
        <PreviewSelect aria-label="Size" value={size} onChange={e => setSize(e.target.value as SegmentProps["size"])}>
          <option value="medium">Medium</option>
          <option value="small">Small</option>
        </PreviewSelect>
        <PreviewSelect aria-label="Shape" value={shape} onChange={e => setShape(e.target.value as SegmentProps["shape"])}>
          <option value="rounded">Rounded</option>
          <option value="pill">Pill</option>
        </PreviewSelect>
      </>}
    </StateLayerBoard>
  );
}
