import type { FlatToken } from "@/lib/types";

export const format = (v: FlatToken["value"]) =>
  typeof v === "string" ? v : JSON.stringify(v);
export const matches = (t: FlatToken, query: string) =>
  !query ||
  [
    t.path,
    t.reference,
    format(t.value),
    ...Object.values(t.names),
    // Keep identifier searches precise when another role mentions the token.
    /[._-]/.test(query) ? "" : t.description,
  ]
    .join(" ")
    .toLowerCase()
    .includes(query.trim().toLowerCase());
