import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { compare, compareOutputs } from "./changes.mjs";
import { render } from "./render.mjs";
import { comparisonPaths, gitSnapshot } from "./snapshot.mjs";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { html: { type: "string" }, "fail-on-breaking": { type: "boolean" } },
});
const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
const base = git("merge-base", "--", positionals[0] ?? "origin/main", "HEAD").trim();
const old = gitSnapshot(base, [...comparisonPaths, "tokens/retired.json"]);
const current = (path) => readFileSync(path, "utf8");
const source = "tokens/tokens.json";
const changes = compare(JSON.parse(old(source)), JSON.parse(current(source)),
  JSON.parse(current("docs-site/data/cosmos/componentUsage.json")));
changes.breaking.push(...compareOutputs(old, current));
if (old("tokens/retired.json") !== current("tokens/retired.json")) {
  changes.notes.push(["tokens/retired.json", "Retirement inventory changed. Review restored or retired roles and paired states."]);
}
if (values.html) writeFileSync(values.html, render(changes, { html: true, base }));
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, render(changes, { limit: 20, base }));
  if (changes.breaking.length) console.log(`::warning::Review ${changes.breaking.length} potential breaking changes in the token report.`);
} else {
  console.log(render(changes, { base }));
}
if (values["fail-on-breaking"] && changes.breaking.length) process.exitCode = 1;
