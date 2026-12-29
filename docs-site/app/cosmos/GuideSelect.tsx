import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import "./guide-select.css";

export function GuideSelect({
  label,
  value,
  disabled,
  onValueChange,
  onOpenChange,
  onCloseAutoFocus,
  children,
}: {
  label: string;
  value: string;
  disabled?: boolean;
  onValueChange: (value: string) => void;
  onOpenChange?: (open: boolean) => void;
  onCloseAutoFocus?: (event: Event) => void;
  children: React.ReactNode;
}) {
  // Keep the portal inside the guide so the menu inherits its appearance setting.
  const [container, setContainer] = useState<HTMLSpanElement | null>(null);
  return (
    <span
      className="cg-guide-select inline-block min-w-0 text-site-lg"
      ref={setContainer}
    >
      <Select
        disabled={disabled}
        value={value}
        onValueChange={onValueChange}
        onOpenChange={onOpenChange}
      >
        <SelectTrigger
          className="flex min-block-12 w-full items-center justify-between gap-site-md ps-site-md pe-3.5 whitespace-nowrap [&>svg]:flex-none [&>svg]:text-site-control-muted"
          aria-label={label}
        >
          <SelectValue placeholder={label} />
        </SelectTrigger>
        <SelectContent
          className="z-12 max-block-[min(22rem,var(--radix-select-content-available-height))] min-inline-(--radix-select-trigger-width) max-inline-[calc(100vw-1.25rem)] overflow-hidden"
          container={container}
          align="end"
          sideOffset={6}
          collisionPadding={10}
          onCloseAutoFocus={(event) => {
            onCloseAutoFocus?.(event);
            // Radix restores focus asynchronously. Respect a move to another control.
            const active = document.activeElement;
            if (
              active &&
              active !== document.body &&
              !container?.contains(active)
            ) {
              event.preventDefault();
            }
          }}
        >
          {children}
        </SelectContent>
      </Select>
    </span>
  );
}
