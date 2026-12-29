import {
  ArrowRight,
  BedDouble,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Info,
  MapPin,
  Plane,
  Search,
  Share,
  Ticket,
  TrainFront,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import type { ComponentName } from "./directory";

// Editorial illustrations, separate from the interactive controls in the guide.
// A shared 384 × 216 canvas keeps symbols and type at the same optical scale.
const art = {
  badge: (
    <>
      <path d="M140 115v-11a39 39 0 0 1 31-38v-4a8 8 0 0 1 16 0v4q5 1 9 3a38 38 0 0 0 23 37v9q0 10 9 18c5 4 3 13-5 13h-88c-8 0-10-9-5-13q10-8 10-18Zm24 39h30a15 15 0 0 1-30 0Z" />
      <circle className="ci-glass" cx="231" cy="70" r="31" />
      <text x="231" y="82" fontSize="35" fontWeight="680" textAnchor="middle">
        3
      </text>
    </>
  ),
  button: (
    <>
      <rect
        className="ci-glass"
        x="77"
        y="70"
        width="230"
        height="76"
        rx="19"
      />
      <text x="104" y="118" fontSize="30" fontWeight="640">
        Book now
      </text>
      <ArrowRight
        x="253"
        y="91"
        size={34}
        strokeWidth={2.6}
        color="var(--color-neutral-0)"
      />
    </>
  ),
  checkbox: (
    <>
      <rect
        className="ci-glass"
        x="140"
        y="56"
        width="104"
        height="104"
        rx="25"
      />
      <path
        d="m165 108 18 18 36-38"
        fill="none"
        stroke="var(--color-neutral-0)"
        strokeWidth="12"
      />
    </>
  ),
  chip: (
    <>
      <rect className="ci-chip" x="76" y="74" width="232" height="68" rx="34" />
      <Plane x="99" y="93" size={30} />
      <text x="140" y="117" fontSize="26">
        Non-stop
      </text>
      <X x="262" y="95" size={26} strokeWidth={2.5} />
    </>
  ),
  input: (
    <>
      <rect className="ci-ink" x="47" y="75" width="290" height="66" rx="17" />
      <Search x="67" y="94" size={28} />
      <text
        x="109"
        y="117"
        fontSize="26"
        textLength="50"
        lengthAdjust="spacingAndGlyphs"
        fontWeight="460"
      >
        Goa
      </text>
      <path d="M164 91v34" stroke="currentColor" strokeWidth="3" />
      <circle cx="305" cy="108" r="13" opacity=".8" />
      <X
        x="297"
        y="100"
        size={16}
        strokeWidth={3}
        color="var(--color-indigo-950)"
      />
    </>
  ),
  list: (
    <>
      <rect className="ci-ink" x="46" y="45" width="292" height="216" rx="23" />
      {[Ticket, CalendarDays, MapPin].map((Glyph, i) => (
        <g key={i} transform={`translate(0 ${i * 58})`}>
          <Glyph x="65" y="63" size={26} />
          <rect x="108" y="71" width={[112, 83, 136][i]} height="10" rx="5" />
          <ChevronRight x="297" y="65" size={22} />
          <path d="M108 105h230" stroke="currentColor" opacity=".28" />
        </g>
      ))}
    </>
  ),
  menu: (
    <>
      <rect className="ci-ink" x="82" y="29" width="220" height="158" rx="20" />
      <rect
        className="ci-glass"
        x="89"
        y="85"
        width="206"
        height="46"
        rx="13"
      />
      {[CalendarDays, Share, X].map((Glyph, i) => (
        <g
          key={i}
          transform={`translate(0 ${i * 48})`}
          color={i === 1 ? "var(--color-neutral-0)" : undefined}
        >
          <Glyph x="106" y="49" size={22} />
          <text x="141" y="67" fontSize="20">
            {["Edit dates", "Share trip", "Cancel trip"][i]}
          </text>
        </g>
      ))}
    </>
  ),
  "phone-input": (
    <>
      <rect className="ci-ink" x="34" y="76" width="316" height="64" rx="17" />
      <text x="54" y="117" fontSize="25">
        +91
      </text>
      <ChevronDown x="100" y="97" size={22} />
      <path
        d="M137 90v36"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity=".5"
      />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={159 + i * 18 + (i > 4 ? 8 : 0)} cy="108" r="4.6" />
      ))}
      <path d="M326 94v28" stroke="currentColor" strokeWidth="3" />
    </>
  ),
  radio: (
    <>
      <circle
        cx="192"
        cy="108"
        r="48"
        fill="none"
        stroke="currentColor"
        strokeWidth="10"
      />
      <circle cx="192" cy="108" r="28" />
    </>
  ),
  "segmented-control": (
    <>
      <rect
        x="34"
        y="74"
        width="316"
        height="68"
        rx="34"
        fill="currentColor"
        opacity=".24"
      />
      <rect
        className="ci-glass"
        x="39"
        y="79"
        width="153"
        height="58"
        rx="29"
      />
      <text x="115" y="116" fontSize="22" textAnchor="middle" fontWeight="620">
        One way
      </text>
      <text x="267" y="116" fontSize="22" textAnchor="middle">
        Round trip
      </text>
    </>
  ),
  slider: (
    <>
      <rect x="34" y="103" width="316" height="10" rx="5" opacity=".36" />
      <rect x="34" y="103" width="188" height="10" rx="5" />
      <circle cx="222" cy="108" r="20" fill="var(--color-neutral-0)" />
    </>
  ),
  snackbar: (
    <>
      <rect className="ci-ink" x="35" y="77" width="314" height="62" rx="15" />
      <CircleCheck x="55" y="95" size={26} />
      <text x="94" y="116" fontSize="22">
        Trip saved
      </text>
      <text x="274" y="116" fontSize="21" fontWeight="650" fill="currentColor">
        Undo
      </text>
    </>
  ),
  switch: (
    <>
      <rect
        className="ci-glass"
        x="107"
        y="60"
        width="170"
        height="96"
        rx="48"
      />
      <circle cx="229" cy="108" r="39" fill="var(--color-neutral-0)" />
    </>
  ),
  tab: (
    <>
      <rect className="ci-ink" x="36" y="63" width="312" height="90" rx="20" />
      {[Plane, BedDouble, TrainFront].map((Glyph, i) => (
        <g
          key={i}
          transform={`translate(${i * 100} 0)`}
          opacity={i ? 0.7 : 1}
          color="var(--color-neutral-0)"
        >
          <Glyph x="78" y="78" size={28} />
          <text x="92" y="132" textAnchor="middle" fontSize="18">
            {["Flights", "Hotels", "Trains"][i]}
          </text>
        </g>
      ))}
      <rect x="57" y="148" width="70" height="5" rx="2.5" />
    </>
  ),
  tooltip: (
    <>
      <path
        className="ci-ink"
        d="M95 53h194q16 0 16 16v28q0 16-16 16h-82l-12 12q-3 3-6 0l-12-12H95q-16 0-16-16V69q0-16 16-16Z"
      />
      <text x="192" y="91" textAnchor="middle" fontSize="23">
        Cabin baggage
      </text>
      <Info x="174" y="139" size={36} strokeWidth={2.4} />
    </>
  ),
  "chip-vertical": (
    <>
      <rect
        className="ci-chip"
        x="129"
        y="44"
        width="126"
        height="128"
        rx="27"
      />
      <Plane x="167" y="64" size={50} strokeWidth={1.9} />
      <text x="192" y="147" fontSize="23" textAnchor="middle">
        Flights
      </text>
    </>
  ),
} satisfies Record<ComponentName, ReactNode>;

export function ComponentArt({ name }: { name: ComponentName }) {
  return (
    <svg
      viewBox="0 0 384 216"
      className="ci-art"
      data-art={name}
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id={`ci-glass-${name}`} x2="1" y2=".55">
          <stop stopColor="var(--ci-glass-start)" />
          <stop offset="1" stopColor="var(--ci-glass-end)" />
        </linearGradient>
      </defs>
      <g
        className="ci-subject"
        style={{ "--ci-tint": `url(#ci-glass-${name})` } as React.CSSProperties}
      >
        {art[name]}
      </g>
    </svg>
  );
}
