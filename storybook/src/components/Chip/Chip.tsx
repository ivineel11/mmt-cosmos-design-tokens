import { useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Icon, type IconName } from "../Icon/Icon";
import "../label-alignment";
import styles from "./Chip.module.css";

/** How the chip reports selection: a toggle (filter), a radio in a group (choice), or none (an action or menu trigger). */
export type ChipSelectionRole = "toggle" | "radio" | "none";

export type ChipProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "onChange"> & {
  label: string;
  /** Supporting line under the label, such as a price or a date. */
  secondaryText?: string;
  /** The value. Leave undefined for an uncontrolled chip that starts at `defaultSelected`. */
  selected?: boolean;
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  selectionRole?: ChipSelectionRole;
  size?: "small" | "medium" | "large";
  /** On grey canvases, turn off the border. Selected filters then show a check or outline existing artwork. */
  bordered?: boolean;
  /** Glyph before the label. Mutually exclusive with `leadingImage`. */
  leadingIcon?: IconName;
  /** Image source before the label: a logo, flag, avatar or photo. Decorative. */
  leadingImage?: string;
  imageShape?: "circle" | "square";
  /** Decorative glyph after the label, such as a chevron. Ignored when `onRemove` is set. */
  trailingIcon?: IconName;
  /** Makes the chip removable: renders a separate "Remove {label}" button. */
  onRemove?: () => void;
  disabled?: boolean;
};

/** Chip: components/chip.md (Figma 559:2943). */
export function Chip({
  label,
  secondaryText,
  selected,
  defaultSelected = false,
  onSelectedChange,
  selectionRole = "toggle",
  size = "medium",
  bordered = true,
  leadingIcon,
  leadingImage,
  imageShape = "circle",
  trailingIcon,
  onRemove,
  disabled = false,
  className,
  onClick,
  ...rest
}: ChipProps) {
  const [inner, setInner] = useState(defaultSelected);
  const isSelected = selected ?? inner;
  const selectionAttrs =
    selectionRole === "toggle" ? { "aria-pressed": isSelected } : selectionRole === "radio" ? { role: "radio", "aria-checked": isSelected } : {};

  // A selected label is bold, so its icons thicken to match. Like the label, they follow the value when disabled.
  const iconWeight = isSelected ? 500 : 300;

  // The image sits with the text, gap-image apart; an icon sits outside it, gap-icon-* apart.
  const image: ReactNode = leadingImage ? <img className={styles.image} data-shape={imageShape} src={leadingImage} alt="" /> : null;
  const autoCheck = !bordered && selectionRole !== "none" && !leadingIcon && !leadingImage;
  const outlineArtwork = isSelected && !!(leadingImage || (leadingIcon && leadingIcon !== "check"));
  const glyph = autoCheck && isSelected ? "check" : leadingIcon;
  const icon: ReactNode = !leadingImage && glyph ? <Icon name={glyph} size="var(--_glyph)" weight={iconWeight} className={styles.icon} /> : null;

  const surface = (
    <span
      className={[styles.surface, styles.root, className].filter(Boolean).join(" ")}
      data-size={size}
      data-selected={!disabled && isSelected}
      // Bold follows the value even when disabled, so disabling a selected chip keeps its width.
      data-label-weight={isSelected ? "bold" : "regular"}
      data-bordered={bordered || outlineArtwork}
      data-disabled={disabled}
    >
      <button
        {...rest}
        {...selectionAttrs}
        type="button"
        className={styles.main}
        data-reserve-check={autoCheck && !isSelected}
        disabled={disabled}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented || selectionRole === "none") return;
          // A radio is set by its group: activating a selected one does not clear it.
          const next = selectionRole === "radio" ? true : !isSelected;
          if (selected === undefined) setInner(next);
          onSelectedChange?.(next);
        }}
      >
        {icon}
        <span className={styles.content}>
          {image}
          <span className={styles.text}>
            <span className={styles.label}>{label}</span>
            {secondaryText && <span className={styles.secondary}>{secondaryText}</span>}
          </span>
        </span>
        {!onRemove && trailingIcon && <Icon name={trailingIcon} size="var(--_glyph)" weight={iconWeight} className={styles.icon} />}
      </button>
      {onRemove && (
        <button type="button" className={styles.remove} aria-label={`Remove ${label}`} disabled={disabled} onClick={onRemove}>
          <Icon name="close" size="var(--_glyph)" weight={iconWeight} />
        </button>
      )}
    </span>
  );

  // Both weights share a grid cell. Only the live surface draws a border or
  // handles input. The secondary line already contributes to both states.
  return (
    <span className={styles.slot} data-chip-slot="">
      <span className={styles.alignment}>{surface}</span>
      <span
        aria-hidden="true"
        className={`${styles.root} ${styles.reserve}`}
        data-size={size}
        data-label-weight={isSelected ? "regular" : "bold"}
      >
        {(autoCheck || icon) && <span className={styles.glyphSpace} />}
        <span className={styles.content}>
          {image && <span className={styles.image} />}
          <span className={styles.label}>{label}</span>
        </span>
        {(onRemove || trailingIcon) && <span className={styles.glyphSpace} />}
      </span>
    </span>
  );
}
