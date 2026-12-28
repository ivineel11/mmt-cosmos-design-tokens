import { uniqueId } from "../../code-connect/helpers";

export type Part = { entry?: Record<string, unknown>; checked?: boolean };

/** Fixed rows and More items share one ID namespace. Derive the checked ID
 * from the same pass, including when translated or repeated labels collide. */
export function menuEntries(parts: Part[]) {
  const entries: Record<string, unknown>[] = [];
  const used = new Set<string>();
  let selected: string | undefined;
  for (const { entry, checked } of parts) {
    if (!entry) continue;
    if (typeof entry.id !== "string") {
      entries.push(entry);
      continue;
    }
    const id = uniqueId(entry.id, used);
    if (checked && !selected) selected = id;
    entries.push({ ...entry, id });
  }
  return { entries, selected };
}
