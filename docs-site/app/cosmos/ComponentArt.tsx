import Image from "next/image";
import type { CSSProperties, PointerEvent } from "react";
import type { ComponentName } from "./directory";

// Keep each backdrop with its component when the grid is filtered.
const backdrops = {
  badge: "blue",
  button: "violet",
  checkbox: "rose",
  chip: "teal",
  "chip-vertical": "teal",
  input: "rose",
  list: "teal",
  menu: "violet",
  "phone-input": "blue",
  radio: "violet",
  "segmented-control": "blue",
  slider: "teal",
  snackbar: "rose",
  switch: "blue",
  tab: "rose",
  tooltip: "violet",
} satisfies Record<ComponentName, "blue" | "violet" | "rose" | "teal">;

function tilt({
  currentTarget: art,
  pointerType,
  clientX,
  clientY,
}: PointerEvent<HTMLSpanElement>) {
  if (pointerType !== "mouse") return;
  // Measure the stationary card so the tilt never feeds back into the pointer position.
  const { left, top, width, height } = art.getBoundingClientRect();
  art.style.setProperty("--ci-x", String(((clientX - left) / width) * 2 - 1));
  art.style.setProperty("--ci-y", String(((clientY - top) / height) * 2 - 1));
  if (!art.hasAttribute("data-tilt")) art.setAttribute("data-tilt", "");
}

function settle(event: PointerEvent<HTMLSpanElement>) {
  event.currentTarget.removeAttribute("data-tilt");
}

export function ComponentArt({ name }: { name: ComponentName }) {
  const src = `/cosmos/components/${name}.webp`;
  return (
    <span
      className="ci-art"
      data-backdrop={backdrops[name]}
      style={{ "--ci-image": `url(${src})` } as CSSProperties}
      aria-hidden="true"
      onPointerMove={tilt}
      onPointerLeave={settle}
      onPointerCancel={settle}
    >
      <span className="ci-light" />
      <span className="ci-glass">
        <Image src={src} width={640} height={360} alt="" draggable={false} />
        <span className="ci-reflection" />
      </span>
    </span>
  );
}
