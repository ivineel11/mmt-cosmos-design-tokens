import { SelectItem } from "@/components/ui/select";
import { GuideSelect } from "./GuideSelect";
import { scrollToSection } from "./coverHelpers";
import type { BrandData } from "@/lib/types";
import records from "@/data/cosmos/brands.json";

export const brands = records as unknown as BrandData[];

export function SectionLinks({ sections }: { sections: string[][] }) {
  return (
    <div className="cg-jump" role="group" aria-label="On this page">
      {sections.map(([id, label]) => (
        <button key={id} onClick={() => scrollToSection(id)}>
          {label}
        </button>
      ))}
    </div>
  );
}

export function BrandPicker({
  label,
  brand,
  onBrand,
}: {
  label: string;
  brand: BrandData;
  onBrand: (brand: BrandData) => void;
}) {
  return (
    <GuideSelect
      label={label}
      value={brand.id}
      onValueChange={(id) => onBrand(brands.find((b) => b.id === id)!)}
    >
      {brands.map((b) => (
        <SelectItem key={b.id} value={b.id}>
          {b.name}
        </SelectItem>
      ))}
    </GuideSelect>
  );
}
