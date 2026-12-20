export function ChapterArt({ chapter }: { chapter: string }) {
  switch (chapter) {
    case "Typography":
      return <span className="cg-aa">Aa</span>;
    case "Colours":
      return (
        <svg className="cg-mixture" viewBox="0 0 280 180">
          <circle cx="140" cy="90" r="56" fill="var(--color-yellow-300)" />
          <circle cx="140" cy="90" r="56" fill="var(--color-azure-400)" />
          <circle cx="140" cy="90" r="56" fill="var(--color-red-400)" />
        </svg>
      );
    case "Tokens":
      return (
        <svg className="cg-layers" viewBox="0 0 280 210">
          <path
            className="cg-guides"
            d="M50 54V156M230 54V156M140 98V202"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeDasharray="4 4"
          />
          {[
            "var(--color-orange-800)",
            "var(--color-orange-500)",
            "var(--color-amber-100)",
          ].map((fill) => (
            <g
              key={fill}
              className="cg-layer"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinejoin="round"
            >
              <path
                d="M50 105L140 61L230 105V112L140 156L50 112Z"
                fill="currentColor"
              />
              <path d="M50 105L140 61L230 105L140 149Z" fill={fill} />
            </g>
          ))}
        </svg>
      );
    case "Components":
      return (
        <svg className="cg-toggle" viewBox="0 0 280 180">
          <rect
            className="cg-track"
            x="39"
            y="37"
            width="202"
            height="106"
            rx="53"
            strokeWidth="4"
            stroke="currentColor"
            fill="var(--color-green-100)"
          />
          <g className="cg-knob">
            <circle
              cx="92"
              cy="90"
              r="41"
              fill="currentColor"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="cg-check"
              d="M72 89L86 103L112 77"
              strokeWidth="7"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              pathLength="1"
            />
          </g>
        </svg>
      );
  }
}
