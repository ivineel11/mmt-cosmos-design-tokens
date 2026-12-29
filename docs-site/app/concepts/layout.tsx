import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./concepts.css";

export const metadata = {
  title: "Cosmos by MakeMyTrip · Design exploration",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`cx tracking-[-0.018em] text-(--black) ${GeistSans.variable} ${GeistMono.variable}`}
    >
      {children}
    </div>
  );
}
