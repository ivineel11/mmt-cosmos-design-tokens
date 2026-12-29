import { useEffect, useRef } from "react";
import type { SceneProps } from "./concepts";

const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
function Pines({
  offset,
  count,
  step,
  color,
  size,
}: {
  offset: number;
  count: number;
  step: number;
  color: string;
  size: number;
}) {
  return (
    <g fill={color}>
      {seq(count).map((i) => (
        <use
          href="#pine"
          key={i}
          transform={`translate(${i * step} ${offset + 16 * Math.sin(i * 0.37) + 22 * Math.sin(i * 0.14)}) scale(${size * (0.4 + (0.6 * ((i * 137) % 97)) / 97)})`}
        />
      ))}
    </g>
  );
}

export function Landscape({ night, still }: SceneProps) {
  const frame = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (still) return;
    const art = frame.current!;
    function update() {
      const rect = art.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) return;
      const d = (rect.top + rect.height * 0.5) / innerHeight - 0.5;
      art.style.setProperty("--distant", d * 26 + "px");
      art.style.setProperty("--near", -d * 52 + "px");
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [still]);
  return (
    <svg
      ref={frame}
      className="landscape w-full mt-12 rounded-[1.75rem]"
      viewBox="0 0 1440 580"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="A red passenger train crosses a viaduct in the Himalayas."
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop
            stopColor={
              night ? "var(--color-indigo-950)" : "var(--color-azure-400)"
            }
          />
          <stop
            offset=".34"
            stopColor={
              night ? "var(--color-indigo-800)" : "var(--color-azure-100)"
            }
          />
          <stop
            offset=".62"
            stopColor={
              night ? "var(--color-violet-400)" : "var(--color-orange-200)"
            }
          />
        </linearGradient>
        <linearGradient id="sunset" x2="0" y2="1">
          <stop stopColor="var(--color-amber-200)" />
          <stop offset="1" stopColor="var(--color-orange-400)" />
        </linearGradient>
        <path
          id="pine"
          d="M-3 10V-16H-29L-13-50H-24L-10-82H-19L-7-109H-13L0-144 13-109H7L19-82H10L24-50H13L29-16H3V10Z"
        />
        <path
          id="cloud"
          d="M0 0q7-13 48-13 16-26 61-18Q149-90 212-45 244-57 266-23 302-24 313-12 355-10 371 0Z"
        />
        <g id="car">
          <path
            d="M0 0h188v-49q0-8-9-8H9q-9 0-9 8Z"
            fill="var(--color-pomegranate-600)"
          />
          <rect
            width="188"
            height="26"
            y="-45"
            fill="var(--color-orange-100)"
          />
          {seq(9).map((i) => (
            <rect
              key={i}
              x={10 + i * 19.4}
              y="-41"
              width="14"
              height="18"
              rx="2"
              fill={night ? "var(--color-amber-300)" : "var(--color-blue-950)"}
            />
          ))}
          <path d="M0-49h188l-6-9H6Z" fill="var(--color-azure-950)" />
          <path
            d="M0-11H188"
            stroke="var(--color-yellow-200)"
            strokeWidth="3"
          />
          <path
            d="M6-1h176M14 4h28m103 0h28"
            stroke="var(--color-neutral-950)"
            strokeWidth="8"
          />
        </g>
        <pattern
          id="arches"
          width="162"
          height="221"
          patternUnits="userSpaceOnUse"
          y="396"
        >
          <path
            d="M0 0h162v221h-29V95a60 62 0 0 0-120 0v126H0Z"
            fill="var(--color-blue-950)"
          />
          <path
            d="M0 0h162v221h-12V95a69 76 0 0 0-138 0v126H0Z"
            fill="var(--viaduct)"
          />
        </pattern>
        <filter id="paper">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".63"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <rect width="1440" height="580" fill="url(#sky)" />
      {night &&
        seq(95).map((i) => (
          <circle
            key={i}
            cx={(i * 287) % 1440}
            cy={(i * 127) % 232}
            r={(i % 3) * 0.6 + 0.6}
            fill="var(--color-neutral-0)"
          />
        ))}
      <g style={{ transform: "translateY(var(--distant,0px))" }}>
        <circle
          cx="915"
          cy="153"
          r="96"
          fill={night ? "var(--color-azure-50)" : "url(#sunset)"}
        />
        <g
          fill="var(--color-neutral-0)"
          opacity={night ? 0.15 : 0.86}
          className="clouds"
        >
          <use href="#cloud" transform="translate(-121 115) scale(1.4 .84)" />
          <use href="#cloud" transform="translate(685 191) scale(.79 .51)" />
          <use href="#cloud" transform="translate(1002 101) scale(.62 .44)" />
          <use href="#cloud" transform="translate(1090 135) scale(1.5 .88)" />
        </g>
        <path
          d="M0 230 246 144 341 214 507 108 549 161 573 154 706 272 847 204 930 245 1147 155 1254 226 1440 115V580H0Z"
          fill="var(--far)"
        />
        <path
          d="M0 260 95 201 169 180 243 96 286 106 332 60 365 93 411 103 444 141 469 137 528 195 571 183 605 222 649 209 791 318 991 216 1030 221 1086 171 1135 183 1188 136 1223 139 1285 83 1367 173 1393 151 1440 194V580H0Z"
          fill="var(--mount)"
        />
        <path
          d="M332 60 270 203 352 158 315 227 478 282 398 181 451 201 365 93ZM243 96 247 138 181 213 275 153 286 106ZM1285 83 1243 219 1290 157 1339 218 1314 152 1367 173ZM1188 136 1143 219 1213 169 1223 139ZM571 183 513 236 582 216 636 248Z"
          fill="var(--shade)"
        />
        <path
          d="M90 206 169 180 243 96 286 106 332 60 365 93 411 103 444 141 469 137 528 195 464 159 441 165 405 126 389 142 337 84 347 120 331 108 293 159 307 116 254 146 268 120 243 113 196 184 194 158ZM1135 183 1188 136 1223 139 1285 83 1367 173 1300 123 1318 162 1284 107 1250 169 1256 139 1197 178 1188 150ZM500 212 571 183 605 222 567 199Z"
          fill="var(--snow)"
        />
        <path
          d="M0 177Q175 215 390 310T821 300Q1154 189 1440 240V580H0Z"
          fill="var(--hill)"
        />
      </g>
      <Pines
        offset={344}
        count={162}
        step={9}
        color="var(--trees)"
        size={0.51}
      />
      <path
        d="M0 315Q135 306 361 339T779 347T1440 299V580H0Z"
        fill="var(--trees)"
      />
      <path
        d="M0 299Q363 287 495 425T1122 339L1440 274V580H0Z"
        fill="var(--shade)"
      />
      <g className="train">
        {[-5, -4, -3, -2, -1].map((i) => (
          <use key={i} href="#car" x={i * 194} y="385" />
        ))}
        <path
          d="M0 385V327H123Q146 327 162 346L195 373V385Z"
          fill="var(--color-pomegranate-600)"
        />
        <path d="M0 340H157L187 365H0Z" fill="var(--color-orange-100)" />
        <path d="M130 343H161L182 360H130Z" fill="var(--color-blue-950)" />
        {[14, 40, 66, 92].map((x) => (
          <rect
            key={x}
            x={x}
            y="344"
            width="18"
            height="16"
            fill={night ? "var(--color-amber-300)" : "var(--color-blue-950)"}
          />
        ))}
        <path d="M0 374H188" stroke="var(--color-yellow-200)" strokeWidth="3" />
        <path d="M0 386H195" stroke="var(--color-blue-950)" strokeWidth="8" />
      </g>
      <rect y="394" width="1440" height="200" fill="url(#arches)" />
      <path d="M0 394H1440" stroke="var(--color-blue-950)" strokeWidth="13" />
      <g style={{ transform: "translateY(var(--near,0px))" }}>
        <path
          d="M0 369Q217 441 523 610H1031Q1203 422 1440 392V690H0Z"
          fill="var(--front)"
        />
        {seq(22).map((i) => (
          <g key={i} fill="var(--front)">
            <use
              href="#pine"
              transform={`translate(${i * 24} ${407 + i * 11}) scale(${0.5 + (21 - i) * ((i % 5) + 1) * 0.014})`}
            />
            <use
              href="#pine"
              transform={`translate(${1440 - i * 23} ${419 + i * 11}) scale(${0.6 + (21 - i) * ((i % 4) + 1) * 0.021})`}
            />
          </g>
        ))}
      </g>
      <g
        fill="none"
        stroke="var(--front)"
        strokeWidth="3"
        strokeLinecap="round"
      >
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            transform={`translate(${630 + i * 44} ${94 - (i % 3) * 21})`}
            d="M0 0q8 0 13 7Q18 0 27 0"
          />
        ))}
      </g>
      <rect
        width="100%"
        height="100%"
        filter="url(#paper)"
        opacity=".12"
        style={{ mixBlendMode: "multiply" }}
      />
    </svg>
  );
}
