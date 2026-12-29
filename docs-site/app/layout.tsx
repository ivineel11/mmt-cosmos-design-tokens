import type { Metadata } from "next";
import "@fontsource-variable/inter/standard.css";
import "../public/fonts/lato.css";
import "./rubik.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cosmos Design Tokens",
  description:
    "The complete MakeMyTrip Cosmos design token reference — color, typography, spacing, radius, and sizing across web, iOS, and Android.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="cosmos-typography">{children}</body>
    </html>
  );
}
