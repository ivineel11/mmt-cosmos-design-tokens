"use client";
import { CommandDialog } from "@/components/ui/command";
import {
  NavigationMenu,
  NavigationMenuLink,
} from "@/components/ui/navigation-menu";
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
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import type { BrandData, FlatToken, Platform } from "@/lib/types";
import coverData from "@/data/cosmos/cover.json";
import { directory, type ComponentName } from "./directory";
import { matches } from "./matchToken";
import { Cover, FoundationHero, introductions, tokenHeading } from "./Cover";
import { Intro } from "./Introduction";
import { SymbolMark } from "./Specimens";

const ColourChapter = lazy(() => import("./ColourChapter"));
const TypographyChapter = lazy(() => import("./TypographyGuide"));
const TokensGuide = lazy(() => import("./TokensGuide"));
const TokenExplorer = lazy(() => import("./TokenExplorer"));
const ComponentIndex = lazy(() => import("./ComponentIndex"));
const TokenResults = lazy(() => import("./TokenResults"));
const Playground = lazy(() =>
  import("./Playground").then(({ Playground }) => ({ default: Playground })),
);

const components = (Object.keys(directory) as ComponentName[]).sort((a, b) =>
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
  window.addEventListener("cosmos:filter", notify);
  return () => {
    window.removeEventListener("hashchange", notify);
    window.removeEventListener("cosmos:filter", notify);
  };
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
  tokensOverview = false,
}: {
  lab?: boolean;
  Hero?: typeof Cover;
  startPage?: "Introduction" | "Typography" | "Tokens";
  typographyCover?: ReactNode;
  tokensCover?: ReactNode;
  tokensOverview?: boolean;
}) {
  const hasTokensHero = tokensOverview || !!tokensCover;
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
  const articleKey = exploring ? explorer : slug === "Components" ? slug : hash;
  const [indexLink, setIndexLink] = useState("#Components");
  const [mode, setMode] = useState<string>();
  const [menu, open] = useState(false);
  const [query, search] = useState("");
  const [catalog, setCatalog] = useState<FlatToken[] | null>();
  const [searchOpen, setSearchOpen] = useState(false);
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
      ) {
        const previous = previousHash.current.split("?")[0];
        const target =
          articleKey === "Components" && Object.hasOwn(directory, previous)
            ? article.querySelector<HTMLAnchorElement>(
                `.cg-list a[href="#${previous}"]`,
              )
            : null;
        if (target) {
          target.focus({ preventScroll: true });
          requestAnimationFrame(() =>
            target.scrollIntoView({ block: "nearest", behavior: "instant" }),
          );
        } else focusHeading(article);
      }
      previousHash.current = articleKey;
    },
    [articleKey, fragment],
  );
  const menuTrigger = useRef<HTMLButtonElement>(null);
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
  const componentPage = current === "Components" || !!directory[current];
  const cover =
    intro || colours || typography || tokens || exploring || componentPage;
  const lead =
    directory[current]?.lead ??
    foundations[current]?.[0] ??
    (brand
      ? "See how " + brand + " maps shared brand roles to its own palette."
      : current === "Components"
        ? "Choose a component to try its variants, see when to use it and inspect its tokens."
        : "Inspect a token to see its role, references and platform values.");
  const dismissMenu = useCallback(() => {
    open(false);
    menuTrigger.current?.focus({ preventScroll: true });
  }, [open]);
  const show = useCallback(() => {
    if (menuTrigger.current?.getAttribute("aria-expanded") === "true")
      dismissMenu();
    setSearchOpen(true);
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
      setSearchOpen(false);
      search("");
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

  const pageTitle = intro
    ? "Cosmos · MakeMyTrip"
    : (focused || title(current)) + " · Cosmos";
  useEffect(() => {
    if (!ready) return;
    // Next can restore its route metadata after a lazy chapter has mounted.
    // The hash router owns the title only while the guide is on screen.
    function syncTitle() {
      if (document.title !== pageTitle) document.title = pageTitle;
    }
    syncTitle();
    const observer = new MutationObserver(syncTitle);
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return () => observer.disconnect();
  }, [pageTitle, ready]);

  useLayoutEffect(() => {
    if (cover && !menu) return;
    const link =
      navigation.current?.querySelector<HTMLElement>("a[aria-current]");
    if (menu) link?.focus({ preventScroll: true });
    if (link && link.offsetHeight) {
      // When the drawer needs to scroll, start at the current group heading.
      // Long groups can still scroll further to reveal the focused link.
      const drawer = cover && link.closest("nav");
      if (drawer) {
        const item = link.getBoundingClientRect();
        const bounds = drawer.getBoundingClientRect();
        if (item.top < bounds.top || item.bottom > bounds.bottom)
          link
            .closest("section")
            ?.querySelector("h2")
            ?.scrollIntoView({ block: "start", behavior: "instant" });
      }
      link.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
    if (cover || !menu) return;
    // Switching to the permanent sidebar must re-enable the article.
    const narrow = matchMedia("(max-width: 48rem)");
    const resize = () => {
      if (!narrow.matches) open(false);
    };
    narrow.addEventListener("change", resize);
    return () => narrow.removeEventListener("change", resize);
  }, [current, menu, cover]);

  const term = query.trim().toLowerCase();
  const hits = pages
    .filter((k) => title(k).toLowerCase().includes(term))
    .map((k) => [k, title(k)]);
  if (term && catalog && hits.length < 18) {
    // Prefer token names to incidental mentions in descriptions or aliases.
    const byName: string[] = [];
    const related: string[] = [];
    const remaining = 18 - hits.length;
    for (const t of catalog) {
      if (byName.length >= remaining) break;
      const path = t.path.toLowerCase();
      if (path.startsWith(term)) byName.push(t.path);
      else if (path.includes(term)) related.push(t.path);
    }
    for (const path of [...byName, ...related].slice(0, remaining))
      hits.push(["token/" + path, path]);
    for (const t of catalog) {
      if (hits.length >= 18) break;
      if (!t.path.toLowerCase().includes(term) && matches(t, term))
        hits.push(["token/" + t.path, t.path]);
    }
  }

  // The loading state and resolved chapter share the same typography.
  const titleClass =
    "cg-title border-b border-b-site-border px-12 pt-10 pb-8 site-mobile:p-site-xl";
  const heading = (
    <>
      <h1 className="text-[clamp(2.5rem,4vw,4rem)] leading-[1.08] font-bold site-mobile:text-[2.25rem] site-small:text-[2rem]">
        {focused || title(current)}
      </h1>
      <p className="mt-4.5 max-w-[42ch] text-site-2xl leading-[1.36] text-site-secondary site-mobile:text-site-xl">
        {lead}
      </p>
    </>
  );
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
      {(!cover || componentPage) && (
        <div className={titleClass}>
          {directory[current] && (
            <a
              className="cg-back mb-site-xs inline-flex min-h-11 items-center gap-site-2xs text-site-secondary"
              href={indexLink}
            >
              <ChevronLeft size={16} aria-hidden /> All components
            </a>
          )}
          {heading}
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
        <ComponentIndex
          components={components}
          config={config}
          onVisit={setIndexLink}
        />
      ) : (
        !intro && (
          <div className="cg-data @container border-b border-b-site-border px-12 py-8 site-mobile:p-site-xl">
            {directory[current] ? (
              <Playground topic={current} config={config} {...platformProps} />
            ) : (
              <TokenResults
                topic={current}
                focused={focused}
                prefixes={foundations[current]?.[1]}
                {...platformProps}
              />
            )}
          </div>
        )
      )}
      {!exploring && (
        <footer className="flex items-center justify-between px-12 py-9 text-site-secondary site-mobile:gap-site-md site-mobile:px-site-xl site-mobile:py-8">
          <span>Cosmos by MakeMyTrip</span>
          {next && (
            <a
              className="flex items-center gap-[0.6rem] text-right text-site-lg font-medium text-site-primary hover:underline"
              href={"#" + next}
            >
              <span>
                <small className="block text-site-md font-normal text-site-secondary">
                  Next
                </small>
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
    <div
      className="cg-mode site-segments flex w-24.5 items-center border border-site-fine text-site-secondary"
      role="group"
      aria-label="Appearance"
    >
      {[Monitor, Sun, Moon].map((Icon, i) => {
        const name = ["system", "light", "dark"][i];
        return (
          <button
            key={name}
            className="flex size-8 items-center justify-center aria-pressed:bg-site-surface aria-pressed:text-site-primary aria-pressed:shadow-site-key"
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
      className="cg-surface min-h-dvh bg-site-canvas text-site-primary"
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
        className="cg-frame mx-auto min-h-dvh max-w-(--cg-width)"
        data-cover={cover}
        data-components={componentPage ? current : undefined}
        data-explorer={exploring || undefined}
      >
        {/* Let :target select the requested introduction before hydration.
            Keep fragment targets ahead of the first keyboard stop. */}
        {previewChapters.map((topic) => (
          <span key={topic} className="cg-fragment" id={topic} hidden />
        ))}
        <button
          className="cg-skip fixed top-site-xs left-site-xs z-6 py-site-sm px-site-md bg-site-canvas text-site-primary rounded-site-md"
          hidden={menu}
          onClick={() => {
            window.scrollTo({ top: 0, behavior: "instant" });
            focusHeading(main.current);
          }}
        >
          Skip to content
        </button>
        <header className="sticky top-0 z-3 grid h-site-header grid-cols-[var(--cg-sidebar)_minmax(0,1fr)] border-b border-b-site-border bg-site-canvas site-mobile:grid-cols-[minmax(0,1fr)_auto]">
          <a
            className="flex items-center gap-[0.35rem] border-x border-site-border px-site-md font-site text-[1.0625rem] leading-6 font-bold tracking-normal whitespace-nowrap site-mobile:text-site-lg site-small:px-[0.6rem] site-small:text-site-base [&_svg]:mr-site-2xs [&_svg]:text-site-accent"
            href="#Introduction"
            onClick={() => open(false)}
          >
            <SymbolMark />
            Cosmos
          </a>
          <div className="cg-tools flex items-center justify-between border-r border-r-site-border px-site-md site-mobile:gap-site-sm site-mobile:px-3.5 site-small:gap-site-2xs site-small:px-site-xs">
            {cover && (
              <NavigationMenu
                className="cg-topics flex gap-[clamp(1.25rem,2.3vw,3rem)] mr-site-xl text-site-lg font-medium"
                aria-label="Guides"
              >
                {["Colours", "Typography", "Tokens", "Components"].map((k) => (
                  <NavigationMenuLink
                    key={k}
                    className="flex min-h-11 items-center hover:text-site-accent aria-[current=page]:text-site-accent"
                    href={"#" + k}
                    aria-current={
                      k === current ||
                      (exploring && k === "Tokens") ||
                      (componentPage && k === "Components")
                        ? "page"
                        : undefined
                    }
                  >
                    {k}
                  </NavigationMenuLink>
                ))}
              </NavigationMenu>
            )}
            <button
              className="cg-search flex h-9 w-55 items-center gap-site-xs rounded-site-field border border-site-control-border bg-site-control px-site-xs text-site-secondary shadow-site-field hover:border-site-control-hover focus-visible:shadow-site-focus site-mobile:grid site-mobile:size-8 site-mobile:place-items-center site-mobile:justify-center site-mobile:rounded-[50%] site-mobile:p-0"
              aria-labelledby="guide-search-label guide-search-shortcut"
              onClick={show}
            >
              <Search size={16} />
              <span
                className="mr-auto site-mobile:hidden"
                id="guide-search-label"
              >
                Search Cosmos
              </span>
              <kbd
                className="site-mobile:hidden shadow-site-key font-site text-site-xs font-normal leading-4 bg-site-surface rounded-site-sm py-[0.07rem] px-[0.3rem]"
                id="guide-search-shortcut"
              >
                ⌘ K
              </kbd>
            </button>
            {theme}
            <button
              className="cg-menu hidden items-center justify-center site-mobile:grid site-mobile:size-8 site-mobile:place-items-center site-mobile:rounded-[50%]"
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
        <div className="cg-shell grid min-h-[calc(100dvh-var(--cg-header))] grid-cols-[var(--cg-sidebar)_minmax(0,1fr)] site-mobile:block">
          {(cover || menu) && (
            <div
              className="cg-scrim fixed inset-x-0 top-site-header bottom-0 z-2 bg-site-primary/24"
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
            {theme}
            <NavigationMenu aria-label="Documentation" orientation="vertical">
              {groups.map((g) => (
                <section
                  key={g.title}
                  className="not-first:mt-site-md not-first:border-t not-first:border-t-site-border not-first:pt-site-md"
                >
                  <h2 className="min-h-10 rounded-site-md px-site-sm py-2.5 text-site-sm font-semibold text-site-secondary">
                    {g.title}
                  </h2>
                  {g.keys.map((k) => (
                    <NavigationMenuLink
                      key={k}
                      className="mt-0.5 flex min-h-10 items-center gap-3.5 rounded-site-md px-site-sm py-2.5 text-site-primary hover:bg-site-picked"
                      onClick={() => {
                        open(false);
                        if (menu && k === hash)
                          menuTrigger.current?.focus({ preventScroll: true });
                      }}
                      href={"#" + k}
                      aria-current={current === k ? "page" : undefined}
                    >
                      {g.title === "Brands" && (
                        <span className="cg-brand grid place-items-center size-4 font-site text-[0.76rem] font-semibold leading-none bg-site-primary text-site-surface rounded-[50%]">
                          {k === "MakeMyTrip" ? "m" : k === "myBiz" ? "b" : "g"}
                        </span>
                      )}
                      {k === "Tokens" && hasOverview
                        ? "Tokens overview"
                        : title(k)}
                    </NavigationMenuLink>
                  ))}
                </section>
              ))}
            </NavigationMenu>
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
                    <div className={titleClass}>{heading}</div>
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
      <CommandDialog
        open={searchOpen}
        onOpenChange={(next) => {
          setSearchOpen(next);
          if (!next) search("");
        }}
        title="Search documentation"
        placeholder="Find a page, token or colour value"
        query={query}
        onQueryChange={search}
        results={hits.map(([key, label]) => ({
          href: "#" + key,
          label,
          token: key.startsWith("token/"),
        }))}
        loading={!!query.trim() && catalog === undefined}
        error={
          catalog === null
            ? "Token search is unavailable. Reopen search to retry."
            : undefined
        }
      />
    </div>
  );
}
