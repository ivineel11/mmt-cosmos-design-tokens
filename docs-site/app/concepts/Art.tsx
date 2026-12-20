export function Mark({ id }: { id: number }) {
  return (
    <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden>
      {id === 0 ? (
        <g fill="none" stroke="currentColor" strokeWidth="3.5">
          {[0, 60, 120].map((n) => (
            <ellipse
              key={n}
              cx="24"
              cy="24"
              rx="9"
              ry="21"
              transform={`rotate(${n} 24 24)`}
            />
          ))}
        </g>
      ) : id === 1 ? (
        <g fill="currentColor">
          {Array.from({ length: 10 }, (_, n) => (
            <rect
              key={n}
              x="20"
              y="2"
              width="8"
              height="15"
              rx="4"
              transform={`rotate(${36 * n} 24 24)`}
            />
          ))}
        </g>
      ) : (
        <path
          fill="currentColor"
          d="M2 22a22 22 0 0 1 44 0H32a8 8 0 0 0-16 0ZM2 25h44v6H2zm3 9h38L24 46Z"
        />
      )}
    </svg>
  );
}

export function Covers({ id }: { id: number }) {
  return (
    <svg className={"cover tile-" + id} viewBox="0 0 400 320" aria-hidden>
      {id === 0 ? (
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(200 ${224 - i * 31})`}>
              <path
                d="M-119 0 0-57 119 0 0 57Z"
                fill="currentColor"
                stroke="var(--tile)"
                strokeWidth="3"
              />
            </g>
          ))}
          <circle cx="200" cy="100" r="21" fill="var(--tile)" />
        </g>
      ) : id === 1 ? (
        <g stroke="currentColor" fill="none" strokeWidth="5">
          <path d="M78 160H310M142 160C195 160 170 70 225 70H308M142 160C195 160 170 250 225 250H308" />
          {[70, 160, 250].map((y, i) => (
            <circle
              fill="currentColor"
              key={y}
              cx="304"
              cy={y}
              r={26 + i * 2}
            />
          ))}
          <path fill="currentColor" d="m46 160 46-46 46 46-46 46Z" />
          <circle cx="92" cy="160" r="16" fill="var(--tile)" />
        </g>
      ) : (
        <g fill="currentColor">
          <rect x="65" y="48" width="270" height="77" rx="39" />
          <path
            stroke="var(--tile)"
            strokeWidth="7"
            d="M96 87h75m98-18 18 18-18 18"
          />
          <rect x="65" y="142" width="127" height="128" rx="24" />
          <path
            stroke="var(--tile)"
            strokeWidth="10"
            fill="none"
            d="m94 204 24 24 44-44"
          />
          <circle cx="272" cy="206" r="64" />
          <circle
            cx="272"
            cy="206"
            r="38"
            stroke="var(--tile)"
            strokeWidth="6"
          />
        </g>
      )}
    </svg>
  );
}
