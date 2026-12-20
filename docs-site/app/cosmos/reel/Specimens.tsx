import { useId } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "../../../../storybook/src/components/Button/Button";
import { Icon } from "../../../../storybook/src/components/Icon/Icon";
import { Slider } from "../../../../storybook/src/components/Slider/Slider";
import { Switch } from "../../../../storybook/src/components/Switch/Switch";
import { Chip } from "../../../../storybook/src/components/Chip/Chip";
import { SegmentedControl } from "../../../../storybook/src/components/SegmentedControl/SegmentedControl";
import { Snackbar } from "../../../../storybook/src/components/Snackbar/Snackbar";
import {
  Tabs,
  type TabItem,
} from "../../../../storybook/src/components/Tabs/Tabs";
import type { Scene } from "./useReel";
import { swatch, type HeroProps } from "../[direction]/shared";

const weights = [400, 700, 800];

export function TypeStudy({
  immersive,
  cue,
}: {
  immersive: boolean;
  cue: number;
}) {
  const weight = weights[cue];
  return (
    <div className="reel-type">
      <div className="reel-plane">
        <div
          className="reel-glyph"
          data-trace=""
          data-letters={immersive ? "Cosmos" : "Aa"}
          style={{ fontWeight: weight }}
          aria-hidden="true"
        >
          {immersive ? "Cosmos" : "Aa"}
        </div>
      </div>
      <div className="reel-type-meta">
        <span className="reel-route" style={{ fontWeight: weight }}>
          <span>Delhi</span>
          <ArrowRight aria-label="to" />
          <span>Goa</span>
        </span>
        <div role="group" aria-label="Lato weight">
          Lato
          <span className="reel-weights">
            <span
              aria-hidden="true"
              className="reel-weight-highlight"
              style={{ transform: `translateX(${cue * 100}%)` }}
            />
            {weights.map((n, i) => (
              <span key={n} data-active={cue === i}>
                {n}
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

const spectrum = [
  "red.500",
  "pomegranate.400",
  "orange.400",
  "yellow.400",
  "lime.400",
  "green.500",
  "azure.400",
  "azure.700",
  "indigo.600",
  "violet.500",
  "fuchsia.500",
];
const featured = ["azure.700", "green.500", "orange.400"];
const services: TabItem[] = [
  { id: "flights", label: "Flights", icon: "flight" },
  { id: "hotels", label: "Hotels", icon: "hotel" },
  { id: "trains", label: "Trains", icon: "train" },
];
const trips = [
  { id: "single", label: "One way" },
  { id: "round", label: "Round trip" },
];
const filters = ["Non-stop", "Morning", "Refundable"];

const sizingTokens = {
  button: "button.min-height-lg",
  segmented: "segmented-control.height-md",
  tabs: "tab.primary-min-height",
  chips: "chip.min-height-md",
  snackbar: "snackbar.min-height",
  switch: "switch.track-width-md",
  range: "slider.thumb-size-md",
  input: "input.height",
  menu: "menu.item-min-height-compact",
  icons: "iconSize.24",
};

type Props = Pick<HeroProps, "tokens"> & {
  scene: Scene;
  cue: number;
  immersive: boolean;
};

function Palette({ tokens, cue }: Pick<Props, "tokens" | "cue">) {
  const current = featured[cue];
  const selected = swatch(tokens, current);
  return (
    <div className="reel-palette">
      <div className="reel-plane">
        <div className="reel-ramp" role="group" aria-label="Cosmos colours">
          {spectrum.map((id) => {
            const chip = swatch(tokens, id);
            return (
              <div key={id} style={chip.paint} data-active={current === id}>
                {current === id && <span>{chip.shade}</span>}
              </div>
            );
          })}
        </div>
      </div>
      <TokenNote path={"color." + current} value={selected.hex.toUpperCase()} />
    </div>
  );
}

function TokenNote({ path, value }: { path: string; value: string }) {
  return (
    <div className="reel-note" data-t-generate-skip="">
      <span>{path}</span>
      <i aria-hidden />
      <strong>{value}</strong>
    </div>
  );
}

function TravelTabs({ cue }: { cue: number }) {
  const prefix = useId();
  const current = services[cue].id;
  return (
    <>
      <Tabs
        idPrefix={prefix}
        items={services}
        aria-label="Travel"
        type="primary"
        layout="fixed"
        value={current}
      />
      {services.map(({ id, label }) => (
        <span
          key={id}
          className="sr-only"
          role="tabpanel"
          id={prefix + "-panel-" + id}
          aria-labelledby={prefix + "-tab-" + id}
          hidden={id !== current}
        >
          {label} selected
        </span>
      ))}
    </>
  );
}

const destinations = [
  { icon: "map", label: "Goa, India", code: "All airports" },
  { icon: "flight", label: "Dabolim Airport", code: "GOI" },
  { icon: "flight", label: "Manohar Airport", code: "GOX" },
] as const;
const icons = [
  "flight",
  "hotel",
  "train",
  "bus",
  "homestay",
  "map",
  "calendar",
  "bell",
  "bookmark",
  "favorite",
] as const;

function Control({
  scene,
  cue,
}: {
  scene: keyof typeof sizingTokens;
  cue: number;
}) {
  switch (scene) {
    case "button":
      return (
        <Button
          size="large"
          label={cue ? "Trip saved" : "Save trip"}
          leadingIcon={cue ? "check" : "bookmark"}
          aria-pressed={cue > 0}
        />
      );
    case "segmented":
      return (
        <SegmentedControl
          items={trips}
          aria-label="Trip type"
          shape="pill"
          value={trips[cue].id}
        />
      );
    case "tabs":
      return <TravelTabs cue={cue} />;
    case "chips":
      return (
        <div className="reel-chips">
          {filters.map((name, i) => (
            <Chip key={name} label={name} selected={i < cue} />
          ))}
        </div>
      );
    case "snackbar":
      return (
        <Snackbar
          message="Trip saved"
          icon="check-circle"
          duration="indefinite"
          layout="inline"
          action={{ label: "Undo" }}
        />
      );
    case "switch":
      return (
        <div className="reel-alert">
          <Icon name="bell" size="24px" />
          <span>Price alerts</span>
          <Switch aria-label="Price alerts" checked={cue > 0} showIcon />
        </div>
      );
    case "range":
      return (
        <Slider
          label="Fare range"
          min={0}
          max={10000}
          step={1000}
          showTicks
          showTooltip={false}
          value={[cue > 0 ? 2000 : 4000, cue > 1 ? 8000 : 6000]}
          formatValue={(v) => "₹" + v.toLocaleString("en-IN")}
        />
      );
    // Keep the field and list on the drawing plane. A real menu would
    // portal out of it and take keyboard focus away from playback.
    case "input":
      return (
        <div className="reel-field" data-focused={cue > 0}>
          <Icon name="search" size="var(--input-icon-size)" />
          <div>
            <span>Destination</span>
            <strong>{"Goa".slice(0, Math.max(0, cue - 1))}</strong>
          </div>
          <Icon name="chevron-down" size="var(--input-icon-size)" />
        </div>
      );
    case "menu":
      return (
        <div className="reel-menu">
          <i style={{ transform: `translateY(${cue * 100}%)` }} />
          {destinations.map(({ icon, label, code }, i) => (
            <div key={label} data-active={cue === i}>
              <Icon name={icon} size="var(--menu-leading-icon-size-compact)" />
              <span>{label}</span>
              <small>{code}</small>
            </div>
          ))}
        </div>
      );
    case "icons":
      return (
        <div className="reel-icons">
          {icons.map((icon) => (
            <div key={icon}>
              <Icon name={icon} size="var(--glyph-size)" />
            </div>
          ))}
        </div>
      );
  }
}

export function Specimen({ scene, cue, immersive, tokens }: Props) {
  if (scene === "type") return <TypeStudy immersive={immersive} cue={cue} />;
  if (scene === "colours") return <Palette tokens={tokens} cue={cue} />;
  const path = sizingTokens[scene];
  const sizing = tokens.find((t) => t.path === path);
  return (
    <div className="reel-blueprint">
      <div className="reel-plane">
        <div className="reel-face">
          <div className="reel-wire">
            <Control scene={scene} cue={cue} />
          </div>
          <div
            aria-hidden="true"
            className="reel-marks"
            data-t-generate-skip=""
          >
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
      </div>
      {sizing && <TokenNote path={path} value={String(sizing.value)} />}
    </div>
  );
}
