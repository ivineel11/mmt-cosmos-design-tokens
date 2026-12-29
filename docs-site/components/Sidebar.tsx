"use client";

import { NavigationMenu, NavigationMenuLink } from "./ui/navigation-menu";
import { SearchField } from "./ui/input";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { ALL_SECTION_IDS, NAV, type NavItem } from "@/lib/nav";

type SidebarProps = {
  open: boolean;
  onToggle: () => void;
  query: string;
  onQueryChange: (value: string) => void;
  populated: Set<string>;
  matchCount: number;
};

/** Highlights the section currently closest to the top of the viewport. */
function useActiveSection(populated: Set<string>) {
  const [active, setActive] = useState<string>(ALL_SECTION_IDS[0]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-8% 0px -80% 0px", threshold: 0 },
    );

    // Filtering removes sections, so observe their replacements after clearing it.
    for (const id of populated) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [populated]);

  return active;
}

function NavLink({
  item,
  active,
  muted,
  nested,
}: {
  item: NavItem;
  active: boolean;
  muted: boolean;
  nested: boolean;
}) {
  return (
    <NavigationMenuLink
      href={`#${item.id}`}
      aria-current={active ? "location" : undefined}
      className="docs-section-link"
      data-muted={muted || undefined}
      data-nested={nested || undefined}
    >
      {item.label}
    </NavigationMenuLink>
  );
}

function PanelIcon({ open }: { open: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <rect
        x="3"
        y="4"
        width="18"
        height="16"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d={open ? "M9 4v16" : "M9 4v16M6 8h2M6 12h2"}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Sidebar({
  open,
  onToggle,
  query,
  onQueryChange,
  populated,
  matchCount,
}: SidebarProps) {
  const active = useActiveSection(populated);
  const collapse = useRef<HTMLButtonElement>(null);
  const expand = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const [keyboard, setKeyboard] = useState(false);

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    restoreFocus.current = true;
    setKeyboard(event.detail === 0);
    onToggle();
  }

  useLayoutEffect(() => {
    if (!restoreFocus.current) return;
    restoreFocus.current = false;
    (open ? collapse : expand).current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <>
      {/* Spacer owns width for main recenter; rail moves on transform/opacity. */}
      <div
        className="sticky top-0 z-20 hidden h-screen shrink-0 overflow-hidden lg:block"
        data-open={open ? "true" : "false"}
        style={{
          width: open ? "var(--sidebar-width)" : 0,
          transition: keyboard ? "none" : open
            ? `width var(--duration-xl) var(--easing-sheet)`
            : `width var(--duration-lg) var(--easing-standard)`,
        }}
      >
        <aside
          aria-hidden={!open}
          inert={!open}
          className="flex h-full flex-col overflow-y-auto border-r"
          style={{
            width: "var(--sidebar-width)",
            borderColor: open ? "var(--cg-line)" : "transparent",
            opacity: open ? 1 : 0,
            transform: open ? "translateX(0)" : "translateX(-100%)",
            transition: keyboard ? "none" : open
              ? `opacity var(--duration-sm) var(--easing-standard) 40ms, transform var(--duration-xl) var(--easing-sheet), border-color var(--duration-sm) var(--easing-state)`
              : `opacity var(--duration-sm) var(--easing-standard), transform var(--duration-lg) var(--easing-standard), border-color var(--duration-sm) var(--easing-state)`,
            pointerEvents: open ? "auto" : "none",
          }}
        >
          <div className="px-5 py-6">
            <div className="flex items-start justify-between gap-3">
              <a href="#top" className="block min-w-0">
                <div className="text-base font-black tracking-tight">Cosmos</div>
                <div className="mt-0.5 text-[11px] font-bold tracking-[0.14em] uppercase text-site-tertiary">
                  Design Tokens
                </div>
              </a>
              <button
                type="button"
                ref={collapse}
                onClick={toggle}
                aria-label="Collapse sidebar"
                aria-expanded={open}
                className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-site-secondary transition-colors hover:bg-site-surface hover:text-site-primary"
              >
                <PanelIcon open />
              </button>
            </div>

            <div className="relative mt-5">
              <SearchField
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Search tokens…"
                aria-label="Search tokens"
                tabIndex={open ? 0 : -1}
                className="w-full text-sm"
              />
            </div>
            {query.trim() !== "" && (
              <p className="mt-2 text-xs text-site-tertiary">
                {matchCount} section{matchCount === 1 ? "" : "s"} with matches
              </p>
            )}

            <NavigationMenu orientation="vertical" className="mt-6 [&_[data-slot=navigation-menu-list]]:space-y-6" aria-label="Token sections" inert={!open ? true : undefined}>
              {NAV.map((group) => {
                if (group.items) {
                  return (
                    <div key={group.label}>
                      <div className="px-2.5 pb-3 text-xs font-bold tracking-wide uppercase text-site-tertiary">
                        {group.label}
                      </div>
                      <div>
                        {group.items.map((item) => (
                          <NavLink
                            key={item.id}
                            item={item}
                            active={active === item.id}
                            muted={!populated.has(item.id)}
                            nested
                          />
                        ))}
                      </div>
                    </div>
                  );
                }
                const item = { id: group.id as string, label: group.label };
                return (
                  <NavLink
                    key={item.id}
                    item={item}
                    active={active === item.id}
                    muted={!populated.has(item.id)}
                    nested={false}
                  />
                );
              })}
            </NavigationMenu>
          </div>
        </aside>
      </div>

      {/* Re-entry control — sits at the edge so the page can reopen the rail. */}
      <button
        type="button"
        ref={expand}
        inert={open}
        onClick={toggle}
        aria-label="Expand sidebar"
        aria-expanded={open}
        className="fixed top-6 left-4 z-30 hidden h-9 w-9 items-center justify-center rounded-lg border border-site-border bg-site-canvas text-site-primary shadow-sm transition-colors hover:bg-site-surface lg:flex"
        style={{
          opacity: open ? 0 : 1,
          transform: open ? "translateX(-8px) scale(0.96)" : "translateX(0) scale(1)",
          pointerEvents: open ? "none" : "auto",
          transition: keyboard ? "none" : open
            ? `opacity var(--duration-xs) var(--easing-standard), transform var(--duration-xs) var(--easing-standard), background-color var(--duration-xs) var(--easing-state)`
            : `opacity var(--duration-sm) var(--easing-standard) 80ms, transform var(--duration-md) var(--easing-standard) 40ms, background-color var(--duration-xs) var(--easing-state)`,
        }}
      >
        <PanelIcon open={false} />
      </button>
    </>
  );
}
