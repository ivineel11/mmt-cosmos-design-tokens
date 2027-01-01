// The state-layer experiments share controls, brand comparisons and measurements.
import { useState, type ReactNode } from "react";
import { brands, type BrandId } from "../../../../dist/web/brands";
import tokens from "../../../../dist/web/tokens";
import { contrast, formatRatio } from "../../../../scripts/lib/color.mjs";
import { Button } from "../../components/Button/Button";
import { SegmentedControl } from "../../components/SegmentedControl/SegmentedControl";
import { OpacitySlider, PreviewSelect } from "./StateLayerPreview";
import ui from "./StateLayerPreview.module.css";
import styles from "./StateLayerBoard.module.css";
import controls from "./NestedStateLayers.module.css";

const initialHover = Math.round(Number(tokens.opacity["state-layer-hover"]) * 100);
const initialPress = Math.round(Number(tokens.opacity["state-layer-pressed"]) * 100);
const initialDrag = Math.round(Number(tokens.opacity["state-layer-dragged"]) * 100);
const initialFocus = Math.round(Number(tokens.opacity["state-layer-focus"]) * 100);
export const defaultOpacity = { hover: initialHover, pressed: initialPress, focus: initialFocus };

export type Recipe = "palette" | "layer" | "pilot";
export type Row = { brand: BrandId; title: string; recipe: Recipe };
export type Opacity = { hover: number; pressed: number };

const modes = ["Hover", "Pressed", "Focus", "Live"] as const;
export type Mode = typeof modes[number];

export function ModePicker({ mode, onChange, children }: { mode: Mode; onChange: (mode: Mode) => void; children: ReactNode }) {
  return (
    <div className={controls.states}>
      <div className={controls.tabs}>
        <SegmentedControl aria-label="Preview state" items={modes.map(id => ({ id, label: id }))}
          value={mode} onChange={id => onChange(id as Mode)} />
      </div>
      <PreviewSelect className={controls.compact} aria-label="Preview state" value={mode} onChange={e => onChange(e.target.value as Mode)}>
        {modes.map(id => <option key={id}>{id}</option>)}
      </PreviewSelect>
      <span>{children}</span>
    </div>
  );
}

export function Ratio({ label, fg, bg, min = 3 }: { label: string; fg: string; bg: string; min?: number }) {
  const ratio = contrast(fg, bg);
  return (
    <span data-pair={label} title={label + " " + fg + " on " + bg}>
      {label} <span data-low={ratio < min}>{ratio < min && "↓ "}{formatRatio(ratio)}</span>
    </span>
  );
}

type BoardProps<K extends string, C extends string> = {
  kind: K;
  kinds: readonly K[];
  onKindChange: (kind: K) => void;
  columns: readonly C[];
  hint?: string;
  /** In the nested pilot columns compare targets, so a single brand still gets one row. */
  targetComparison?: { controls: ReactNode; preview: (state: "Hover" | "Pressed" | "Focus") => void };
  pressOnly?: boolean;
  grouped?: boolean;
  children: ReactNode;
  sample: (row: Row, column: C, opacity: Opacity & { dragged: number; focus: number }) => ReactNode;
  comparison?: { baseline: string; layer: string; help: ReactNode };
  title?: string;
  guidance: ReactNode;
};

export function StateLayerBoard<K extends string, C extends string>({
  kind, kinds, onKindChange, columns, hint, targetComparison, pressOnly, grouped, children, sample, guidance, comparison, title,
}: BoardProps<K, C>) {
  const components = kinds.map(id => ({ id, label: id }));
  const [brand, setBrand] = useState<BrandId | "all">("all");
  const [hover, setHover] = useState(initialHover);
  const [pressed, setPressed] = useState(initialPress);
  const [dragged, setDragged] = useState(initialDrag);
  const [focus, setFocus] = useState(initialFocus);
  const hasDrag = columns.some(column => column === "Dragged");
  const byBrand = brand === "all" || !!targetComparison;
  const hasFocus = !!targetComparison || columns.some(column => column === "Focus");
  const rows: Row[] = byBrand
    ? (Object.keys(brands) as BrandId[]).filter(id => brand === "all" || brand === id)
      .map(id => ({ brand: id, title: brands[id].name, recipe: "pilot" }))
    : [
      { brand, title: comparison?.baseline ?? "Solid palette", recipe: "palette" },
      { brand, title: comparison?.layer ?? "Layer only", recipe: "layer" },
      { brand, title: "Cosmos pilot", recipe: "pilot" },
    ];
  return (
    <div className={[ui.board, styles.board].join(" ")} data-brand={brand === "all" ? "mmt" : brand}>
      <div className={ui.header}>
        <h2>{title ?? kind + " state layers"}</h2>
        <PreviewSelect aria-label="Brand" value={brand} onChange={e => setBrand(e.target.value as BrandId | "all")}>
          <option value="all">All brands</option>
          {Object.entries(brands).map(([id, b]) => <option key={id} value={id}>{b.name}</option>)}
        </PreviewSelect>
      </div>
      <div className={styles.controls} data-focus={hasFocus}>
        <div className={[ui.hierarchy, styles.switcher].join(" ")} dir="ltr">
          <SegmentedControl aria-label="Component" items={components} value={kind} onChange={id => onKindChange(id as K)} />
        </div>
        <PreviewSelect className={ui.compact} aria-label="Component" value={kind} onChange={e => onKindChange(e.target.value as K)}>
          {components.map(({ id }) => <option key={id}>{id}</option>)}
        </PreviewSelect>
        {children}
      </div>
      <div className={[ui.tuning, styles.tuning].join(" ")} data-press-only={pressOnly} data-three={hasDrag || hasFocus} role="group" aria-label="State layer opacity">
        {pressOnly ? <span>Press or drag either segment. Hover has no effect.</span> :
          <OpacitySlider label="Hover opacity" value={hover} onChange={value => { setHover(value); targetComparison?.preview("Hover"); }} />}
        <OpacitySlider label="Pressed opacity" value={pressed} onChange={value => { setPressed(value); targetComparison?.preview("Pressed"); }} />
        {hasDrag && <OpacitySlider label="Dragged opacity" value={dragged} onChange={setDragged} />}
        {hasFocus && <OpacitySlider label="Focus opacity" value={focus} onChange={value => { setFocus(value); targetComparison?.preview("Focus"); }} />}
        <Button label="Reset" aria-label="Reset opacities" hierarchy="secondary" size="medium"
          onClick={() => { setHover(initialHover); setPressed(initialPress); setDragged(initialDrag); setFocus(initialFocus); }} />
      </div>
      {targetComparison?.controls}
      <div className={styles.matrix} data-grouped={grouped} data-five={targetComparison ? undefined : columns.length === 5}
        data-focus={hasFocus && !targetComparison} data-targets={!!targetComparison}
        data-paired={!!targetComparison && columns.length === 2}>
        <table aria-label={kind + " fills and contrast ratios"}>
          <thead>
            <tr>
              <th scope="col">{byBrand ? "Brand" : "Treatment"}</th>
              {columns.map(column => (
                <th key={column} scope="col">
                  {column}
                  {column === "Live" && <span className={styles.hint}>{hint}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.brand + row.recipe} data-brand={row.brand} data-recipe={row.recipe}>
                <th scope="row">{byBrand && <span className={styles.dot} />}{row.title}</th>
                {columns.map(column => sample(row, column, { hover, pressed, dragged, focus }))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {guidance}
      {!targetComparison && <p>{comparison?.help ?? (brand === "all"
        ? "Choose one brand to compare the Cosmos pilot with the solid palette and a fill layer alone."
        : "The solid palette stays fixed. Layer only adjusts the fill. The Cosmos pilot also adjusts foregrounds where needed.")}</p>}
    </div>
  );
}
