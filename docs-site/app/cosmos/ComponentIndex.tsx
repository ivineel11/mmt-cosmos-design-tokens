import { SearchInput } from "@/components/ui/input";
import { ComponentArt } from "./ComponentArt";
import { ViewLabel } from "./Specimens";
import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import { ChevronRight, LayoutGrid, List, Search, X } from "lucide-react";
import { directory, type ComponentName } from "./directory";

const viewButton =
  "flex min-h-10 items-center justify-center gap-site-xs border border-transparent px-site-md text-site-secondary aria-pressed:text-site-accent";

export default function ComponentIndex({
  components,
  config,
  visitedRef,
  onVisit,
}: {
  components: ComponentName[];
  config: string;
  visitedRef: RefObject<boolean>;
  onVisit: (link: string) => void;
}) {
  const params = new URLSearchParams(config);
  const query = params.get("q") ?? "";
  const grid = params.get("view") !== "list";
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [origin, setOrigin] = useState<DirectoryLayout>();

  useLayoutEffect(() => {
    if (!origin || origin.grid === grid || !list.current) return;
    return moveItems(list.current, origin, () => setOrigin(undefined));
  }, [origin, grid]);

  useLayoutEffect(() => {
    if (visitedRef.current) return;
    visitedRef.current = true;
    if (!grid || query) return;
    if (list.current) revealCards(list.current);
  }, [visitedRef, grid, query]);

  const terms = query.toLowerCase().trim().split(/\s+/);
  const results = components.filter((key) => {
    const { title, lead } = directory[key];
    const words = [key, title, lead].join(" ").toLowerCase();
    return terms.every((term) => words.includes(term));
  });

  function update(text: string, showGrid: boolean) {
    if (showGrid === grid && text === query) return;
    const node = list.current;
    setOrigin(
      showGrid !== grid &&
        node &&
        node.childElementCount &&
        !node.closest('[data-input="keyboard"]') &&
        matchMedia("(prefers-reduced-motion: no-preference)").matches
        ? measureDirectory(node, grid)
        : undefined,
    );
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
          className="ci-views cg-view-switch site-segments"
          role="group"
          aria-label="Component view"
        >
          <button
            className={viewButton}
            aria-pressed={grid}
            onClick={() => update(query, true)}
          >
            <LayoutGrid size={17} aria-hidden />
            <ViewLabel>Grid</ViewLabel>
          </button>
          <button
            className={viewButton}
            aria-pressed={!grid}
            onClick={() => update(query, false)}
          >
            <List size={18} aria-hidden />
            <ViewLabel>List</ViewLabel>
          </button>
        </div>
      </div>
      <div
        className="ci-results"
        data-moving={!!origin || undefined}
        data-wave={origin?.wave || undefined}
        style={
          origin?.width
            ? ({ "--ci-art-width": origin.width } as CSSProperties)
            : undefined
        }
      >
        <ul
          ref={list}
          className="cg-list pt-site-md data-[grid=true]:grid data-[grid=true]:grid-cols-4 data-[grid=true]:gap-x-site-xl data-[grid=true]:gap-y-12"
          data-grid={grid}
        >
          {results.map((key, index) => (
            <li
              key={key}
              style={
                origin?.wave
                  ? ({
                      "--ci-delay": (origin.titles[index]?.delay ?? 0) + "ms",
                    } as CSSProperties)
                  : undefined
              }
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
                <span className="relative block">
                  {(grid || origin) && <ComponentArt name={key} />}
                  <strong className="block text-[1.1875rem] leading-[1.25] font-[590]">
                    {directory[key].title}
                  </strong>
                </span>
              </a>
              <small
                className="text-site-lg leading-[1.45] text-pretty text-site-secondary"
                id={"ci-description-" + key}
                style={grid ? origin?.description : undefined}
              >
                {directory[key].lead}
              </small>
              {!grid && <ChevronRight size={18} aria-hidden />}
            </li>
          ))}
        </ul>
      </div>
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

// Keep the title at full size. Its position, unlike the card's top edge,
// identifies the same point in both the illustrated and text-only layouts.
function measureDirectory(list: HTMLUListElement, grid: boolean) {
  const art = list.querySelector(".ci-art");
  const row = list.querySelector("li")!;
  const copy = row.querySelector("small")!.getBoundingClientRect();
  const container = list.parentElement!;
  // A reversal should respond immediately, even for cards still waiting.
  const wave =
    grid &&
    list.childElementCount > 1 &&
    !container.hasAttribute("data-moving");
  return {
    bounds: container.getBoundingClientRect(),
    wave,
    // Keep the outgoing description at the same measure while it fades.
    description: grid
      ? undefined
      : {
          left: copy.left - row.getBoundingClientRect().left,
          width: copy.width,
        },
    grid,
    width: grid && art ? getComputedStyle(art).width : undefined,
    titles: Array.from(list.querySelectorAll("strong"), (title, index) => ({
      title,
      start: title.getBoundingClientRect(),
      // The first names lead. Tighten the spacing as the wave travels down.
      delay: wave ? Math.min(72, Math.round(26 * Math.sqrt(index))) : 0,
    })),
  };
}
type DirectoryLayout = ReturnType<typeof measureDirectory>;

function motionTime(style: CSSStyleDeclaration, token: string) {
  const value = style.getPropertyValue(token).trim();
  return parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
}

function moveItems(
  list: HTMLUListElement,
  origin: DirectoryLayout,
  done: () => void,
) {
  const style = getComputedStyle(list);
  const duration = motionTime(style, "--ci-travel");
  const easing = style.getPropertyValue("--easing-state").trim();
  // Read every destination before applying the inverse transforms. On a
  // reversal the captured origins already include the in-flight positions.
  const artHeight =
    list.querySelector<HTMLElement>(".ci-art")?.offsetHeight ?? 0;
  const container = list.parentElement!;
  const bounds = container.getBoundingClientRect();
  const moves = origin.titles.map(({ title, start, delay }) => {
    const end = title.getBoundingClientRect();
    return {
      row: title.closest("li")!,
      delay,
      x: start.left - end.left,
      y: start.top - end.top,
      visible: Math.min(start.top, end.top) < innerHeight + artHeight,
    };
  });
  const animations = moves
    .filter((m) => m.visible)
    .map(({ row, x, y, delay }) =>
      row.animate(
        [{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }],
        { duration, easing, delay, fill: "backwards" },
      ),
    );
  // With a short filtered list the footer is on screen. Keep the boundary
  // below the last moving item instead of clipping it at its new height.
  if (Math.min(origin.bounds.bottom, bounds.bottom) < innerHeight) {
    animations.push(
      container.animate(
        [
          { height: origin.bounds.height + "px" },
          { height: bounds.height + "px" },
        ],
        { duration, easing, delay: moves.at(-1)?.delay, fill: "backwards" },
      ),
    );
  }
  const controller = new AbortController();
  const { signal } = controller;
  const finish = () => {
    if (!signal.aborted) done();
  };
  window.addEventListener("keydown", finish, { signal });
  window.addEventListener("resize", finish, { signal });
  window.addEventListener("hashchange", finish, { signal });
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
    "change",
    finish,
    { signal },
  );
  Promise.allSettled(animations.map((a) => a.finished)).then(finish);
  return () => {
    controller.abort();
    animations.forEach((animation) => animation.cancel());
  };
}

function revealCards(node: HTMLUListElement) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  if (reduce.matches || node.closest('[data-input="keyboard"]')) return;
  // Only the visible rows participate. A fourth column should feel like
  // the end of the same gesture, even on a very tall display.
  const style = getComputedStyle(node);
  const columns = style.gridTemplateColumns.split(" ").length;
  const easing = style.getPropertyValue("--cg-out").trim();
  const duration = motionTime(style, "--duration-md");
  const cards = Array.from(node.children);
  const visible = cards.filter(
    (card) => card.getBoundingClientRect().top < innerHeight,
  );
  const arrivals = visible.map((card, index) => {
    const row = Math.floor(index / columns);
    const delay = Math.min(
      85,
      Math.round(Math.sqrt(row) * 42 + (index % columns) * 13),
    );
    return card.animate(
      [
        { opacity: 0, transform: "translateY(14px) scale(0.985)" },
        { opacity: 1, transform: "none" },
      ],
      { duration, delay, easing, fill: "backwards" },
    );
  });
  const controller = new AbortController();
  const finish = () => arrivals.forEach((animation) => animation.cancel());
  const { signal } = controller;
  reduce.addEventListener("change", finish, { signal });
  window.addEventListener("keydown", finish, { signal });
  window.addEventListener("pointerdown", finish, { signal });
  Promise.allSettled(arrivals.map((a) => a.finished)).then(() =>
    controller.abort(),
  );
}
