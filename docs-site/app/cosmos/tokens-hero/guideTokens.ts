import records from "@/data/cosmos/guideTokens.json";

const tokens = new Map(records.map((t) => [t.path, t]));
export const guideToken = (path: string) => tokens.get(path)!;
