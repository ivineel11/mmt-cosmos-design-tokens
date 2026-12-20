"use client";
import {
  lazy,
  useSyncExternalStore,
  useMemo,
  Suspense,
  useState,
  useEffect,
  useCallback,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";
import {
  Monitor,
  Sun,
  Moon,
  Menu,
  Search,
  ChevronRight,
  X,
} from "lucide-react";
import type { BrandData, FlatToken, Platform } from "@/lib/types";
import coverData from "@/data/cosmos/cover.json";
import { directory } from "./directory";
import { matches } from "./matchToken";
import { Cover, FoundationHero, introductions, tokenHeading } from "./Cover";
import { Intro } from "./Introduction";
import { SymbolMark } from "./Specimens";

const ColourChapter = lazy(() => import("./ColourChapter"));
const TypographyChapter = lazy(() => import("./TypographyGuide"));
const TokensGuide = lazy(() => import("./TokensGuide"));
const TokenExplorer = lazy(() => import("./TokenExplorer"));
const TokenResults = lazy(() => import("./TokenResults"));
const Playground = lazy(() =>
  import("./Playground").then(({ Playground }) => ({ default: Playground })),
);

const components = Object.keys(directory).sort((a, b) =>
  directory[a].title.localeCompare(directory[b].title),
);
const foundations: Record<string, [ReactNode, string]> = {
  Colours: [introductions.Colours, "color"],
  Typography: [
    introductions.Typography,
    "headline title body label paragraph typeface weight fontWeight fontSize fontFamily lineHeight",
  ],
  Spacing: [
    "Use spacing roles to keep related controls together and separate sections.",
    "spacing space",
  ],
  Shape: [
    "Choose a corner radius and stroke for each surface.",
    "borderRadius radius borderWidth stroke",
  ],
  Motion: [
    "Match timing and easing to the distance and purpose of an interaction.",
    "duration easing spring durationScale easingCurve bounceScale",
  ],
};
const labels = (key: string) =>
  directory[key]?.title ?? key[0].toUpperCase() + key.slice(1);
// The cover studies keep the original list directly under their artwork.
function guideNavigation(overview: boolean) {
  const explorer = overview ? "TokenExplorer" : "Tokens";
  const groups = [
    {
      title: "Foundations",
      keys: ["Introduction", ...Object.keys(foundations)],
    },
    {
      title: "Tokens",
      keys: [
        ...(overview ? ["Tokens"] : []),
        explorer,
        "primitives",
        "semantic",
        "component",
      ],
    },
    { title: "Brands", keys: coverData.brands },
    { title: "Components", keys: ["Components", ...components] },
  ];
  const pages = groups.flatMap((g) => g.keys);
  const title = (key: string) =>
    key === explorer
      ? overview
        ? "Token Explorer"
        : "Token explorer"
      : key === "component"
        ? "Component tokens"
        : key === "semantic"
          ? "Semantic tokens"
          : key === "Components"
            ? "All components"
            : labels(key);
  return { groups, pages, title, explorer };
}
const mainNavigation = guideNavigation(true);
const previewNavigation = guideNavigation(false);

function subscribeToHash(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

function readMode() {
  try {
    const mode = localStorage.getItem("cosmos-guide-mode");
    if (mode === "light" || mode === "dark") return mode;
  } catch {
    // Embedded or private browsing contexts can block the storage getter.
  }
  return "system";
}

function focusHeading(article: HTMLElement | null) {
  const heading = article?.querySelector("h1");
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function ChapterIntro({ topic }: { topic: keyof typeof introductions }) {
  return (
    <div className={`cg-foundation-hero cg-${topic.toLowerCase()}-hero`}>
      <div role="heading" aria-level={1}>
        {topic === "Tokens" ? tokenHeading : topic}
      </div>
      <p>{introductions[topic]}</p>
    </div>
  );
}

export default function Guide({
  lab = false,
  Hero = Cover,
  startPage = "Introduction",
  typographyCover,
  tokensCover,
}: {
  lab?: boolean;
  Hero?: typeof Cover;
  startPage?: "Introduction" | "Typography" | "Tokens";
  typographyCover?: ReactNode;
  tokensCover?: ReactNode;
}) {
  const hasTokensHero = !!tokensCover;
  const hasOverview = hasTokensHero && startPage === "Introduction";
  const { groups, pages, title, explorer } = hasOverview
    ? mainNavigation
    : previewNavigation;
  const chapters = useMemo(() => {
    const topics: (keyof typeof introductions)[] = [];
    if (!lab && startPage === "Introduction") {
      topics.push("Colours", "Typography");
      if (hasTokensHero) topics.push("Tokens");
    }
    return topics;
  }, [lab, startPage, hasTokensHero]);
  const [colourBrand, setColourBrand] = useState<BrandData>();
  const [platform, setPlatform] = useState<Platform>("css");
  const platformProps = { platform, onPlatform: setPlatform };
  const fragment = useSyncExternalStore(
    subscribeToHash,
    () => location.hash.slice(1),
    () => undefined,
  );
  const ready = fragment !== undefined;
  const previewChapters = ready ? [] : chapters;
  const initialMode = useMemo(() => (ready ? readMode() : "system"), [ready]);
  const hash = fragment || startPage;
  const [slug, config = ""] = hash.split("?");
  const focused = slug.startsWith("token/") ? slug.slice(6) : "";
  const exploring = hasOverview && (slug === explorer || !!focused);
  // Keep the list mounted while the inspector follows token references.
  const articleKey = exploring ? explorer : hash;
  const [mode, setMode] = useState<string>();
  const [menu, open] = useState(false);
  const [query, search] = useState("");
  const [catalog, setCatalog] = useState<FlatToken[] | null>();
  const pendingSearch = useRef<string | null>(null);
  const main = useRef<HTMLElement>(null);
  const navigation = useRef<HTMLElement>(null);
  const previousHash = useRef<string | undefined>(undefined);
  // The static preview, loading state and article share an entrance. Only
  // the first visible heading should fade in, even on a cold connection.
  const [previewHash, setPreviewHash] = useState<string>();
  const attachPreview = useCallback(
    (preview: HTMLElement | null) => {
      if (!preview) return;
      if (
        previousHash.current === undefined &&
        chapters.some((topic) => topic === hash)
      )
        preview.dataset.continued = "";
      setPreviewHash(hash);
    },
    [hash, chapters, setPreviewHash],
  );
  const attachArticle = useCallback(
    (article: HTMLElement | null) => {
      main.current = article;
      if (!article || fragment === undefined) return;
      if (
        previousHash.current !== undefined &&
        previousHash.current !== articleKey
      )
        focusHeading(article);
      previousHash.current = articleKey;
    },
    [articleKey, fragment],
  );
  const dialog = useRef<HTMLDialogElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const current = pages.includes(slug)
    ? slug
    : focused
      ? explorer
      : "Introduction";
  const next = pages[pages.indexOf(current) + 1];
  const brand = coverData.brands.find((name) => name === current);
  const intro = current === "Introduction";
  const colours = current === "Colours";
  const typography = current === "Typography";
  const tokens = current === "Tokens" && !focused && hasTokensHero;
  const cover = intro || colours || typography || tokens || exploring;
  const lead =
    directory[current]?.lead ??
    foundations[current]?.[0] ??
    (brand
      ? "See how " + brand + " maps shared brand roles to its own palette."
      : current === "Components"
        ? "Try each component, compare variants and inspect the tokens behind them."
        : "Inspect a token to see its role, references and platform values.");
  const dismissMenu = useCallback(() => {
    open(false);
    menuTrigger.current?.focus({ preventScroll: true });
  }, [open]);
  const show = useCallback(() => {
    if (menuTrigger.current?.getAttribute("aria-expanded") === "true")
      dismissMenu();
    dialog.current?.showModal();
    field.current?.focus();
    // Chapter links work immediately, even if the token index fails to load.
    import("./catalog").then(
      ({ all }) => setCatalog(all),
      () => setCatalog(null),
    );
  }, [dismissMenu, setCatalog]);

  useLayoutEffect(() => {
    function update() {
      setPreviewHash(undefined);
      open(false);
      dialog.current?.close();
    }
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show();
      }
      if (
        e.key === "Escape" &&
        menuTrigger.current?.getAttribute("aria-expanded") === "true"
      ) {
        dismissMenu();
      }
    }
    window.addEventListener("hashchange", update);
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("keydown", shortcut);
    };
  }, [show, dismissMenu]);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [articleKey]);
  useLayoutEffect(() => {
    document.title = intro
      ? "Cosmos · MakeMyTrip"
      : (focused || title(current)) + " · Cosmos";
  }, [hash, current, focused, intro, title]);

  useLayoutEffect(() => {
    if (cover && !menu) return;
    const link =
      navigation.current?.querySelector<HTMLElement>("a[aria-current]");
    if (menu) link?.focus({ preventScroll: true });
    if (link && link.offsetHeight)
      link.scrollIntoView({ block: "nearest", behavior: "instant" });
    if (cover || !menu) return;
    // Switching to the permanent sidebar must re-enable the article.
    const narrow = matchMedia("(max-width: 48rem)");
    const resize = () => {
      if (!narrow.matches) open(false);
    };
    narrow.addEventListener("change", resize);
    return () => narrow.removeEventListener("change", resize);
  }, [current, menu, cover]);

  const hits = pages
    .filter((k) => title(k).toLowerCase().includes(query.trim().toLowerCase()))
    .map((k) => [k, title(k)]);
  if (query.trim() && catalog)
    for (const t of catalog) {
      if (hits.length >= 18) break;
      if (matches(t, query)) hits.push(["token/" + t.path, t.path]);
    }

  const firstHit = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (catalog === undefined || pendingSearch.current !== query) return;
    pendingSearch.current = null;
    if (dialog.current?.open) firstHit.current?.click();
  }, [catalog, query]);

  const article = (
    <main
      ref={attachArticle}
      inert={menu}
      data-continued={previewHash === hash || undefined}
    >
      {previewChapters.map((topic) => (
        <div key={topic} className="cg-start" data-topic={topic}>
          <ChapterIntro topic={topic} />
        </div>
      ))}
      {(intro || colours) && (
        <Hero lab={lab} colours={colours} tokens={coverData.tokens} />
      )}
      {intro && <Intro />}
      {typography && (typographyCover ?? <FoundationHero topic="Typography" />)}
      {tokens && tokensCover}
      {!cover && (
        <div className="cg-title">
          <h1>{focused || title(current)}</h1>
          <p>{lead}</p>
          {directory[current] && (
            <div className="cg-jump" role="group" aria-label="On this page">
              {["Playground", "Variants", "Usage", "Tokens"].map((label) => (
                <button
                  key={label}
                  onClick={() => {
                    const section = document.getElementById("cg-" + label);
                    section?.focus({ preventScroll: true });
                    section?.scrollIntoView({
                      block: "start",
                      behavior: "instant",
                    });
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {colours ? (
        <ColourChapter
          brand={colourBrand}
          onBrand={setColourBrand}
          {...platformProps}
        />
      ) : typography ? (
        <TypographyChapter {...platformProps} />
      ) : tokens && hasOverview ? (
        <TokensGuide {...platformProps} />
      ) : exploring ? (
        <TokenExplorer focused={focused} config={config} {...platformProps} />
      ) : current === "Components" ? (
        <div className="cg-list">
          {components.map((k) => (
            <a href={"#" + k} key={k}>
              <span>
                <strong>{labels(k)}</strong>
                <small>{directory[k].lead}</small>
              </span>
              <ChevronRight size={16} />
            </a>
          ))}
        </div>
      ) : (
        !intro && (
          <div className="cg-data">
            {directory[current] && (
              <Playground topic={current} config={config} />
            )}
            <TokenResults
              topic={current}
              focused={focused}
              prefixes={foundations[current]?.[1]}
              {...platformProps}
            />
          </div>
        )
      )}
      {!exploring && (
        <footer>
          <span>Cosmos by MakeMyTrip</span>
          {next && (
            <a href={"#" + next}>
              <span>
                <small>Next</small>
                {title(next)}
              </span>
              <ChevronRight size={20} />
            </a>
          )}
        </footer>
      )}
    </main>
  );
  const theme = (
    <div className="cg-mode" role="group" aria-label="Appearance">
      {[Monitor, Sun, Moon].map((Icon, i) => {
        const name = ["system", "light", "dark"][i];
        return (
          <button
            key={name}
            title={labels(name) + " theme"}
            aria-pressed={(mode ?? initialMode) === name}
            onClick={() => {
              setMode(name);
              try {
                localStorage.setItem("cosmos-guide-mode", name);
              } catch {
                // Keep the in-memory choice across chapter changes.
              }
            }}
          >
            <Icon size={16} />
          </button>
        );
      })}
    </div>
  );
  return (
    <div
      className="cg-surface"
      data-mode={mode ?? initialMode}
      onKeyDownCapture={(event) => {
        if (!event.currentTarget.dataset.input)
          event.currentTarget.dataset.input = "keyboard";
      }}
      onPointerDownCapture={(event) => {
        delete event.currentTarget.dataset.input;
      }}
    >
      <div
        className="cg-frame"
        data-cover={cover}
        data-explorer={exploring || undefined}
      >
        {/* Let :target select the requested introduction before hydration.
            Keep fragment targets ahead of the first keyboard stop. */}
        {previewChapters.map((topic) => (
          <span key={topic} className="cg-fragment" id={topic} hidden />
        ))}
        <button
          className="cg-skip"
          hidden={menu}
          onClick={() => {
            window.scrollTo({ top: 0, behavior: "instant" });
            focusHeading(main.current);
          }}
        >
          Skip to content
        </button>
        <header>
          <a href="#Introduction" onClick={() => open(false)}>
            <SymbolMark />
            Cosmos
          </a>
          <div className="cg-tools">
            {cover && (
              <div className="cg-topics">
                {["Colours", "Typography", "Tokens", "Components"].map((k) => (
                  <a
                    key={k}
                    href={"#" + k}
                    aria-current={
                      k === current || (exploring && k === "Tokens")
                        ? "page"
                        : undefined
                    }
                  >
                    {k}
                  </a>
                ))}
              </div>
            )}
            <button
              className="cg-search"
              aria-labelledby="guide-search-label guide-search-shortcut"
              onClick={show}
            >
              <Search size={16} />
              <span id="guide-search-label">Search Cosmos</span>
              <kbd id="guide-search-shortcut">⌘ K</kbd>
            </button>
            {theme}
            <button
              className="cg-menu"
              ref={menuTrigger}
              title="Browse documentation"
              aria-controls="cg-navigation"
              aria-label={menu ? "Close navigation" : "Browse documentation"}
              aria-expanded={menu}
              onClick={() => (menu ? dismissMenu() : open(true))}
            >
              {menu ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </header>
        <div className="cg-shell">
          {(cover || menu) && (
            <div
              className="cg-scrim"
              hidden={!menu}
              aria-hidden="true"
              onClick={dismissMenu}
            />
          )}
          <aside
            id="cg-navigation"
            ref={navigation}
            inert={cover && !menu}
            className={menu ? "visible-menu" : ""}
          >
            <nav aria-label="Documentation">
              {groups.map((g) => (
                <section key={g.title}>
                  <h2>{g.title}</h2>
                  {g.keys.map((k) => (
                    <a
                      key={k}
                      onClick={() => {
                        open(false);
                        if (menu && k === hash)
                          menuTrigger.current?.focus({ preventScroll: true });
                      }}
                      href={"#" + k}
                      aria-current={current === k ? "page" : undefined}
                    >
                      {g.title === "Brands" && (
                        <span className="cg-brand">
                          {k === "MakeMyTrip" ? "m" : k === "myBiz" ? "b" : "g"}
                        </span>
                      )}
                      {k === "Tokens" && hasOverview
                        ? "Tokens overview"
                        : title(k)}
                    </a>
                  ))}
                </section>
              ))}
            </nav>
            {theme}
          </aside>
          {intro ? (
            article
          ) : (
            <Suspense
              key={articleKey}
              fallback={
                <main ref={attachPreview} aria-busy="true" inert={menu}>
                  {colours || typography || tokens ? (
                    <ChapterIntro
                      topic={
                        tokens ? "Tokens" : colours ? "Colours" : "Typography"
                      }
                    />
                  ) : (
                    <div className="cg-title">
                      <h1>{focused || title(current)}</h1>
                      <p>{lead}</p>
                    </div>
                  )}
                  <p className="cg-loading" role="status">
                    Loading {title(current)}…
                  </p>
                </main>
              }
            >
              {article}
            </Suspense>
          )}
        </div>
      </div>
      <dialog
        ref={dialog}
        onClose={() => {
          pendingSearch.current = null;
          search("");
        }}
        aria-label="Search documentation"
      >
        <div className="cg-row">
          <Search size={18} />
          <input
            type="search"
            ref={field}
            value={query}
            placeholder="Find a page, token or colour value"
            aria-label="Search documentation"
            onChange={(e) => {
              pendingSearch.current = null;
              search(e.target.value);
            }}
            onKeyDown={(e) => {
              if (
                e.key !== "Enter" ||
                e.nativeEvent.isComposing ||
                e.nativeEvent.keyCode === 229
              )
                return;
              e.preventDefault();
              if (firstHit.current) firstHit.current.click();
              else if (catalog === undefined) pendingSearch.current = query;
            }}
          />
          <button title="Close search" onClick={() => dialog.current?.close()}>
            <X size={18} />
          </button>
        </div>
        <div className="cg-hits">
          {hits.map(([k, name], i) => (
            <a
              key={k}
              ref={i === 0 ? firstHit : null}
              href={"#" + k}
              onClick={() => dialog.current?.close()}
            >
              {name}
              <ChevronRight size={15} />
            </a>
          ))}
          {query.trim() && catalog === undefined ? (
            <p role="status">Searching tokens…</p>
          ) : catalog === null ? (
            <p role="status">
              Token search is unavailable. Reopen search to retry.
            </p>
          ) : (
            !hits.length && <p role="status">No matching pages or tokens.</p>
          )}
        </div>
      </dialog>
    </div>
  );
}
