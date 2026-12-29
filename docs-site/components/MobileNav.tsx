"use client";

import { ChevronDown } from "lucide-react";
import { NAV } from "@/lib/nav";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { SearchField } from "./ui/input";

export function MobileNav({
  query,
  onQueryChange,
}: {
  query: string;
  onQueryChange: (value: string) => void;
}) {
  function link(item: { id: string; label: string }) {
    return (
      <DropdownMenuItem key={item.id} asChild>
        <a href={"#" + item.id}>{item.label}</a>
      </DropdownMenuItem>
    );
  }
  return (
    <div className="sticky top-0 z-20 flex gap-site-xs border-b border-site-border bg-site-canvas/88 px-site-md py-site-sm backdrop-blur lg:hidden">
      <SearchField
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Search tokens…"
        aria-label="Search tokens"
        className="flex-1"
      />
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Jump to section"
          className="flex h-11 items-center gap-2 px-3 text-sm font-semibold"
        >
          Jump to <ChevronDown size={16} aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {NAV.map((group) =>
            group.items ? (
              <DropdownMenuGroup key={group.label}>
                <DropdownMenuLabel className="px-3 pt-4 pb-2 text-xs font-bold text-site-secondary">
                  {group.label}
                </DropdownMenuLabel>
                {group.items.map(link)}
              </DropdownMenuGroup>
            ) : (
              link({ id: group.id!, label: group.label })
            ),
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
