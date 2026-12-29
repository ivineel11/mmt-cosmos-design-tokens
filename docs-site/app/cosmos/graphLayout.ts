import {
  categories,
  tiers,
  type Catalogue,
  type Row,
  type Tier,
} from "./explorerData";
import { directory } from "./directory";
import componentUsage from "@/data/cosmos/componentUsage.json";

type Cluster = {
  id: string;
  tier: Tier;
  title: string;
  rows: Row[];
  children: Cluster[];
};
type Link = {
  from: string;
  to: string;
  kind: "reference" | "usage";
  parallel?: boolean;
};
type Entry = {
  id: string;
  cluster?: Cluster;
  row?: Row;
  component?: string;
  depth: number;
};
type Column = { title: string; entries: Entry[]; count?: number };
export type GraphNode = Entry & {
  x: number;
  y: number;
  w: number;
  h: number;
  compact: boolean;
};
const token = (row: Row, depth = 0): Entry => ({
  id: row.item.path,
  row,
  depth,
});
const order: Tier[] = ["primitives", "semantic", "component"];
const usage: Record<string, string[]> = componentUsage;
const implementation = (component: string): Entry => ({
  id: "web/" + component,
  component,
  depth: 0,
});

// Reuse the table's categories, subdividing large colour collections by
// component part or expressive palette.
function divisions(rows: Row[], name: (r: Row) => string) {
  const groups = new Map<string, Row[]>();
  for (const row of rows) {
    const key = name(row);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(row);
  }
  return groups;
}
function colourPart(row: Row) {
  const part = row.item.key.split("-")[0];
  return part === "bg" ? "Background" : part[0].toUpperCase() + part.slice(1);
}
function palette(row: Row) {
  const hue = row.item.key.split("-")[1];
  return hue[0].toUpperCase() + hue.slice(1);
}
export function graphIndex(data: Catalogue) {
  const clusters = new Map<string, Cluster>();
  const roots: Cluster[] = [];
  function build(
    tier: Tier,
    id: string,
    title: string,
    rows: Row[],
    level = 0,
  ): Cluster {
    const cluster: Cluster = { id, tier, title, rows, children: [] };
    clusters.set(id, cluster);
    let groupBy: ((r: Row) => string) | undefined;
    if (level === 0) groupBy = (r) => r.group;
    if (
      level === 1 &&
      tier === "component" &&
      title === "Colours" &&
      rows.length > 64
    )
      groupBy = colourPart;
    if (level === 1 && tier === "semantic" && title === "Expressive")
      groupBy = palette;
    if (groupBy) {
      const groups = divisions(rows, groupBy);
      if (groups.size > 1) {
        for (const [label, members] of groups) {
          cluster.children.push(
            build(tier, id + "/" + label, label, members, level + 1),
          );
        }
      }
    }
    return cluster;
  }
  for (const tier of order) {
    const rows = data.rows.filter((row) => row.item.set === tier);
    for (const { name } of categories(rows, tier)) {
      roots.push(
        build(
          tier,
          tier + "/" + name,
          name,
          rows.filter((r) => r.category === name),
        ),
      );
    }
  }
  const links: Link[] = [];
  for (const { item, refs } of data.rows) {
    for (const from of refs)
      links.push({ from, to: item.path, kind: "reference" });
  }
  return { ...data, roots, clusters, links, usage };
}
export type GraphIndex = ReturnType<typeof graphIndex>;

function layout(
  columns: Column[],
  links: Link[],
  {
    anchor,
    focus = false,
    vertical = false,
  }: {
    anchor?: string;
    focus?: boolean;
    vertical?: boolean;
  },
) {
  const nodes = new Map<string, GraphNode>();
  const headings: { title: string; x: number; w: number; count?: number }[] =
    [];
  const unfolded =
    !focus && columns.some((c) => c.entries.some((e) => e.depth));
  const fourAcross = focus && !vertical && columns.length >= 4;
  const lanes = columns.map(({ entries, ...column }) => {
    const denseGroups = !focus && entries.filter((e) => !e.depth).length > 8;
    // A long column of component leaves can share the horizontal space
    // between the tier and the value. Keep full names on longer cards.
    const compact =
      focus &&
      !vertical &&
      entries.length > 4 &&
      entries.every((e) => e.component || e.row?.item.set === "component");
    const overviewWidth = entries.some((e) => e.depth) ? 348 : 238;
    const shortNames =
      fourAcross && !compact && entries.every((entry) => entry.id.length <= 22);
    const narrow = !vertical && entries.every((e) => e.component);
    const focusWidth = narrow || shortNames ? 240 : compact ? 358 : 302;
    const width = focus ? focusWidth : overviewWidth;
    function dimensions(entry: Entry) {
      if (entry.component) return { h: 54, gap: 10 };
      // Match the height of component links and reserve a second line for long names.
      if (compact) return { h: entry.id.length > 31 ? 74 : 54, gap: 6 };
      if (focus) return { h: 102, gap: 18 };
      if (denseGroups && !entry.depth) return { h: 28, gap: 6 };
      return {
        h: entry.row ? 78 : entry.depth ? 42 : 46,
        gap: unfolded ? 10 : 14,
      };
    }
    let y = 0;
    const items = entries.map((e) => {
      const indent = e.depth * 15;
      const { h, gap } = dimensions(e);
      const node = { ...e, x: indent, y, w: width - indent, h, compact };
      y += h + gap;
      return node;
    });
    const last = items[items.length - 1];
    return { ...column, items, width, height: last.y + last.h };
  });
  const height = Math.max(...lanes.map((l) => l.height));
  const gap = focus ? (fourAcross ? 60 : 92) : unfolded ? 130 : 208;
  const selected = lanes.flatMap((l) => l.items).find((n) => n.id === anchor);
  // A long open branch keeps its neighbouring tiers alongside the part
  // being explored, rather than pushing them far below the viewport.
  const middle = selected ? Math.min(height / 2, selected.y + 230) : height / 2;
  let x = 0;
  for (const lane of lanes) {
    const offset = focus
      ? Math.round((height - lane.height) / 2)
      : 38 + Math.max(0, Math.round(middle - lane.height / 2));
    if (lane.title)
      headings.push({ title: lane.title, count: lane.count, x, w: lane.width });
    for (const node of lane.items) {
      node.x += x;
      node.y += offset;
      nodes.set(node.id, node);
    }
    x += lane.width + gap;
  }
  return {
    nodes,
    links,
    headings,
    vertical,
    width: x - gap,
    height: height + (focus ? 0 : 38),
  };
}
export type Scene = ReturnType<typeof layout>;

// Each token has one visible representative. Opening a group replaces its
// bundled connections with the real connections of its children.
export function overview(index: GraphIndex, open: Set<string>) {
  const owners = new Map<string, string>();
  const columns: Column[] = [];
  for (const tier of order) {
    const entries: Entry[] = [];
    const groups = index.roots.filter((g) => g.tier === tier);
    function visit(cluster: Cluster, depth: number) {
      const { id, children, rows } = cluster;
      entries.push({ id, cluster, depth });
      if (!open.has(id)) {
        for (const row of rows) owners.set(row.item.path, id);
      } else if (children.length) {
        for (const child of children) visit(child, depth + 1);
      } else {
        for (const row of rows) {
          entries.push(token(row, depth + 1));
          owners.set(row.item.path, row.item.path);
        }
      }
    }
    for (const g of groups) visit(g, 0);
    columns.push({
      title: tiers[tier],
      entries,
      count: groups.reduce((n, g) => n + g.rows.length, 0),
    });
  }
  const links = new Map<string, Link>();
  for (const edge of index.links) {
    const from = owners.get(edge.from)!,
      to = owners.get(edge.to)!;
    if (from !== to)
      links.set(from + ">" + to, { from, to, kind: "reference" });
  }
  // A direct read belongs to the implementation, even when its component
  // token group is open. Never invent an alias to a particular member.
  const direct = new Map<string, Link>();
  const standalone = new Map<string, Entry>();
  for (const { item } of index.rows) {
    if (item.set === "component") continue;
    const from = owners.get(item.path)!;
    for (const component of index.usage[item.path] ?? []) {
      const family = directory[component]?.family ?? component;
      let to = "component/" + directory[family]?.title;
      if (!index.clusters.has(to)) {
        // Standalone implementations such as Icon have no token family.
        if (from !== item.path) continue;
        const node = implementation(component);
        to = node.id;
        standalone.set(to, node);
      }
      const key = from + ">" + to;
      direct.set(key, { from, to, kind: "usage", parallel: links.has(key) });
    }
  }
  columns[order.indexOf("component")].entries.push(...standalone.values());
  return layout(columns, [...links.values(), ...direct.values()], {
    anchor: [...open].at(-1),
  });
}

// Work outwards from the selected token. Distances follow actual references
// because a token may alias another semantic token or skip a tier entirely.
export function neighbourhood(
  index: GraphIndex,
  root: Row,
  expanded: Set<string>,
  vertical: boolean,
) {
  const levels = new Map<string, number>();
  function addSources(row: Row, level: number) {
    const name = row.item.path;
    if ((levels.get(name) ?? Infinity) <= level) return;
    levels.set(name, level);
    for (const ref of row.refs) addSources(index.byName.get(ref)!, level - 1);
  }
  addSources(root, 0);
  const name = root.item.path;
  // Iterate newly added descendants as well so expanding a branch keeps
  // its existing children connected. Each token has a single node.
  for (const [path, level] of levels) {
    const children = index.usedBy.get(path) ?? [];
    if (path !== name && !expanded.has(path)) continue;
    for (const ref of index.byName.get(path)!.refs) {
      if (!levels.has(ref)) levels.set(ref, level - 1);
    }
    for (const child of children) {
      if (!levels.has(child)) levels.set(child, level + 1);
    }
  }
  const columns = new Map<number, Column>();
  for (const [path, level] of levels) {
    if (!columns.has(level)) columns.set(level, { title: "", entries: [] });
    columns.get(level)!.entries.push(token(index.byName.get(path)!));
  }
  const shown = index.links.filter(
    (e) => levels.has(e.from) && levels.has(e.to),
  );
  // A web component is a destination, never a token. Keep one node for it
  // when several expanded branches use it, after all its visible sources.
  const destinations = new Map<string, number>();
  for (const [path, level] of levels) {
    if (path !== name && !expanded.has(path)) continue;
    for (const component of index.usage[path] ?? []) {
      destinations.set(
        component,
        Math.max(destinations.get(component) ?? -Infinity, level + 1),
      );
      shown.push({
        from: path,
        to: implementation(component).id,
        kind: "usage",
      });
    }
  }
  const webColumns = new Map<number, Entry[]>();
  for (const [component, level] of destinations) {
    if (!webColumns.has(level)) webColumns.set(level, []);
    webColumns.get(level)!.push(implementation(component));
  }
  for (const [level, web] of webColumns) {
    if (!columns.has(level)) columns.set(level, { title: "", entries: [] });
    const entries = columns.get(level)!.entries;
    entries.splice(vertical ? 0 : Math.floor(entries.length / 2), 0, ...web);
  }
  const scene = layout(
    [...columns].sort(([a], [b]) => a - b).map(([, column]) => column),
    shown,
    { focus: true, vertical },
  );
  if (vertical) {
    // Keep a full name and preview on each line. Long branches can pan
    // vertically, with a free gutter for connections between distant rows.
    let y = 0;
    for (const node of scene.nodes.values()) {
      node.x = 32;
      node.y = y;
      y += node.h + 36;
    }
    scene.width = 366;
    scene.height = y - 36;
  }
  return scene;
}

// Route direct primitive → component links through an aisle between
// semantic nodes rather than under their labels.
export function connector(
  scene: Scene,
  source: GraphNode,
  target: GraphNode,
  parallel = false,
) {
  if (scene.vertical) {
    const start = source.y + source.h,
      end = target.y,
      mid = scene.width / 2;
    if (end - start <= 36) return `M${mid},${start} V${end}`;
    return `M${mid},${start} v4 q0,12 -12,12 H24 q-14,0 -14,14 V${end - 30} q0,14 14,14 H${mid - 12} q12,0 12,12 v4`;
  }
  const x = source.x + source.w,
    y = source.y + source.h / 2;
  const end = target.x,
    top = target.y + target.h / 2;
  const gap = end - x;
  // Typography styles can refer to other semantic tokens in the same tier.
  if (gap < 0) {
    const rail = Math.max(x, end + target.w) + 50;
    return `M${x},${y} C${rail},${y} ${rail},${top} ${end + target.w},${top}`;
  }
  if (gap > 320) {
    const middle = [...scene.nodes.values()].find(
      (n) => n.x > x && n.x < end && n.y <= y && n.y + n.h >= y,
    );
    const track = middle ? middle.y + middle.h + 7 : y;
    return `M${x},${y} C${x + 62},${y} ${x + 50},${track} ${x + 94},${track} H${end - 92} C${end - 52},${track} ${end - 70},${top} ${end},${top}`;
  }
  const bend = gap * 0.52;
  // Separate the two curves if a collapsed pair has both types of edge.
  if (parallel) {
    const drift = top < y ? 22 : -22;
    return `M${x},${y} C${x + bend + drift},${y + 22} ${end - bend + drift},${top + 22} ${end},${top}`;
  }
  return `M${x},${y} C${x + bend},${y} ${end - bend},${top} ${end},${top}`;
}
