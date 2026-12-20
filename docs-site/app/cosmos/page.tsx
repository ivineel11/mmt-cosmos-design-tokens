"use client";

import { lazy } from "react";
import Guide from "./Guide";
import { ImmersiveReel } from "./reel/Reel";

const TokensHero = lazy(() => import("./tokens-hero/TokensHero"));

export default function Page() {
  return <Guide Hero={ImmersiveReel} tokensCover={<TokensHero />} />;
}
