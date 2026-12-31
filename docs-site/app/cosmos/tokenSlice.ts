import type { FlatToken, PlatformStrings } from "../../lib/types";

type RecordInSlice = Omit<FlatToken, "names" | "copy" | "set"> & {
  order: number;
  set: string;
  names: Omit<PlatformStrings, "kotlin"> & { kotlin?: string };
  copy?: PlatformStrings;
};
type OrderedToken = FlatToken & { order: number };

// A chapter and the full catalog can load the same JSON in either order.
// Share the restored records without importing other chapters' data.
const slices = new WeakMap<RecordInSlice[], OrderedToken[]>();
export function readSlice(records: RecordInSlice[]) {
  const cached = slices.get(records);
  if (cached) return cached;
  const tokens = records.map((record) => {
    const { css, js, swift, kotlin = swift } = record.names;
    return {
      ...record,
      set: record.set as FlatToken["set"],
      names: { css, js, swift, kotlin },
      copy: record.copy ?? { css: `var(${css})`, js, swift, kotlin },
    };
  });
  slices.set(records, tokens);
  return tokens;
}
