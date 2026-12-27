// Storybook pilot. Compare the palette, a foreground wash and the Button treatment.
import { useState, type CSSProperties, type PointerEvent } from "react";
import { brands, type BrandId } from "../../../../dist/web/brands";
import tokens from "../../../../dist/web/tokens";
import { composite, contrast, formatRatio } from "../../../../scripts/lib/color.mjs";
import { Button } from "../Button/Button";
import { Checkbox } from "../Checkbox/Checkbox";
import { SegmentedControl } from "../SegmentedControl/SegmentedControl";
import { OpacitySlider, PreviewSelect } from "../../previews/state-layers/StateLayerPreview";
import ui from "../../previews/state-layers/StateLayerPreview.module.css";
import { Chip } from "./Chip";
import { ChipVertical } from "./ChipVertical";
import photo from "./sample-photo.jpg";
import styles from "./ChipStateLayers.module.css";

const components = [
  { id: "chip", label: "Chip" },
  { id: "vertical", label: "Vertical Chip" },
  { id: "remove", label: "Chip Remove" },
];
const states = ["Default", "Hover", "Pressed", "Live"] as const;
const initialHover = Math.round(Number(tokens.opacity["state-layer-hover"]) * 100);
const initialPress = Math.round(Number(tokens.chip["state-layer-opacity-pressed"]) * 100);
type Column = typeof states[number];
type State = Exclude<Column, "Live">;
type Recipe = "palette" | "layer" | "pilot";
type Size = "small" | "medium" | "large";
type Layout = { kind: string; size: Size; media: string; grey: boolean; selected: boolean };
type Row = { brand: BrandId; title: string; recipe: Recipe };

// Use the same sRGB composite for the chip and its readout. Each state starts
// from rest, including when the pointer goes straight from hover to press.
function colours(brand: BrandId, recipe: Recipe, state: State, alpha: number, selected: boolean, remove: boolean) {
  const c = tokens.chip;
  const b = brands[brand].tokens;
  const rest = selected
    ? { bg: b.chipBgSelectedDefault, label: b.chipLabelSelectedDefault, icon: b.chipIconSelectedDefault, border: b.chipBorderSelectedDefault }
    : { bg: c["bg-unselected-default"], label: c["label-unselected-default"], icon: c["icon-unselected-default"], border: c["border-unselected-default"] };
  if (state === "Default") return rest;
  const step = state === "Hover" ? "hover" : "pressed";
  if (recipe === "palette") {
    if (remove) return {
      ...rest,
      bg: selected ? b[`chipRemoveBgSelected${state}`] : c[`remove-bg-unselected-${step}`],
      icon: selected ? b.chipIconSelectedPressed : rest.icon,
    };
    return selected
      ? { bg: b[`chipBgSelected${state}`], label: b[`chipLabelSelected${state}`], icon: b[`chipIconSelected${state}`], border: b[`chipBorderSelected${state}`] }
      : { ...rest, bg: c[`bg-unselected-${step}`], border: c[`border-unselected-${step}`] };
  }
  const bg = composite(remove ? rest.icon : rest.label, alpha, rest.bg);
  if (!selected || recipe === "layer") return { ...rest, bg };
  return {
    bg,
    label: composite(tokens.color["text-primary"], alpha, rest.label),
    icon: composite(tokens.color["icon-primary"], alpha, rest.icon),
    border: composite(tokens.color["border-inverse"], alpha, rest.border),
  };
}

type SampleProps = Layout & Row & {
  column: Column;
  hover: number;
  pressed: number;
  disabled: boolean;
  onSelect: (selected: boolean) => void;
};

function Sample({ brand, recipe, column, kind, size, media, grey, selected, disabled, hover, pressed, onSelect }: SampleProps) {
  const [live, setLive] = useState<State>("Default");
  const [removed, setRemoved] = useState(false);
  const interactive = column === "Live";
  const remove = kind === "remove";
  const state = interactive ? live : column;
  const alpha = (state === "Hover" ? hover : pressed) / 100;
  const { bg, label, icon, border } = colours(brand, recipe, state, alpha, selected, remove);
  const ratio = contrast(remove ? icon : label, bg);
  const min = remove || selected ? 3 : 4.5;
  const paint = { "--sample-bg": bg, "--sample-label": label, "--sample-icon": icon, "--sample-border": border } as CSSProperties;
  const props = {
    className: styles.specimen,
    label: remove || media === "image" ? "Goa" : "Flights",
    selected, disabled, bordered: !grey, onSelectedChange: onSelect,
  };

  // Remove has its own hit area. Only the close button should tint its circle.
  function target(event: PointerEvent) {
    return event.target instanceof Element && event.target.closest("button")?.matches(":enabled:last-of-type");
  }

  return (
    <td data-state={column} data-phase={state} data-remove={remove} style={paint}>
      {removed ? (
        <Button label="Undo" aria-label="Restore Goa chip" hierarchy="secondary" size="small" onClick={() => setRemoved(false)} />
      ) : (
        <div
          className={styles.sample} inert={!interactive}
          onPointerOver={e => setLive(target(e) ? (e.buttons === 1 ? "Pressed" : "Hover") : "Default")}
          onPointerDown={e => { if (target(e)) setLive("Pressed"); }}
          onPointerUp={e => setLive(target(e) && e.pointerType === "mouse" ? "Hover" : "Default")}
          onPointerLeave={() => setLive("Default")}
          onPointerCancel={() => setLive("Default")}
          onKeyDownCapture={e => {
            if (e.target instanceof Element && e.target.matches("button:last-of-type") && (e.key === " " || e.key === "Enter")) setLive("Pressed");
          }}
          onKeyUpCapture={() => setLive("Default")}
          onBlur={() => setLive("Default")}
        >
          {kind === "vertical" ? (
            <ChipVertical {...props} size={size === "large" ? "medium" : size} selectionRole="toggle"
              leading={media as "icon" | "image" | "none"} icon="flight" image={photo} />
          ) : (
            <Chip {...props} size={size} leadingIcon={!remove && media === "icon" ? "flight" : undefined}
              leadingImage={!remove && media === "image" ? photo : undefined}
              onRemove={remove ? () => { setRemoved(true); setLive("Default"); } : undefined} />
          )}
        </div>
      )}
      <small>
        {removed ? "Removed" : disabled ? "Disabled" : (
          <>{bg} · <span data-low={ratio < min}>{ratio < min && "↓ "}{formatRatio(ratio)}</span></>
        )}
      </small>
    </td>
  );
}

export function ChipStateLayers({ initialBrand = "all" }: { initialBrand?: BrandId | "all" }) {
  const [brand, setBrand] = useState(initialBrand);
  const [kind, setKind] = useState("chip");
  const [size, setSize] = useState<Size>("medium");
  const [media, setMedia] = useState("icon");
  const [grey, setGrey] = useState(false);
  const [selected, setSelected] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [hover, setHover] = useState(initialHover);
  const [pressed, setPressed] = useState(initialPress);
  const all = brand === "all";
  const remove = kind === "remove";
  const vertical = kind === "vertical";
  const rows: Row[] = brand === "all"
    ? (Object.keys(brands) as BrandId[]).map(id => ({ brand: id, title: brands[id].name, recipe: "pilot" }))
    : [
      { brand, title: "Solid palette", recipe: "palette" },
      { brand, title: "Layer only", recipe: "layer" },
      { brand, title: "Cosmos pilot", recipe: "pilot" },
    ];
  const minimum = selected || remove ? 3 : 4.5;
  return (
    <div className={[ui.board, styles.board].join(" ")} data-brand={all ? "mmt" : brand}>
      <div className={ui.header}>
        <h2>Chip state layers</h2>
        <PreviewSelect aria-label="Brand" value={brand} onChange={e => setBrand(e.target.value as BrandId | "all")}>
          <option value="all">All brands</option>
          {Object.entries(brands).map(([id, b]) => <option key={id} value={id}>{b.name}</option>)}
        </PreviewSelect>
      </div>
      <div className={ui.controls}>
        <div className={ui.hierarchy}>
          <SegmentedControl aria-label="Component" items={components} value={kind} onChange={setKind} />
        </div>
        <PreviewSelect className={ui.compact} aria-label="Component" value={kind} onChange={e => setKind(e.target.value)}>
          {components.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </PreviewSelect>
        <PreviewSelect aria-label="Chip size" value={vertical && size === "large" ? "medium" : size} onChange={e => setSize(e.target.value as Size)}>
          <option value="small">Small</option>
          <option value="medium">Medium</option>
          {!vertical && <option value="large">Large</option>}
        </PreviewSelect>
        {!remove && <PreviewSelect aria-label="Leading content" value={media} onChange={e => setMedia(e.target.value)}>
          <option value="icon">Icon</option>
          <option value="image">Image</option>
          <option value="none">Label only</option>
        </PreviewSelect>}
        <Checkbox label="Selected" checked={selected} onChange={e => setSelected(e.target.checked)} />
        <Checkbox label="Grey canvas" checked={grey} onChange={e => setGrey(e.target.checked)} />
      </div>
      <div className={[ui.tuning, styles.tuning].join(" ")} role="group" aria-label="State layer opacity">
        <OpacitySlider label="Hover opacity" value={hover} onChange={setHover} />
        <OpacitySlider label="Pressed opacity" value={pressed} onChange={setPressed} />
        <Button label="Reset" aria-label="Reset opacities" hierarchy="secondary" size="small"
          onClick={() => { setHover(initialHover); setPressed(initialPress); }} />
      </div>
      <div className={[ui.grid, styles.matrix].join(" ")} data-grey={grey}>
        <table aria-label={remove ? "Remove circle and close icon contrast" : "Chip fill and label contrast"}>
          <thead>
            <tr>
              <th scope="col">{all ? "Brand" : "Treatment"}</th>
              {states.map(state => <th key={state} scope="col">{state}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.brand + row.recipe} data-brand={row.brand} data-recipe={row.recipe}>
                <th scope="row">{row.title}</th>
                {states.map(column => (
                  <Sample key={column + kind + disabled} {...row} {...{ kind, size, media, grey, selected, hover, pressed }}
                    column={column} disabled={disabled && column === "Live"} onSelect={setSelected} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={ui.footer}>
        <span>{remove ? "Hover or hold the live ×. Remove the chip and undo to try again." : "Hover or hold a live chip. Click to toggle selection across all rows."}</span>
        <Checkbox label="Disable live chips" checked={disabled} onChange={e => setDisabled(e.target.checked)} />
      </div>
      <p>{all ? "Each brand uses the Cosmos pilot. Pick one brand to compare the solid palette, layer only and pilot."
        : "Both layer treatments use the sliders. The pilot also darkens selected foregrounds. The palette stays fixed."}</p>
      <p>{remove ? "Values show the circle fill and × contrast." : "Values show the chip fill and label contrast."} ↓ marks a result below {minimum}:1.
        {!remove && " Normal text needs 4.5:1 for WCAG AA."}</p>
    </div>
  );
}
