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
      className="cg-role-detail"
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
          <div className="cg-detail-head">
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
          <h3 id={id + "-title"}>{token.path}</h3>
          {token.description && <p>{token.description}</p>}
          {children}
        </>
      )}
    </div>
  );
}
