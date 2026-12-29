import { memo } from "react";
import type { BrandData } from "@/lib/types";
import { ColourGuide, colourTokens } from "./ColourGuide";
import { ColourTokens } from "./ColourTokens";
import { brands } from "./FoundationControls";
import { Palettes } from "./Palettes";
import { useTokenFilter, type PlatformProps } from "./useTokenFilter";

export default memo(function ColourChapter({
  brand = brands[0],
  onBrand,
  ...platformProps
}: PlatformProps & { brand?: BrandData; onBrand: (brand: BrandData) => void }) {
  return (
    <>
      <ColourGuide brand={brand} onBrand={onBrand} />
      <Palettes tokens={colourTokens} />
      <ColourReference brand={brand} {...platformProps} />
    </>
  );
});

function ColourReference({
  brand,
  ...platformProps
}: PlatformProps & { brand: BrandData }) {
  const { content, controls, filter } = useTokenFilter(
    colourTokens,
    brand,
    platformProps,
  );
  return (
    <div className="cg-data @container border-b border-b-site-border px-12 py-8 site-mobile:p-site-xl">
      <div className="cg-reference mt-0 mx-0 mb-8">
        <h2 id="cg-colour-tokens" tabIndex={-1}>
          Colour tokens
        </h2>
        <p>
          Browse {brand.name} colours by palette, role or component and copy a
          token for your platform.
        </p>
      </div>
      <ColourTokens
        tokens={content}
        filter={filter}
        controls={controls}
        brand={brand}
        platform={platformProps.platform}
      />
    </div>
  );
}
