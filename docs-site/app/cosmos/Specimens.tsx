import { Check, Copy } from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

// Measuring both weights keeps the view switch stationary as selection changes.
export function ViewLabel({ children }: { children: string }) {
  return (
    <span
      data-label={children}
      className="after:invisible after:block after:h-0 after:font-semibold after:content-[attr(data-label)]"
    >
      {children}
    </span>
  );
}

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

function ManualCopy({ value, close }: { value: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="cg-manual-copy"
      aria-label="Copy manually"
      onCancel={(event) => event.stopPropagation()}
      onClose={close}
    >
      <form method="dialog">
        <label>
          Clipboard unavailable. Copy this value manually.
          <textarea
            readOnly
            value={value}
            onFocus={(event) => event.currentTarget.select()}
          />
        </label>
        <button>Done</button>
      </form>
    </dialog>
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
  const [feedback, set] = useState<{
    value: string;
    copied: boolean;
    message?: string;
  } | null>(null);
  // A platform or brand change can reuse the same row and button.
  if (feedback && feedback.value !== value) set(null);
  const copied = feedback?.copied;
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  async function copy() {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      set({ value, copied: true });
    } catch {
      // The Button inspector can select its own code in place.
      set({ value, copied: false, message: onCopyError?.() });
      if (!onCopyError) return;
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => set(null), 1800);
  }
  return (
    <>
      <button
        type="button"
        className="cg-copy flex min-h-8 min-w-8 items-center justify-center rounded-site-md"
        data-copied={copied || undefined}
        aria-label={label ?? "Copy " + value}
        title={label ?? value}
        onClick={copy}
      >
        {feedback?.message ?? (copied ? <Check size={16} /> : (icon ?? <Copy size={15} />))}
        <span role="status" className="sr-only">
          {copied && "Copied"}
        </span>
      </button>
      {feedback && !copied && !feedback.message && (
        <ManualCopy value={value} close={() => set(null)} />
      )}
    </>
  );
}
