"use client";

import { PLATFORMS, type Platform } from "@/lib/types";

export function PlatformSwitcher({
  platform,
  onChange,
}: {
  platform: Platform;
  onChange: (next: Platform) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Copy format"
      className="site-segments inline-flex border border-site-border bg-site-surface p-0.5"
    >
      {PLATFORMS.map((option) => {
        const selected = option.id === platform;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            aria-pressed={selected}
            className="px-site-sm py-site-2xs text-xs font-bold text-site-tertiary transition-colors aria-pressed:bg-site-canvas aria-pressed:text-site-primary aria-pressed:shadow-site-field"
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
