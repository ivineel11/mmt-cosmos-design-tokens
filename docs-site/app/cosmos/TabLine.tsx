import { useLayoutEffect, useRef } from "react";

// Read the real labels after the selected weight changes. A single line
// can reverse in flight without moving the tabs or measuring every frame.
export function TabLine({ value }: { value: string | number }) {
  const marker = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const line = marker.current!;
    const rail = line.closest<HTMLElement>(".cg-topics") ?? line.parentElement!;
    const selected = rail.querySelector<HTMLElement>(
      '[aria-current="page"], [aria-selected="true"], [aria-pressed="true"]',
    );
    if (!selected) {
      line.removeAttribute("style");
      return;
    }
    let lastPosition = "";
    const place = (travel: boolean) => {
      const box = selected.getBoundingClientRect();
      if (!box.width) return;
      const parent = rail.getBoundingClientRect();
      const x = box.left - parent.left;
      const y = box.bottom - parent.top - line.offsetHeight;
      const transform = `translateX(${x}px) scaleX(${box.width})`;
      const position = transform + y;
      if (position === lastPosition) return;
      lastPosition = position;
      // Initial placement and wrapping should never sweep through other rows.
      line.toggleAttribute(
        "data-travel",
        travel && Math.abs(parseFloat(line.style.top) - y) < 2,
      );
      line.style.top = y + "px";
      line.style.transform = transform;
    };
    place(true);
    const observer = new ResizeObserver(() => place(false));
    observer.observe(rail);
    for (const item of rail.querySelectorAll("a,button"))
      observer.observe(item);
    return () => observer.disconnect();
  }, [value]);
  return <i ref={marker} className="cg-tab-line" aria-hidden />;
}
