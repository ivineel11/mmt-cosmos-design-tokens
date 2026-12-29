import { ArrowUpRight } from "lucide-react";
import { ChapterArt } from "./Art";

const chapters = [
  [
    "Colours",
    "Explore the palettes",
    "var(--color-azure-200)",
    "var(--color-blue-700)",
  ],
  [
    "Typography",
    "Find the right type style",
    "var(--color-violet-300)",
    "var(--color-violet-950)",
  ],
  [
    "Tokens",
    "Trace roles and values",
    "var(--color-yellow-300)",
    "var(--color-orange-950)",
  ],
  [
    "Components",
    "Try the playgrounds",
    "var(--color-green-300)",
    "var(--color-green-950)",
  ],
] as const;

export function Intro() {
  return (
    <div className="cg-intro">
      <div className="cg-story">
        <div className="cg-statement text-(--color-azure-200) bg-(--color-azure-950) py-[clamp(5rem,10vw,11rem)] px-[calc(4vw_+_var(--cg-rail))]">
          <h2 className="text-[clamp(2.375rem,5.7vw,6.5rem)] leading-[1.12] font-semibold max-w-[24ch] text-balance">
            {[
              "From",
              "the",
              "first",
              "search",
              "to",
              "the",
              "boarding",
              "pass,",
              "every",
              "detail",
              "shapes",
              "the",
              "trip.",
            ].map((word, i) => (
              <span
                key={i}
                style={{
                  animationRange:
                    "cover " + (i * 2 + 30) + "% cover " + (i * 2 + 34) + "%",
                }}
              >
                {word}
                {i === 3 && (
                  <svg
                    aria-hidden="true"
                    className="cg-inset"
                    viewBox="0 0 64 64"
                    fill="none"
                    stroke="var(--color-azure-950)"
                    strokeWidth="6"
                  >
                    <path d="M37 37L54 54" />
                    <circle cx="27" cy="27" r="15" />
                  </svg>
                )}
                {i === 7 && (
                  <svg
                    aria-hidden="true"
                    className="cg-inset"
                    viewBox="0 0 64 64"
                    fill="var(--color-green-950)"
                  >
                    <path d="M6 15H58V26A6 6 0 0 0 58 38V49H6V38A6 6 0 0 0 6 26Z" />
                    <path
                      stroke="var(--color-lime-300)"
                      strokeWidth="3"
                      strokeDasharray="4"
                      d="M40 15V49"
                    />
                  </svg>
                )}
                {i === 12 && (
                  <svg
                    aria-hidden="true"
                    className="cg-inset"
                    viewBox="0 0 64 64"
                    fill="var(--color-violet-950)"
                  >
                    <path d="M32 5Q34 30 59 32Q34 34 32 59Q30 34 5 32Q30 30 32 5" />
                  </svg>
                )}{" "}
              </span>
            ))}
          </h2>
        </div>
      </div>
      <div
        className="cg-panels grid grid-cols-2 gap-2.5 p-2.5 scroll-mt-site-header overflow-clip"
        id="cg-index"
        tabIndex={-1}
      >
        {chapters.map(([key, description, background, ink]) => (
          <a
            key={key}
            href={"#" + key}
            className="cg-cell p-[clamp(1.6rem,3.5vw,4rem)] grid gap-8 overflow-hidden"
            style={{
              backgroundColor: background,
              color: ink,
            }}
          >
            <h2 className="font-semibold text-[clamp(2rem,3.45vw,4rem)] leading-[1.05] flex justify-between items-center gap-[0.4rem]">
              {key}
              <ArrowUpRight />
            </h2>
            <div
              className="cg-art h-[clamp(10rem,18vw,18rem)] grid grid-rows-[100%] place-items-center"
              aria-hidden="true"
            >
              <ChapterArt chapter={key} />
            </div>
            <p className="text-[clamp(1rem,1.3vw,1.5rem)]">{description}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
