import type { ReactNode } from "react";
import "./guide.css";
import "./editorial.css";
import "./covers.css";
import "./components.css";

export const metadata = {
  title: "Cosmos · MakeMyTrip",
  robots: { index: false, follow: false },
};

export default function CosmosLayout({ children }: { children: ReactNode }) {
  return <div className="cosmos-guide font-site text-site-body">{children}</div>;
}
