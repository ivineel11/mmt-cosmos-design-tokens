import semver from "semver";
import { brandsOf } from "../lib/brands.mjs";
import { buildTokenModel } from "../lint/lib/tokens.mjs";
import { compare, compareOutputs } from "../safety/changes.mjs";

export function latestTag(tags) {
  return tags.filter(tag => /^v\d+\.\d+\.\d+$/.test(tag) && semver.valid(tag)).sort(semver.rcompare)[0];
}

// Use the same public API checks as the token safety report. Reversing
// the comparison finds new exports even when the token source is unchanged.
export function classify(before, after, changed) {
  const source = "tokens/tokens.json";
  const old = JSON.parse(before(source));
  const current = JSON.parse(after(source));
  const changes = compare(old, current);
  changes.breaking.push(...compareOutputs(before, after));
  const additions = compareOutputs(after, before).filter(([, , reason]) => reason === "Removed");
  const newBrands = brandsOf(current).filter(b => !brandsOf(old).some(prev => prev.id === b.id));
  const bump = changes.breaking.length ? "major"
    : changes.added.size || additions.length || newBrands.length ? "minor"
    : changed.length ? "patch" : null;
  return { bump, changes, additions };
}

export function nextVersion(previous, minimum, requested) {
  if (!previous) {
    if (requested && requested !== "0.1.0") throw Error("The initial Cosmos version is 0.1.0.");
    return "0.1.0";
  }
  if (!minimum) throw Error("No token or platform output changes since " + previous);
  const recommended = semver.inc(previous, minimum);
  if (!requested) return recommended;
  const allowed = ["patch", "minor", "major"].map(b => semver.inc(previous, b));
  if (!allowed.includes(requested) || semver.lt(requested, recommended)) {
    throw Error("Expected a single " + minimum + " or larger increment from " + previous + ". Minimum " + recommended);
  }
  return requested;
}

const code = value => "`" + value.replaceAll("`", "ˋ").replace(/[\r\n]/g, " ") + "`";
function list(items) {
  const sorted = [...items].sort();
  const extra = sorted.length > 25 ? " and " + (sorted.length - 25) + " more" : "";
  return sorted.slice(0, 25).map(code).join(", ") + extra;
}

export function releaseNotes({ tag, previous, bump, changes, additions, files, source, migration }) {
  const lines = ["## " + tag, ""];
  if (!previous) {
    lines.push("Initial release of " + buildTokenModel(source).leaves.length + " tokens for " +
      brandsOf(source).map(b => b.name).join(", ") + ".");
  } else {
    const { added, removed, modified, inherited, breaking, brands } = changes;
    lines.push("Compared with " + previous + ". Minimum increment is **" + bump + "**.", "",
      "- " + added.size + " added, " + modified.size + " modified, " + removed.size +
      " removed and " + inherited.size + " changed through aliases.",
      "- " + additions.length + " new platform identifiers and " + breaking.length + " potential breaks.");
    if (brands.size) lines.push("- Affected brands include " + list(brands) + ".");
    for (const [title, ids] of [["Added", added], ["Modified", modified], ["Removed", removed]]) {
      if (ids.size) lines.push("- " + title + " " + list(ids) + ".");
    }
    if (additions.length) lines.push("- New exports include " + list(additions.map(([p, id]) => p + " " + id)) + ".");
    lines.push("- Changed files include " + list(files) + ".");
    if (breaking.length) {
      lines.push("", "### Breaking changes", "");
      for (const [platform, id, reason] of breaking.slice(0, 50)) lines.push("- " + platform + " " + code(id) + " (" + reason + ")");
      if (breaking.length > 50) lines.push("- See the token report for the remaining " + (breaking.length - 50) + " changes.");
    }
  }
  lines.push("", "### Migration", "");
  if (migration) lines.push(migration);
  else if (previous && semver.major(tag) !== semver.major(previous)) lines.push("Migration instructions required before publication.");
  else if (previous) lines.push("Replace the platform bundle, rebuild and review the affected screens in each brand.");
  else lines.push("Choose the archive for your platform. Keep the files together and pin this version in your app.");
  if (previous) lines.push("", "See the attached token report for resolved values, aliases, contrast and platform migration guidance.");
  return lines.join("\n") + "\n";
}
