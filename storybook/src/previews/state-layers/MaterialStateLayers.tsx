// Storybook only. Keep the native inputs, grouping and text from Cosmos.
// The five masks are the original glyph assets from the Material branch.
import { useId, useState, type CSSProperties, type KeyboardEvent, type FocusEvent } from "react";
import tokens from "../../../../dist/web/tokens";
import { Checkbox } from "../../components/Checkbox/Checkbox";
import { Radio } from "../../components/Radio/Radio";
import { Ratio, StateLayerBoard, type Row } from "./StateLayerBoard";
import { PreviewSelect } from "./StateLayerPreview";
import { materialPaint, type Intent, type Levels, type Phase, type Selection } from "./materialPaint";
import board from "./StateLayerBoard.module.css";
import glyph from "../../components/MaterialGlyph.module.css";
import styles from "./MaterialStateLayers.module.css";

const kinds = ["Checkbox", "Radio button"] as const;
const columns = ["Default", "Hover", "Pressed", "Focus", "Live"] as const;
const checks = ["Checked", "Unchecked", "Indeterminate"] as const;
const seats = ["Window", "Aisle"] as const;
type Kind = typeof kinds[number];
type Size = "small" | "medium" | "large";
type Copy = "With label" | "With description" | "Icon only";
type SampleProps = {
  row: Row;
  column: typeof columns[number];
  levels: Levels;
  size: Size;
  copy: Copy;
  intent: Intent;
  selection: Selection;
  onSelect: (selection: Selection) => void;
};

function MaterialSample({ row, column, levels, size, copy, intent, selection, onSelect }: SampleProps) {
  const name = useId();
  const [pointer, setPointer] = useState<{ index: number; phase: "Hover" | "Pressed" }>();
  const [focus, setFocus] = useState<number>();
  const [space, setSpace] = useState(false);
  const live = column === "Live";
  const disabled = intent === "Disabled";
  const radio = selection === "Selected" || selection === "Unselected";
  const options = radio && live ? seats : [radio ? seats[0] : "Fare alerts"];
  const active = focus ?? pointer?.index ?? 0;

  function specimen(index: number) {
    const value = index === 0 ? selection : selection === "Selected" ? "Unselected" : "Selected";
    const phase: Phase = disabled ? "Default" : !live ? column : index !== active ? "Default" :
      space ? "Pressed" : focus === index ? "Focus" : pointer?.phase ?? "Default";
    const paint = materialPaint(row, phase, levels, value, intent);
    const focused = !disabled && (phase === "Focus" || focus === index);
    return { value, phase, focused, ...paint };
  }

  const measured = specimen(active);
  const mark = measured.value === "Indeterminate" ? "Dash" : measured.value === "Checked" ? "Tick"
    : measured.value === "Selected" ? "Dot" : undefined;
  const swatch = disabled ? "Disabled" : live ? measured.phase : column === "Default" ? "Canvas" : "Halo";
  return (
    <td data-state={column} data-phase={disabled ? "Disabled" : measured.phase}
      style={{ "--sample-bg": measured.halo } as CSSProperties}>
      <div className={`${board.sample} ${styles.sample}`} inert={!live} data-size={size} data-bare={copy === "Icon only"}
        data-paired={radio && copy !== "Icon only"} data-description={copy === "With description"}
        role={radio && live ? "radiogroup" : undefined} aria-label={radio && live ? row.title + " seat" : undefined}>
        {options.map((label, index) => {
          const item = specimen(index);
          const props = {
            className: styles.material, size, disabled, invalid: intent === "Error",
            checked: item.value === "Checked" || item.value === "Selected",
            "aria-label": row.title + " " + label,
            label: copy === "Icon only" ? undefined : label,
            description: copy !== "With description" ? undefined : intent === "Error" ? "Required"
              : radio ? "Seat choice" : "Price drops",
            onFocus: (e: FocusEvent<HTMLInputElement>) => { if (e.target.matches(":focus-visible")) setFocus(index); },
            onBlur: () => { setFocus(undefined); setSpace(false); },
            onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
              if (e.key === " ") { setFocus(index); setSpace(true); }
            },
            onKeyUp: (e: KeyboardEvent<HTMLInputElement>) => { if (e.key === " ") setSpace(false); },
          };
          return (
            <div key={label} className={`${styles.option} ${glyph.symbol}`} data-selection={item.value} data-ring={item.focused}
              style={{ "--halo": item.halo, "--glyph": item.glyph, "--plate": item.backplate, "--ring": item.ring } as CSSProperties}
              onPointerEnter={e => {
                if (!disabled && e.pointerType !== "touch") setPointer({ index, phase: e.buttons === 1 ? "Pressed" : "Hover" });
              }}
              onPointerDown={e => {
                if (disabled || e.button !== 0) return;
                setSpace(false);
                setFocus(undefined);
                setPointer({ index, phase: "Pressed" });
              }}
              onPointerUp={e => setPointer(!disabled && e.pointerType === "mouse" ? { index, phase: "Hover" } : undefined)}
              onPointerLeave={() => setPointer(undefined)}
              onPointerCancel={() => setPointer(undefined)}>
              {radio ? (
                <Radio {...props} name={name} value={label} onChange={() => onSelect(index === 0 ? "Selected" : "Unselected")} />
              ) : (
                <Checkbox {...props} indeterminate={item.value === "Indeterminate"}
                  onChange={e => onSelect(e.target.checked ? "Checked" : "Unchecked")} />
              )}
            </div>
          );
        })}
      </div>
      <small className={board.fill}><bdi dir="ltr">{swatch} · {measured.halo}</bdi></small>
      <small className={`${board.ratios} ${styles.metrics}`}>
        <Ratio label="Glyph" fg={measured.glyph} bg={measured.halo} />
        {mark && <Ratio label={mark} fg={radio ? measured.glyph : measured.backplate} bg={radio ? measured.backplate : measured.glyph} />}
        {measured.focused && <Ratio label="Focus" fg={measured.ring} bg={tokens.color.canvas} />}
      </small>
    </td>
  );
}

export function MaterialStateLayers({ initial }: { initial: Kind }) {
  const [kind, setKind] = useState<Kind>(initial);
  const [size, setSize] = useState<Size>("medium");
  const [copy, setCopy] = useState<Copy>("With label");
  const [intent, setIntent] = useState<Intent>("Default");
  const [check, setCheck] = useState<Selection>("Checked");
  const [seat, setSeat] = useState<Selection>("Selected");
  const radio = kind === "Radio button";
  const selection = radio ? seat : check;
  const onSelect = radio ? setSeat : setCheck;
  return (
    <StateLayerBoard kind={kind} kinds={kinds} onKindChange={setKind} columns={columns}
      title={`Material ${kind} state layers`} hint={radio ? "Choose" : "Toggle"}
      comparison={{ baseline: "Figma defaults", layer: "Halo only",
        help: "Choose one brand to compare the saved Figma settings, the halo alone and the pilot with a tinted glyph." }}
      sample={(row, column, levels) => (
        <MaterialSample key={kind + column + intent} {...{ row, column, levels, size, copy, intent, selection, onSelect }} />
      )}
      guidance={<>
        <p>{radio ? "The fixed columns show Window. Use the arrow keys in Live to change seats across all rows."
          : "Toggle a live checkbox to update all rows. Tab to focus and hold Space to press."} Focus adds a 2 px ring.</p>
        <p>Glyph compares the icon with the halo. The inner mark is measured against its background and the focus ring against the canvas. ↓ flags ratios below 3:1.</p>
      </>}>
      <PreviewSelect aria-label="Selection" value={selection} onChange={e => onSelect(e.target.value as Selection)}>
        {radio ? <>
          <option value="Selected">Window selected</option>
          <option value="Unselected">Aisle selected</option>
        </> : checks.map(value => <option key={value}>{value}</option>)}
      </PreviewSelect>
      <PreviewSelect aria-label="Size" value={size} onChange={e => setSize(e.target.value as Size)}>
        <option value="small">Small</option>
        <option value="medium">Medium</option>
        <option value="large">Large</option>
      </PreviewSelect>
      <PreviewSelect aria-label="Appearance" value={intent} onChange={e => setIntent(e.target.value as Intent)}>
        <option>Default</option>
        <option>Error</option>
        <option>Disabled</option>
      </PreviewSelect>
      <PreviewSelect aria-label="Text" value={copy} onChange={e => setCopy(e.target.value as Copy)}>
        <option>With label</option>
        <option>With description</option>
        <option>Icon only</option>
      </PreviewSelect>
    </StateLayerBoard>
  );
}
