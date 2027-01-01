import { ArrowDown } from "lucide-react";
import type cover from "@/data/cosmos/cover.json";
import { ink, scrollToSection } from "../coverHelpers";

export type HeroProps = { colours: boolean; tokens: typeof cover.tokens };

export function swatch(tokens: typeof cover.tokens, id: string) {
  const [family, shade] = id.split(".");
  const primitive = tokens.find((t) => t.path === "color." + id);
  if (!primitive) throw new Error("Missing Cosmos colour " + id);
  const hex = String(primitive.value);
  const label = family[0].toUpperCase() + family.slice(1);
  return {
    shade,
    label,
    hex,
    paint: { backgroundColor: hex, color: ink(hex) },
    jump: () => scrollToSection("ramp-" + family),
  };
}

export function Explore({
  colours,
  size = 21,
}: { colours: boolean; size?: number }) {
  return (
    <button
      className="cg-explore inline-flex items-center gap-3.5 min-h-11 text-[clamp(1rem,1.36vw,1.375rem)] font-[530] text-site-accent whitespace-nowrap"
      onClick={() => scrollToSection(colours ? "cg-colour-tokens" : "cg-index")}
    >
      {colours ? "Colour tokens" : "Explore Cosmos"} <ArrowDown size={size} />
    </button>
  );
}
