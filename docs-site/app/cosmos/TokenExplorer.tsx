import {
  useLayoutEffect,
  Suspense,
  lazy,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ArrowUpRight,
  Blend,
  Box,
  ChevronRight,
  CircleDashed,
  Clock3,
  Grid2X2,
  Layers,
  Table2,
  Workflow,
  PanelRightOpen,
  MoveHorizontal,
  Palette,
  Search,
  Shapes,
  Type,
  X,
} from "lucide-react";
import { RubikFont } from "@/components/RubikFont";
import { SelectItem } from "@/components/ui/select";
import { BrandPicker, brands } from "./FoundationControls";
import { GuideSelect } from "./GuideSelect";
import { CopyValue } from "./Specimens";
import { ExplorerDetail, Preview } from "./ExplorerDetail";
import {
  catalogue,
  categories,
  copyText,
  displayValue,
  platforms,
  searchRows,
  tiers,
  type Format,
  type Tier,
} from "./explorerData";
import type { PlatformProps } from "./useTokenFilter";
import "./explorer.css";

const TokenGraph = lazy(() => import("./TokenGraph"));

const icons: Record<string, typeof Box> = {
  Colours: Palette,
  Typography: Type,
  Spacing: MoveHorizontal,
  Shape: Shapes,
  "Icon sizes": CircleDashed,
  Opacity: Blend,
  Shadows: Layers,
  Motion: Clock3,
};
const sheetQuery = "(max-width: 56rem)";
function watchWidth(update: () => void) {
  const width = matchMedia(sheetQuery);
  width.addEventListener("change", update);
  return () => width.removeEventListener("change", update);
}

export default function TokenExplorer({
  focused,
  config,
  platform,
  onPlatform,
}: PlatformProps & { focused: string; config: string }) {
  const mobile = useSyncExternalStore(
    watchWidth,
    () => matchMedia(sheetQuery).matches,
    () => false,
  );
  const [brand, setBrand] = useState(brands[0]);
  const [format, setFormat] = useState<Format>(platform);
  function chooseFormat(value: string) {
    const mode = value as Format;
    setFormat(mode);
    if (mode !== "figma") onPlatform(mode);
  }
  // A shared link restores the sender's brand and copy format. Browsing
  // references within an open Explorer keeps the reader's current choices.
  const params = new URLSearchParams(config);
  const graph = params.get("view") === "graph";
  const groupId = params.get("group") ?? "";
  const graphParams =
    "?view=graph" + (groupId ? "&group=" + encodeURIComponent(groupId) : "");
  const [wide, setWide] = useState(false);
  const [lastConfig, setLastConfig] = useState("");
  if (config !== lastConfig) {
    setLastConfig(config);

    const selected = brands.find((b) => b.id === params.get("brand"));
    if (selected) setBrand(selected);
    const mode = params.get("platform");
    if (mode && Object.hasOwn(platforms, mode)) setFormat(mode as Format);
  }
  const data = useMemo(() => catalogue(brand), [brand]);
  const selected = data.byName.get(focused);
  const inspect = selected && (!graph || params.has("details"));
  const [previous, setPrevious] = useState("");
  if (focused && selected && previous !== focused) setPrevious(focused);
  const [suggest, setSuggest] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [query, setQuery] = useState("");
  const searching = !!query.trim();
  const [tier, setTier] = useState<Tier>(selected?.item.set ?? "semantic");
  const [scope, setScope] = useState<Tier | "all">("all");
  const active = searching ? scope : tier;
  const [filter, setFilter] = useState(selected?.category ?? "");
  const results = useMemo(() => searchRows(data.rows, query), [data, query]);
  const subset =
    active === "all" ? results : results.filter((r) => r.item.set === active);
  const groups = active === "all" ? [] : categories(subset, active);
  const filtered = filter
    ? subset.filter(
        (r) => filter === r.category || filter === r.category + "/" + r.group,
      )
    : subset;
  const [limit, setLimit] = useState(() =>
    Math.max(60, filtered.findIndex((row) => row.item.path === focused) + 1),
  );
  const list = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLAnchorElement | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const layout = useRef<HTMLDivElement>(null);
  const picker = graph && suggest && searching;
  function showGraph(path = "", details = false) {
    setSuggest(false);
    location.hash =
      (path ? "token/" + path : "TokenExplorer") +
      graphParams +
      (details ? "&details=1" : "");
  }
  function selectNode(path: string) {
    showGraph(path, !mobile || path === focused);
  }
  function showTable() {
    setWide(false);
    setSuggest(false);
    if (selected) {
      const index = filtered.indexOf(selected);
      if (index === -1) {
        // A reference can take us outside the original search or category.
        setQuery("");
        setTier(selected.item.set);
        setFilter(selected.category);
        const siblings = data.rows.filter(
          (r) =>
            r.item.set === selected.item.set &&
            r.category === selected.category,
        );
        setLimit(Math.max(60, siblings.indexOf(selected) + 1));
      } else setLimit(Math.max(limit, index + 1));
    }
    location.hash = selected ? "token/" + focused : "TokenExplorer";
  }
  function close() {
    if (graph) showGraph(focused);
    else location.hash = "TokenExplorer";
  }
  function selectResult(index: number) {
    const row = results[index];
    if (!row) return;
    search.current?.blur();
    selectNode(row.item.path);
  }
  function overview() {
    setQuery("");
    showGraph();
  }
  function reset() {
    opener.current = null;
    setLimit(60);
    if (list.current) list.current.scrollTop = 0;
    if (focused) close();
  }
  function chooseCategory(name: string) {
    setFilter(name);
    reset();
  }
  function changeQuery(text: string) {
    setQuery(text);
    setScope("all");
    if (graph) {
      setFilter("");
      setHighlight(0);
      setSuggest(true);
      if (!text.trim()) showGraph();
    } else chooseCategory("");
  }
  function changeTier(value: Tier | "all") {
    if (searching) setScope(value);
    else if (value !== "all") setTier(value);
    chooseCategory("");
  }
  useLayoutEffect(() => {
    if (
      graph &&
      !inspect &&
      focused &&
      document.activeElement === document.body
    ) {
      layout.current
        ?.querySelector<HTMLButtonElement>('.tg-token[aria-pressed="true"]')
        ?.focus({ preventScroll: true });
    }
    if (!graph && !focused) {
      if (document.activeElement === document.body)
        opener.current?.focus({ preventScroll: true });
      opener.current?.scrollIntoView({ block: "nearest" });
      return;
    }
    // The narrower list can wrap onto extra lines when the panel opens.
    const row =
      !graph &&
      list.current?.querySelector<HTMLAnchorElement>('a[aria-current="true"]');
    if (row) {
      opener.current = row;
      row.scrollIntoView({ block: "nearest" });
    }
    function escape(e: KeyboardEvent) {
      if (
        e.key === "Escape" &&
        !e.defaultPrevented &&
        !document.querySelector(
          "dialog[open], [data-state=open][role=combobox], .visible-menu",
        )
      ) {
        if (graph) {
          if (inspect) location.hash = "token/" + focused + graphParams;
          else if (wide) setWide(false);
          else if (focused) location.hash = "TokenExplorer" + graphParams;
          else if (groupId) location.hash = "TokenExplorer?view=graph";
        } else location.hash = "TokenExplorer";
      }
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [focused, graph, inspect, wide, groupId, graphParams]);

  const side = (
    <div className="ex-categories" role="group" aria-label="Categories">
      <h2>Categories</h2>
      <button aria-pressed={!filter} onClick={() => chooseCategory("")}>
        <Grid2X2 />
        All categories<span>{subset.length}</span>
      </button>
      {groups.map(({ name, count, groups: children }) => {
        const Icon = icons[name] ?? Box;
        const expanded = filter === name || filter.startsWith(name + "/");
        return (
          <div key={name}>
            <button
              aria-pressed={expanded}
              onClick={() => chooseCategory(name)}
            >
              <Icon />
              {name}
              <span>{count}</span>
            </button>
            {expanded && children.length > 1 && (
              <div className="ex-sub">
                {children.map(([sub, n]) => (
                  <button
                    key={sub}
                    aria-pressed={filter === name + "/" + sub}
                    onClick={() => chooseCategory(name + "/" + sub)}
                  >
                    {sub}
                    <span>{n}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      className="ex"
      data-graph={graph}
      data-wide={graph && wide}
      data-open={!!inspect}
      data-search={graph || active === "all"}
    >
      {(brand.id === "goibibo" || filter === "Typography") && <RubikFont />}
      <div className="ex-top">
        <div>
          <h1>Token Explorer</h1>
          <p>
            {graph
              ? "Explore how tokens connect across the system."
              : "Find the right token for your design."}
          </p>
        </div>
        <div className="ex-views" role="group" aria-label="Explorer view">
          <button
            aria-pressed={!graph}
            onClick={() => {
              if (graph) showTable();
            }}
          >
            <Table2 size={17} />
            Table
          </button>
          <button
            aria-pressed={graph}
            onClick={() => {
              if (!graph) {
                const path =
                  selected?.item.path ??
                  (searching ? filtered[0]?.item.path : undefined);
                showGraph(path, !!selected);
                if (searching && !path) {
                  setSuggest(true);
                  search.current?.focus();
                }
              }
            }}
          >
            <Workflow size={17} />
            Graph
          </button>
        </div>
      </div>
      <div className="ex-tools">
        <div className="ex-search">
          <Search size={19} />
          <input
            ref={search}
            type="search"
            aria-label="Filter tokens"
            placeholder="Search by name, purpose or value"
            value={query}
            role={graph ? "combobox" : undefined}
            aria-autocomplete={graph ? "list" : undefined}
            aria-expanded={graph ? picker : undefined}
            aria-controls={picker ? "ex-choices" : undefined}
            aria-activedescendant={
              picker && results[highlight]
                ? "ex-choice-" + highlight
                : undefined
            }
            onFocus={() => {
              if (graph) setSuggest(true);
            }}
            onBlur={() => setSuggest(false)}
            onKeyDown={(e) => {
              if (!graph || e.nativeEvent.isComposing) return;
              if (e.key === "Escape" && picker) {
                e.preventDefault();
                setSuggest(false);
              }
              if (!searching) return;
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                setSuggest(true);
                const i = Math.max(
                  0,
                  Math.min(
                    highlight + (e.key === "ArrowDown" ? 1 : -1),
                    results.length - 1,
                    49,
                  ),
                );
                setHighlight(i);
                document
                  .getElementById("ex-choice-" + i)
                  ?.scrollIntoView({ block: "nearest" });
              }
              if (e.key === "Enter") {
                e.preventDefault();
                selectResult(highlight);
              }
            }}
            onChange={(e) => changeQuery(e.target.value)}
          />
          {picker && (
            <div
              className="ex-suggestions"
              id="ex-choices"
              role="listbox"
              aria-label="Matching tokens"
            >
              {!results.length && (
                <p>No matches. Try “error text” or “card shadow”.</p>
              )}
              {results.slice(0, 50).map(({ item }, i) => (
                <button
                  key={item.path}
                  id={"ex-choice-" + i}
                  role="option"
                  aria-selected={i === highlight}
                  onMouseDown={(e) => e.preventDefault()}
                  tabIndex={-1}
                  onClick={() => selectResult(i)}
                >
                  <Preview item={item} />
                  <code>{item.path}</code>
                  <small>{tiers[item.set]}</small>
                </button>
              ))}
              {results.length > 50 && (
                <p>
                  Showing the first 50 of {results.length} matches. Type more to
                  narrow the list.
                </p>
              )}
            </div>
          )}
          {query && (
            <button
              aria-label="Clear search"
              onClick={() => {
                changeQuery("");
                search.current?.focus();
              }}
            >
              <X size={16} />
            </button>
          )}
        </div>
        <BrandPicker label="Brand" brand={brand} onBrand={setBrand} />
        <GuideSelect
          label="Platform"
          value={format}
          onValueChange={chooseFormat}
        >
          {Object.entries(platforms).map(([key, label]) => (
            <SelectItem key={key} value={key}>
              {label}
            </SelectItem>
          ))}
        </GuideSelect>
      </div>
      <div className="ex-tierline">
        {graph ? (
          <div className="ex-tiers" role="group" aria-label="Graph mode">
            <button aria-pressed={!selected} onClick={overview}>
              Overview
            </button>
            <button
              aria-pressed={!!selected}
              onClick={() =>
                showGraph(
                  selected?.item.path ||
                    (searching && results[0]?.item.path) ||
                    previous ||
                    "color.bg-fill-brand",
                )
              }
            >
              Focus
            </button>
            {selected && !inspect && (
              <button
                className="ex-show"
                onClick={() => showGraph(focused, true)}
              >
                <PanelRightOpen size={16} />
                Details
              </button>
            )}
          </div>
        ) : (
          <div role="group" className="ex-tiers" aria-label="Token tier">
            {searching && (
              <button
                aria-pressed={active === "all"}
                onClick={() => changeTier("all")}
              >
                All <span>{results.length}</span>
              </button>
            )}
            {(Object.keys(tiers) as Tier[]).map((key) => (
              <button
                key={key}
                aria-pressed={active === key}
                onClick={() => changeTier(key)}
              >
                {tiers[key]}{" "}
                <span>
                  {results
                    .filter((row) => row.item.set === key)
                    .length.toLocaleString("en-US")}
                </span>
              </button>
            ))}
          </div>
        )}
        {graph && (
          <div
            className="ex-legend"
            role="group"
            aria-label="Connection legend"
          >
            <span title="One token references another in the token definitions.">
              <svg width="32" height="10" aria-hidden="true">
                <path d="M1 5H31" stroke="currentColor" strokeWidth="2" />
              </svg>
              <span className="sr-only">Solid line. </span>Token reference
            </span>
            <span title="A web component reads the token directly in its code.">
              <svg width="32" height="10" aria-hidden="true">
                <path
                  d="M1 5H31"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray="6 5"
                />
              </svg>
              <span className="sr-only">Dashed line. </span>Direct component use
            </span>
          </div>
        )}
        {graph && <span className="ex-hint">Drag to pan · Scroll to zoom</span>}
        <a href="#Tokens" aria-label="Tokens overview">
          Design Tokens guide <ArrowUpRight size={15} />
        </a>
      </div>
      <div className="ex-layout" ref={layout}>
        {graph ? (
          <Suspense
            fallback={
              <p className="cg-loading" role="status">
                Loading graph…
              </p>
            }
          >
            <TokenGraph
              details={!!inspect}
              groupId={groupId}
              mobile={mobile}
              data={data}
              root={selected}
              select={selectNode}
              wide={wide}
              toggleWide={() => setWide(!wide)}
            />
          </Suspense>
        ) : (
          <>
            {active !== "all" && side}
            <div
              className="ex-list"
              ref={list}
              role="region"
              aria-label="Token results"
            >
              {active !== "all" && (
                <div className="ex-compact">
                  <select
                    aria-label="Category"
                    value={filter}
                    onChange={(e) => chooseCategory(e.target.value)}
                  >
                    <option value="">All categories ({subset.length})</option>
                    {groups.map(({ name, count, groups: children }) => (
                      <optgroup key={name} label={name}>
                        <option value={name}>
                          {name} ({count})
                        </option>
                        {children.length > 1 &&
                          children.map(([sub, n]) => (
                            <option key={sub} value={name + "/" + sub}>
                              {name} / {sub} ({n})
                            </option>
                          ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              )}
              <div className="ex-columns">
                <span role="status">
                  {searching
                    ? filtered.length +
                      " " +
                      (filtered.length === 1 ? "result" : "results")
                    : filter
                      ? filter.replace("/", " / ") +
                        " (" +
                        filtered.length +
                        ")"
                      : "Token"}
                </span>
                <span>Usage</span>
                <span>Value</span>
                <span>Copy</span>
              </div>
              {focused && !selected && (
                <p className="ex-empty">
                  Token not found. <a href="#TokenExplorer">View all tokens</a>
                </p>
              )}
              {!filtered.length && (
                <div className="ex-empty">
                  <h2>
                    No matches
                    {active !== "all"
                      ? " in " + tiers[active].toLowerCase() + " tokens"
                      : ""}
                  </h2>
                  <p>
                    Try a name, value or use such as “error text” or “gap
                    between fields”.
                  </p>
                  <button
                    onClick={() => {
                      if (results.length && searching) changeTier("all");
                      else changeQuery("");
                      search.current?.focus();
                    }}
                  >
                    {results.length && searching
                      ? "Search all tiers"
                      : "Clear search"}
                  </button>
                </div>
              )}
              {filtered.slice(0, limit).map(({ item, usage, category }) => (
                <div
                  key={item.path}
                  className="ex-row"
                  data-selected={focused === item.path}
                >
                  <a
                    aria-label={item.path}
                    href={"#token/" + item.path}
                    aria-current={focused === item.path ? "true" : undefined}
                  >
                    <span className="ex-id">
                      <Preview item={item} />
                      <span>
                        {active === "all" && (
                          <small>
                            {tiers[item.set]} · {category}
                          </small>
                        )}
                        <code>{item.path}</code>
                      </span>
                    </span>
                    <span className="ex-usage">{usage}</span>
                    <code className="ex-value">{displayValue(item)}</code>
                  </a>
                  <CopyValue value={copyText(item, format)} />
                </div>
              ))}
              {limit < filtered.length && (
                <button
                  className="ex-more"
                  onClick={() => setLimit(limit + 60)}
                >
                  Show more ({filtered.length - limit} left)
                  <ChevronRight size={16} />
                </button>
              )}
            </div>
          </>
        )}
        {inspect && selected && (
          <ExplorerDetail
            graphParams={graph ? graphParams : ""}
            row={selected}
            brand={brand}
            data={data}
            platform={format}
            chooseFormat={chooseFormat}
            close={close}
            mobile={mobile}
          />
        )}
      </div>
    </div>
  );
}
