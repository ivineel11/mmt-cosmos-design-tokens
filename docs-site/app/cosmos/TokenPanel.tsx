import type { ReactNode } from "react";
import { X } from "lucide-react";
import type { FlatToken } from "@/lib/types";

export function TokenPanel({
  id,
  context,
  token,
  onClose,
  children,
}: {
  id: string;
  context: string;
  token: FlatToken | null;
  onClose?: () => void;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      className="cg-role-detail fixed inset-auto end-(--inset) m-0 w-[min(26rem,100%_-_2_*_var(--inset))] max-h-[calc(100dvh_-_var(--cg-header)_-_2_*_var(--inset))] overflow-auto overscroll-contain wrap-anywhere pt-0 px-[clamp(1rem,2vw,1.5rem)] pb-site-lg border border-site-border rounded-[0.875rem] bg-site-canvas text-site-primary"
      popover="auto"
      role="dialog"
      aria-labelledby={id + "-title"}
      onToggle={(event) => {
        if (event.newState === "open") {
          event.currentTarget.scrollTop = 0;
          event.currentTarget
            .querySelector("button")
            ?.focus({ preventScroll: true });
        } else {
          onClose?.();
        }
      }}
    >
      {token && (
        <>
          <div className="cg-detail-head flex items-center gap-site-sm sticky top-0 bg-site-canvas justify-between pbs-site-sm pbe-site-xs text-site-secondary font-[510]">
            <span>{context}</span>
            <button
              type="button"
              aria-label="Close token details"
              popoverTarget={id}
              popoverTargetAction="hide"
            >
              <X size={18} aria-hidden />
            </button>
          </div>
          <h3 className="font-site-mono" id={id + "-title"}>
            {token.path}
          </h3>
          {token.description && <p>{token.description}</p>}
          {children}
        </>
      )}
    </div>
  );
}
