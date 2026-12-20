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
  onValueChange,
  onOpenChange,
  onCloseAutoFocus,
  children,
}: {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  onOpenChange?: (open: boolean) => void;
  onCloseAutoFocus?: (event: Event) => void;
  children: React.ReactNode;
}) {
  // Keep the portal inside the guide so the menu inherits its appearance setting.
  const [container, setContainer] = useState<HTMLSpanElement | null>(null);
  return (
    <span className="cg-guide-select" ref={setContainer}>
      <Select
        value={value}
        onValueChange={onValueChange}
        onOpenChange={onOpenChange}
      >
        <SelectTrigger aria-label={label}>
          <SelectValue placeholder={label} />
        </SelectTrigger>
        <SelectContent
          container={container}
          align="end"
          sideOffset={6}
          collisionPadding={10}
          onCloseAutoFocus={onCloseAutoFocus}
        >
          {children}
        </SelectContent>
      </Select>
    </span>
  );
}
