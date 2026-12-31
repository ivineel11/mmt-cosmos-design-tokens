import colours from "../../data/cosmos/colours.json";
import typography from "../../data/cosmos/typography.json";
import other from "../../data/cosmos/other.json";
import { readSlice } from "./tokenSlice";

export const all = [
  ...readSlice(colours),
  ...readSlice(typography),
  ...readSlice(other),
].sort((a, b) => a.order - b.order);
