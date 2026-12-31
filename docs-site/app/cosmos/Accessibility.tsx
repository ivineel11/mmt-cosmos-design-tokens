import type { ReactNode } from "react";
import type { BrandData } from "@/lib/types";
import { contrastRatio } from "@/scripts/contrast.mjs";
import { all } from "./catalog";

export type Guide = {
  guidelines: ReactNode;
  keyboard: string;
  examples: ReactNode;
  touch: string;
  reader: string;
  contrast: {
    label: string;
    foreground: string;
    background: string;
    graphic?: boolean;
    sample: ReactNode;
    note: string;
  };
};

// The semantic contrast report does not include every component state.
// Resolve the same foreground and background as the Tokens panel.
function colour(path: string, brand: BrandData) {
  const token = all.find((t) => t.path === path && t.type === "color");
  if (!token) throw new Error("Unknown guide colour " + path);
  return String(brand.tokens[token.set + ":" + path]?.value ?? token.value);
}

export function Accessibility({
  guide,
  brand,
}: {
  guide: Guide;
  brand: BrandData;
}) {
  const { contrast } = guide;
  const ratio = contrastRatio(
    colour(contrast.foreground, brand),
    colour(contrast.background, brand),
  );
  const minimum = contrast.graphic ? 3 : 4.5;
  return (
    <>
      <section>
        <h3>Follow the keyboard path</h3>
        <p>{guide.keyboard}</p>
        {guide.examples}
      </section>
      <section>
        <h3>Make room for touch</h3>
        <p>{guide.touch}</p>
      </section>
      <section>
        <h3>Listen with a screen reader</h3>
        <p>{guide.reader}</p>
      </section>
      <section>
        <h3>Check contrast by brand</h3>
        <p>{contrast.note}</p>
        <div className="bi-contrast bi-product">
          <div className="bi-scene" inert aria-hidden>
            {contrast.sample}
          </div>
          <div>
            <strong>
              {brand.name} · {contrast.label} · {ratio.toFixed(2)}:1
            </strong>
            <p>
              This pair {ratio >= minimum ? "meets" : "falls below"} the{" "}
              <a
                href={
                  "https://www.w3.org/WAI/WCAG22/Understanding/" +
                  (contrast.graphic
                    ? "non-text-contrast"
                    : "contrast-minimum") +
                  ".html"
                }
              >
                WCAG AA minimum of {minimum}:1
              </a>{" "}
              for{" "}
              {contrast.graphic
                ? "meaningful graphics and controls"
                : "normal text"}
              .
              {ratio < minimum &&
                " Flag this pair in the accessibility review."}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
