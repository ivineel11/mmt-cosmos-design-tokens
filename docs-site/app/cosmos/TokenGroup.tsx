import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useShowMore } from "./useShowMore";
import type { FlatToken } from "@/lib/types";
import { usePresence } from "../../../storybook/src/components/presence";

export function useTokenToolbar(filter: string, active = 0) {
  const reference = useRef<HTMLDivElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  // Only reset the list if the toolbar has already pinned below the site header.
  useLayoutEffect(() => {
    if (window.scrollY === 0) return;
    const list = reference.current;
    const bar = toolbar.current;
    if (
      list &&
      bar &&
      list.getBoundingClientRect().top < bar.getBoundingClientRect().top
    ) {
      list.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [active, filter]);

  return { reference, toolbar };
}

export function TokenGroup({
  title,
  tokens,
  filter,
  strip,
  renderToken,
}: {
  title: string;
  tokens: FlatToken[];
  filter: string;
  strip?: boolean;
  renderToken: (token: FlatToken) => ReactNode;
}) {
  // Reset manual expansion on a new query without remounting matching rows.
  const [view, setView] = useState<{
    filter: string;
    open: boolean;
    limit: number;
  } | null>(null);
  if (view && view.filter !== filter) setView(null);
  const { open, limit } = view ?? { open: !!filter, limit: 35 };
  const showMore = useShowMore(() => setView({ filter, open, limit: limit + 50 }));
  const fold = useRef<HTMLDivElement>(null);
  const { mounted, exiting } = usePresence(open, () => fold.current);
  return (
    <div className="cg-token-subgroup">
      <h3>
        <button
          aria-expanded={open}
          onClick={() => setView({ filter, open: !open, limit })}
        >
          <span>{title}</span>
          {strip && (
            <span
              className="cg-token-strip flex w-28 min-w-0 h-4 rounded-site-sm overflow-hidden border border-site-fine"
              aria-hidden
            >
              {tokens.map((t) => (
                <i key={t.path} style={{ background: String(t.value) }} />
              ))}
            </span>
          )}
          <span className="cg-token-count text-site-secondary font-site-mono text-site-sm font-normal leading-[1.5] tabular-nums">
            {tokens.length}
          </span>
          <ChevronDown size={16} aria-hidden />
        </button>
      </h3>
      {mounted && (open || view) && (
        <div
          ref={fold}
          className="cg-fold"
          data-manual={!!view}
          inert={exiting}
        >
          <div className="cg-subgroup-rows ps-[clamp(0.5rem,2cqi,2rem)]">
            {tokens.slice(0, limit).map(renderToken)}
            {limit < tokens.length && (
              <button
                className="cg-role-more"
                onClick={showMore}
              >
                Show more ({tokens.length - limit} left)
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
