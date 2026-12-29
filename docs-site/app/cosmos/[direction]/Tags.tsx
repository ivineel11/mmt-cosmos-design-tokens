import { ICON_PATHS } from "../../../../storybook/src/components/Icon/paths";
import { Explore, swatch, type HeroProps } from "./shared";
import "./tags.css";

// The printed marks are decorative. Each label is a single native link or button.
function Barcode() {
  return (
    <g fill="currentColor">
      {Array.from({ length: 38 }, (_, i) => (
        <rect
          key={i}
          x={4 * i}
          width={i % 5 === 0 ? 3 : i % 3 === 0 ? 2.4 : 1.3}
          height="28"
        />
      ))}
    </g>
  );
}

function ColourSeal() {
  return (
    <svg aria-hidden="true" viewBox="0 0 320 218">
      <ellipse
        cx="160"
        cy="109"
        rx="159"
        ry="108"
        fill="var(--color-blue-700)"
      />
      <ellipse
        cx="160"
        cy="109"
        rx="147"
        ry="96"
        stroke="currentColor"
        fill="none"
        strokeWidth="2"
      />
      <g fill="none" strokeWidth="11">
        {[
          "var(--color-pomegranate-400)",
          "var(--color-orange-400)",
          "var(--color-yellow-300)",
          "var(--color-green-300)",
          "var(--color-azure-300)",
          "var(--color-violet-300)",
        ].map((colour, i) => {
          const r = 65 - i * 10;
          return (
            <path
              key={colour}
              stroke={colour}
              d={
                "M" +
                (160 - r) +
                " 105a" +
                r +
                " " +
                r +
                " 0 0 1 " +
                r * 2 +
                " 0"
              }
            />
          );
        })}
      </g>
      <path
        d="M57 78l4 13 13 4-13 4-4 13-4-13-13-4 13-4z M263 78l4 13 13 4-13 4-4 13-4-13-13-4 13-4z"
        fill="currentColor"
      />
      <text x="160" y="158" textAnchor="middle" fontSize="52" fontWeight="650">
        Colours
      </text>
    </svg>
  );
}

function TypeTag() {
  return (
    <svg aria-hidden="true" viewBox="0 0 342 173">
      <path
        fillRule="evenodd"
        fill="var(--color-yellow-300)"
        d="M1 42L43 1H329Q341 1 341 13V160Q341 172 329 172H43L1 131ZM26 86a10 10 0 1 0 20 0a10 10 0 1 0-20 0"
      />
      <circle
        cx="36"
        cy="86"
        r="14"
        stroke="currentColor"
        fill="none"
        strokeWidth="3"
      />
      <text x="64" y="109" fontSize="119" fontWeight="620">
        Aa
      </text>
      <text x="67" y="146" fontSize="27" fontWeight="620">
        Typography
      </text>
      <path
        d="M246 2V171"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="6 5"
      />
      <g transform="translate(320 20) rotate(90) scale(.89 1.9)">
        <Barcode />
      </g>
    </svg>
  );
}

function TokenTicket() {
  return (
    <svg aria-hidden="true" viewBox="0 0 338 164">
      <path
        fill="var(--color-pomegranate-400)"
        d="M1 13Q1 1 13 1H239a12 12 0 0 0 24 0H325Q337 1 337 13V151Q337 163 325 163H263a12 12 0 0 0-24 0H13Q1 163 1 151Z"
      />
      <path
        d="M251 15V150"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="5 5"
      />
      <g fill="currentColor">
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d="M22 20H76L55 48H1Z"
            transform={"translate(" + (24 + 63 * i) + " 0)"}
          />
        ))}
      </g>
      <path d="M24 69H225M24 140H225" stroke="currentColor" strokeWidth="2" />
      <text x="22" y="126" fontSize="62" fontWeight="640">
        Tokens
      </text>
      <g transform="translate(298 45) rotate(30) scale(2.65) translate(-12 -12)">
        <path d={ICON_PATHS.flight} fill="currentColor" />
      </g>
      <text x="297" y="135" textAnchor="middle" fontSize="20" fontWeight="710">
        MMT
      </text>
    </svg>
  );
}

function ComponentStamp() {
  return (
    <svg aria-hidden="true" viewBox="0 0 224 224">
      <defs>
        <mask id="tag-perforation">
          <rect width="224" height="224" fill="white" />
          <path
            d="M0 0H224V224H0Z"
            fill="none"
            stroke="black"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray=".01 15.99"
          />
        </mask>
      </defs>
      <rect
        width="224"
        height="224"
        mask="url(#tag-perforation)"
        fill="var(--color-green-300)"
      />
      <rect
        x="16"
        y="16"
        width="192"
        height="192"
        stroke="currentColor"
        fill="none"
        strokeWidth="2"
      />
      <g fill="currentColor">
        <path d="M50 94V34h60A60 60 0 0 1 50 94M115 100h60v60a60 60 0 0 1-60-60" />
        <rect x="50" y="100" width="59" height="59" rx="12" />
        <circle cx="145" cy="64" r="30" />
      </g>
      <text x="112" y="191" textAnchor="middle" fontSize="25" fontWeight="620">
        Components
      </text>
    </svg>
  );
}

const pieces = {
  Colours: ColourSeal,
  Typography: TypeTag,
  Tokens: TokenTicket,
  Components: ComponentStamp,
};
const dyes = [
  "violet.400",
  "azure.400",
  "green.300",
  "yellow.300",
  "orange.400",
  "pomegranate.400",
];

export default function Tags({ colours, tokens }: HeroProps) {
  if (!colours)
    return (
      <div className="tags-cover relative isolate overflow-clip @container bg-(--paper) border-b border-b-site-border">
        <div className="tags-intro flex flex-col items-center justify-center min-h-[max(32rem,48cqi)] gap-[1.6cqi] py-[5cqi] text-center">
          <h1>Cosmos</h1>
          <p>
            Tools for designing and building travel experiences at MakeMyTrip.
          </p>
          <Explore colours={false} />
        </div>
        <div className="tags-collection">
          {Object.entries(pieces).map(([name, Piece]) => (
            <a key={name} href={"#" + name} aria-label={name}>
              <Piece />
            </a>
          ))}
        </div>
      </div>
    );
  return (
    <div className="tags-colours relative isolate overflow-clip @container bg-(--paper) border-b border-b-site-border">
      <div className="tags-heading flex items-center gap-[4cqi] justify-between pt-[5cqi] px-site-gutter pb-0">
        <h1>Colours</h1>
        <p>Pick a luggage tag to explore its palette.</p>
        <Explore colours />
      </div>
      <div
        className="tags-row grid grid-cols-6 mt-[5cqi] mx-site-gutter mb-[6cqi]"
        role="group"
        aria-label="Palette tags"
      >
        {dyes.map((id) => {
          const s = swatch(tokens, id);
          return (
            <button
              key={id}
              aria-label={`Open ${s.label} palette, ${s.shade}, ${s.hex}`}
              onClick={s.jump}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 206 292"
                style={{ color: s.paint.color }}
              >
                <path
                  fill={s.hex}
                  fillRule="evenodd"
                  d="M1 40L40 1H166L205 40V280Q205 291 194 291H12Q1 291 1 280ZM92 30a11 11 0 1 0 22 0a11 11 0 1 0-22 0"
                />
                <circle
                  cx="103"
                  cy="30"
                  r="15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <text
                  x="17"
                  y="101"
                  fontSize={s.label.length > 8 ? 25 : 31}
                  fontWeight="640"
                >
                  {s.label}
                </text>
                <text x="16" y="180" fontSize="82" fontWeight="610">
                  {s.shade}
                </text>
                <path
                  stroke="currentColor"
                  fill="none"
                  d="M1 199H205"
                  strokeDasharray="4 4"
                  strokeWidth="1.5"
                />
                <g transform="translate(19 216) scale(1.11 1)">
                  <Barcode />
                </g>
                <text
                  x="103"
                  y="269"
                  textAnchor="middle"
                  fontFamily="var(--font-geist-mono)"
                  fontWeight="510"
                  fontSize="17"
                >
                  {s.hex}
                </text>
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
}
