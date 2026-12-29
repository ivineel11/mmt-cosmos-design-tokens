import { useLayoutEffect, useRef, type MouseEvent } from "react";

/** Keep keyboard readers at the first new row when the button moves or disappears. */
export function useShowMore(append: () => void) {
  const boundary = useRef<Element | null>(null);
  useLayoutEffect(() => {
    const row = boundary.current?.nextElementSibling;
    boundary.current = null;
    if (!row) return;
    const target = row instanceof HTMLButtonElement
      ? row
      : row.querySelector<HTMLElement>("summary, a, button");
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "nearest", behavior: "instant" });
  });
  return (event: MouseEvent<HTMLButtonElement>) => {
    if (event.detail === 0)
      boundary.current = event.currentTarget.previousElementSibling;
    append();
  };
}
