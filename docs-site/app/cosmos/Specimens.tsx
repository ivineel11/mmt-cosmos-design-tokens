import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function SymbolMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d="M16 1L20 9.1"
          stroke="currentColor"
          strokeWidth="2.4"
          transform={`rotate(${30 * i} 16 16)`}
        />
      ))}
    </svg>
  );
}
export function CopyValue({
  value,
  label,
  icon,
  onCopyError,
}: {
  value: string;
  label?: string;
  icon?: ReactNode;
  onCopyError?: () => string;
}) {
  const [feedback, set] = useState("");
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      className="cg-copy flex min-h-8 min-w-8 items-center justify-center rounded-site-md"
      aria-label={label ?? "Copy " + value}
      title={label ?? value}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          set("Copied");
        } catch {
          set(onCopyError?.() ?? value);
        }
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => set(""), 1800);
      }}
    >
      {feedback ? (
        <span role="status">
          {feedback === "Copied" ? (
            <>
              <Check size={16} />
              <span className="sr-only">Copied</span>
            </>
          ) : (
            feedback
          )}
        </span>
      ) : (
        (icon ?? <Copy size={15} />)
      )}
    </button>
  );
}
