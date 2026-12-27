import { memo, useMemo, useState, type CSSProperties } from "react";
import { brands, type BrandId } from "../../../../dist/web/brands";
import tokens from "../../../../dist/web/tokens";
import { composite, contrast, formatRatio } from "../../../../scripts/lib/color.mjs";
import { Checkbox } from "../Checkbox/Checkbox";
import { OpacitySlider, PreviewSelect } from "../../previews/state-layers/StateLayerPreview";
import { SegmentedControl } from "../SegmentedControl/SegmentedControl";
import ui from "../../previews/state-layers/StateLayerPreview.module.css";
import { Button, type ButtonProps } from "./Button";
import styles from "./ButtonStateLayers.module.css";

const hierarchies = ["Primary", "Secondary", "Tertiary", "Text"].map(label => ({ id: label.toLowerCase(), label }));
const states = ["Default", "Hover", "Pressed"] as const;
const initialHover = Math.round(Number(tokens.opacity["state-layer-hover"]) * 100);
// The last whole-percent press that keeps light destructive Tertiary above 4.5:1.
const initialPress = 14;

// Resolve CSS colour spaces and translucent bases in the browser. Use the
// linter's sRGB rounding for the layer rather than quantising alpha to 8 bits.
function readColours(button: HTMLButtonElement) {
  const css = getComputedStyle(button);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d")!;
  function paint(value: string) {
    ctx.fillStyle = value;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return "#" + [r, g, b].map(c => c.toString(16).padStart(2, "0")).join("").toUpperCase();
  }
  paint(css.getPropertyValue("--_canvas"));
  const base = paint(css.backgroundColor);
  const ink = css.getPropertyValue("--_ink").trim();
  const fill = ink ? composite(paint(ink), Number(css.getPropertyValue("--_alpha")), base) : base;
  const label = paint(css.color);
  return { fill, label, ratio: contrast(label, fill) };
}

// Leave the comparison rows alone while a pilot slider is moving.
const Sample = memo(function Sample({ state, ...props }: { state: typeof states[number] } & ButtonProps) {
  const [colours, setColours] = useState<ReturnType<typeof readColours>>();
  const minimum = props.intent === "destructive" ? 4.5 : 3;
  return (
    <td data-state={state}>
      <div inert ref={cell => {
        const button = cell?.querySelector("button");
        if (!button) return;
        const next = readColours(button);
        if (next.fill !== colours?.fill || next.label !== colours.label) setColours(next);
      }}>
        <Button {...props} data-preview={state} />
      </div>
      {colours && (
        <small title={`Label ${colours.label} on ${colours.fill}`}>
          {colours.fill} · <span data-low={colours.ratio < minimum}>
            {colours.ratio < minimum && "↓ "}{formatRatio(colours.ratio)}
          </span>
        </small>
      )}
    </td>
  );
});

type Props = { brand: BrandId; onBrandChange: (brand: BrandId) => void };

/** Storybook only. No additional props or state tokens on the shared Button. */
export function ButtonStateLayers({ brand, onBrandChange }: Props) {
  const [hierarchy, setHierarchy] = useState("primary");
  const [size, setSize] = useState<ButtonProps["size"]>("medium");
  const [inverse, setInverse] = useState(false);
  const [destructive, setDestructive] = useState(false);
  const [icon, setIcon] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [hover, setHover] = useState(initialHover);
  const [pressed, setPressed] = useState(initialPress);
  const pilotStyle = useMemo(() => ({
    "--_layer-hover": hover / 100,
    "--_layer-pressed": pressed / 100,
  } as CSSProperties), [hover, pressed]);
  const treatments = [
    { id: "palette", title: "Solid palette", detail: "Separate state colours" },
    { id: "kit", title: "Material kit", detail: "8% hover · 8% press" },
    { id: "pilot", title: "Cosmos pilot", detail: `${hover}% hover · ${pressed}% press` },
  ];
  const props: ButtonProps = {
    label: destructive ? "Delete" : "Continue",
    hierarchy: hierarchy as ButtonProps["hierarchy"],
    size,
    intent: destructive ? "destructive" : "default",
    surface: inverse ? "inverse" : "default",
    leadingIcon: icon && destructive ? "delete" : undefined,
    trailingIcon: icon && !destructive ? "chevron-right" : undefined,
  };
  return (
    <div className={[ui.board, styles.board].join(" ")} data-brand={brand}>
      <div className={ui.header}>
        <h2>Button state layers</h2>
        <PreviewSelect aria-label="Brand" value={brand} onChange={e => onBrandChange(e.target.value as BrandId)}>
          {Object.entries(brands).map(([id, b]) => <option key={id} value={id}>{b.name}</option>)}
        </PreviewSelect>
      </div>
      <div className={ui.controls}>
        <div className={ui.hierarchy}>
          <SegmentedControl aria-label="Hierarchy" items={hierarchies} value={hierarchy} onChange={setHierarchy} />
        </div>
        <PreviewSelect className={ui.compact} aria-label="Hierarchy" value={hierarchy} onChange={e => setHierarchy(e.target.value)}>
          {hierarchies.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </PreviewSelect>
        <PreviewSelect aria-label="Button size" value={size} onChange={e => setSize(e.target.value as ButtonProps["size"])}>
          <option value="small">Small</option>
          <option value="medium">Medium</option>
          <option value="large">Large</option>
        </PreviewSelect>
        <Checkbox label="Icon" checked={icon} onChange={e => setIcon(e.target.checked)} />
        <Checkbox label="Inverse" checked={inverse} onChange={e => setInverse(e.target.checked)} />
        <Checkbox label="Destructive" checked={destructive} onChange={e => setDestructive(e.target.checked)} />
      </div>
      <div className={[ui.grid, styles.grid].join(" ")} data-inverse={inverse}>
        <table aria-label="Button colours and label contrast">
          <thead>
            <tr>
              <th scope="col">Treatment</th>
              {states.map(state => <th key={state} scope="col">{state}</th>)}
              <th scope="col">Live</th>
            </tr>
          </thead>
          <tbody>
            {treatments.map(({ id, title, detail }) => {
              const sample = { ...props, className: styles[id], style: id === "pilot" ? pilotStyle : undefined };
              return (
                <tr key={id}>
                  <th scope="row">{title}<small>{detail}</small></th>
                  {states.map(state => <Sample key={`${brand}-${state}`} state={state} {...sample} />)}
                  <td data-state="Live"><Button {...sample} isDisabled={disabled} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className={ui.tuning} role="group" aria-label="Cosmos pilot opacity">
        <OpacitySlider label="Hover opacity" value={hover} onChange={setHover} />
        <OpacitySlider label="Pressed opacity" value={pressed} onChange={setPressed} />
        <Button label="Reset" aria-label="Reset opacities" hierarchy="secondary" size="small" onClick={() => {
          setHover(initialHover);
          setPressed(initialPress);
        }} />
      </div>
      <div className={ui.footer}>
        <span>Drag to adjust the Cosmos pilot. Hover, hold or tab to a live button.</span>
        <Checkbox label="Disable live buttons" checked={disabled} onChange={e => setDisabled(e.target.checked)} />
      </div>
      <p>Each value shows the blended fill and label contrast. ↓ marks a result below the Cosmos minimum
        ({destructive ? "4.5" : "3"}:1). WCAG AA calls for 4.5:1 for normal text.</p>
      <p>{hierarchy === "primary"
        ? "The kit uses the white foreground, which lightens the fill. The pilot uses a dark layer to increase contrast with the white label."
        : inverse || destructive
          ? "Both layers use the resting foreground. The pilot keeps the original label and icon colours."
          : "Both layers tint the resting fill. The pilot also darkens the label and icon by the same percentage to preserve contrast."}
      </p>
    </div>
  );
}
