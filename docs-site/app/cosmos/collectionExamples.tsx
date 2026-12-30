import {
  jsx,
  indent,
  literal,
  expression,
  type Snippet,
} from "./playgroundCode";
import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "../../../storybook/src/components/Button/Button";
import {
  List,
  ListItem,
  type ListItemProps,
} from "../../../storybook/src/components/List/List";
import {
  Menu,
  type MenuEntry,
} from "../../../storybook/src/components/Menu/Menu";
import { SegmentedControl } from "../../../storybook/src/components/SegmentedControl/SegmentedControl";
import { Tabs } from "../../../storybook/src/components/Tabs/Tabs";
import photo from "../../../storybook/src/components/Chip/sample-photo.jpg";
import { iconOptions, states } from "./buttonSettings";
import { badgeCount, intents } from "./playgroundSettings";
import type { Example, Settings, Values } from "./examples";

// Store each exposed instance separately so changing the item being inspected
// does not overwrite its siblings. Dot-separated names also round-trip in URLs.
function instances<const K extends string, const F extends Example["fields"]>(
  names: readonly K[],
  fields: F,
  defaults: (index: number) => Partial<Values<F>>,
) {
  return Object.fromEntries(
    names.flatMap((name, index) => {
      const overrides = defaults(index);
      return Object.entries(fields).map(([key, field]) => {
        const value = overrides[key];
        // An instance may override the default variant, keeping all choices.
        const resolved =
          value === undefined
            ? field
            : Array.isArray(field)
              ? [value, ...field.filter((option) => option !== value)]
              : value;
        return [name + "." + key, resolved];
      });
    }),
  ) as { [P in keyof F & string as `${K}.${P}`]: F[P] };
}

function instance<F extends Example["fields"]>(
  values: Settings,
  name: string,
  fields: F,
) {
  return Object.fromEntries(
    Object.keys(fields).map((key) => [key, values[name + "." + key]]),
  ) as Values<F>;
}

export const segments = [
  "Segment 1",
  "Segment 2",
  "Segment 3",
  "Segment 4",
  "Segment 5",
] as const;
const segment = {
  State: ["default", "pressed", "focus", "disabled"],
  Selected: false,
  Label: "Label",
  "Show icon": false,
  Icon: iconOptions("plus"),
} as const;
export const segmentFields = {
  Style: ["neutral", "brand", "tinted"],
  Shape: ["rounded", "pill"],
  Size: ["medium", "small"],
  Segments: ["2", "3", "4", "5"],
  ...instances(segments, segment, (i) => ({
    Label: ["List", "Map", "Grid", "Deals", "Saved"][i],
    Selected: i === 0,
  })),
} as const;

export function selectOne(names: readonly string[], name: string) {
  return Object.fromEntries(names.map((id) => [id + ".Selected", id === name]));
}

function segmentData(v: Values<typeof segmentFields>) {
  const names = segments.slice(0, Number(v.Segments));
  const items = names.map((id) => {
    const item = instance(v, id, segment);
    return {
      id,
      label: item.Label.trim() || id,
      icon: item["Show icon"] ? item.Icon : undefined,
      disabled: item.State === "disabled",
    };
  });
  const props = {
    "aria-label": "Hotel results view",
    items,
    size: v.Size,
    thumbStyle: v.Style,
    shape: v.Shape,
  };
  return { names, props, value: names.find((id) => v[`${id}.Selected`]) };
}
export function segmentCode(v: Values<typeof segmentFields>) {
  const { props, value } = segmentData(v);
  return jsx(
    "SegmentedControl",
    { ...props, defaultValue: value },
    { onChange: "setView" },
  );
}

export function ViewSelector({
  v,
  change,
}: {
  v: Values<typeof segmentFields>;
  change: (patch: Settings) => void;
}) {
  const { names, props, value } = segmentData(v);
  const host = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    host.current
      ?.querySelectorAll<HTMLElement>('[role="radio"]')
      .forEach((el, i) => {
        el.dataset.preview = v[`${names[i]}.State`];
      });
  }, [v, names]);
  return (
    <div className="bi-segments" ref={host}>
      <SegmentedControl
        {...props}
        value={value}
        onChange={(id) => change(selectOne(segments, id))}
      />
    </div>
  );
}

export const tabFields = {
  Type: ["primary", "secondary"],
  State: states,
  Selected: false,
  Label: "Hotels",
  "Show icon": true,
  Icon: iconOptions("plus"),
  "Show badge": false,
  "Badge.Type": ["count", "dot"],
  "Badge.Count": "2",
  "Badge.Intent": ["danger", "brand", ...intents.slice(0, -1)],
  "Badge.Emphasis": ["strong", "subtle"],
  Layout: ["auto", "fixed", "scrollable"],
  Track: true,
  "Select Trains": false,
} as const;
function tabData(v: Values<typeof tabFields>) {
  const items = [
    {
      id: "flights",
      label: "Flights",
      icon: v.Type === "primary" ? "flight" : undefined,
    },
    {
      id: "hotels",
      label: v.Label.trim() || "Hotels",
      icon: v.Type === "primary" && v["Show icon"] ? v.Icon : undefined,
      disabled: v.State === "disabled",
      badge:
        v.State !== "disabled" &&
        v["Show badge"] &&
        (v.Type === "secondary" || v["Show icon"])
          ? {
              type: v["Badge.Type"],
              count:
                v["Badge.Type"] === "count"
                  ? badgeCount(v["Badge.Count"])
                  : undefined,
              intent: v["Badge.Intent"],
              emphasis:
                v["Badge.Type"] === "count" ? v["Badge.Emphasis"] : undefined,
            }
          : undefined,
    },
    {
      id: "trains",
      label: "Trains",
      icon: v.Type === "primary" ? "train" : undefined,
    },
  ] as const;
  const content = [
    "Delhi to Goa · 2h 35m",
    "Panaji · 2 nights",
    "Madgaon to Mumbai · 9h",
  ];
  return {
    value: v.Selected ? "hotels" : v["Select Trains"] ? "trains" : "flights",
    props: {
      type: v.Type,
      layout: v.Layout,
      showTrack: v.Track,
      idPrefix: "travel",
      "aria-label": "Bookings",
      items: [...items],
    },
    content,
  };
}
export function tabCode(v: Values<typeof tabFields>): Snippet {
  const { props, content, value } = tabData(v);
  const tabs = jsx("Tabs", props, { value: "active", onChange: "setActive" });
  const panels = props.items.map(({ id }, i) =>
    jsx(
      "div",
      {
        role: "tabpanel",
        id: "travel-panel-" + id,
        "aria-labelledby": "travel-tab-" + id,
        tabIndex: 0,
      },
      { hidden: "active !== " + JSON.stringify(id) },
      content[i],
    ),
  );
  return {
    name: "Bookings",
    setup:
      "const [active, setActive] = React.useState(" +
      JSON.stringify(value) +
      ")",
    body: "<>\n" + [tabs, ...panels].map(indent).join("\n") + "\n</>",
  };
}
export function TravelTabs({
  v,
  change,
}: {
  v: Values<typeof tabFields>;
  change: (patch: Settings) => void;
}) {
  const { props, content, value } = tabData(v);
  return (
    <div className="cg-wide">
      <Tabs
        {...props}
        value={value}
        onChange={(id) =>
          change({
            Selected: id === "hotels",
            "Select Trains": id === "trains",
          })
        }
      />
      {props.items.map(({ id }, i) => (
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

const density = ["comfortable", "compact"] as const;
export const rows = ["Item 1", "Item 2", "Item 3", "Item 4", "Item 5"] as const;
const visibility = {
  "Show section header": true,
  "Show item 1": true,
  "Show item 2": true,
  "Show item 3": true,
  "Show item 4": false,
  "Show item 5": false,
} as const;
const listRow = {
  Lines: ["one", "two", "three"],
  State: states,
  Title: "Title",
  "Supporting text": "Supporting text",
  "Third line": "Third line",
  "Show leading": true,
  "Leading type": [
    "icon",
    "icon container neutral",
    "icon container brand",
    "avatar",
    "thumbnail",
    "checkbox",
    "radio",
  ],
  "Show trailing": true,
  "Trailing type": [
    "chevron",
    "meta",
    "meta and chevron",
    "badge",
    "button",
    "switch",
  ],
  Meta: "Meta",
  "Show divider": true,
  "Reserve image space": false,
  "Badge type": ["text", "count", "dot"],
  "Badge label": "New",
  "Badge count": "2",
  "Badge intent": ["brand", ...intents],
  "Badge emphasis": ["subtle", "strong"],
  "Button label": "View",
  Selected: false,
} as const;
export const listFields = {
  Variant: ["plain", "grouped"],
  Density: density,
  ...visibility,
  "Section header": "Your trip",
  "Show more rows": false,
  "More rows": "Airport transfers, Travel insurance",
  ...instances(rows, listRow, (i) => ({
    Title: ["Flights", "Hotels", "Trains", "Buses", "Cabs"][i],
    "Show divider": i !== 2,
  })),
} as const;

type Row = Values<typeof listRow>;
function leading(item: Row, image = photo.src): ListItemProps["leading"] {
  if (!item["Show leading"]) return;
  const type = item["Leading type"];
  switch (type) {
    case "icon":
      return { type, icon: "plus" };
    case "icon container neutral":
    case "icon container brand":
      return {
        type: "iconContainer",
        icon: "plus",
        tone: type === "icon container brand" ? "brand" : "neutral",
      };
    case "thumbnail":
    case "avatar":
      return { type, src: image };
    default:
      return { type };
  }
}
function trailing(item: Row): ListItemProps["trailing"] {
  if (!item["Show trailing"]) return;
  const type = item["Trailing type"];
  switch (type) {
    case "meta and chevron":
      return { type: "metaChevron", meta: item.Meta };
    case "meta":
      return { type, meta: item.Meta };
    case "badge":
      return {
        type,
        dot: item["Badge type"] === "dot",
        label:
          item["Badge type"] === "text"
            ? item["Badge label"].trim() || "New"
            : undefined,
        count:
          item["Badge type"] === "count"
            ? badgeCount(item["Badge count"])
            : undefined,
        intent: item["Badge intent"],
        emphasis: item["Badge emphasis"],
      };
    case "button":
      return { type, label: item["Button label"].trim() || "View" };
    default:
      return { type };
  }
}
export function visibleRows(v: Settings) {
  return rows.filter((name) => v["Show " + name.toLowerCase()]);
}

function listData(v: Values<typeof listFields>, image: string) {
  const items = visibleRows(v).map((id) => {
    const item = instance(v, id, listRow);
    const lead = leading(item, image);
    const trail = trailing(item);
    const selectable =
      lead?.type === "checkbox" ||
      lead?.type === "radio" ||
      trail?.type === "switch";
    const row = {
      title: item.Title.trim() || id,
      supportingText:
        item.Lines !== "one" ? item["Supporting text"] : undefined,
      thirdLine: item.Lines === "three" ? item["Third line"] : undefined,
      leading: lead,
      trailing: trail,
      reserveImageSpace: item["Reserve image space"],
      disabled: item.State === "disabled",
    };
    return {
      id,
      row,
      selectable,
      press: !selectable && trail?.type !== "button",
      selected: item.Selected,
      State: item.State,
      "Show divider": item["Show divider"],
    };
  });
  const extra = v["Show more rows"] ? slotItems(v["More rows"]) : [];
  const radios =
    items.length > 0 &&
    !extra.length &&
    items.every(({ row }) => row.leading?.type === "radio");
  const props = {
    "aria-label": "Travel options",
    variant: v.Variant,
    density: v.Density,
    header: v["Show section header"] ? v["Section header"] : undefined,
    selectionMode: radios ? "single" : "none",
    dividers: items.some((item) => item["Show divider"]) || extra.length > 1,
  } as const;
  return { items, props, extra };
}

export function listCode(v: Values<typeof listFields>): Snippet {
  const { items, props, extra } = listData(v, "/destination.jpg");
  const choices = items.filter((item) => item.selectable);
  const buttons = items.some(
    (item) => item.press || item.row.trailing?.type === "button",
  );
  const setup = [];
  if (buttons) setup.push('const [result, setResult] = React.useState("")');
  if (choices.length)
    setup.push(
      "const [picked, setPicked] = React.useState(" +
        literal(
          Object.fromEntries(choices.map((item) => [item.id, item.selected])),
        ) +
        ")",
    );
  const rows = items.map(({ id, row, selectable, press }) => {
    const bindings: Record<string, string> = {};
    const activate =
      "() => setResult(" + JSON.stringify(row.title + " selected") + ")";
    if (press) bindings.onPress = activate;
    if (selectable) {
      const edits = choices
        .filter(
          (item) =>
            item.row.leading?.type === "radio" &&
            row.leading?.type === "radio" &&
            item.id !== id,
        )
        .map((item) => JSON.stringify(item.id) + ": false");
      edits.push(JSON.stringify(id) + ": next");
      bindings.selected = "picked[" + JSON.stringify(id) + "]";
      bindings.onSelectedChange =
        "next => setPicked(prev => ({ ...prev, " + edits.join(", ") + " }))";
    }
    const trailing =
      row.trailing?.type === "button"
        ? { ...row.trailing, onPress: expression(activate) }
        : row.trailing;
    return jsx("ListItem", { ...row, trailing }, bindings);
  });
  for (const title of extra) rows.push(jsx("ListItem", { title }));
  const list = jsx("List", props, {}, rows.join("\n") || "{null}");
  if (!setup.length) return list;
  return {
    name: "TravelOptions",
    setup: setup.join("\n"),
    body: buttons
      ? "<>\n" + indent(list) + '\n  <span role="status">{result}</span>\n</>'
      : list,
  };
}

export function Options({
  v,
  change,
}: {
  v: Values<typeof listFields>;
  change: (patch: Settings) => void;
}) {
  const [result, set] = useState("");
  const host = useRef<HTMLDivElement>(null);
  const { items, props, extra } = listData(v, photo.src);
  useLayoutEffect(() => {
    host.current
      ?.querySelectorAll<HTMLElement>("[data-lines]")
      .forEach((el, i) => {
        el.dataset.preview = items[i]?.State ?? "default";
        el.dataset.divider = String(items[i]?.["Show divider"] ?? true);
      });
  }, [items]);
  return (
    <div ref={host} className="cg-wide">
      <List {...props}>
        {items.map(({ id, row, selectable, press, selected }) => {
          const activate = () => set(row.title + " selected");
          return (
            <ListItem
              key={id}
              {...row}
              trailing={
                row.trailing?.type === "button"
                  ? { ...row.trailing, onPress: activate }
                  : row.trailing
              }
              onPress={press ? activate : undefined}
              selected={selected}
              onSelectedChange={
                selectable
                  ? (selected) => change({ [id + ".Selected"]: selected })
                  : undefined
              }
            />
          );
        })}
        {extra.map((title, i) => (
          <ListItem key={i} title={title} />
        ))}
      </List>
      <span role="status">{result}</span>
    </div>
  );
}

function slotItems(text: string) {
  return text
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export const menuRows = [...rows, "Destructive item"] as const;
const menuRow = {
  Intent: ["neutral", "destructive"],
  State: [...states, "open"],
  Label: "Label",
  "Show leading icon": true,
  "Leading icon": iconOptions("plus"),
  "Reserve icon space": false,
  "Show supporting text": false,
  "Supporting text": "Supporting text",
  "Show meta": false,
  Meta: "Meta",
  "Show chevron": false,
  "Show check": false,
} as const;
export const menuFields = {
  Mode: ["sort", "actions", "nested"],
  Density: density,
  Align: ["start", "end"],
  ...visibility,
  "Section header": "Sort flights",
  "Show divider": true,
  "Show destructive item": true,
  "Show more items": false,
  "More items": "Download, Print, Share",
  ...instances(menuRows, menuRow, (i) => ({
    Label: [
      "Lowest fare",
      "Shortest flight",
      "Earliest departure",
      "Latest arrival",
      "Fewest stops",
      "Delete trip",
    ][i],
    Intent: i === 5 ? "destructive" : "neutral",
    "Show check": i === 0,
  })),
} as const;

function menuData(v: Values<typeof menuFields>) {
  const items: MenuEntry[] = [];
  const visible = visibleRows(v);
  const names = [
    ...visible,
    ...(v["Show destructive item"] ? ["Destructive item" as const] : []),
  ];
  const checked = names.find((id) => v[`${id}.Show check`]);
  const sort = v.Mode === "sort";
  if (v["Show section header"])
    items.push({ type: "header", label: v["Section header"] });
  function entry(name: (typeof menuRows)[number]): MenuEntry {
    const item = instance(v, name, menuRow);
    const label = item.Label.trim() || name;
    const destructive = item.Intent === "destructive";
    return {
      id: name.replaceAll(" ", "-"),
      label,
      destructive,
      icon: item["Show leading icon"] ? item["Leading icon"] : undefined,
      reserveIconSpace: item["Reserve icon space"],
      supportingText: item["Show supporting text"]
        ? item["Supporting text"]
        : undefined,
      meta: item["Show meta"] ? item.Meta : undefined,
      disabled: item.State === "disabled",
      submenu:
        !destructive && (item["Show chevron"] || item.State === "open")
          ? ["Email", "Messages"].map((text) => ({
              id: text,
              label: text,
            }))
          : undefined,
    };
  }
  items.push(...visible.map(entry));
  if (v["Show more items"])
    slotItems(v["More items"]).forEach((label, i) =>
      items.push({ id: "extra-" + i, label }),
    );
  if (v["Show destructive item"]) {
    if (v["Show divider"] && items.some((item) => "id" in item))
      items.push({ type: "divider" });
    items.push(entry("Destructive item"));
  }
  return {
    items,
    checked,
    triggerProps: {
      isDisabled: !items.some((item) => "id" in item),
      label: sort ? "Sort flights" : "Trip options",
      hierarchy: "secondary",
      trailingIcon: "chevron-down",
    } as const,
    props: {
      density: v.Density,
      align: v.Align,
      selectionMode: sort || checked ? "single" : "none",
      value: checked?.replaceAll(" ", "-"),
    } as const,
  };
}

function menuActions<T>(
  items: MenuEntry[],
  callback: (message: string) => T,
  sort: boolean,
) {
  const withAction = (item: MenuEntry) => {
    if (!("id" in item)) return item;
    return {
      ...item,
      onSelect: callback(
        sort && !item.destructive
          ? item.label
          : item.label === "Save trip"
            ? "Trip saved"
            : item.label + " selected",
      ),
    };
  };
  return items.map((item) => {
    if ("id" in item && item.submenu)
      return { ...item, submenu: item.submenu.map(withAction) };
    return withAction(item);
  });
}

export function menuCode(v: Values<typeof menuFields>): Snippet {
  const {
    items,
    triggerProps,
    props: { value, ...props },
  } = menuData(v);
  const single = props.selectionMode === "single";
  const trigger = jsx("Button", triggerProps).replace(
    "<Button",
    "<Button {...trigger}",
  );
  const bindings: Record<string, string> = {
    trigger: "trigger => (\n" + indent(trigger) + "\n)",
  };
  const setup = ['const [result, setResult] = React.useState("")'];
  if (single) {
    setup.push(
      "const [choice, setChoice] = React.useState(" +
        JSON.stringify(value ?? "") +
        ")",
    );
    bindings.value = "choice";
    bindings.onValueChange = "setChoice";
  }
  const entries = menuActions(
    items,
    (message) => expression("() => setResult(" + JSON.stringify(message) + ")"),
    v.Mode === "sort",
  );
  const menu = jsx("Menu", { ...props, items: entries }, bindings);
  return {
    name: "TripMenu",
    setup: setup.join("\n"),
    body:
      "<>\n" + indent(menu) + '\n  <span role="status">{result}</span>\n</>',
  };
}

export function TripMenu({
  v,
  change,
}: {
  v: Values<typeof menuFields>;
  change: (patch: Settings) => void;
}) {
  const [result, set] = useState("");
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLDivElement>(null);
  const { items, checked, triggerProps, props } = menuData(v);
  const liveItems = menuActions(
    items,
    (message) => () => set(message),
    v.Mode === "sort",
  );
  // The product menu is portalled to the document body.
  useLayoutEffect(() => {
    if (!open) return;
    const id = trigger.current
      ?.querySelector("button")
      ?.getAttribute("aria-controls");
    if (!id) return;
    for (const name of menuRows) {
      const row = document.getElementById(
        id + "-" + name.replaceAll(" ", "-") + "-row",
      );
      if (row) row.dataset.preview = v[`${name}.State`];
    }
  }, [open, v]);
  return (
    <div className="cg-stack" ref={trigger}>
      <Menu
        trigger={(p) => <Button {...p} {...triggerProps} />}
        open={open}
        onOpenChange={setOpen}
        items={liveItems}
        {...props}
        onValueChange={(id) =>
          change(
            Object.fromEntries(
              menuRows.map((name) => [
                name + ".Show check",
                name.replaceAll(" ", "-") === id,
              ]),
            ),
          )
        }
      />
      <span role="status">
        {result || (checked ? v[`${checked}.Label`] : "")}
      </span>
    </div>
  );
}
