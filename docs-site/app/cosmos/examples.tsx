import {
  listCode,
  menuCode,
  segmentCode,
  tabCode,
  listFields,
  Options,
  menuFields,
  TripMenu,
  segmentFields,
  ViewSelector,
  tabFields,
  TravelTabs,
} from "./collectionExamples";
import { sliderFields, FareSlider, sliderCode } from "./sliderExample";
import {
  buttonFields,
  buttonProps,
  iconOptions,
  states,
} from "./buttonSettings";
import { token } from "./tokens-hero/token";
import { jsx, indent, type Snippet } from "./playgroundCode";
import {
  checkboxFields,
  badgeCount,
  checkboxProps,
  chipFields,
  chipProps,
  inputFields,
  inputProps,
  fares,
  fareError,
  radioFields,
  radioProps,
  snackbarFields,
  snackbarProps,
  intents,
  radioChecked,
  verticalFields,
  phoneFields,
  controlStates,
} from "./playgroundSettings";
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
import { PhoneInput } from "../../../storybook/src/components/PhoneInput/PhoneInput";
import { Radio } from "../../../storybook/src/components/Radio/Radio";
import { Snackbar } from "../../../storybook/src/components/Snackbar/Snackbar";
import { Switch } from "../../../storybook/src/components/Switch/Switch";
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
  code: (v: Settings) => Snippet;
  render: (v: Settings, change: (patch: Settings) => void) => ReactNode;
};

// The first choice drives the variant guide. Require guidance for every option.
function example<
  const F extends Record<string, Field>,
  const K extends keyof F,
>(
  config: Omit<Example, "fields" | "render" | "variants" | "code"> & {
    code: (v: Values<F>) => Snippet;
    fields: F;
    variant: K;
    variants: Record<Extract<Values<F>[NoInfer<K>], string>, string>;
    render: (
      v: Values<F>,
      change: (patch: Partial<Values<F>>) => void,
    ) => ReactNode;
  },
) {
  const { code } = config;
  return {
    ...config,
    code: (v: Settings) => code(v as Values<F>),
    render: (v: Settings, change: (patch: Settings) => void) =>
      config.render(v as Values<F>, (patch) => change(patch as Settings)),
  };
}

const compact = ["medium", "small"] as const;

const switchFields = {
  Size: compact,
  Selection: ["off", "on"],
  State: states,
  Icon: false,
} as const;
function switchProps(v: Values<typeof switchFields>) {
  return { showIcon: v.Icon, size: v.Size, disabled: v.State === "disabled" };
}

const badgeFields = {
  Type: ["count", "text", "dot"],
  Intent: ["neutral", "brand", ...intents.slice(1)],
  Emphasis: ["strong", "subtle"],
  Size: ["small", "medium"],
  Count: "2",
  Label: "New",
} as const;
function badgeProps(v: Values<typeof badgeFields>) {
  const count = badgeCount(v.Count);
  return {
    type: v.Type,
    intent: v.Intent,
    emphasis: v.Type === "dot" ? undefined : v.Emphasis,
    size: v.Size,
    count: v.Type === "count" ? count : undefined,
    label: v.Type === "text" ? v.Label.trim() || "New" : undefined,
    accessibilityLabel:
      v.Type === "dot"
        ? "New updates"
        : v.Type === "count"
          ? count + (count === 1 ? " update" : " updates")
          : undefined,
  };
}
function verticalProps(v: Values<typeof verticalFields>, image: string) {
  const secondary = v["Show secondary text"]
    ? v["Secondary text"].trim()
    : undefined;
  return {
    selectionRole: "toggle" as const,
    label: v.Label.trim() || "Flights",
    leading: v.Leading,
    matchImageHeight: v.Leading === "icon" && v["Match image height"],
    image: v.Leading === "image" ? image : undefined,
    imageShape: v.Leading === "image" ? v["Leading image.Shape"] : undefined,
    icon: v.Leading === "icon" ? v["Leading icon"] : undefined,
    labelTrailingIcon: v["Show label trailing icon"]
      ? v["Label trailing icon"]
      : undefined,
    secondaryTrailingIcon:
      secondary && v["Show secondary trailing icon"]
        ? v["Secondary trailing icon"]
        : undefined,
    size: v.Size,
    secondaryText: secondary,
    fullWidth: v["Full width"],
    bordered: v["Show border"],
    disabled: v.State === "disabled",
  };
}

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
        <Chip
          {...props}
          onRemove={removable ? () => replace(true) : undefined}
        />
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
        validate && blurred && invalid && !props.invalid && props.supportingText
          ? "Check the number and country code."
          : props.supportingText
      }
    />
  );
}

function FieldExample({
  values: v,
  validate = false,
}: {
  values: Values<typeof inputFields>;
  validate?: boolean;
}) {
  const props = inputProps(v);
  const key = JSON.stringify([v.Value, props.defaultValue, v["Country.Flag"]]);
  return (
    <div className="cg-wide">
      {v["Show Country"] ? (
        <PhoneExample key={key} {...props} validate={validate} />
      ) : (
        <Input key={key} {...props} />
      )}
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
  const tone =
    props.appearance === "inverse" ? "inverse" : "tinted-" + props.intent;
  function ink(role: "label" | "icon", state: string | boolean) {
    const control = "snackbar." + role + "-control-" + tone + "-";
    return state === "hover" || state === "pressed"
      ? {
          ["--bi-" + role + "-ink"]: token(control + state).copy.css,
          ["--bi-" + role + "-base"]: token(control + "default").copy.css,
        }
      : {};
  }
  const previewStyle = {
    ...ink("label", settings["Action.State"]),
    ...ink("icon", settings["Close.State"]),
  };
  return (
    <div
      ref={host}
      style={previewStyle as React.CSSProperties}
      tabIndex={-1}
      className="cg-notice"
      data-action-state={settings["Action.State"]}
      data-close-state={settings["Close.State"]}
      role={props.intent === "danger" ? "alert" : "status"}
    >
      {mounted ? (
        <div inert={exiting}>
          <Snackbar {...props} onDismiss={exiting ? undefined : dismiss} />
        </div>
      ) : (
        <div className="cg-stack">
          {reason === "action"
            ? props.action?.label === "Undo" && props.message === "Trip removed"
              ? "Trip restored"
              : "Action triggered"
            : "Notification dismissed"}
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

const tooltipFields = {
  Type: ["plain", "rich"],
  Surface: ["dark", "light", "info"],
  Side: ["top", "bottom", "left", "right"],
  Caret: ["center", "start", "end", "none"],
  Label: "A bag you bring on board",
  "Show media": false,
  "Show icon": false,
  Icon: iconOptions("auto-awesome"),
  "Show title": true,
  Title: "Cabin baggage",
  Message:
    "Store your bag in the overhead bin or under the seat in front of you.",
  "Show close": true,
  "Show footer": true,
  "Show secondary action": true,
  "Show primary action": true,
  "Secondary action.Label": "More details",
  "Primary action.Label": "Got it",
  "Close.State": controlStates,
  "Primary action.State": controlStates,
  "Secondary action.State": controlStates,
} as const;
function tooltipProps(v: Values<typeof tooltipFields>, image: string) {
  const placement = {
    type: v.Type,
    side: v.Side,
    caret: v.Caret,
    surface: v.Surface,
  };
  if (v.Type === "plain")
    return {
      ...placement,
      label: v.Label.trim() || "A bag you bring on board",
    };
  return {
    ...placement,
    title: v["Show title"] ? v.Title : undefined,
    message: v.Message.trim() || "Cabin baggage",
    icon: v["Show icon"] ? v.Icon : undefined,
    media: v["Show media"] ? image : undefined,
    showClose: v["Show close"],
    secondaryAction:
      v["Show footer"] && v["Show secondary action"]
        ? { label: v["Secondary action.Label"].trim() || "More details" }
        : undefined,
    primaryAction:
      v["Show footer"] && v["Show primary action"]
        ? { label: v["Primary action.Label"].trim() || "Got it" }
        : undefined,
  };
}
function BaggageTooltip({ v }: { v: Values<typeof tooltipFields> }) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => {
    const id = ref.current
      ?.querySelector("button")
      ?.getAttribute("aria-controls");
    if (!open || !id) return;
    const states = [
      v["Show footer"] &&
        v["Show secondary action"] &&
        v["Secondary action.State"],
      v["Show footer"] && v["Show primary action"] && v["Primary action.State"],
      v["Show close"] && v["Close.State"],
    ].filter(Boolean);
    document
      .getElementById(id)
      ?.querySelectorAll("button")
      .forEach((button, i) => {
        button.dataset.preview = String(states[i]);
      });
  }, [open, v]);
  return (
    <div ref={ref}>
      <Tooltip onOpenChange={setOpen} {...tooltipProps(v, photo.src)}>
        {(p) => (
          <Button
            {...p}
            label="Cabin baggage"
            hierarchy="text"
            trailingIcon="info"
          />
        )}
      </Tooltip>
    </div>
  );
}

type PlaygroundExample = Example & { variant: string };
export const examples: Record<string, PlaygroundExample> = {
  badge: example({
    fields: badgeFields,
    code: (v) => jsx("Badge", badgeProps(v)),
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
        <Badge {...badgeProps(v)} />
      </span>
    ),
  }),
  button: example({
    fields: buttonFields,
    code: (v) => jsx("Button", buttonProps(v)),
    variant: "Hierarchy",
    variants: {
      primary:
        "Give the main action the most emphasis. Use at most one per screen, sheet or dialog.",
      secondary:
        "Offer an alternative to the Primary action, like “Edit dates” beside “Search flights”.",
      tertiary:
        "Make a supporting action easy to spot across rows or cards, like “Apply coupon” in a list of offers.",
      text: "Use a label alone for an optional step like “Skip” or an inline action like “Edit”.",
    },
    usage:
      "Use a button to start a task, confirm a choice or move to the next step. A traveller selects a filter with a Chip, then uses a button to apply it.",
    interaction:
      "Check that people can find the action, understand its outcome and activate it with a keyboard, a screen reader or touch.",
    render: (v) => <ActionButton values={v} />,
  }),
  checkbox: example({
    fields: checkboxFields,
    code: (v) =>
      jsx("Checkbox", {
        ...checkboxProps(v),
        defaultChecked: v.Selection === "checked",
      }),
    variant: "Selection",
    variants: {
      unchecked: "Leave optional extras off until the traveller chooses them.",
      checked: "Show an extra that will be included on submission.",
      indeterminate:
        "Show partial selection on a parent when only some child options are checked.",
    },
    usage:
      "Give each choice its own label. Use a radio group when exactly one choice is allowed.",
    interaction:
      "Click the label or press Space to toggle. Keep any error message near the choice and describe the correction.",
    render: (v, set) => (
      <Checkbox
        {...checkboxProps(v)}
        className="bi-choice"
        checked={v.Selection === "checked"}
        onChange={(e) =>
          set({ Selection: e.target.checked ? "checked" : "unchecked" })
        }
      />
    ),
  }),
  chip: example({
    fields: chipFields,
    code: (v) =>
      jsx(
        "Chip",
        {
          ...chipProps(v, "/destination.jpg"),
          defaultSelected: v.Selected,
        },
        v.Type === "removable" ? { onRemove: "removeFilter" } : {},
      ),
    variant: "Type",
    variants: {
      default:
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
        {...chipProps(v, photo.src)}
        removable={v.Type === "removable"}
        selected={v.Selected}
        onSelectedChange={(Selected) => set({ Selected })}
      />
    ),
  }),
  "chip-vertical": example({
    fields: verticalFields,
    code: (v) =>
      jsx("ChipVertical", {
        ...verticalProps(v, "/destination.jpg"),
        defaultSelected: v.Selected,
      }),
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
        {...verticalProps(v, photo.src)}
        selected={v.Selected}
        onSelectedChange={(Selected) => set({ Selected })}
      />
    ),
  }),
  input: example({
    fields: inputFields,
    code: (v) => jsx(v["Show Country"] ? "PhoneInput" : "Input", inputProps(v)),
    variant: "Value",
    variants: {
      empty:
        "Let the label describe the field before entry. Show an example when the traveller focuses it.",
      populated:
        "Keep the label visible above a saved value. Use a prefix for fixed units such as ₹.",
    },
    usage:
      "Keep the field label visible after entry. Use supporting text for format guidance and replace it with a specific correction on error.",
    interaction:
      "Tab into the field to edit. Use read-only for information people can still focus and copy, and disabled for unavailable fields.",
    render: (v) => <FieldExample values={v} />,
  }),
  "phone-input": example({
    fields: phoneFields,
    code: (v) => {
      const props = inputProps(v);
      if (!v["Show Country"]) return jsx("Input", props);
      if (
        !v["Validate on blur"] ||
        props.invalid ||
        props.disabled ||
        props.readOnly
      )
        return jsx("PhoneInput", props);
      const { supportingText, ...rest } = props;
      return {
        name: "MobileNumber",
        setup:
          "const [invalid, setInvalid] = React.useState(false)\nconst [blurred, setBlurred] = React.useState(false)\nconst error = invalid && blurred",
        body: jsx("PhoneInput", rest, {
          onValueChange:
            "({ nationalNumber, isValid }) => setInvalid(Boolean(nationalNumber) && !isValid)",
          onFocus: "() => setBlurred(false)",
          onBlur: "() => setBlurred(true)",
          invalid: "error",
          ...(supportingText
            ? {
                supportingText:
                  'error ? "Check the number and country code." : ' +
                  JSON.stringify(supportingText),
              }
            : {}),
        }),
      };
    },
    variant: "Value",
    variants: {
      empty: "Let travellers choose the country before entering a number.",
      populated: "Show a saved national number next to its dial code.",
    },
    usage:
      "Start with the most likely country and keep the picker available. Let travellers paste an international number to update the country and formatting together.",
    interaction:
      "Tab to the country picker before the number. Check the number on blur and keep the entered digits visible for correction.",
    render: (v) => <FieldExample values={v} validate={v["Validate on blur"]} />,
  }),
  list: example({
    fields: listFields,
    code: listCode,
    variant: "Variant",
    variants: {
      plain: "Use a plain list for related rows on the page surface.",
      grouped:
        "Group rows in a separate surface when several sections share a page.",
    },
    usage:
      "Keep the leading controls aligned and make the whole row activate the same choice. Use grouped styling to separate related sets of options.",
    interaction:
      "Use arrow keys within a radio group and Space for checkboxes or switches. Keep comfortable density for touch.",
    render: (v, change) => <Options v={v} change={change} />,
  }),
  menu: example({
    fields: menuFields,
    code: menuCode,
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
    render: (v, change) => <TripMenu key={v.Mode} v={v} change={change} />,
  }),
  radio: example({
    fields: radioFields,
    code: (v) => {
      const invalid = v.Intent === "error" && v.State !== "disabled";
      const legend = v.Legend.trim() || radioFields.Legend;
      return [
        invalid ? '<fieldset aria-describedby="fare-error">' : "<fieldset>",
        "  <legend>{" + JSON.stringify(legend) + "}</legend>",
        ...fares.map((fare) =>
          indent(
            jsx("Radio", {
              ...radioProps(v, fare),
              defaultChecked: radioChecked(v, fare),
            }),
          ),
        ),
        ...(invalid
          ? ['  <span id="fare-error" role="alert">' + fareError + "</span>"]
          : []),
        "</fieldset>",
      ].join("\n");
    },
    variant: "Size",
    variants: {
      small:
        "Use compact labels for dense lists such as a desktop fare comparison.",
      medium:
        "Use the standard size for a form with a short description under each option.",
      large:
        "Use a larger label and ring when the choice is the main task on the screen.",
    },
    usage:
      "Use one visible question for the group. Keep labels comparable and apply validation to the group as a whole.",
    interaction:
      "Tab into the group, then use arrow keys to change the selection. Choosing one option clears the previous choice.",
    render: (v, set) => (
      <fieldset
        className="cg-choices"
        aria-describedby={
          v.Intent === "error" && v.State !== "disabled"
            ? "fare-error"
            : undefined
        }
      >
        <legend>{v.Legend.trim() || radioFields.Legend}</legend>
        {fares.map((fare) => (
          <Radio
            key={fare}
            {...radioProps(v, fare)}
            className={fare === "standard" ? "bi-choice" : undefined}
            checked={radioChecked(v, fare)}
            onChange={() =>
              set({
                Selection: fare === "standard" ? "selected" : "unselected",
                "Select second": fare === "flexible",
              })
            }
          />
        ))}
        {v.Intent === "error" && v.State !== "disabled" && (
          <span id="fare-error" role="alert">
            {fareError}
          </span>
        )}
      </fieldset>
    ),
  }),
  "segmented-control": example({
    fields: segmentFields,
    code: segmentCode,
    variant: "Style",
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
    render: (v, change) => <ViewSelector v={v} change={change} />,
  }),
  slider: example({
    fields: sliderFields,
    code: sliderCode,
    variant: "Type",
    variants: {
      single: "Use one handle when only a maximum price matters.",
      range:
        "Use two handles for a lower and upper bound. Keep the minimum below the maximum.",
    },
    usage:
      "Show units and the current value while dragging. Reserve ticks for scales with twelve steps or fewer. Offer a field when people need an exact amount.",
    interaction:
      "Use arrow keys for small changes and Home or End for the limits. The value bubble stays within the track. Tab between the two handles to adjust each bound.",
    experimental: "Halo and grow press feedback are experimental.",
    render: (v, change) => <FareSlider v={v} change={change} />,
  }),
  snackbar: example({
    fields: snackbarFields,
    code: (v) => {
      const { action, ...props } = snackbarProps(v);
      const bindings: Record<string, string> = {};
      if (action)
        bindings.action =
          "{ label: " +
          JSON.stringify(action.label) +
          ", onAction: handleAction }";
      bindings.onDismiss = "handleDismiss";
      return jsx("Snackbar", props, bindings);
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
    render: (v) => <Notice settings={v} {...snackbarProps(v)} />,
  }),
  switch: example({
    fields: switchFields,
    code: (v) =>
      "<label>\n  Price alerts\n" +
      indent(
        jsx(
          "Switch",
          { ...switchProps(v), defaultChecked: v.Selection === "on" },
          { onChange: "setPriceAlerts" },
        ),
      ) +
      "\n</label>",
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
          checked={v.Selection === "on"}
          onChange={(on) => set({ Selection: on ? "on" : "off" })}
          {...switchProps(v)}
        />
      </label>
    ),
  }),
  tab: example({
    fields: tabFields,
    code: tabCode,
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
    render: (v, change) => <TravelTabs v={v} change={change} />,
  }),
  tooltip: example({
    fields: tooltipFields,
    code: (v) =>
      jsx(
        "Tooltip",
        tooltipProps(v, "/cabin-baggage.jpg"),
        {},
        '{(trigger) => (\n  <Button {...trigger} label="Cabin baggage" hierarchy="text" trailingIcon="info" />\n)}',
      ),
    variant: "Type",
    variants: {
      plain: "Give a short definition on hover or focus.",
      rich: "Open a longer explanation with an explicit press and a close action.",
    },
    usage:
      "Put essential fare conditions on the page. Use a tooltip only for extra detail that travellers can skip.",
    interaction:
      "Hover or focus for plain text. Click for rich content. Escape dismisses the bubble and lets the traveller continue.",
    render: (v) => <BaggageTooltip key={v.Type} v={v} />,
  }),
} satisfies Record<ComponentName, PlaygroundExample>;
