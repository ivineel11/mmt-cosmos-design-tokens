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
    let id = entry.id;
    let suffix = 2;
    while (used.has(id)) id = `${entry.id}-${suffix++}`;
    used.add(id);
    if (checked && !selected) selected = id;
    entries.push({ ...entry, id });
  }
  return { entries, selected };
}
