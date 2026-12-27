import { useState, type CSSProperties, type ReactNode } from "react";
import { Input } from "../../components/Input/Input";
import { List, ListItem } from "../../components/List/List";
import { PhoneInput } from "../../components/PhoneInput/PhoneInput";
import type { CountryCode } from "../../components/PhoneInput/countries";
import { SegmentedControl } from "../../components/SegmentedControl/SegmentedControl";
import { Ratio, StateLayerBoard, type Row } from "./StateLayerBoard";
import { PreviewSelect } from "./StateLayerPreview";
import type { Levels, Phase } from "./materialPaint";
import { combinedTargets, nestedPaint, targets, type Child, type Target } from "./nestedPaint";
import board from "./StateLayerBoard.module.css";
import styles from "./NestedStateLayers.module.css";

const kinds = ["List selection", "Input actions", "Phone input"] as const;
const controls = ["Checkbox", "Radio button", "Switch"] as const;
const actions = ["Clear", "Password", "Trailing icon"] as const;
const modes = ["Hover", "Pressed", "Focus", "Live"] as const;
type Kind = typeof kinds[number];
type Mode = typeof modes[number];
type Hit = { index: number; child: boolean };
type Props = {
  row: Row;
  target: Target;
  levels: Levels;
  mode: Mode;
  child: Child;
  selected: boolean;
  seat: number;
  hasChild: boolean;
  onSelect: (selected: boolean, index: number) => void;
  children: ReactNode;
};

function Sample({ row, target, levels, mode, child, selected, seat, hasChild, onSelect, children }: Props) {
  const [over, setOver] = useState<Hit>();
  const [down, setDown] = useState<Hit & { pointer: boolean }>();
  const [focus, setFocus] = useState<Hit>();
  const radio = child === "Radio button";
  const list = radio || child === "Checkbox" || child === "Switch";
  const compare = combinedTargets.some(column => column === target);
  const hit = (element: EventTarget): Hit => {
    const node = element as Element;
    return {
      index: Number(node.closest("[data-option]")?.getAttribute("data-option") ?? 0),
      child: hasChild && (list || !!node.closest("button,select")),
    };
  };
  const live = mode === "Live";
  const phase: Phase = !live ? mode : down ? "Pressed" : focus ? "Focus" : over ? "Hover" : "Default";
  const active = (live ? down ?? focus ?? over : focus) ?? { index: radio ? seat : 0, child: hasChild };
  const paint = (index: number) => {
    const current = active.index === index;
    return nestedPaint({
      row, target, child, hasChild,
      phase: current ? phase : "Default",
      opacity: levels,
      selected: radio ? seat === index : selected,
      onChild: active.child,
      // Text fields take native focus on pointer down. Let the press finish
      // before showing its ring, but keep keyboard focus through Space.
      focused: current && (phase === "Focus" || (!!focus && !down?.pointer)),
    });
  };
  const current = paint(active.index);
  const item = (index: number) => {
    const p = paint(index);
    const option = <ListItem title={radio ? index === 0 ? "Window seat" : "Aisle seat" : child === "Switch" ? "Fare alerts" : "Free cancellation"}
      leading={child === "Switch" ? undefined : { type: radio ? "radio" : "checkbox" }}
      trailing={child === "Switch" ? { type: "switch" } : undefined}
      selected={radio ? seat === index : selected} onSelectedChange={value => onSelect(value, index)} />;
    return (
      <div className={styles.row} data-selection={p.selection} data-option={index}
        style={p.style as CSSProperties} data-ring={p.ring}>
        {radio ? option : <List>{option}</List>}
      </div>
    );
  };
  return (
    <td className={compare ? styles.paired : undefined} data-state={target} data-phase={phase}>
      <div className={board.sample + " " + styles.sample} role="group" aria-label={row.title + " " + target}
        onPointerOver={e => { if (e.pointerType !== "touch") setOver(hit(e.target)); }}
        onPointerDown={e => {
          if (e.button !== 0) return;
          setDown({ ...hit(e.target), pointer: true });
          if (!(e.target as Element).matches("input:focus-visible")) setFocus(undefined);
        }}
        onPointerUp={() => setDown(undefined)}
        onPointerCancel={() => { setDown(undefined); setOver(undefined); }}
        onPointerLeave={() => { setOver(undefined); setDown(undefined); }}
        onFocusCapture={e => { if (e.target.matches(":focus-visible")) setFocus(hit(e.target)); }}
        onBlurCapture={e => {
          setFocus(undefined);
          if (!e.currentTarget.contains(e.relatedTarget)) setDown(undefined);
        }}
        onChangeCapture={() => setDown(undefined)}
        onKeyDownCapture={e => {
          const node = e.target as Element;
          setFocus(hit(node));
          if ((e.key === " " || e.key === "Enter") && node.matches("button,[type=checkbox],[type=radio]")) {
            setDown({ ...hit(node), pointer: false });
          }
        }}
        onKeyUpCapture={() => setDown(undefined)}>
        {radio ? <List selectionMode="single" aria-label="Seat preference" dividers={false}>{item(0)}{item(1)}</List>
          : list ? item(0) : <div className={styles.field} data-ring={current.ring} style={current.style as CSSProperties}>{children}</div>}
      </div>
      <div className={board.fill + " " + styles.fills}>
        <bdi style={{ "--sample-bg": current.parent } as CSSProperties}>{compare ? list ? "Row" : "Field" : "Parent"} {current.parent}</bdi>
        {hasChild && <bdi style={{ "--sample-bg": current.fill } as CSSProperties}>
          {child === "Switch" ? "Track" : compare ? "Halo" : "Child"} {current.fill}
        </bdi>}
        {compare && current.selection && <bdi style={{ "--sample-bg": current.style["--glyph"] } as CSSProperties}>
          Glyph {current.style["--glyph"]}
        </bdi>}
        {compare && current.ring !== "none" && <bdi style={{ "--sample-bg": current.ringColor } as CSSProperties}>
          Ring {current.ringColor}
        </bdi>}
      </div>
      <div className={board.ratios + " " + styles.metrics}>
        {current.pairs.map(pair => <Ratio key={pair.label} {...pair} />)}
      </div>
    </td>
  );
}

export function NestedStateLayers({ initial, compareContrast = false }: { initial: Kind; compareContrast?: boolean }) {
  const [kind, setKind] = useState<Kind>(initial);
  const [mode, setMode] = useState<Mode>(compareContrast ? "Focus" : "Hover");
  const [control, setControl] = useState<typeof controls[number]>("Checkbox");
  const [action, setAction] = useState<typeof actions[number]>("Clear");
  const [check, setCheck] = useState(true);
  const [on, setOn] = useState(true);
  const [seat, setSeat] = useState(0);
  const [name, setName] = useState("Goa");
  const [shown, setShown] = useState(false);
  const [count, setCount] = useState(2);
  const [country, setCountry] = useState<CountryCode>("IN");
  const [digits, setDigits] = useState("9876543210");
  const child: Child = kind === "List selection" ? control : kind === "Input actions" ? action : "Country selector";
  const hasChild = child !== "Clear" || !!name;
  const selected = child === "Checkbox" ? check : child === "Switch" ? on : child === "Country selector" ? !!digits : hasChild;
  const field = child === "Country selector" ?
    <PhoneInput label="Mobile number" country={country} value={digits} autoComplete="off"
      onValueChange={v => { setCountry(v.country); setDigits(v.nationalNumber); }} /> :
    child === "Clear" ? <Input label="Destination" value={name} onChange={e => setName(e.target.value)} autoComplete="off" clearable /> :
    child === "Password" ? <Input label="Password" value="Cosmos42" type={shown ? "text" : "password"} readOnly
      trailingIcon={shown ? "visibility-off" : "visibility"} trailingIconLabel={shown ? "Hide password" : "Show password"}
      onTrailingIconClick={() => setShown(!shown)} /> :
    child === "Trailing icon" ? <Input label="Travellers" value={count} readOnly trailingIcon="plus"
      trailingIconLabel="Add traveller" onTrailingIconClick={() => setCount(count + 1)} /> : null;
  return (
    <StateLayerBoard kind={kind} kinds={kinds} onKindChange={setKind}
      title={compareContrast ? "Pilot 6.1 · Combined state layers" : "Pilot 6 · Nested state layers"}
      columns={compareContrast ? combinedTargets : targets}
      targetComparison={{ preview: setMode, controls:
        <div className={styles.states}>
          <div className={styles.tabs}>
            <SegmentedControl aria-label="Preview state" items={modes.map(id => ({ id, label: id }))}
              value={mode} onChange={id => setMode(id as Mode)} />
          </div>
          <PreviewSelect className={styles.compact} aria-label="Preview state" value={mode} onChange={e => setMode(e.target.value as Mode)}>
            {modes.map(id => <option key={id}>{id}</option>)}
          </PreviewSelect>
          <span>{!hasChild ? "Type a destination or restore the example to compare Clear."
            : mode === "Live" ? kind === "List selection" ? "Hover, press or Tab to a row. Space changes the selection."
              : "Try the field and its action separately. Use Tab to move focus."
            : compareContrast && mode === "Focus" ? "Both rings are 2 px. Choose Live to test keyboard focus."
            : compareContrast && kind !== "List selection" ? "Field colours match in this state. Choose Focus to compare rings."
            : mode === "Focus" ? "One 2 px ring marks the focus target. Switch to Live to try Tab."
            : "Switch to Live to try hover, press and keyboard focus."}</span>
        </div> }}
      sample={(row, target, levels) => (
        <Sample key={target + child} row={row} target={target} levels={levels} mode={mode} child={child} selected={selected}
          seat={seat} hasChild={hasChild} onSelect={(value, index) => {
            if (child === "Radio button") setSeat(index);
            else if (child === "Switch") setOn(value);
            else setCheck(value);
          }}>{field}</Sample>
      )}
      guidance={<div className={styles.notes}>
        {compareContrast ? <p>{kind !== "List selection"
          ? "Only the focus ring changes. The field keeps its default border on hover and press."
          : child === "Switch"
            ? "The corrected switch uses a darker off track and focus ring. The gap around the track puts both ring edges against the row."
            : "The correction darkens the focus ring for all brands and the selected glyph for myBiz and Goibibo. Row and halo fills stay the same."}
          {child !== "Switch" && " Outer and inner ratios measure the ring against the colours on either side."}</p>
          : <p>{kind === "List selection" ? "The whole row toggles the control. " : "The field keeps its default border on hover and press. "}
            Combined applies the child layer over the tinted {kind === "List selection" ? "row" : "field"}. Changes sync across brands.</p>}
        <p>↓ marks contrast below 4.5:1 for text or 3:1 for controls and focus rings. Hover over a ratio to inspect the colour pair.</p>
      </div>}>
      {kind === "List selection" && <PreviewSelect aria-label="List control" value={control} onChange={e => setControl(e.target.value as typeof control)}>
        {controls.map(id => <option key={id}>{id}</option>)}
      </PreviewSelect>}
      {kind === "Input actions" && <PreviewSelect aria-label="Input action" value={action} onChange={e => setAction(e.target.value as typeof action)}>
        {actions.map(id => <option key={id}>{id}</option>)}
      </PreviewSelect>}
      {child === "Clear" && !name && <button type="button" className={styles.restore} onClick={() => setName("Goa")}>Restore example</button>}
    </StateLayerBoard>
  );
}
