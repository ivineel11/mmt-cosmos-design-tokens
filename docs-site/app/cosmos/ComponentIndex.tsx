import { SearchInput } from "@/components/ui/input";
import { ComponentArt } from "./ComponentArt";
import { useRef } from "react";
import { ChevronRight, LayoutGrid, List, Search, X } from "lucide-react";
import { directory, type ComponentName } from "./directory";

const viewButton =
  "flex min-h-10 items-center justify-center gap-site-xs border border-transparent px-site-md font-[520] text-site-secondary aria-pressed:border-site-border aria-pressed:bg-site-canvas aria-pressed:text-site-accent aria-pressed:shadow-[0_1px_3px_var(--cg-fine)]";

export default function ComponentIndex({
  components,
  config,
  onVisit,
}: {
  components: ComponentName[];
  config: string;
  onVisit: (link: string) => void;
}) {
  const params = new URLSearchParams(config);
  const query = params.get("q") ?? "";
  const grid = params.get("view") !== "list";
  const input = useRef<HTMLInputElement>(null);
  const terms = query.toLowerCase().trim().split(/\s+/);
  const results = components.filter((key) => {
    const { title, lead } = directory[key];
    const words = [key, title, lead].join(" ").toLowerCase();
    return terms.every((term) => words.includes(term));
  });

  function update(text: string, showGrid: boolean) {
    const next = new URLSearchParams();
    if (!showGrid) next.set("view", "list");
    if (text) next.set("q", text);
    // Keep Back for the previous page, not every keystroke.
    history.replaceState(
      history.state,
      "",
      "#Components" + (next.size ? "?" + next : ""),
    );
    // replaceState does not emit hashchange. Sync with Guide without closing menus.
    window.dispatchEvent(new Event("cosmos:filter"));
  }
  function clear() {
    update("", grid);
    input.current?.focus();
  }
  return (
    <div className="ci @container pb-12 border-b border-b-site-border">
      <div className="ci-tools mb-7 flex items-center gap-site-md">
        <div className="ci-search relative flex items-center gap-site-xs text-site-secondary w-[min(26rem,52%)]">
          <Search
            className="pointer-events-none absolute left-4"
            size={18}
            aria-hidden
          />
          <SearchInput
            ref={input}
            name="component"
            placeholder="Find a component…"
            aria-label="Find a component"
            value={query}
            onChange={(event) => update(event.target.value, grid)}
          />
          {query && (
            <button
              className="absolute right-1 flex min-h-11 min-w-11 items-center justify-center gap-site-xs rounded-site-md"
              aria-label="Clear search"
              onClick={clear}
            >
              <X size={17} aria-hidden />
            </button>
          )}
        </div>
        <span
          role="status"
          className="mr-auto text-site-secondary tabular-nums"
        >
          {results.length} {results.length === 1 ? "component" : "components"}
        </span>
        <div
          className="ci-views site-segments flex items-center bg-site-surface p-[0.1875rem] border border-site-border gap-0.5"
          role="group"
          aria-label="Component view"
        >
          <button
            className={viewButton}
            aria-pressed={grid}
            onClick={() => update(query, true)}
          >
            <LayoutGrid size={17} aria-hidden /> Grid
          </button>
          <button
            className={viewButton}
            aria-pressed={!grid}
            onClick={() => update(query, false)}
          >
            <List size={18} aria-hidden /> List
          </button>
        </div>
      </div>
      <ul
        className="cg-list pt-site-md data-[grid=true]:grid data-[grid=true]:grid-cols-4 data-[grid=true]:gap-x-site-xl data-[grid=true]:gap-y-12"
        data-grid={grid}
      >
        {results.map((key) => (
          <li
            key={key}
            className={
              grid
                ? "relative block"
                : "relative grid grid-cols-[minmax(10rem,1fr)_minmax(0,4fr)_auto] items-center gap-site-xl border-t border-t-site-border py-4.5"
            }
          >
            <a
              href={"#" + key}
              className="block scroll-mbs-[calc(var(--cg-header)+1rem)] scroll-mbe-8 after:absolute after:inset-0 after:rounded-site-md"
              data-component={key}
              onClick={() => onVisit(location.hash)}
              aria-describedby={"ci-description-" + key}
            >
              {grid && <ComponentArt name={key} />}
              <strong className="text-[1.1875rem] leading-[1.25] font-[590]">
                {directory[key].title}
              </strong>
            </a>
            <small
              className="text-site-lg leading-[1.45] text-pretty text-site-secondary"
              id={"ci-description-" + key}
            >
              {directory[key].lead}
            </small>
            {!grid && <ChevronRight size={18} aria-hidden />}
          </li>
        ))}
      </ul>
      {!results.length && (
        <div className="ci-empty text-center py-16">
          <h2 className="text-site-4xl font-semibold">No components found</h2>
          <button
            className="mt-site-sm min-h-11 rounded-site-md text-site-accent"
            onClick={clear}
          >
            Show all components
          </button>
        </div>
      )}
    </div>
  );
}
