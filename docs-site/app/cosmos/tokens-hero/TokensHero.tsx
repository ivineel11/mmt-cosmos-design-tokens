import { FoundationHero, tokenHeading } from "../Cover";
import { useReducedMotion } from "../useReducedMotion";
import { CameraReel } from "./CameraReel";

export default function TokensHero() {
  const reduced = useReducedMotion();
  return (
    <FoundationHero topic="Tokens" heading={tokenHeading}>
      <CameraReel
        camera="Dolly + focus"
        angled={false}
        dramatic={false}
        paused={false}
        reduced={reduced}
      />
    </FoundationHero>
  );
}
