import type { FlatToken } from "@/lib/types";

// Match the role before the state or variant. For example, a focus ring
// radius belongs with the other ring settings and a text gap is spacing.
export const componentRoles = [
  "Background",
  "Border",
  "Text",
  "Icon",
  "Dot",
  "Focus",
  "State layer",
  "Size",
  "Spacing",
  "Shape",
  "Motion",
  "Shadow",
] as const;
type Role = (typeof componentRoles)[number];

export function componentRole({ key, type }: FlatToken): Role {
  if (key.includes("focus-ring")) return "Focus";
  if (key.includes("state-layer")) return "State layer";
  if (["duration", "cubicBezier", "spring"].includes(type)) return "Motion";
  if (type === "boxShadow") return "Shadow";
  if (/gap|padding|margin|spacing|offset|inset/.test(key)) return "Spacing";
  if (key.includes("radius")) return "Shape";
  if (/border|divider/.test(key)) return "Border";
  if (type !== "color") return "Size";
  if (key.includes("bg")) return "Background";
  if (key.startsWith("dot-")) return "Dot";
  if (/icon|chevron|check/.test(key)) return "Icon";
  if (
    /label|text|title|description|supporting|value|placeholder|prefix|caret|code/.test(
      key,
    )
  )
    return "Text";
  return "Background";
}
