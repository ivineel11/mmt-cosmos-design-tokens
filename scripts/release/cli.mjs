import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import semver from "semver";
import { render } from "../safety/render.mjs";
import { comparisonPaths, gitSnapshot } from "../safety/snapshot.mjs";
import { classify, latestTag, nextVersion, releaseNotes } from "./plan.mjs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 }).trimEnd();
const read = path => readFileSync(path, "utf8");
const json = path => JSON.parse(read(path));
const snapshot = (ref, paths) => {
  const file = gitSnapshot(ref, paths);
  return path => file(path).trimEnd();
};

function bundle({ tag, notes, changes, previous }) {
  const dir = "release-bundles/" + tag;
  mkdirSync(dir, { recursive: true });
  const assets = [];
  const timestamp = git("show", "-s", "--format=%cI", "HEAD");
  for (const platform of ["web", "ios", "android"]) {
    const name = "cosmos-" + tag + "-" + platform + ".zip";
    execFileSync("git", ["archive", "--format=zip", "--mtime=" + timestamp, "--output=" + dir + "/" + name, "HEAD:dist/" + platform]);
    assets.push(name);
  }
  if (changes) {
    writeFileSync(dir + "/token-report.html", render(changes, { html: true, base: previous }));
    assets.push("token-report.html");
  }
  writeFileSync(dir + "/CHANGELOG.md", notes);
  assets.push("CHANGELOG.md");
  const sums = assets.map(name => createHash("sha256").update(readFileSync(dir + "/" + name)).digest("hex") + "  " + name);
  writeFileSync(dir + "/SHA256SUMS.txt", sums.join("\n") + "\n");
  console.log("Wrote " + dir + " from " + git("rev-parse", "HEAD"));
}

function run() {
  const { positionals: [mode], values } = parseArgs({
    allowPositionals: true, options: { version: { type: "string" } },
  });
  if (!["plan", "prepare", "preview", "verify"].includes(mode)) throw Error("Expected plan, prepare, preview or verify.");
  if (git("rev-parse", "--is-shallow-repository") !== "false") throw Error("Fetch complete history and tags first.");
  if (git("status", "--porcelain", "--", "dist", "tokens")) throw Error("Commit token and dist changes before planning a release.");
  const previous = latestTag(git("tag", "--list", "v*").split("\n"));
  if (previous) git("merge-base", "--is-ancestor", previous, "HEAD");
  const diff = previous && git("diff", "--name-only", previous, "HEAD", "--", "tokens/tokens.json", "tokens/retired.json", "dist");
  const unchangedPlan = previous && !diff && mode === "plan";
  const head = snapshot("HEAD", previous && !unchangedPlan ? comparisonPaths : ["tokens/tokens.json"]);
  const source = JSON.parse(head("tokens/tokens.json"));
  const pkg = json("package.json");
  const lock = json("package-lock.json");
  const plan = { previous, source };
  let history = "# Cosmos token changelog\n\nEntries are prepared before publication. See [GitHub Releases](https://github.com/ivineel11/mmt-cosmos-design-tokens/releases) for published versions and platform downloads.\n";
  if (previous) {
    if (unchangedPlan) {
      console.log("No token or platform output changes since " + previous);
      return;
    }
    const before = snapshot(previous, [...comparisonPaths, "CHANGELOG.md"]);
    plan.files = diff ? diff.split("\n") : [];
    Object.assign(plan, classify(before, head, plan.files));
    history = before("CHANGELOG.md") + "\n";
  }
  const requested = mode === "verify" ? pkg.version : values.version;
  const version = nextVersion(previous, plan.bump, requested);
  const tag = "v" + version;
  const migrationPath = "releases/" + tag + ".md";
  const migration = existsSync(migrationPath) ? read(migrationPath).trim() : "";
  const major = previous && semver.major(version) !== semver.major(previous);
  if (major && !migration && ["prepare", "verify"].includes(mode)) {
    throw Error("Write consumer migration instructions in " + migrationPath + " first.");
  }
  const notes = releaseNotes({ ...plan, tag, migration });
  console.log(notes);
  if (mode === "plan") return;
  // Rebuild from the last release so repeated preparation never duplicates an entry.
  const marker = "\n## v";
  const start = history.indexOf(marker);
  const intro = start < 0 ? history : history.slice(0, start);
  const older = start < 0 ? "" : history.slice(start);
  const fingerprint = git("rev-parse", "HEAD:tokens", "HEAD:dist").replace("\n", " ");
  const changelog = intro.trimEnd() + "\n\n" + notes + "\n<!-- Token and dist trees " + fingerprint + " -->\n" + older;

  if (mode === "prepare") {
    pkg.version = lock.version = lock.packages[""].version = version;
    writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
    writeFileSync("package-lock.json", JSON.stringify(lock, null, 2) + "\n");
    writeFileSync("CHANGELOG.md", changelog);
    return;
  }
  if (mode === "verify") {
    if (values.version !== version || lock.version !== version || lock.packages[""].version !== version ||
        read("CHANGELOG.md") !== changelog) {
      throw Error("Release metadata does not match. Check the requested version and rerun release:prepare.");
    }
    if (notes.length > 120000) throw Error("Release notes exceed 120,000 characters. Shorten the entry before publishing.");
  }
  bundle({ tag, notes, ...plan });
}

try {
  run();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
