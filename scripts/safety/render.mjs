import { HEX } from "../lib/color.mjs";

const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const list = (items) => [...items].sort().join(", ") || "None";

export function render(changes, { html = false, limit = Infinity, base = "" } = {}) {
  const { added, removed, modified, inherited, components, brands, values, aliases, contrast, breaking, notes } = changes;
  const lines = [];
  if (html) lines.push(`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Cosmos token changes</title>
<style>
body{font:16px/1.5 system-ui;margin:4vw;color:#172438}p{max-width:90ch}
h2{margin-top:2em}table{width:100%;border-collapse:collapse;font-size:14px}
th,td{padding:8px;text-align:left;border-bottom:1px solid #d3deed;overflow-wrap:anywhere}
th{background:#eef4fc}i{display:inline-block;width:1em;height:1em;vertical-align:middle;border:1px solid #8888;margin-right:6px}
</style><body>`);
  function cell(text) {
    if (!html) return "`" + text.replaceAll("`", "ˋ").replaceAll("|", "\\|").replace(/[\r\n]/g, " ").slice(0, 320) + "`";
    const swatch = HEX.test(text) ? `<i style="background:${text}"></i>` : "";
    return swatch + escape(text);
  }
  function title(text) {
    lines.push(html ? `<h2>${text}</h2>` : `## ${text}\n`);
  }
  function paragraph(text) {
    lines.push(html ? `<p>${escape(text)}</p>` : text + "\n");
  }
  function table(label, headers, rows) {
    if (!rows.length) return;
    if (label) title(`${label} (${rows.length})`);
    const row = (tags, tag) => html
      ? `<tr>${tags.map((text) => `<${tag}>${text}</${tag}>`).join("")}</tr>`
      : `| ${tags.join(" | ")} |`;
    if (html) lines.push("<table>");
    lines.push(row(headers, "th"));
    if (!html) lines.push(row(headers.map(() => "---")));
    for (const cells of rows.slice(0, limit)) lines.push(row(cells.map(cell), "td"));
    lines.push(html ? "</table>" : "");
    if (rows.length > limit) paragraph(`Showing the first ${limit}. Download the token-report artifact for all rows and colour swatches.`);
  }
  lines.push(html ? "<h1>Cosmos token changes</h1>" : "## Cosmos token changes\n");
  paragraph(`Compared with ${base.slice(0, 12)} · ${added.size} added · ${modified.size} modified · ${removed.size} removed · ${inherited.size} changed through aliases`);
  table("Potential breaking changes", ["Platform", "Identifier", "Change", "Migration"], breaking);
  if (!breaking.length) paragraph("No removed token names or incompatible signatures detected.");
  table(null, ["Scope", "Affected by token changes"], [["Brands", list(brands)], ["Components", list(components)]]);
  const status = (id) => added.has(id) ? "Added" : removed.has(id) ? "Removed" : inherited.has(id) ? "Inherited" : "Modified";
  table("Resolved values", ["Brand", "Token", "Change", "Before", "After", "References"],
    values.map(([brand, id, ...rest]) => [brand, id, status(id), ...rest]));
  table("Contrast", ["Brand", "Pair", "Before", "After", "Current lint floor"], contrast);
  table("Alias changes", ["Brand", "Token", "Before", "After"], aliases);
  table("Other changes", ["Item", "Change"], notes);
  title("Figma follow-up");
  const actions = [];
  for (const [verb, ids] of [["Add", added], ["Review value or binding", modified], ["Retire or rename", removed]]) {
    for (const id of ids) actions.push([verb, id]);
  }
  if (actions.length) table(null, ["Action", "Token"], actions);
  else paragraph("None");
  if (html) lines.push("</body></html>");
  return lines.join("\n") + "\n";
}
