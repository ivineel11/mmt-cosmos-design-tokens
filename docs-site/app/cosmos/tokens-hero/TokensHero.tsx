import { FoundationHero, tokenHeading } from "../Cover";
import { CameraReel } from "./CameraReel";

export default function TokensHero({
  paused,
  reduced,
}: {
  paused: boolean;
  reduced: boolean;
}) {
  return (
    <FoundationHero topic="Tokens" heading={tokenHeading}>
      <CameraReel
        camera="Dolly + focus"
        angled={false}
        dramatic={false}
        paused={paused}
        reduced={reduced}
      />
    </FoundationHero>
  );
}
