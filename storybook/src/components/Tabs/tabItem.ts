import type { InstanceHandle } from "figma";
import { firstNumber, slug } from "../../code-connect/helpers";

/** A localized label without ASCII letters must not give every tab the id "item". */
export function tabId(label: string, instance: InstanceHandle) {
  return /[a-z0-9]/i.test(label) ? slug(label) : `tab-${slug(instance.id)}`;
}

/** Tabs support counts and dots. Preserve overrides from the exposed Badge. */
export function tabBadge(tab: InstanceHandle) {
  if (!tab.getBoolean("Show badge")) return;
  const badge = tab.findInstance("Badge");
  if (badge.type !== "INSTANCE") return;
  const type = badge.getEnum("Type", { Count: "count", Dot: "dot", Text: "text" });
  const intent = badge.getEnum("Intent", {
    Neutral: "neutral", Brand: "brand", Info: "info", Success: "success", Caution: "caution", Danger: undefined,
  });
  if (type === "dot") return { type, intent };
  if (type !== "count") return;
  const count = firstNumber(badge.getString("Count"));
  const emphasis = badge.getEnum("Emphasis", { Strong: undefined, Subtle: "subtle" });
  if (count) return { count, intent, emphasis };
}
