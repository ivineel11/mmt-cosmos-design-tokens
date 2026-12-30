import { examples, type Settings } from "./examples";
import { sampleCopy, textLimit } from "./playgroundSettings";
import {
  menuRows,
  rows,
  segments,
  selectOne,
  visibleRows,
} from "./collectionExamples";
import { syncThumbs } from "./sliderExample";

// Translate existing shared playground links before validating values against
// the current property names. New links only need the changed properties.
function migrate(topic: string, p: URLSearchParams) {
  const put = (key: string, value: string | null) => {
    if (value !== null && !p.has(key)) p.set(key, value);
  };
  const rename = (from: string, to: string) => put(to, p.get(from));
  if (
    topic === "checkbox" &&
    ["mixed", "checked", "unchecked"].includes(p.get("State") ?? "")
  ) {
    put(
      "Selection",
      p.get("State") === "mixed" ? "indeterminate" : p.get("State"),
    );
    p.delete("State");
  }
  if (topic === "checkbox" || topic === "radio") {
    rename("Interaction", "State");
    rename("Show label", "Show Label");
    if (["true", "false"].includes(p.get("Description") ?? "")) {
      rename("Description", "Show Description");
      p.delete("Description");
    }
    rename("Details", "Description");
    rename("Standard", "Label");
    rename("Flexible", "Second label");
    if (p.get("Fare") === "standard") put("Selection", "selected");
    if (p.get("Fare") === "flexible") put("Select second", "true");
  }
  if (topic === "button") {
    if (p.get("Inverse") === "true") put("Surface", "inverse");
    rename("Loading", "Show Loading");
    if (p.get("Icon") === "leading")
      put(
        "Leading icon",
        p.get("Intent") === "destructive" ? "delete" : "search",
      );
    if (p.get("Icon") === "trailing") put("Trailing icon", "arrow-right");
    for (const side of ["Leading", "Trailing"]) {
      const icon = p.get(side + " icon");
      if (icon && icon !== "none") {
        put("Show " + side + " Icon", "true");
        put("Select " + side + " Icon", icon);
      }
    }
  }
  if (topic === "input" || topic === "phone-input") {
    if (p.get("Content") === "prefix") {
      put("Show Prefix", "true");
      put("Prefix", "₹");
      put("Label", "Budget");
      put("Input text", "5000");
    }
    if (p.get("Content") === "icon") put("Show Leading Icon", "true");
    rename("Leading icon", "Leading Icon");
    rename("Trailing icon", "Trailing Icon");
    if (p.has("Trailing icon") && p.get("Trailing icon") !== "none")
      put("Show Trailing Icon", "true");
    if (["true", "false"].includes(p.get("Supporting text") ?? "")) {
      rename("Supporting text", "Show Supporting Text");
      p.delete("Supporting text");
    }
    rename("Initial country", "Country.Flag");
    if (p.get("Read only") === "true") p.set("State", "read-only");
  }
  if (topic === "snackbar") {
    if (["true", "false"].includes(p.get("Title") ?? "")) {
      rename("Title", "Show title");
      p.delete("Title");
    }
    for (const name of ["Action", "Icon", "Close"])
      rename(name, "Show " + name.toLowerCase());
    rename("Title text", "Title");
    rename("Control state", "Action.State");
    rename("Action label", "Action.Label");
  }
  if (topic === "chip" || topic === "chip-vertical") {
    rename("Mode", "Type");
    rename("Bordered", "Show border");
    rename("Image shape", "Leading image.Shape");
    rename("Price", "Show secondary text");
    rename("Price text", "Secondary text");
    rename("Details", "Show secondary text");
    if (topic === "chip" && p.has("Leading"))
      put("Show leading " + p.get("Leading"), "true");
  }
  if (topic === "switch" && p.get("Enabled") === "true") put("Selection", "on");
  if (topic === "segmented-control") {
    rename("Thumb", "Style");
    if (p.get("Disable map") === "true") put("Segment 2.State", "disabled");
  }
  if (topic === "slider") {
    rename("Mode", "Type");
    rename("Limits", "Show limits");
    rename("Tooltip", "Show tooltip");
    if (p.get("Scale") === "stepped") put("Steps", "discrete");
  }
  if (topic === "tab" && p.has("Badge") && p.get("Badge") !== "none") {
    put("Show badge", "true");
    rename("Badge", "Badge.Type");
  }
  if (p.get("Invalid") === "true") put("Intent", "error");
  if (p.get("Disabled") === "true") p.set("State", "disabled");
}

export function initial(topic: string, config: string) {
  const params = new URLSearchParams(config);
  migrate(topic, params);
  const values: Settings = {};
  for (const [key, field] of Object.entries(examples[topic].fields)) {
    const value = params.get(key);
    values[key] =
      typeof field === "boolean"
        ? value === "true" || (value !== "false" && field)
        : typeof field === "string"
          ? (value?.replace(/[\r\n]/g, " ").slice(0, textLimit(key)) ?? field)
          : value && field.includes(value)
            ? value
            : field[0];
  }
  for (const [name, value] of Object.entries(sampleCopy(topic, values))) {
    if (!params.has(name)) values[name] = value;
  }
  return reconcile(topic, values, {});
}

export function update(topic: string, previous: Settings, patch: Settings) {
  const next = { ...previous, ...patch };
  const defaults = sampleCopy(topic, previous);
  for (const [key, value] of Object.entries(sampleCopy(topic, next))) {
    if (!(key in patch) && next[key] === defaults[key]) next[key] = value;
  }
  return reconcile(topic, next, patch);
}

function reconcile(topic: string, v: Settings, patch: Settings) {
  if (topic === "tab") {
    if (patch["Select Trains"]) v.Selected = false;
    if (v.Selected) v["Select Trains"] = false;
  }
  if (topic === "radio") {
    if (patch["Select second"]) v.Selection = "unselected";
    if (v.Selection === "selected") v["Select second"] = false;
  }
  if (topic === "chip") {
    if (patch["Show leading icon"]) v["Show leading image"] = false;
    if (v["Show leading image"]) v["Show leading icon"] = false;
  }
  if (topic === "input" || topic === "phone-input") {
    if (v.State === "typing") {
      if (patch.Value === "empty") v.State = "active";
      else v.Value = "populated";
    }
    if (patch["Show Prefix"]) v["Show Country"] = false;
    if (v["Show Country"]) v["Show Prefix"] = false;
  }
  if (topic === "slider") syncThumbs(v, patch);
  if (topic === "segmented-control") {
    const visible = segments.slice(0, Number(v.Segments));
    const on = visible.find((name) => patch[name + ".Selected"]);
    const current = visible.find((name) => v[name + ".Selected"]);
    const available = visible.filter(
      (name) => v[name + ".State"] !== "disabled",
    );
    const selected =
      on ??
      (current && patch[current + ".State"] !== "disabled"
        ? current
        : undefined) ??
      available.find((name) => patch[name + ".Selected"] !== false) ??
      available[0] ??
      visible[0];
    Object.assign(v, selectOne(segments, selected));
  }
  if (topic === "menu") {
    const checked =
      menuRows.find((name) => patch[name + ".Show check"]) ??
      menuRows.find((name) => v[name + ".Show check"]);
    for (const name of menuRows) {
      const destructive = v[name + ".Intent"] === "destructive";
      if (destructive && v[name + ".State"] === "open")
        v[name + ".State"] = "default";
      if (destructive || patch[name + ".Show check"])
        v[name + ".Show chevron"] = false;
      if (v[name + ".State"] === "open") v[name + ".Show chevron"] = true;
      v[name + ".Show check"] =
        !destructive && !v[name + ".Show chevron"] && checked === name;
    }
  }
  if (topic === "list") {
    const radio = rows.filter(
      (name) =>
        v[name + ".Show leading"] && v[name + ".Leading type"] === "radio",
    );
    const selected =
      radio.find((name) => patch[name + ".Selected"]) ??
      radio.find((name) => v[name + ".Selected"]);
    for (const name of radio) v[name + ".Selected"] = name === selected;
    for (const name of rows) {
      const lead = v[name + ".Leading type"];
      const trail = v[name + ".Trailing type"];
      if (
        v[name + ".Show leading"] &&
        v[name + ".Show trailing"] &&
        (lead === "checkbox" || lead === "radio") &&
        (trail === "switch" || trail === "button")
      ) {
        if (patch[name + ".Trailing type"] || patch[name + ".Show trailing"])
          v[name + ".Show leading"] = false;
        else v[name + ".Show trailing"] = false;
      }
    }
  }
  return v;
}

export function editors(topic: string, v: Settings): string[] {
  if (topic === "segmented-control")
    return segments.slice(0, Number(v.Segments));
  if (topic === "list" || topic === "menu")
    return [
      ...visibleRows(v),
      ...(v["Show destructive item"] ? ["Destructive item"] : []),
    ];
  return [];
}
