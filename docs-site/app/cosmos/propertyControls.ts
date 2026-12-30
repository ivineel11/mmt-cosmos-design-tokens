import type { Settings } from "./examples";

// Hide controls whose layers do not exist in the chosen variant. Their
// settings survive while hidden so swapping back restores the composition.
export function available(topic: string, v: Settings, name: string) {
  const [parent, child] = name.split(".");
  if (child) {
    if (parent === "Leading image")
      return v.Leading === "image" || v["Show leading image"];
    if (parent === "Remove")
      return v.Type === "removable" && v.State !== "disabled";
    if (parent === "Country") return v["Show Country"];
    if (parent === "Tooltip") return v["Show tooltip"];
    if (parent === "Badge")
      return (
        v["Show badge"] &&
        v.State !== "disabled" &&
        (v.Type === "secondary" || v["Show icon"]) &&
        (child === "Type" || v["Badge.Type"] !== "dot" || child === "Intent")
      );
    if (parent === "Action") return v["Show action"];
    if (parent === "Close")
      return topic === "snackbar"
        ? v["Show close"] || (!v["Show action"] && v.Duration === "indefinite")
        : v.Type === "rich" && v["Show close"];
    if (parent.endsWith(" action"))
      return (
        v.Type === "rich" &&
        v["Show footer"] &&
        v["Show " + parent.toLowerCase()]
      );
    const get = (key: string) => v[parent + "." + key];
    switch (child) {
      case "Icon":
        return get("Show icon");
      case "Leading icon":
        return get("Show leading icon");
      case "Reserve icon space":
        return !get("Show leading icon");
      case "Leading type":
        return get("Show leading");
      case "Trailing type":
        return get("Show trailing");
      case "Supporting text":
        return topic === "list"
          ? get("Lines") !== "one"
          : get("Show supporting text");
      case "Third line":
        return get("Lines") === "three";
      case "Meta":
        return topic === "menu"
          ? get("Show meta")
          : get("Show trailing") &&
              String(get("Trailing type")).startsWith("meta");
      case "Show chevron":
      case "Show check":
        return get("Intent") !== "destructive";
      case "Selected":
        return (
          topic !== "list" ||
          (get("Show leading") &&
            ["checkbox", "radio"].includes(String(get("Leading type")))) ||
          (get("Show trailing") && get("Trailing type") === "switch")
        );
      case "Button label":
        return get("Show trailing") && get("Trailing type") === "button";
    }
    if (child.startsWith("Badge "))
      return (
        get("Show trailing") &&
        get("Trailing type") === "badge" &&
        (child !== "Badge label" || get("Badge type") === "text") &&
        (child !== "Badge count" || get("Badge type") === "count") &&
        (child !== "Badge emphasis" || get("Badge type") !== "dot")
      );
    return true;
  }
  if (topic === "tooltip") {
    if (name === "Label") return v.Type === "plain";
    if (["Type", "Surface", "Side", "Caret"].includes(name)) return true;
    if (v.Type === "plain") return false;
    if (name.endsWith(" action")) return v["Show footer"];
  }
  switch (name) {
    case "Label":
      return topic !== "badge" || v.Type === "text";
    case "Count":
      return v.Type === "count";
    case "Emphasis":
      return v.Type !== "dot";
    case "Description":
    case "Second description":
      return v["Show Label"] && v["Show Description"];
    case "Show Description":
      return v["Show Label"];
    case "Select Leading Icon":
    case "Leading Icon":
      return v["Show Leading Icon"];
    case "Select Trailing Icon":
    case "Trailing Icon":
      return v["Show Trailing Icon"];
    case "Leading icon":
      return v.Leading === "icon" || v["Show leading icon"];
    case "Show trailing icon":
      return v.Type !== "removable";
    case "Trailing icon":
      return v.Type !== "removable" && v["Show trailing icon"];
    case "Secondary text":
    case "Show secondary trailing icon":
      return v["Show secondary text"];
    case "Secondary trailing icon":
      return v["Show secondary text"] && v["Show secondary trailing icon"];
    case "Label trailing icon":
      return v["Show label trailing icon"];
    case "Match image height":
      return v.Leading === "icon";
    case "Input text":
      return v.Value === "populated";
    case "Placeholder":
      return v.Value === "empty";
    case "Prefix":
      return v["Show Prefix"];
    case "Supporting text":
      return v["Show Supporting Text"];
    case "Validate on blur":
      return v["Show Country"];
    case "Title":
      return v["Show title"];
    case "Show badge":
      return (
        v.State !== "disabled" && (v.Type === "secondary" || v["Show icon"])
      );
    case "Show icon":
      return v.Type !== "secondary";
    case "Icon":
      return topic === "switch" || (v.Type !== "secondary" && v["Show icon"]);
    case "Ticks":
      return v.Steps === "discrete";
    case "Thumb position":
      return v.Type === "single";
    case "Min thumb":
    case "Max thumb":
      return v.Type === "range";
    case "Section header":
      return v["Show section header"];
    case "More items":
      return v["Show more items"];
    case "More rows":
      return v["Show more rows"];
    default:
      return true;
  }
}

export function locked(name: string, v: Settings) {
  if (name === "Show close" && v.Duration === "indefinite" && !v["Show action"])
    return true;
  if (name === "Show border" && v.Leading && v.Selected) return true;
  if (name === "Clearable") {
    if (v.State === "typing") return true;
    if (v.State === "read-only" || v.State === "disabled") return false;
  }
  if (
    name.endsWith(".Show chevron") &&
    v[name.split(".")[0] + ".State"] === "open"
  )
    return true;
  return undefined;
}
