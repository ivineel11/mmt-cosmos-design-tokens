import colours from "@/data/cosmos/colours.json";
import typography from "@/data/cosmos/typography.json";
import other from "@/data/cosmos/other.json";
import type { FlatToken } from "@/lib/types";

export const all = [...colours, ...typography, ...other].sort(
  (a, b) => a.order - b.order,
) as unknown as FlatToken[];
