import { buttonFields, buttonProps } from "./buttonSettings";
import type { ComponentName } from "./directory";
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePresence } from "../../../storybook/src/components/presence";
import photo from "../../../storybook/src/components/Chip/sample-photo.jpg";
import { Badge } from "../../../storybook/src/components/Badge/Badge";
import { Button } from "../../../storybook/src/components/Button/Button";
import { Checkbox } from "../../../storybook/src/components/Checkbox/Checkbox";
import { Chip } from "../../../storybook/src/components/Chip/Chip";
import { ChipVertical } from "../../../storybook/src/components/Chip/ChipVertical";
import { Input } from "../../../storybook/src/components/Input/Input";
import { List, ListItem } from "../../../storybook/src/components/List/List";
import { Menu } from "../../../storybook/src/components/Menu/Menu";
import { PhoneInput } from "../../../storybook/src/components/PhoneInput/PhoneInput";
import { Radio } from "../../../storybook/src/components/Radio/Radio";
import { SegmentedControl } from "../../../storybook/src/components/SegmentedControl/SegmentedControl";
import { Slider } from "../../../storybook/src/components/Slider/Slider";
import { Snackbar } from "../../../storybook/src/components/Snackbar/Snackbar";
import { Switch } from "../../../storybook/src/components/Switch/Switch";
import { Tabs } from "../../../storybook/src/components/Tabs/Tabs";
import { Tooltip } from "../../../storybook/src/components/Tooltip/Tooltip";

type Field = readonly string[] | boolean | string;
export type Settings = Record<string, string | boolean>;
export type Values<F> = {
  -readonly [K in keyof F]: F[K] extends readonly string[]
    ? F[K][number]
    : F[K] extends string
      ? string
      : boolean;
};
export type Example = {
  fields: Record<string, Field>;
  variants: Record<string, string>;
  usage: string;
  interaction: string;
  experimental?: string;
  render: (v: Settings, change: (patch: Settings) => void) => ReactNode;
};

// The first choice drives the variant guide. Require guidance for every option.
function example<
  const F extends Record<string, Field>,
  const K extends keyof F,
>(
  config: Omit<Example, "fields" | "render" | "variants"> & {
    fields: F;
    variant: K;
    variants: Record<Extract<Values<F>[NoInfer<K>], string>, string>;
    render: (
      v: Values<F>,
      change: (patch: Partial<Values<F>>) => void,
    ) => ReactNode;
  },
) {
  return {
    ...config,
    render: (v: Settings, change: (patch: Settings) => void) =>
      config.render(v as Values<F>, (patch) => change(patch as Settings)),
  };
}

const sizes = ["medium", "small", "large"] as const;
const compact = ["medium", "small"] as const;
const intents = ["neutral", "info", "success", "caution", "danger"] as const;
const density = ["comfortable", "compact"] as const;
const selection = {
  Size: sizes,
  Description: true,
  Invalid: false,
  Disabled: false,
};
const inputStates = {
  Clearable: true,
  Invalid: false,
  "Read only": false,
  Disabled: false,
};

function ActionButton({ values }: { values: Values<typeof buttonFields> }) {
  // Clear the result on edits without restarting the live loading indicator.
  const props = buttonProps(values);
  const [done, set] = useState<typeof values>();
  return (
    <div className="cg-stack">
      <Button {...props} onClick={() => !props.isLoading && set(values)} />
      {done === values && (
        <span role="status">
          {props.label === "Search flights"
            ? "12 flights found"
            : "Action triggered"}
        </span>
      )}
    </div>
  );
}

function ChipExample({
  removable,
  ...props
}: React.ComponentProps<typeof Chip> & { removable: boolean }) {
  const [removed, set] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const transfer = useRef(false);
  function replace(next: boolean) {
    transfer.current = true;
    set(next);
  }
  useLayoutEffect(() => {
    if (!transfer.current) return;
    transfer.current = false;
    host.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [removed]);
  return (
    <div ref={host} className="contents">
      {removed && removable ? (
        <Button
          label="Restore filter"
          hierarchy="text"
          onClick={() => replace(false)}
        />
      ) : (
        <Chip {...props} onRemove={removable ? () => replace(true) : undefined} />
      )}
    </div>
  );
}

function PhoneExample({
  validate,
  ...props
}: React.ComponentProps<typeof PhoneInput> & { validate: boolean }) {
  const [invalid, set] = useState(false);
  const [blurred, blur] = useState(false);
  const error = props.invalid || (validate && blurred && invalid);
  return (
    <PhoneInput
      {...props}
      onFocus={() => blur(false)}
      onValueChange={({ nationalNumber, isValid }) =>
        set(Boolean(nationalNumber) && !isValid)
      }
      onBlur={() => blur(true)}
      invalid={error}
      supportingText={
        error
          ? "Check the number and country code."
          : "Use a sample number to try formatting."
      }
    />
  );
}

function Options({
  mode,
  ...props
}: Omit<React.ComponentProps<typeof List>, "children"> & {
  mode: "single" | "multiple" | "switches";
}) {
  const [picked, set] = useState([0]);
  const items =
    mode === "single"
      ? [
          ["Economy", "Standard seat"],
          ["Business", "Extra legroom"],
        ]
      : [
          ["Price alerts", "When fares drop"],
          ["Trip reminders", "Before departure"],
        ];
  return (
    <div className="cg-wide">
      <List
        {...props}
        aria-label={mode === "single" ? "Cabin class" : "Notifications"}
        selectionMode={mode === "switches" ? "none" : mode}
      >
        {items.map(([title, detail], i) => (
          <ListItem
            key={title}
            title={title}
            supportingText={detail}
            leading={
              mode === "switches"
                ? undefined
                : { type: mode === "single" ? "radio" : "checkbox" }
            }
            trailing={mode === "switches" ? { type: "switch" } : undefined}
            selected={picked.includes(i)}
            onSelectedChange={(active) =>
              set(
                mode === "single"
                  ? [i]
                  : active
                    ? [...picked, i]
                    : picked.filter((x) => x !== i),
              )
            }
          />
        ))}
      </List>
    </div>
  );
}

function TripMenu({
  mode,
  ...props
}: {
  mode: "sort" | "actions" | "nested";
  density: "comfortable" | "compact";
  align: "start" | "end";
}) {
  const [result, set] = useState(mode === "sort" ? "Lowest fare" : "");
  const sort = mode === "sort";
  return (
    <div className="cg-stack">
      <Menu
        {...props}
        trigger={(p) => (
          <Button
            {...p}
            label={sort ? "Sort flights" : "Trip options"}
            hierarchy="secondary"
            trailingIcon="chevron-down"
          />
        )}
        selectionMode={sort ? "single" : "none"}
        value={result}
        onValueChange={set}
        items={
          sort
            ? ["Lowest fare", "Shortest flight", "Earliest departure"].map(
                (label) => ({ label, id: label }),
              )
            : [
                {
                  label: "Save trip",
                  id: "save",
                  icon: "bookmark",
                  onSelect: () => set("Trip saved"),
                },
                ...(mode === "nested"
                  ? [
                      {
                        id: "share",
                        label: "Share trip",
                        submenu: ["Email", "Messages"].map((label) => ({
                          label,
                          id: label,
                          onSelect: () => set(label + " selected"),
                        })),
                      },
                    ]
                  : []),
                { type: "divider" },
                {
                  label: "Delete trip",
                  id: "delete",
                  destructive: true,
                  onSelect: () => set("Trip deleted"),
                },
              ]
        }
      />
      <span role="status">{result}</span>
    </div>
  );
}

function Notice({
  settings,
  ...props
}: React.ComponentProps<typeof Snackbar> & { settings: Settings }) {
  const [reason, setReason] = useState<string>();
  const [previous, setPrevious] = useState(settings);
  if (previous !== settings) {
    setPrevious(settings);
    setReason(undefined);
  }
  const host = useRef<HTMLDivElement>(null);
  const { mounted, exiting } = usePresence(
    !reason,
    () => host.current?.firstElementChild ?? null,
  );
  // Keep the timer running through appearance edits.
  const dismiss = useCallback((reason: string) => {
    if (reason === "escape" && document.querySelector("dialog:modal")) return;
    // Park focus here while the outgoing controls are inert. A timeout
    // should never pull focus away from the rest of the page.
    if (host.current?.contains(document.activeElement))
      host.current.focus({ preventScroll: true });
    setReason(reason);
  }, []);
  useLayoutEffect(() => {
    if (!mounted && document.activeElement === host.current)
      host.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [mounted]);
  return (
    <div
      ref={host}
      tabIndex={-1}
      className="cg-notice"
      role={props.intent === "danger" ? "alert" : "status"}
    >
      {mounted ? (
        <div inert={exiting}>
          <Snackbar {...props} onDismiss={exiting ? undefined : dismiss} />
        </div>
      ) : (
        <div className="cg-stack">
          {reason === "action" ? "Trip restored" : "Notification dismissed"}
          <Button
            label="Show again"
            hierarchy="secondary"
            onClick={() => {
              host.current?.focus({ preventScroll: true });
              setReason(undefined);
            }}
          />
        </div>
      )}
    </div>
  );
}

function TravelTabs({
  badge,
  ...props
}: Omit<React.ComponentProps<typeof Tabs>, "items" | "aria-label"> & {
  badge: string;
}) {
  const [value, set] = useState("flights");
  const items = [
    { id: "flights", label: "Flights", icon: "flight" },
    { id: "hotels", label: "Hotels", icon: "hotel" },
    { id: "trains", label: "Trains", icon: "train" },
  ] as const;
  const content = [
    "Delhi to Goa · 2h 35m",
    "Panaji · 2 nights",
    "Madgaon to Mumbai · 9h",
  ];
  return (
    <div className="cg-wide">
      <Tabs
        {...props}
        idPrefix="travel"
        aria-label="Bookings"
        value={value}
        onChange={set}
        items={items.map((item, i) => ({
          ...item,
          badge:
            i !== 1 || badge === "none"
              ? undefined
              : badge === "count"
                ? { type: "count", count: 2 }
                : { type: "dot" },
        }))}
      />
      {items.map(({ id }, i) => (
        <div
          key={id}
          role="tabpanel"
          tabIndex={0}
          hidden={value !== id}
          id={"travel-panel-" + id}
          aria-labelledby={"travel-tab-" + id}
        >
          {content[i]}
        </div>
      ))}
    </div>
  );
}

type PlaygroundExample = Example & { variant: string };
export const examples: Record<string, PlaygroundExample> = {
  badge: example({
    fields: {
      Type: ["count", "text", "dot"],
      Intent: ["brand", ...intents],
      Emphasis: ["strong", "subtle"],
      Size: compact,
      Count: ["3", "107", "0"],
    },
    variant: "Type",
    variants: {
      count:
        "Show unread items. Zero hides the badge and counts above 99 display as 99+.",
      text: "Use a short status such as New when the meaning needs to be explicit.",
      dot: "Signal an update without a number. Dots always use strong emphasis.",
    },
    usage:
      "Keep the badge beside its subject. Reserve strong emphasis for updates that need attention and use subtle emphasis for routine status.",
    interaction:
      "Keep the badge out of the tab order. Announce the update in the accessible name of its host, especially for a dot.",
    render: (v) => (
      <span className="cg-pair">
        Trip updates
        <Badge
          type={v.Type}
          intent={v.Intent}
          emphasis={v.Emphasis}
          size={v.Size}
          count={Number(v.Count)}
          label="New"
          accessibilityLabel={
            v.Type === "dot"
              ? "New updates"
              : v.Type === "count"
                ? v.Count + " updates"
                : undefined
          }
        />
      </span>
    ),
  }),
  button: example({
    fields: buttonFields,
    variant: "Hierarchy",
    variants: {
      primary:
        "Use once for the main action in a section, such as Search flights.",
      secondary: "Offer an alternative with less emphasis, such as Edit dates.",
      tertiary:
        "Keep supporting actions quiet when several controls sit together.",
      text: "Use for a low-priority action within a compact area.",
    },
    usage:
      "Start with a verb and name the result. Use destructive intent only for actions that remove data or cancel a reservation.",
    interaction:
      "Enter or Space activates a focused button. Loading adds a spinner and announces a busy state. Guard the action against repeat submissions while the request is pending.",
    render: (v) => <ActionButton values={v} />,
  }),
  checkbox: example({
    fields: { State: ["unchecked", "checked", "mixed"], ...selection },
    variant: "State",
    variants: {
      unchecked: "Leave optional extras off until the traveller chooses them.",
      checked: "Show an extra that will be included on submission.",
      mixed:
        "Show partial selection on a parent when only some child options are checked.",
    },
    usage:
      "Give each choice its own label. Use a radio group when exactly one choice is allowed.",
    interaction:
      "Click the label or press Space to toggle. Keep any error message near the choice and describe the correction.",
    experimental: "The large checkbox corner radius is experimental.",
    render: (v, set) => (
      <Checkbox
        size={v.Size}
        label="Select all travellers"
        checked={v.State === "checked"}
        indeterminate={v.State === "mixed"}
        onChange={(e) =>
          set({ State: e.target.checked ? "checked" : "unchecked" })
        }
        disabled={v.Disabled}
        invalid={v.Invalid}
        description={
          v.Invalid
            ? "Review your traveller selection."
            : v.Description
              ? "Apply meal preferences to everyone."
              : undefined
        }
      />
    ),
  }),
  chip: example({
    fields: {
      Mode: ["filter", "removable"],
      Size: sizes,
      Selected: true,
      Bordered: true,
      Leading: ["icon", "image", "none"],
      "Image shape": ["circle", "square"],
      Price: false,
      Disabled: false,
    },
    variant: "Mode",
    variants: {
      filter:
        "Toggle a condition such as non-stop flights. Multiple filters can be active.",
      removable:
        "Give an applied filter a separate remove action so it can be cleared directly.",
    },
    usage:
      "Group related filters. A selected borderless filter shows a check when its leading slot is empty. A photo or icon stays visible with a selected outline.",
    interaction:
      "Press Space or Enter to toggle the filter. Keep the remove control independently reachable and label it with the filter name.",
    render: (v, set) => (
      <ChipExample
        label="Non-stop"
        size={v.Size}
        removable={v.Mode === "removable"}
        selected={v.Selected}
        onSelectedChange={(Selected) => set({ Selected })}
        imageShape={v["Image shape"]}
        leadingImage={v.Leading === "image" ? photo.src : undefined}
        leadingIcon={v.Leading === "icon" ? "flight" : undefined}
        secondaryText={v.Price ? "₹5,200" : undefined}
        disabled={v.Disabled}
        bordered={v.Bordered}
      />
    ),
  }),
  "chip-vertical": example({
    fields: {
      Leading: ["icon", "image", "none"],
      "Match image height": false,
      "Image shape": ["circle", "square"],
      Size: compact,
      Selected: false,
      Bordered: true,
      Details: true,
      "Full width": false,
      Disabled: false,
    },
    variant: "Leading",
    variants: {
      icon: "Use a recognisable symbol to help travellers scan categories quickly.",
      image:
        "Use a photo for a recognisable destination and keep its name visible.",
      none: "Use a text stack when a second line carries the distinction, such as a price.",
    },
    usage:
      "In rows with both icons and photos, turn on Match image height for the icons. Keep the same number of lines across the row so fares and labels line up.",
    interaction:
      "Use Space or Enter to toggle a category. Preserve the visible selected state when the leading visual is hidden.",
    render: (v, set) => (
      <ChipVertical
        selectionRole="toggle"
        label={v.Leading === "image" ? "Goa" : "Flights"}
        matchImageHeight={v["Match image height"]}
        leading={v.Leading}
        image={photo.src}
        imageShape={v["Image shape"]}
        icon="flight"
        size={v.Size}
        selected={v.Selected}
        secondaryText={v.Details ? "From ₹5,200" : undefined}
        onSelectedChange={(Selected) => set({ Selected })}
        fullWidth={v["Full width"]}
        bordered={v.Bordered}
        disabled={v.Disabled}
      />
    ),
  }),
  input: example({
    fields: { Content: ["text", "icon", "prefix"], ...inputStates },
    variant: "Content",
    variants: {
      text: "Use a plain field when the label explains the expected value.",
      icon: "Add a familiar cue for a task such as finding a destination.",
      prefix: "Keep fixed units like ₹ separate from the editable amount.",
    },
    usage:
      "Keep the field label visible after entry. Use supporting text for format guidance and replace it with a specific correction on error.",
    interaction:
      "Tab into the field to edit. Use read-only for information people can still focus and copy, and disabled for unavailable fields.",
    render: (v) => (
      <div className="cg-wide">
        <Input
          key={v.Content}
          label={v.Content === "prefix" ? "Budget" : "Destination"}
          defaultValue={v.Content === "prefix" ? "5000" : "Goa"}
          prefix={v.Content === "prefix" ? "₹" : undefined}
          leadingIcon={v.Content === "icon" ? "search" : undefined}
          invalid={v.Invalid}
          supportingText={
            v.Invalid
              ? v.Content === "prefix"
                ? "Enter an amount above ₹6,000."
                : "Choose a city from the results."
              : undefined
          }
          clearable={v.Clearable}
          disabled={v.Disabled}
          readOnly={v["Read only"]}
        />
      </div>
    ),
  }),
  "phone-input": example({
    fields: {
      "Initial country": ["IN", "AE", "GB", "US"],
      ...inputStates,
      "Validate on blur": true,
    },
    variant: "Initial country",
    variants: {
      IN: "India (+91) is the default for domestic bookings.",
      AE: "United Arab Emirates (+971) uses a separate international dial code.",
      GB: "United Kingdom (+44) supports local entry with a trunk prefix.",
      US: "United States (+1) shares its calling code with other regions.",
    },
    usage:
      "Start with the most likely country and keep the picker available. Let travellers paste an international number to update the country and formatting together.",
    interaction:
      "Tab to the country picker before the number. Check the number on blur and keep the entered digits visible for correction.",
    render: (v) => (
      <div className="cg-wide">
        <PhoneExample
          key={v["Initial country"]}
          defaultCountry={v["Initial country"]}
          validate={v["Validate on blur"]}
          invalid={v.Invalid}
          clearable={v.Clearable}
          disabled={v.Disabled}
          readOnly={v["Read only"]}
        />
      </div>
    ),
  }),
  list: example({
    fields: {
      Selection: ["single", "multiple", "switches"],
      Variant: ["plain", "grouped"],
      Density: density,
      Dividers: true,
    },
    variant: "Selection",
    variants: {
      single: "Use radio rows to choose one cabin class.",
      multiple:
        "Use checkboxes for independent preferences submitted together.",
      switches: "Use switches for settings that take effect immediately.",
    },
    usage:
      "Keep the leading controls aligned and make the whole row activate the same choice. Use grouped styling to separate related sets of options.",
    interaction:
      "Use arrow keys within a radio group and Space for checkboxes or switches. Keep comfortable density for touch.",
    render: (v) => (
      <Options
        key={v.Selection}
        mode={v.Selection}
        variant={v.Variant}
        density={v.Density}
        dividers={v.Dividers}
      />
    ),
  }),
  menu: example({
    fields: {
      Mode: ["sort", "actions", "nested"],
      Density: density,
      Align: ["start", "end"],
    },
    variant: "Mode",
    variants: {
      sort: "Show a check beside the active sort order.",
      actions:
        "Group actions for one trip. Separate destructive actions and place them last.",
      nested:
        "Use one submenu when a related set of actions needs its own labels.",
    },
    usage:
      "Name the trigger for its contents. Keep frequent actions visible outside the menu and reserve compact density for pointers.",
    interaction:
      "Open with Enter. Move with Up and Down or type the first letter of a command. Right opens a submenu and Escape goes back. On touch, tap a row to open its commands in place and tap Back to return.",
    render: (v) => (
      <TripMenu
        key={v.Mode}
        mode={v.Mode}
        density={v.Density}
        align={v.Align}
      />
    ),
  }),
  radio: example({
    fields: { Fare: ["standard", "flexible"], ...selection },
    variant: "Fare",
    variants: {
      standard: "Select a default only when the choice is safe and expected.",
      flexible:
        "Include the price difference in the description when an upgrade costs more.",
    },
    usage:
      "Use one visible question for the group. Keep labels comparable and apply validation to the group as a whole.",
    interaction:
      "Tab into the group, then use arrow keys to change the selection. Choosing one option clears the previous choice.",
    experimental: "The large radio dot size is experimental.",
    render: (v, set) => (
      <fieldset className="cg-choices">
        <legend>Fare type</legend>
        {(["standard", "flexible"] as const).map((fare) => (
          <Radio
            key={fare}
            name="fare"
            label={fare === "standard" ? "Standard" : "Flexible"}
            checked={fare === v.Fare}
            onChange={() => set({ Fare: fare })}
            description={
              v.Description
                ? fare === "standard"
                  ? "Included"
                  : "Free date changes · +₹850"
                : undefined
            }
            size={v.Size}
            invalid={v.Invalid}
            disabled={v.Disabled}
          />
        ))}
        {v.Invalid && (
          <span role="alert">Review the fare before continuing.</span>
        )}
      </fieldset>
    ),
  }),
  "segmented-control": example({
    fields: {
      Thumb: ["neutral", "brand", "tinted"],
      Shape: ["pill", "rounded"],
      Size: compact,
      Icons: true,
      "Disable map": false,
    },
    variant: "Thumb",
    variants: {
      neutral:
        "Use a raised surface to mark the current view with minimal colour.",
      brand: "Use a solid thumb when the active view needs more emphasis.",
      tinted: "Use a tint and outline for a lighter selection cue.",
    },
    usage:
      "Offer two to five short, mutually exclusive labels. Optional icons hide together when a label needs more room.",
    interaction:
      "Tap a segment, drag the thumb or use arrow keys to change views. Disabled options are skipped.",
    experimental:
      "Thumb styles and the rounded and pill shapes are experimental.",
    render: (v) => (
      <SegmentedControl
        aria-label="Hotel results view"
        items={[
          { id: "list", label: "List", icon: v.Icons ? "list" : undefined },
          {
            id: "map",
            label: "Map",
            icon: v.Icons ? "map" : undefined,
            disabled: v["Disable map"],
          },
        ]}
        size={v.Size}
        thumbStyle={v.Thumb}
        shape={v.Shape}
      />
    ),
  }),
  slider: example({
    fields: {
      Mode: ["range", "single"],
      Scale: ["stepped", "continuous"],
      Size: compact,
      Press: ["halo", "grow"],
      Ticks: true,
      Limits: true,
      Tooltip: true,
      Disabled: false,
    },
    variant: "Mode",
    variants: {
      range:
        "Use two handles for a lower and upper bound. Keep at least ₹1,000 between them in this example.",
      single: "Use one handle when only a maximum price matters.",
    },
    usage:
      "Show units and the current value while dragging. Reserve ticks for scales with twelve steps or fewer. Offer a field when people need an exact amount.",
    interaction:
      "Use arrow keys for small changes and Home or End for the limits. The value bubble stays within the track. Tab between the two handles to adjust each bound.",
    experimental: "Halo and grow press feedback are experimental.",
    render: (v) => (
      <div className="cg-wide">
        <Slider
          key={v.Mode + v.Scale}
          min={0}
          max={10000}
          step={v.Scale === "stepped" ? 1000 : undefined}
          minGap={1000}
          defaultValue={v.Mode === "range" ? [2000, 8000] : 6000}
          label={v.Mode === "range" ? "Price range" : "Maximum fare"}
          formatValue={(n) => "₹" + n.toLocaleString("en-IN")}
          size={v.Size}
          showTicks={v.Scale === "stepped" && v.Ticks}
          showLimits={v.Limits}
          showTooltip={v.Tooltip}
          pressStyle={v.Press}
          disabled={v.Disabled}
        />
      </div>
    ),
  }),
  snackbar: example({
    fields: {
      Appearance: ["inverse", "tinted"],
      Intent: intents,
      Layout: ["auto", "inline", "stacked"],
      Duration: ["indefinite", "short", "long"],
      Action: true,
      Close: true,
      Title: false,
    },
    variant: "Appearance",
    variants: {
      inverse:
        "Use a dark surface to separate feedback from the booking screen.",
      tinted: "Use an intent tint when the status needs a stronger visual cue.",
    },
    usage:
      "Show one message at a time. Keep the action optional and use persistent inline feedback for anything travellers must resolve.",
    interaction:
      "Choose short for four seconds or long for seven. An action gets at least seven seconds. Indefinite messages need a way to dismiss them.",
    experimental: "Inverse and tinted appearances are under review.",
    render: (v) => (
      <Notice
        settings={v}
        message="Trip removed"
        title={v.Title ? "Saved trips" : undefined}
        appearance={v.Appearance}
        intent={v.Intent}
        action={v.Action ? { label: "Undo" } : undefined}
        layout={v.Layout}
        duration={v.Duration}
        showClose={v.Close || (v.Duration === "indefinite" && !v.Action)}
      />
    ),
  }),
  switch: example({
    fields: { Size: compact, Enabled: true, Icon: true, Disabled: false },
    variant: "Size",
    variants: {
      medium: "Use for touch screens and settings rows.",
      small: "Reserve for compact layouts operated with a pointer.",
    },
    usage:
      "Keep the label stable as the state changes. Use a checkbox if the preference is saved only after form submission.",
    interaction:
      "Click the label or press Space to toggle. A check and a cross can reinforce the state without colour.",
    render: (v, set) => (
      <label className="cg-pair" htmlFor="price-alerts">
        Price alerts
        <Switch
          id="price-alerts"
          checked={v.Enabled}
          onChange={(Enabled) => set({ Enabled })}
          showIcon={v.Icon}
          size={v.Size}
          disabled={v.Disabled}
        />
      </label>
    ),
  }),
  tab: example({
    fields: {
      Type: ["primary", "secondary"],
      Layout: ["auto", "fixed", "scrollable"],
      Badge: ["none", "count", "dot"],
      Track: true,
    },
    variant: "Type",
    variants: {
      primary:
        "Pair labels with icons for top-level categories such as flights and hotels.",
      secondary: "Use text labels for subsections inside an existing view.",
    },
    usage:
      "Keep labels short and preserve the order of sections. Use scrolling when tabs cannot fit comfortably in the available width.",
    interaction:
      "Move focus with the arrows and activate a tab with Enter or Space. Link every tab to the panel it reveals.",
    render: (v) => (
      <TravelTabs
        type={v.Type}
        layout={v.Layout}
        badge={v.Badge}
        showTrack={v.Track}
      />
    ),
  }),
  tooltip: example({
    fields: {
      Type: ["plain", "rich"],
      Surface: ["dark", "light", "info"],
      Side: ["top", "bottom", "left", "right"],
      Caret: ["center", "start", "end", "none"],
    },
    variant: "Type",
    variants: {
      plain: "Give a short definition on hover or focus.",
      rich: "Open a longer explanation with an explicit press and a close action.",
    },
    usage:
      "Put essential fare conditions on the page. Use a tooltip only for extra detail that travellers can skip.",
    interaction:
      "Hover or focus for plain text. Click for rich content. Escape dismisses the bubble and lets the traveller continue.",
    render: (v) => (
      <Tooltip
        key={v.Type}
        type={v.Type}
        side={v.Side}
        caret={v.Caret}
        surface={v.Surface}
        label="A bag you bring on board"
        title="Cabin baggage"
        message="Store your bag in the overhead bin or under the seat in front of you."
        icon="info"
        primaryAction={{ label: "Got it" }}
      >
        {(p) => (
          <Button
            {...p}
            label="Cabin baggage"
            hierarchy="text"
            trailingIcon="info"
          />
        )}
      </Tooltip>
    ),
  }),
} satisfies Record<ComponentName, PlaygroundExample>;
