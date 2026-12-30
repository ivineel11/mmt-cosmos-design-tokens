// Use a function when the example needs hooks. The brand wrapper belongs
// inside its return value so the clipboard always contains valid JSX.
export type Snippet = string | { name: string; setup: string; body: string };

export function indent(code: string) {
  return "  " + code.replaceAll("\n", "\n  ");
}

// All editable text, including labels in arrays of items, stays data. Only
// expressions written by the example are allowed in bindings.
const raw = Symbol("expression");
export const expression = (code: string) => ({ [raw]: code });

export function literal(value: unknown): string {
  if (value && typeof value === "object" && raw in value)
    return String(value[raw]);
  if (Array.isArray(value)) {
    const entries = value.map(literal);
    return entries.every((entry) => entry.length < 12)
      ? "[" + entries.join(", ") + "]"
      : "[\n" + indent(entries.join(",\n")) + "\n]";
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value)
      .filter(([, item]) => item !== undefined)
      .map(([key, item]) => {
        const property = /^[a-zA-Z_$][\w$]*$/.test(key)
          ? key
          : JSON.stringify(key);
        return property + ": " + literal(item);
      });
    const line = entries.join(", ");
    return line.length > 64
      ? "{\n" + indent(entries.join(",\n")) + "\n}"
      : "{ " + line + " }";
  }
  return JSON.stringify(value);
}

export function jsx(
  name: string,
  props: Record<string, unknown>,
  bindings: Record<string, string> = {},
  children?: string,
) {
  const attributes = Object.entries(props).flatMap(([key, value]) => {
    if (value === undefined) return [];
    if (value === false) {
      // Only write false when the product default is on.
      const explicit =
        [
          "bordered",
          "icon",
          "showTrack",
          "showHeader",
          "showTooltip",
          "tooltipCaret",
          "dividers",
        ].includes(key) ||
        (key === "showClose" && name === "Tooltip");
      return explicit ? [key + "={false}"] : [];
    }
    if (value === true) return [key];
    const quoted = literal(value);
    return [
      key +
        "=" +
        (typeof value === "string" && !/[<>&"\\]/.test(quoted.slice(1, -1))
          ? quoted
          : "{" + quoted + "}"),
    ];
  });
  for (const [key, expression] of Object.entries(bindings)) {
    attributes.push(key + "={" + expression + "}");
  }
  const tag =
    "<" +
    name +
    (attributes.length ? "\n" + indent(attributes.join("\n")) + "\n" : "");
  return children === undefined
    ? tag + "/>"
    : tag + ">\n" + indent(children) + "\n</" + name + ">";
}

export function brandedCode(code: Snippet, brand: string) {
  const body = typeof code === "string" ? code : code.body;
  const markup =
    brand === "mmt"
      ? body
      : '<div data-brand="' + brand + '">\n' + indent(body) + "\n</div>";
  return typeof code === "string"
    ? markup
    : "function " +
        code.name +
        "() {\n" +
        indent(code.setup) +
        "\n\n  return (\n" +
        indent(indent(markup)) +
        "\n  )\n}";
}
