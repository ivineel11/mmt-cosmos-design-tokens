export type Placement = "bottom-start" | "bottom-end" | "right-start";

// Measure the layout box, not the entrance animation's scaled bounding rect.
function place(panel: HTMLElement, anchor: HTMLElement, placement: Placement) {
  const a = anchor.getBoundingClientRect();
  const { clientWidth: vw, clientHeight: vh } = document.documentElement;
  const style = getComputedStyle(panel);
  const gap = parseFloat(style.getPropertyValue("--menu-offset"));
  const margin = parseFloat(style.getPropertyValue("--space-xs"));
  const rtl = style.direction === "rtl";
  const width = panel.offsetWidth;
  const height = panel.scrollHeight + panel.offsetHeight - panel.clientHeight;
  const inset = parseFloat(style.paddingTop) + parseFloat(style.borderTopWidth);
  let verticalAnchor: DOMRect | null = a;
  let originRight: boolean;
  let left: number;

  if (placement === "right-start") {
    const right = vw - margin - a.right;
    const leftRoom = a.left - margin;
    const openRight = rtl
      ? leftRoom < width + gap && right > leftRoom
      : right >= width + gap || right > leftRoom;
    originRight = !openRight;
    left = openRight ? a.right + gap : a.left - gap - width;
    verticalAnchor = null;

    // Never open a command underneath a hovered chevron if it can be avoided.
    // Clear the whole menu first. On short screens keep the opening row visible.
    if (Math.max(right, leftRoom) < width) {
      const room = (box: DOMRect) => Math.max(vh - box.bottom, box.top) - margin - gap;
      const parent = anchor.closest("[data-cosmos-menu]")?.getBoundingClientRect();
      const first = panel.querySelector<HTMLElement>('[role^="menuitem"]');
      if (parent && room(parent) >= height) verticalAnchor = parent;
      else if (room(a) >= (first?.offsetHeight ?? 0) + 2 * inset) verticalAnchor = a;
    }
  } else {
    originRight = (placement === "bottom-end") !== rtl;
    left = originRight ? a.right - width : a.left;
  }

  let top: number;
  let down = true;
  if (verticalAnchor) {
    const below = vh - margin - verticalAnchor.bottom - gap;
    const above = verticalAnchor.top - margin - gap;
    down = below >= height || below >= above;
    panel.style.maxHeight = Math.max(0, down ? below : above) + "px";
    top = down ? verticalAnchor.bottom + gap : verticalAnchor.top - gap - panel.offsetHeight;
  } else {
    panel.style.maxHeight = "";
    top = a.top - inset;
  }
  const origin = `${down ? "top" : "bottom"} ${originRight ? "right" : "left"}`;
  panel.style.left = Math.max(margin, Math.min(left, vw - margin - width)) + "px";
  panel.style.top = Math.max(margin, Math.min(top, vh - margin - panel.offsetHeight)) + "px";
  panel.style.setProperty("--_origin", origin);
}

/** Follow the trigger and its brand across the body portal. A scroll inside a
 * panel must still work, including on phones and when a submenu is open. */
export function followAnchor(panel: HTMLElement, anchor: HTMLElement, placement: Placement, touch: boolean, dismiss: () => void) {
  const update = () => place(panel, anchor, placement);
  const syncContext = () => {
    const brand = anchor.closest<HTMLElement>("[data-brand]")?.dataset.brand;
    if (brand) panel.dataset.brand = brand;
    else delete panel.dataset.brand;
    panel.dir = getComputedStyle(anchor).direction;
    update();
  };
  syncContext();
  const context = new MutationObserver(syncContext);
  // The two panels are siblings under body. A scroll in the trigger's
  // container moves the parent panel without scrolling or resizing its row.
  const parentPanel = anchor.closest("[data-cosmos-menu]");
  for (let el: HTMLElement | null = anchor; el; el = el.parentElement) {
    const attributeFilter = ["data-brand", "dir"];
    if (el === parentPanel) attributeFilter.push("style");
    context.observe(el, { attributeFilter });
  }
  parentPanel?.addEventListener("transitionend", update);
  const size = new ResizeObserver(update);
  size.observe(anchor);
  size.observe(panel);
  const visibility = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) dismiss();
  });
  visibility.observe(anchor);
  const scroll = (event: Event) => {
    if (event.target instanceof Element && !event.target.contains(anchor)) return;
    if (touch) dismiss();
    else update();
  };
  window.addEventListener("scroll", scroll, true);
  window.addEventListener("resize", update);
  document.fonts.addEventListener("loadingdone", update);
  return () => {
    context.disconnect();
    parentPanel?.removeEventListener("transitionend", update);
    size.disconnect();
    visibility.disconnect();
    window.removeEventListener("scroll", scroll, true);
    window.removeEventListener("resize", update);
    document.fonts.removeEventListener("loadingdone", update);
  };
}
