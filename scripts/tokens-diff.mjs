import { spawnSync } from "node:child_process";

// Compare the working tree (including staged changes) with the branch point.
const base = process.argv[2] ?? "origin/main";
const result = spawnSync("git", ["merge-base", "--", base, "HEAD"], { encoding: "utf8" });
if (result.error || result.status !== 0) {
  console.error(`Cannot find a common commit with ${base}. Fetch main or pass a local ref with npm run tokens:diff -- main.`);
  process.exitCode = 1;
} else {
  const diff = spawnSync("git", ["diff", result.stdout.trim(), "--", "tokens/tokens.json", "tokens/retired.json"], { stdio: "inherit" });
  process.exitCode = diff.status ?? 1;
}
