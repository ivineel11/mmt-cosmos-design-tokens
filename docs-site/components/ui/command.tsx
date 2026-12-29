"use client";

// Adapted from shadcn/ui New York Command and Dialog. See shadcn-LICENSE.md.
import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import {
  ArrowUpRight,
  ChevronRight,
  CornerDownLeft,
  FileText,
  Hash,
  Search,
  X,
} from "lucide-react";
import { useEffect, useRef } from "react";
import "./command.css";

export { Command };

type Result = { label: string; href: string; target?: "_top"; token?: boolean };

export function CommandDialog({
  open,
  onOpenChange,
  title,
  placeholder,
  query,
  onQueryChange,
  results,
  loading,
  error,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  placeholder: string;
  query: string;
  onQueryChange: (text: string) => void;
  results: Result[];
  loading?: boolean;
  error?: string;
}) {
  const groups = [
    { heading: "Pages", items: results.filter((item) => !item.token) },
    { heading: "Tokens", items: results.filter((item) => item.token) },
  ];
  const list = useRef<HTMLDivElement>(null);
  const pending = useRef<string | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const navigating = useRef(false);
  // Follow native links so browser history, target and modifier keys still work.
  function followSelection() {
    const links = list.current;
    (
      links?.querySelector<HTMLAnchorElement>('a[aria-selected="true"]') ??
      links?.querySelector("a")
    )?.click();
  }
  useEffect(() => {
    if (!open || !loading) {
      if (open && pending.current === query) followSelection();
      pending.current = null;
    }
  }, [loading, open, query]);

  // Inline overlays inherit the guide or concept's explicitly selected theme.
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Overlay
        data-slot="dialog-overlay"
        className="docs-search-overlay fixed inset-0 z-50"
      />
      <Dialog.Content
        data-slot="dialog-content"
        aria-describedby={undefined}
        className="docs-search-dialog fixed inset-x-0 top-[min(12dvh,8rem)] z-50 mx-auto w-[min(38rem,100%-2rem)] overflow-clip rounded-site-lg bg-site-control text-site-lg text-site-control-text shadow-site-menu [&_svg]:flex-none"
        onOpenAutoFocus={() => {
          opener.current = document.activeElement as HTMLElement;
          navigating.current = false;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (!navigating.current)
            opener.current?.focus({ preventScroll: true });
        }}
      >
        <Dialog.Title className="sr-only">{title}</Dialog.Title>
        <Command
          data-slot="command"
          label={title}
          shouldFilter={false}
          vimBindings={false}
          loop
        >
          <div
            data-slot="command-input-wrapper"
            className="flex items-center gap-site-xs py-3.5 pr-2.5 pl-3.5"
          >
            <div
              data-slot="search-field"
              className="flex min-w-0 flex-1 items-center gap-site-sm px-3.5"
            >
              <Search size={19} aria-hidden />
              <Command.Input
                data-slot="command-input"
                className="min-h-11 min-w-0 flex-1 text-site-control-text outline-none placeholder:text-site-control-muted placeholder:text-ellipsis"
                value={query}
                onValueChange={(text) => {
                  pending.current = null;
                  onQueryChange(text);
                }}
                placeholder={placeholder}
                spellCheck={false}
                autoCapitalize="none"
                enterKeyHint="go"
                onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  event.stopPropagation();
                  if (
                    event.nativeEvent.isComposing ||
                    event.nativeEvent.keyCode === 229
                  )
                    return;
                  event.preventDefault();
                  if (results.length) followSelection();
                  else if (loading) pending.current = query;
                }}
              />
            </div>
            <Dialog.Close
              className="grid size-11 cursor-pointer place-items-center rounded-site-field text-site-control-muted hover:bg-site-quiet hover:text-site-control-text"
              aria-label="Close search"
              onKeyDown={(event) => {
                // Let the close button handle Enter without selecting a result.
                if (event.key === "Enter") event.stopPropagation();
              }}
            >
              <X size={17} />
            </Dialog.Close>
          </div>
          <Command.List
            className="max-h-[min(55dvh,28rem)] pt-0 px-site-xs pb-site-xs overflow-y-auto overscroll-contain scroll-py-site-xs"
            data-slot="command-list"
            ref={list}
            label="Search results"
          >
            {groups.map(
              ({ heading, items }) =>
                items.length > 0 && (
                  <Command.Group key={heading} heading={heading}>
                    {items.map(({ label, href, target, token }) => (
                      <Command.Item
                        key={href}
                        value={href}
                        data-slot="command-item"
                        className="flex min-h-11 cursor-pointer items-center gap-site-sm rounded-site-field px-site-sm py-2.5 text-site-base wrap-anywhere"
                        asChild
                      >
                        <a
                          href={href}
                          tabIndex={-1}
                          target={target}
                          onClick={(event) => {
                            if (
                              event.metaKey ||
                              event.ctrlKey ||
                              event.shiftKey ||
                              event.altKey
                            )
                              return;
                            // The current URL won't trigger a new heading focus.
                            navigating.current =
                              event.currentTarget.href !== window.location.href;
                            onOpenChange(false);
                          }}
                        >
                          {token ? (
                            <Hash size={16} aria-hidden />
                          ) : (
                            <FileText size={16} aria-hidden />
                          )}
                          <span
                            className={
                              token ? "flex-1 font-site-mono text-site-md" : "flex-1"
                            }
                          >
                            {label}
                          </span>
                          <CornerDownLeft
                            size={16}
                            aria-hidden
                            className="docs-return"
                          />
                          {target ? (
                            <ArrowUpRight size={16} />
                          ) : (
                            <ChevronRight size={16} />
                          )}
                        </a>
                      </Command.Item>
                    ))}
                  </Command.Group>
                ),
            )}
            {loading || error || !results.length ? (
              <p
                className="m-0 max-w-none py-site-xl px-site-sm text-center text-site-base text-site-control-muted"
                role="status"
              >
                {loading
                  ? "Searching tokens…"
                  : (error ?? "No matches. Try another name or value.")}
              </p>
            ) : null}
          </Command.List>
        </Command>
      </Dialog.Content>
    </Dialog.Root>
  );
}
