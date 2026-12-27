// Storybook only. Each component opens the same pilot with its own examples first.
import { useState, type CSSProperties } from "react";
import { brands } from "../../../../dist/web/brands";
import { Checkbox } from "../../components/Checkbox/Checkbox";
import { Icon } from "../../components/Icon/Icon";
import { List, ListItem } from "../../components/List/List";
import menu from "../../components/Menu/Menu.module.css";
import { Ratio, StateLayerBoard, type Row } from "./StateLayerBoard";
import { PreviewSelect } from "./StateLayerPreview";
import { Tabs, type TabItem } from "../../components/Tabs/Tabs";
import { navigationPaint, type Kind, type MenuStyle, type Phase } from "./navigationPaint";
import styles from "./StateLayerBoard.module.css";

const kinds = ["List", "Menu", "Tabs"] as const;
const columns = ["Default", "Hover", "Pressed", "Live"] as const;
const tabs: TabItem[] = [
  { id: "flights", label: "Flights", icon: "flight" },
  { id: "trains", label: "Trains", icon: "train" },
];
const disabledTabs = tabs.map(tab => ({ ...tab, disabled: true }));
type Density = "comfortable" | "compact";
type TabType = "primary" | "secondary";
type Column = typeof columns[number];

// A normal Menu portals its panel and moves focus. Keep one row inline for testing.
function MenuSample({ density, menuStyle, disabled }: { density: Density; menuStyle: MenuStyle; disabled: boolean }) {
  const destructive = menuStyle === "destructive";
  const checked = menuStyle === "checked";
  return (
    <div className={[menu.panel, styles.panel].join(" ")} data-density={density}>
      <button type="button" disabled={disabled} aria-disabled={disabled || undefined}
        className={[menu.item, styles.item].join(" ")} data-destructive={destructive}>
        {!checked && <Icon name={destructive ? "delete" : "share"} size="var(--_lead)" className={menu.icon} />}
        <span className={menu.main}>
          <span className={menu.text}>
            <span className={menu.label}>{destructive ? "Delete" : checked ? "Price" : "Share"}</span>
          </span>
          {checked && <Icon name="check" size="var(--_trail)" className={menu.check} />}
        </span>
      </button>
    </div>
  );
}

type SampleProps = Row & {
  kind: Kind;
  density: Density;
  grouped: boolean;
  detail: boolean;
  menuStyle: MenuStyle;
  tabType: TabType;
  tab: string;
  onTabChange: (id: string) => void;
  column: Column;
  hover: number;
  pressed: number;
  disabled: boolean;
};

function Sample({ brand, title, recipe, kind, density, grouped, detail, menuStyle, tabType, tab, onTabChange, column, hover, pressed, disabled }: SampleProps) {
  const [live, setLive] = useState<{ phase: Phase; index: number }>({ phase: "Default", index: 0 });
  const interactive = column === "Live";
  const phase = interactive ? live.phase : column;
  const target = tabs[live.index];
  const selected = kind === "Tabs" && target.id === tab;
  const alpha = (phase === "Hover" ? hover : pressed) / 100;
  const { bg, label, icon, detail: supporting, chevron, check, indicator } =
    navigationPaint({ brand, kind, grouped, menuStyle, selected }, recipe, phase, alpha);
  const colours = {
    "--sample-bg": bg, "--sample-label": label, "--sample-icon": icon,
    "--sample-text": supporting, "--sample-chevron": chevron, "--sample-check": check,
    "--sample-indicator": indicator ?? brands[brand].tokens.tabIndicatorDefault,
  } as CSSProperties;

  function reset() { setLive({ phase: "Default", index: 0 }); }
  function track(element: EventTarget, phase: Phase) {
    const button = element instanceof Element && element.closest("button:enabled");
    if (!button) return reset();
    setLive({ phase, index: button.matches('[role="tab"]:nth-child(2)') ? 1 : 0 });
  }

  return (
    <td data-state={column} data-phase={phase} style={colours}>
      <div className={styles.sample} data-navigation="" inert={!interactive} data-index={live.index}
        onPointerOver={e => track(e.target, e.buttons === 1 ? "Pressed" : "Hover")}
        onPointerDown={e => { if (e.button === 0) track(e.target, "Pressed"); }}
        onPointerUp={e => e.pointerType === "mouse" ? track(e.target, "Hover") : reset()}
        onPointerLeave={reset} onPointerCancel={reset}
        onFocus={e => { if (kind === "Tabs" && e.target.matches(":focus-visible")) track(e.target, "Default"); }}
        onKeyDownCapture={e => { if (e.key === " " || e.key === "Enter") track(e.target, "Pressed"); }}
        onKeyUpCapture={e => { if (e.key === " " || e.key === "Enter") track(e.target, "Default"); }}
        onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) reset(); }}
      >
        {kind === "List" ? (
          <List density={density} variant={grouped ? "grouped" : "plain"} aria-label={title + " destinations"}>
            <ListItem title="Goa" supportingText={detail ? "India" : undefined}
              leading={{ type: "icon", icon: "flight" }} trailing={{ type: "chevron" }}
              disabled={disabled} onPress={() => undefined} />
          </List>
        ) : kind === "Menu" ? (
          <MenuSample {...{ density, menuStyle, disabled }} />
        ) : (
          <Tabs type={tabType} aria-label={title + " travel services"} items={disabled ? disabledTabs : tabs}
            layout="fixed" value={tab} onChange={onTabChange} />
        )}
      </div>
      <small className={styles.fill}>
        {disabled ? "Disabled" : <bdi dir="ltr">{bg}</bdi>}
      </small>
      {!disabled && <small className={styles.ratios}>
        <Ratio label={kind === "Tabs" ? target.label : kind === "List" ? "Title" : "Label"} fg={label} bg={bg} min={selected ? 3 : 4.5} />
        {supporting && detail ? <Ratio label="Detail" fg={supporting} bg={bg} min={4.5} /> :
          !check && (kind !== "Tabs" || tabType === "primary") && <Ratio label="Icon" fg={icon} bg={bg} />}
        {chevron && <Ratio label="Chevron" fg={chevron} bg={bg} />}
        {check && <Ratio label="Check" fg={check} bg={bg} />}
        {indicator && <Ratio label="Line" fg={indicator} bg={bg} />}
      </small>}
    </td>
  );
}

export function NavigationStateLayers({ initial }: { initial: Kind }) {
  const [kind, setKind] = useState(initial);
  const [density, setDensity] = useState<Density>("comfortable");
  const [grouped, setGrouped] = useState(false);
  const [detail, setDetail] = useState(true);
  const [menuStyle, setMenuStyle] = useState<MenuStyle>("checked");
  const [tabType, setTabType] = useState<TabType>("primary");
  const [tab, setTab] = useState("flights");
  const [disabled, setDisabled] = useState(false);
  return (
    <StateLayerBoard kind={kind} kinds={kinds} onKindChange={setKind} columns={columns}
      hint={disabled ? "Disabled" : "Hover or press"} grouped={kind === "List" && grouped}
      sample={(row, column, opacity) => (
        <Sample key={kind + column + disabled} {...row} {...opacity}
          {...{ column, kind, density, grouped, detail, menuStyle, tabType, tab }}
          onTabChange={setTab} disabled={disabled && column === "Live"} />
      )}
      guidance={<>
        <p>{kind === "Tabs" ? "Fixed samples measure Flights. Hover, hold or select either live tab." :
          "Hover or hold a live row. Press replaces hover."}</p>
        <p>{kind === "Tabs"
          ? "↓ marks results below 3:1 for selected labels, icons and underlines, or 4.5:1 for other labels. WCAG AA requires 4.5:1 for all normal text."
          : "↓ marks contrast below 4.5:1 for text or 3:1 for icons."}</p>
      </>}>
      {kind !== "Tabs" && (
        <PreviewSelect aria-label="Density" value={density} onChange={e => setDensity(e.target.value as Density)}>
          <option value="comfortable">Comfortable</option>
          <option value="compact">Compact</option>
        </PreviewSelect>
      )}
      {kind === "List" && <>
        <Checkbox label="Grouped" checked={grouped} onChange={e => setGrouped(e.target.checked)} />
        <Checkbox label="Supporting text" checked={detail} onChange={e => setDetail(e.target.checked)} />
      </>}
      {kind === "Menu" && (
        <PreviewSelect aria-label="Menu item" value={menuStyle} onChange={e => setMenuStyle(e.target.value as MenuStyle)}>
          <option value="standard">Standard</option>
          <option value="checked">Checked</option>
          <option value="destructive">Destructive</option>
        </PreviewSelect>
      )}
      {kind === "Tabs" && <>
        <PreviewSelect aria-label="Tab type" value={tabType} onChange={e => setTabType(e.target.value as TabType)}>
          <option value="primary">Primary</option>
          <option value="secondary">Secondary</option>
        </PreviewSelect>
        <Checkbox label="Flights selected" checked={tab === "flights"} onChange={e => setTab(e.target.checked ? "flights" : "trains")} />
      </>}
      <Checkbox label={kind === "Tabs" ? "Disable live tabs" : "Disable live rows"} checked={disabled} onChange={e => setDisabled(e.target.checked)} />
    </StateLayerBoard>
  );
}
