import { execFileSync } from "node:child_process";

export const comparisonPaths = [
  "tokens/tokens.json",
  "dist/web/tokens.css", "dist/web/tokens.ts", "dist/web/brands.ts",
  "dist/ios/CosmosTokens.swift", "dist/ios/CosmosBrand.swift",
  "dist/android/CosmosTokens.kt", "dist/android/CosmosBrand.kt",
];

const maxFileSize = 16 * 1024 * 1024;

export function gitSnapshot(ref, paths) {
  const requests = paths.map(path => `${ref}:${path}`);
  if (requests.some(name => /[\r\n]/.test(name))) throw Error("Invalid Git snapshot request.");
  const data = execFileSync("git", ["cat-file", "--batch=%(objecttype) %(objectsize)"], {
    input: requests.join("\n") + "\n",
    maxBuffer: paths.length * (maxFileSize + 64),
  });

  // Git reports sizes in bytes and can return "missing" with a successful exit.
  const files = new Map();
  let offset = 0;
  for (const path of paths) {
    const headerEnd = data.indexOf(10, offset);
    const match = /^blob (\d+)$/.exec(data.toString("ascii", offset, headerEnd));
    if (!match) throw Error(`Expected a Git blob at ${ref}:${path}`);
    const size = Number(match[1]);
    const start = headerEnd + 1;
    const end = start + size;
    if (size > maxFileSize || data[end] !== 10) throw Error(`Invalid Git blob size at ${ref}:${path}`);
    files.set(path, data.toString("utf8", start, end));
    offset = end + 1;
  }
  return path => {
    if (!files.has(path)) throw Error(`Path missing from snapshot: ${path}`);
    return files.get(path);
  };
}
