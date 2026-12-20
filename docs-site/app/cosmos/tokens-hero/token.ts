import { all } from "../catalog";

const tokens = new Map(all.map((t) => [t.path, t]));
export const token = (name: string) => tokens.get(name)!;
