import { mount } from "./models";
import { useEffect, useRef, useState } from "react";
import type { SceneProps } from "./concepts";
import { Camera, Luggage, TicketsPlane, BookMarked } from "lucide-react";

const items = [
  [
    Luggage,
    "Luggage",
    "Shape",
    "Rounded corners soften large surfaces. Use the radius scale to keep related shapes consistent.",
    "/#radius",
  ],
  [
    Camera,
    "Camera",
    "Focus",
    "Use contrast to bring the most important action into focus.",
    "/#contrast",
  ],
  [
    TicketsPlane,
    "Boarding pass",
    "Hierarchy",
    "Use prominent type for the destination and smaller labels for supporting details.",
    "/#type-headline",
  ],
  [
    BookMarked,
    "Passport",
    "Colour",
    "A semantic role can carry a different colour for each brand.",
    "#tokens",
  ],
] as const;

export default function Objects({ still, night }: SceneProps) {
  const holder = useRef<HTMLDivElement>(null);
  const [active, select] = useState(-1);
  const modal = useRef<HTMLDialogElement>(null);
  const controller = useRef<ReturnType<typeof mount>>(null);
  useEffect(() => {
    const el = holder.current!;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
    });
    if (!context) return;
    const scene = mount(el, canvas, context);
    controller.current = scene;
    return () => {
      scene.dispose();
      controller.current = null;
    };
  }, []);
  useEffect(() => controller.current?.update(still, night), [still, night]);
  const [, name, title, detail, href] = items[Math.max(0, active)];
  return (
    <>
      <div className="objects absolute inset-0" ref={holder}>
        {items.map(([Icon, name], i) => (
          <button
            title={"Inspect " + name}
            aria-label={"Inspect " + name}
            key={name}
            className={"object item-" + i}
            onClick={() => {
              select(i);
              modal.current?.showModal();
            }}
          >
            <Icon strokeWidth={1.4} />
          </button>
        ))}
      </div>
      <dialog className="inspect" ref={modal} aria-label="Object detail">
        <div>
          {name}
          <button onClick={() => modal.current?.close()}>Close</button>
        </div>
        <h2>{title}</h2>
        <p>{detail}</p>
        <a
          target={href.startsWith("/") ? "_top" : undefined}
          onClick={() => modal.current?.close()}
          href={href}
        >
          Explore {title.toLowerCase()} ↗
        </a>
      </dialog>
    </>
  );
}
