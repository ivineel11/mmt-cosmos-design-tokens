import { ICON_PATHS, ICON_PATHS_500, type IconName } from "./paths";

export type { IconName };

type IconProps = {
  name: IconName;
  /** Rendered width and height. Pass a token, for example `var(--button-icon-size-md)`. */
  size?: string;
  /** Stroke weight. 300 suits regular text; 500 matches a Bold or Heavy label at the same size. */
  weight?: 300 | 500;
  className?: string;
};

/** A Cosmos glyph. Decorative by default: the host control supplies the accessible name. */
export function Icon({ name, size = "var(--icon-md)", weight = 300, className }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" style={{ width: size, height: size, flex: "none" }}>
      <path d={(weight === 500 ? ICON_PATHS_500 : ICON_PATHS)[name]} />
    </svg>
  );
}
