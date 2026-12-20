// The drawing runtime measures viewport rectangles on the next frame. Give it
// flat geometry, then put its SVG/canvas and the real specimen on one plane.
// No runtime patches or frame-by-frame coordinate corrections are needed.
export function prepareProjection(
  sample: HTMLElement,
  previous: HTMLElement | null,
) {
  const plane = sample.querySelector<HTMLElement>(".reel-plane")!;
  const source = previous?.querySelector<HTMLElement>(".reel-plane");
  const surface = source ?? plane;
  const text = plane.firstElementChild!.hasAttribute("data-trace");

  // While the runtime measures both ends of a morph, keep the last pose
  // painted for that frame. Its parent is already inert and aria-hidden.
  const still = source?.cloneNode(true) as HTMLElement | undefined;
  if (still && source) {
    still.classList.add("reel-still");
    source.after(still);
    source.setAttribute("data-measuring", "");
  }
  plane.setAttribute("data-measuring", "");
  sample.setAttribute("data-drawing", "");

  function project() {
    observer.disconnect();
    still?.remove();
    source?.removeAttribute("data-measuring");
    plane.removeAttribute("data-measuring");
  }
  const observer = new MutationObserver((changes) => {
    for (const change of changes) {
      for (const node of change.addedNodes) {
        if (
          !(node instanceof HTMLElement) ||
          !node.matches(text ? ".t-tig" : ".t-gen")
        )
          continue;
        if (!text) surface.append(node);
        project();
        return;
      }
    }
  });
  // Text supports a local parent. UI and transform runs mount at body level.
  observer.observe(text ? plane : document.body, { childList: true });

  return {
    target: plane.firstElementChild as HTMLElement,
    from: source?.firstElementChild as HTMLElement | undefined,
    parent: plane,
    finish() {
      project();
      sample.removeAttribute("data-drawing");
    },
  };
}
