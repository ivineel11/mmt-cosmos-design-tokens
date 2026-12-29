import { useMemo, useState, type CSSProperties } from "react";
import {
  ArrowUpRight,
  ChevronsDownUp,
  ChevronRight,
  Blend,
  Box,
  CircleDashed,
  Clock3,
  Layers,
  MoveHorizontal,
  Palette,
  Shapes,
  Type,
  CircleDot,
  CircleCheck,
  ToggleRight,
  List,
  TextCursorInput,
  SquareCheck,
  SlidersHorizontal,
  MessageSquare,
  GalleryHorizontal,
  PanelTop,
  Tag,
  MousePointerClick,
  Menu,
  RectangleEllipsis,
  Minus,
  Plus,
} from "lucide-react";
import { Preview } from "./ExplorerDetail";
import { directory } from "./directory";
import { displayValue, tiers, type Row, type Catalogue } from "./explorerData";
import { GraphCanvas } from "./GraphCanvas";
import {
  connector,
  graphIndex,
  neighbourhood,
  overview,
  type Scene,
  type GraphNode,
} from "./graphLayout";
import "./token-graph.css";

const symbols: Record<string, typeof Box> = {
  Colours: Palette,
  Typography: Type,
  Spacing: MoveHorizontal,
  Shape: Shapes,
  "Icon sizes": CircleDashed,
  Opacity: Blend,
  Shadows: Layers,
  Motion: Clock3,
  button: MousePointerClick,
  checkbox: SquareCheck,
  radio: CircleDot,
  chip: Tag,
  badge: CircleCheck,
  tab: PanelTop,
  list: List,
  switch: ToggleRight,
  "segmented-control": GalleryHorizontal,
  slider: SlidersHorizontal,
  menu: Menu,
  tooltip: MessageSquare,
  input: TextCursorInput,
  snackbar: RectangleEllipsis,
};
const tones: Record<string, string> = {
  Colours: "light-dark(var(--color-blue-600),var(--color-blue-400))",
  Typography: "light-dark(var(--color-violet-600),var(--color-violet-400))",
  Spacing: "light-dark(var(--color-green-600),var(--color-green-400))",
  Shape: "light-dark(var(--color-orange-600),var(--color-orange-400))",
  "Icon sizes": "light-dark(var(--color-indigo-600),var(--color-indigo-400))",
  Opacity: "light-dark(var(--color-purple-600),var(--color-purple-400))",
  Shadows: "light-dark(var(--color-neutral-600),var(--color-neutral-400))",
  Motion: "light-dark(var(--color-azure-600),var(--color-azure-400))",
};
function tone(node: GraphNode) {
  if (node.component) return "var(--tg-usage)";
  const category = node.cluster?.rows[0].category ?? node.row?.category ?? "";
  return tones[category] ?? "var(--cg-faint)";
}

type Props = {
  data: Catalogue;
  details: boolean;
  groupId: string;
  mobile: boolean;
  root?: Row;
  select: (path: string) => void;
  wide: boolean;
  toggleWide: () => void;
};

export default function TokenGraph({
  data,
  details,
  groupId,
  mobile,
  root,
  select,
  wide,
  toggleWide,
}: Props) {
  const index = useMemo(() => graphIndex(data), [data]);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const [hot, setHot] = useState("");
  // Retain the canvas and shared elements when following a token. Only the
  // focus-specific branches and hover state belong to the previous token.
  const [lastRoot, setLastRoot] = useState(root?.item.path);
  if (lastRoot !== root?.item.path) {
    setLastRoot(root?.item.path);
    setExpanded(new Set());
    setHot("");
  }
  // Keep multiple branches open. A deep link to a child also opens its
  // ancestors, even when it is the only group supplied in the URL.
  const groups = useMemo(() => {
    const ids = new Set<string>();
    for (const key of groupId.split("|")) {
      if (!index.clusters.has(key)) continue;
      const parts = key.split("/");
      for (let i = 2; i <= parts.length; i++)
        ids.add(parts.slice(0, i).join("/"));
    }
    return ids;
  }, [groupId, index]);
  const current = !root
    ? index.clusters.get([...groups].at(-1) ?? "")
    : undefined;
  const scene = useMemo(
    () =>
      root
        ? neighbourhood(index, root, expanded, mobile)
        : overview(index, groups),
    [index, groups, root, expanded, mobile],
  );
  const branch = [...expanded].findLast((id) => scene.nodes.has(id));
  function toggle(id: string) {
    let next = [...groups];
    if (!id) next = [];
    else if (groups.has(id))
      next = next.filter((k) => k !== id && !k.startsWith(id + "/"));
    else next.push(id);
    setHot("");
    location.hash =
      "TokenExplorer?view=graph" +
      (next.length ? "&group=" + encodeURIComponent(next.join("|")) : "");
  }
  // Open groups hand their connections to their children.
  const highlighted =
    scene.nodes.has(hot) &&
    (!groups.has(hot) || scene.links.some((edge) => edge.to === hot))
      ? hot
      : "";
  const neighbours = new Set([highlighted]);
  const inputs = new Set<string>();
  const outputs = new Set<string>();
  for (const { from, to } of scene.links) {
    outputs.add(from);
    if (
      scene.nodes.get(from)!.x + scene.nodes.get(from)!.w >
        scene.nodes.get(to)!.x &&
      !scene.vertical
    )
      outputs.add(to);
    else inputs.add(to);
    if (highlighted === from) neighbours.add(to);
    if (highlighted === to) neighbours.add(from);
  }

  return (
    <div
      className="tg min-w-0 min-h-0 isolate flex flex-col"
      data-vertical={scene.vertical}
      data-mode={root ? "focus" : current ? "group" : "overview"}
    >
      {current && (
        <div className="tg-browse flex items-center flex-wrap justify-center gap-2.5 bg-site-canvas text-site-md py-site-2xs px-site-xs">
          <button onClick={() => toggle("")} aria-label="Collapse all groups">
            <ChevronsDownUp size={17} />
            <span>Collapse all</span>
          </button>
          <div role="status">
            <span>{tiers[current.tier]}</span>
            {current.id
              .split("/")
              .slice(1)
              .map((part, i) => (
                <span key={i}>
                  <ChevronRight size={14} aria-hidden />
                  {part}
                </span>
              ))}
            <strong>
              {current.rows.length}{" "}
              {current.rows.length === 1 ? "token" : "tokens"}
            </strong>
          </div>
        </div>
      )}
      <GraphCanvas
        scene={scene}
        focus={root?.item.path}
        overviewKey={groupId}
        // Only the desktop inspector changes the canvas bounds. A sheet
        // floats above the same graph and must leave its connections intact.
        details={details && !mobile}
        anchor={branch ?? root?.item.path ?? current?.id}
        child={
          branch
            ? index.usedBy.get(branch)?.find((id) => scene.nodes.has(id))
            : undefined
        }
        wide={wide}
        toggleWide={toggleWide}
        onDive={
          !root
            ? (id) => {
                if (groups.has(id)) return false;
                toggle(id);
                return true;
              }
            : undefined
        }
      >
        <Wires scene={scene} hot={highlighted} />
        {scene.headings.map(({ title, x, w, count }) => (
          <div
            className="tg-heading"
            key={title}
            data-heading={title}
            style={{ left: x, width: w }}
          >
            {title} {count && <span>{count.toLocaleString("en-US")}</span>}
          </div>
        ))}
        {[...scene.nodes.values()].map((node) => {
          const { id, x, y, w, h, cluster: family, row, component } = node;
          const active = root?.item.path === id;
          const Icon = component
            ? (symbols[directory[component]?.family ?? component] ?? Box)
            : family
              ? (symbols[
                  family.tier === "component"
                    ? family.rows[0].item.path.split(".")[0]
                    : family.title
                ] ?? Box)
              : Box;
          const children = [
            ...(index.usedBy.get(id) ?? []),
            ...(row?.refs ?? []),
          ];
          const hiddenTokens = children.filter(
            (path) => !scene.nodes.has(path),
          ).length;
          const hidden =
            hiddenTokens +
            (row && row.item.set !== "component" && !expanded.has(id)
              ? (index.usage[id]?.length ?? 0)
              : 0);
          const open = family ? groups.has(id) : expanded.has(id);
          const web = component && directory[component];
          return (
            <div
              key={id}
              data-node={id}
              className="tg-node"
              data-active={active}
              data-muted={!!highlighted && !neighbours.has(id)}
              data-lit={highlighted === id}
              data-small={h < 40}
              data-compact={node.compact}
              data-kind={
                component ? "implementation" : row ? "token" : "cluster"
              }
              data-nested={node.depth > 0}
              style={
                {
                  left: x,
                  top: y,
                  width: w,
                  height: h,
                  "--tone": tone(node),
                } as CSSProperties
              }
              onPointerMove={(e) => {
                if (e.pointerType === "mouse" && !e.buttons) setHot(id);
              }}
              onPointerLeave={() => setHot("")}
              onFocus={(e) => {
                if (e.target.matches(":focus-visible")) setHot(id);
              }}
              onBlur={() => setHot("")}
            >
              {inputs.has(id) && (
                <i className="tg-plug tg-left pointer-events-none absolute top-1/2 z-1 size-[0.52rem] rounded-[50%] bg-(--tone) left-0" />
              )}
              {outputs.has(id) && (
                <i className="tg-plug tg-right pointer-events-none absolute top-1/2 z-1 size-[0.52rem] rounded-[50%] bg-(--tone) left-full" />
              )}
              {component && (
                <a
                  className="tg-card tg-implementation size-full flex items-center text-start rounded-[0.625rem] font-[540] px-site-md gap-site-sm text-[0.95rem] no-underline"
                  href={web ? "#" + component : undefined}
                  title={
                    web
                      ? "Open the " + web.title + " component guide"
                      : undefined
                  }
                >
                  <Icon size={20} aria-hidden />
                  <span>
                    <small>Web component</small>
                    {web ? web.title : "Icon"}
                  </span>
                  {web && <ArrowUpRight size={16} aria-hidden />}
                </a>
              )}
              {family && (
                <button
                  className="tg-card tg-group size-full flex items-center text-start gap-3.5 rounded-[0.625rem] px-4.5 text-[1.06rem] font-[540]"
                  aria-expanded={open}
                  aria-label={
                    tiers[family.tier] +
                    " " +
                    family.title +
                    " (" +
                    family.rows.length +
                    ")"
                  }
                  onClick={() => toggle(family.id)}
                >
                  {node.depth ? (
                    <Preview item={family.rows[0].item} />
                  ) : (
                    <Icon aria-hidden />
                  )}
                  <span>{family.title}</span>
                  <small>{family.rows.length}</small>
                  <ChevronRight className="tg-arrow" size={15} />
                </button>
              )}
              {row && (
                <>
                  <button
                    className="tg-card tg-token size-full flex items-center text-start gap-3.5 rounded-[0.625rem] text-[1.06rem] font-[540] px-site-md"
                    aria-pressed={active}
                    aria-label={id}
                    title={row.usage}
                    onClick={() => select(id)}
                  >
                    <Preview item={row.item} />
                    <span>
                      {root && <small>{tiers[row.item.set]}</small>}
                      <code>{id}</code>
                      <span className="tg-value font-site-mono text-[0.775rem] font-[420] leading-[1.2] text-site-secondary overflow-hidden text-ellipsis whitespace-nowrap">
                        {displayValue(row.item)}
                      </span>
                    </span>
                  </button>
                  {root && !active && (hidden > 0 || open) && (
                    <button
                      className="tg-more flex items-center justify-center gap-site-2xs absolute text-site-accent bg-(--cg-on) border border-transparent text-[0.815rem] font-[520] min-h-[1.6rem] px-[0.45rem] rounded-site-md"
                      aria-expanded={open}
                      aria-label={
                        open
                          ? "Collapse connections of " + id
                          : "Show " +
                            hidden +
                            (hidden === 1
                              ? " more connection of "
                              : " more connections of ") +
                            id
                      }
                      onClick={() => {
                        const next = new Set(expanded);
                        if (open) next.delete(id);
                        else next.add(id);
                        setExpanded(next);
                        setHot("");
                      }}
                    >
                      {open ? <Minus size={14} /> : <Plus size={14} />}
                      {open ? "Less" : hidden + " more"}
                    </button>
                  )}
                </>
              )}
            </div>
          );
        })}
      </GraphCanvas>
    </div>
  );
}

function Wires({ scene, hot }: { scene: Scene; hot: string }) {
  return (
    <svg
      className="tg-wires"
      width={scene.width}
      height={scene.height}
      aria-hidden="true"
    >
      {scene.links.map(({ from, to, kind, parallel }) => {
        const a = scene.nodes.get(from)!,
          b = scene.nodes.get(to)!;
        const direct = from === hot || to === hot;
        return (
          <path
            key={kind + ":" + from + ">" + to}
            d={connector(scene, a, b, parallel)}
            data-kind={kind}
            data-parallel={parallel}
            data-from={from}
            data-to={to}
            strokeDasharray={kind === "usage" ? "6 5" : undefined}
            data-hot={hot ? direct : undefined}
            data-bundle={
              (!a.row && !b.row && b.cluster?.tier === "component") ||
              (!a.row && !!b.row) ||
              (!!a.row && !b.row)
            }
            stroke={
              kind === "usage"
                ? "var(--tg-usage)"
                : a.row || b.row
                  ? "var(--cg-accent)"
                  : tone(a)
            }
          />
        );
      })}
    </svg>
  );
}
