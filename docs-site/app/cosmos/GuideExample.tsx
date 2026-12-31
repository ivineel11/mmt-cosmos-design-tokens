import type { ReactNode } from "react";
import { CircleCheck, CircleX } from "lucide-react";

// Only the Playground is interactive. Describe each example in the caption
// so the sample controls never compete with the page's real controls.
export function Example({
  children,
  caption,
  title,
  verdict,
  inverse,
}: {
  children: ReactNode;
  caption: string;
  title?: string;
  verdict?: "Do" | "Don’t";
  inverse?: boolean;
}) {
  const Mark = verdict === "Do" ? CircleCheck : CircleX;
  return (
    <figure>
      <div className="bi-scene" data-inverse={inverse} inert aria-hidden>
        {children}
      </div>
      <figcaption>
        {verdict && (
          <strong data-advice={verdict === "Do" ? "do" : "avoid"}>
            <Mark size={18} aria-hidden />
            {verdict}
          </strong>
        )}
        {title && <strong>{title}</strong>}
        {caption}
      </figcaption>
    </figure>
  );
}

export function Anatomy({
  copy,
  children,
}: {
  copy: string;
  children: ReactNode;
}) {
  return (
    <section className="bi-split">
      <div>
        <h3>Anatomy and labels</h3>
        <p>{copy}</p>
      </div>
      <div className="bi-scene" aria-hidden inert>
        {children}
      </div>
    </section>
  );
}
