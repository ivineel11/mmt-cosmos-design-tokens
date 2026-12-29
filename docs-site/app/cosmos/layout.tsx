import { GuideFont } from "./GuideFont";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./guide.css";
import "./editorial.css";
import "./covers.css";
import "./components.css";
// Scope the mono face to this route. Sharing the concepts layout's font
// module also preloaded its unused Geist Sans in the static export.
const GeistMono = localFont({
  src: "../../node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  adjustFontFallback: false,
  fallback: [
    "ui-monospace",
    "SFMono-Regular",
    "Roboto Mono",
    "Menlo",
    "Monaco",
    "Liberation Mono",
    "DejaVu Sans Mono",
    "Courier New",
    "monospace",
  ],
  weight: "100 900",
});
export const metadata = {
  title: "Cosmos · MakeMyTrip",
  robots: { index: false, follow: false },
};
export default function CosmosLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`cosmos-guide font-site text-site-body ${GeistMono.variable}`}
    >
      <GuideFont />
      {children}
    </div>
  );
}
