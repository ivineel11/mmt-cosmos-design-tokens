// Storybook only. The fixed specimens and live controls use the same paint
// functions so the measured pairs follow the selected brand and interaction.
import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Input } from "../../components/Input/Input";
import { PhoneInput } from "../../components/PhoneInput/PhoneInput";
import { Slider } from "../../components/Slider/Slider";
import { Switch } from "../../components/Switch/Switch";
import { Ratio, StateLayerBoard, type Row } from "./StateLayerBoard";
import { PreviewSelect } from "./StateLayerPreview";
import { inputPaint, sliderPaint, switchPaint, type Levels, type Phase } from "./formPaint";
import board from "./StateLayerBoard.module.css";
import styles from "./FormStateLayers.module.css";

const kinds = ["Switch", "Slider", "Input"] as const;
const columns = ["Default", "Hover", "Pressed", "Live"] as const;
const sliderColumns = ["Default", "Hover", "Pressed", "Dragged", "Live"] as const;
const fields = ["Filled", "Empty", "Error", "Read-only", "Phone"] as const;
type Kind = typeof kinds[number];
type Field = typeof fields[number];
type Size = "medium" | "small";
type Sample = { row: Row; levels: Levels; column: typeof columns[number] };

function usePointerPhase() {
  const [phase, setPhase] = useState<Phase>("Default");
  const reset = () => setPhase("Default");
  return {
    phase, setPhase,
    events: {
      onPointerEnter: (e: PointerEvent) => { if (e.pointerType !== "touch") setPhase(e.buttons === 1 ? "Pressed" : "Hover"); },
      onPointerDown: (e: PointerEvent) => { if (e.button === 0) setPhase("Pressed"); },
      onPointerUp: (e: PointerEvent) => setPhase(e.pointerType === "mouse" ? "Hover" : "Default"),
      onPointerLeave: reset,
      onPointerCancel: reset,
    },
  };
}

type SwitchSampleProps = Sample & { size: Size; showIcon: boolean; on: boolean; onChange: (on: boolean) => void };

function SwitchSample({ row, column, levels, size, on, showIcon, onChange }: SwitchSampleProps) {
  const { phase: pointer, setPhase, events } = usePointerPhase();
  const live = column === "Live";
  const phase = live ? pointer : column;
  const { track, thumb, icon } = switchPaint(row, phase, levels, on);
  const colours = { "--sample-bg": track, "--sample-icon": icon } as CSSProperties;
  return (
    <td data-state={column} data-phase={phase} style={colours}>
      <div className={`${board.sample} ${styles.toggle}`} inert={!live}>
        <Switch {...events} aria-label={row.title + " fare alerts"} checked={on} showIcon={showIcon} size={size} onChange={onChange}
          onKeyDown={e => { if (e.key === " " || e.key === "Enter") setPhase("Pressed"); }}
          onKeyUp={e => { if (e.key === " " || e.key === "Enter") setPhase("Default"); }}
          onBlur={() => setPhase("Default")} />
      </div>
      <small className={board.fill}><bdi dir="ltr">{live ? phase : "Track"} · {track}</bdi></small>
      <small className={board.ratios}>
        <Ratio label="Thumb" fg={thumb} bg={track} />
        {showIcon && <Ratio label="Icon" fg={icon} bg={thumb} />}
      </small>
    </td>
  );
}

type SliderSampleProps = Omit<Sample, "column"> & {
  column: typeof sliderColumns[number]; size: Size; range: boolean; grow: boolean;
};
type Thumb = { phase: Phase | "Dragged"; index: number };

function SliderSample({ row, column, levels, size, range, grow }: SliderSampleProps) {
  const live = column === "Live";
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Thumb>({ phase: "Default", index: 0 });

  // The real Slider decides which thumb wins, when a drag starts, and when
  // vertical movement cancels it. Its first change while held marks a drag.
  useLayoutEffect(() => {
    const root = ref.current;
    if (!live || !root) return;
    const thumbs = Array.from(root.querySelectorAll<HTMLElement>('[role="slider"]'));
    const observer = new MutationObserver(changes => {
      const index = thumbs.findIndex(t => t.dataset.state !== "default");
      const thumb = thumbs[index];
      const moved = changes.some(c => c.target === thumb && c.attributeName === "aria-valuenow");
      setActive(previous => ({
        index: Math.max(0, index),
        phase: !thumb ? "Default" : thumb.dataset.state === "hover" ? "Hover"
          : moved || previous.phase === "Dragged" ? "Dragged" : "Pressed",
      }));
    });
    for (const thumb of thumbs) observer.observe(thumb, { attributeFilter: ["data-state", "aria-valuenow"] });
    return () => observer.disconnect();
  }, [live]);

  const phase = live ? active.phase : column;
  const { halo, track, thumb } = sliderPaint(row, phase, levels, grow);
  const swatch = grow ? track : halo;
  const colours = { "--sample-bg": swatch, "--sample-track": track, "--sample-thumb": thumb } as CSSProperties;
  return (
    <td data-state={column} data-phase={phase} style={colours}>
      <div ref={ref} className={`${board.sample} ${styles.slider}`} inert={!live} dir="ltr"
        data-min={range && live && active.index === 0} data-phase={phase}>
        <Slider label={row.title + " fare"} showHeader={false} size={size}
          defaultValue={range ? [25, 68] : 56} minGap={15} pressStyle={grow ? "grow" : "halo"} />
      </div>
      <small className={board.fill}><bdi dir="ltr">{live ? phase : grow ? "Track" : phase === "Default" ? "Canvas" : "Halo"} · {swatch}</bdi></small>
      <small className={board.ratios}>
        <Ratio label="Thumb" fg={thumb} bg={track} />
        <Ratio label="Track" fg={track} bg={halo} />
      </small>
    </td>
  );
}

function InputSample({ row, column, levels, field }: Sample & { field: Field }) {
  const { phase: pointer, events } = usePointerPhase();
  const [focused, setFocused] = useState(false);
  const [filled, setFilled] = useState(field !== "Empty");
  const live = column === "Live";
  const phase = live ? focused && pointer !== "Pressed" ? "Active" : pointer : column;
  const error = field === "Error";
  const { bg, border, label, value } = inputPaint(row, phase, levels, error);
  const colours = { "--sample-bg": bg, "--sample-label": label, "--sample-border": border } as CSSProperties;
  const picker = field === "Read-only";
  return (
    <td data-state={column} data-phase={phase} style={colours}>
      <div className={`${board.sample} ${styles.input}`} inert={!live} {...events}
        onFocus={() => setFocused(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
        {field === "Phone" ? (
          <PhoneInput label="Mobile" defaultValue="9876543210" onValueChange={v => setFilled(!!v.nationalNumber)} />
        ) : (
          <Input label={picker ? "Destination" : error ? "Promo code" : "First name"}
            defaultValue={picker ? "Goa" : error ? "FLY20" : field === "Empty" ? "" : "Anika"}
            autoComplete="off" invalid={error} readOnly={picker} clearable={!picker}
            onChange={e => setFilled(!!e.target.value)} />
        )}
      </div>
      <small className={board.fill}><bdi dir="ltr">{live ? phase : "Fill"} · {bg}</bdi></small>
      <small className={board.ratios}>
        <Ratio label="Label" fg={label} bg={bg} min={4.5} />
        {filled && <Ratio label="Value" fg={value} bg={bg} min={4.5} />}
        <Ratio label="Outline" fg={border} bg={bg} />
      </small>
    </td>
  );
}

export function FormStateLayers({ initial }: { initial: Kind }) {
  const [kind, setKind] = useState<Kind>(initial);
  const [size, setSize] = useState<Size>("medium");
  const [on, setOn] = useState(true);
  const [showIcon, setShowIcon] = useState(true);
  const [range, setRange] = useState(false);
  const [grow, setGrow] = useState(false);
  const [field, setField] = useState<Field>("Filled");

  return (
    <StateLayerBoard kind={kind} kinds={kinds} onKindChange={setKind} columns={kind === "Slider" ? sliderColumns : columns}
      hint={kind === "Slider" ? "Drag a thumb" : kind === "Input" ? "Try the field" : "Toggle"}
      sample={(row, column, levels) => {
        if (kind === "Slider") return <SliderSample key={`${column}-${range}-${grow}`} {...{ row, column, levels, size, range, grow }} />;
        if (column === "Dragged") return null;
        return kind === "Switch"
          ? <SwitchSample key={column} {...{ row, column, levels, size, on, showIcon }} onChange={setOn} />
          : <InputSample key={column + field} {...{ row, column, levels, field }} />;
      }}
      guidance={<>
        <p>{kind === "Switch" ? "Toggle any live switch to compare the same setting across rows. Thumb is measured against the track, icon against the white thumb."
          : kind === "Slider" ? "Hold a thumb, then drag it. Drag replaces press. Thumb is measured against the active track, track against the halo or canvas. Grow hides the halo."
          : "Hold the field to see the press, then release to focus. The outline, label and value are measured against the field fill."}</p>
        <p>↓ marks contrast below 3:1 for controls and icons or 4.5:1 for text.</p>
      </>}>
      {kind === "Switch" && <>
        <PreviewSelect aria-label="Switch state" value={on ? "on" : "off"} onChange={e => setOn(e.target.value === "on")}>
          <option value="on">On</option>
          <option value="off">Off</option>
        </PreviewSelect>
        <PreviewSelect aria-label="Switch icon" value={showIcon ? "show" : "hide"} onChange={e => setShowIcon(e.target.value === "show")}>
          <option value="show">With icon</option>
          <option value="hide">No icon</option>
        </PreviewSelect>
      </>}
      {kind === "Slider" && <>
        <PreviewSelect aria-label="Slider type" value={range ? "range" : "single"} onChange={e => setRange(e.target.value === "range")}>
          <option value="single">Single</option>
          <option value="range">Range</option>
        </PreviewSelect>
        <PreviewSelect aria-label="Press style" value={grow ? "grow" : "halo"} onChange={e => setGrow(e.target.value === "grow")}>
          <option value="halo">Halo</option>
          <option value="grow">Grow</option>
        </PreviewSelect>
      </>}
      {kind === "Input" ? (
        <PreviewSelect aria-label="Field type" value={field} onChange={e => setField(e.target.value as Field)}>
          {fields.map(f => <option key={f}>{f}</option>)}
        </PreviewSelect>
      ) : (
        <PreviewSelect aria-label="Size" value={size} onChange={e => setSize(e.target.value as Size)}>
          <option value="medium">Medium</option>
          <option value="small">Small</option>
        </PreviewSelect>
      )}
    </StateLayerBoard>
  );
}
