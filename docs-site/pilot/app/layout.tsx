import type { ReactNode } from "react";
import "../../app/tokens.css";

export default function PilotLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
