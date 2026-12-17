import { useId, useRef, type FormEvent, type InputHTMLAttributes, type Ref } from "react";
import { Icon, type IconName } from "../Icon/Icon";
import styles from "./SearchBar.module.css";

export type SearchBarProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> & {
  /** Medium (48) for page-level search, Small (40) inside sheets, list headers and top app bars. */
  size?: "md" | "sm";
  /** Default is the grey pill on white pages. Inverse is a solid white pill over a dark header or a hero photo. */
  surface?: "default" | "inverse";
  /** Says what can be searched. Shown whenever the bar is empty. */
  placeholder?: string;
  /** Leading=Back: the search glyph becomes a back arrow that leaves search. */
  onBack?: () => void;
  /** Accessible name of the back arrow. */
  backLabel?: string;
  /** The trailing action at rest, such as mic or a filter. Hidden while typing, when Clear takes its place. */
  trailingIcon?: IconName;
  /** Accessible name of the trailing action, such as "Search by voice". */
  trailingIconLabel?: string;
  onTrailingIconClick?: () => void;
  /** Accessible name of the Clear button. */
  clearLabel?: string;
  /** Called after Clear empties the bar. onChange also fires, with an empty value. */
  onClear?: () => void;
  /** Shows a Cancel text button beside the bar while it is active (the iOS pattern). Cancel empties the bar and blurs it. */
  onCancel?: () => void;
  cancelLabel?: string;
  /** Called with the query on Enter, the search key on mobile keyboards. */
  onSearch?: (query: string) => void;
  ref?: Ref<HTMLInputElement>;
};

/**
 * SearchBar: components/search-bar.md (Figma 3382:483). A search form around a native input.
 * Active is :focus-within, Typing is focus with a query and Filled is a query without focus;
 * CSS reads all three from the input, so the bar works controlled or uncontrolled.
 */
export function SearchBar({
  size = "md",
  surface = "default",
  placeholder = "Search",
  onBack,
  backLabel = "Back",
  trailingIcon,
  trailingIconLabel,
  onTrailingIconClick,
  clearLabel = "Clear",
  onClear,
  onCancel,
  cancelLabel = "Cancel",
  onSearch,
  disabled = false,
  className,
  ref: forwardedRef,
  "aria-label": ariaLabel = "Search",
  id,
  ...rest
}: SearchBarProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const ref = useRef<HTMLInputElement | null>(null);
  const setRef = (node: HTMLInputElement | null) => {
    ref.current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };
  const empty = () => {
    const input = ref.current;
    if (!input) return;
    // Set through the native setter and fire an input event, so a controlled bar's onChange runs too.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const clear = () => {
    empty();
    onClear?.();
    ref.current?.focus();
  };
  const cancel = () => {
    empty();
    ref.current?.blur();
    onCancel?.();
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch?.(ref.current?.value ?? "");
  };
  const iconSize = "var(--_icon-size)";
  return (
    <form
      role="search"
      className={[styles.root, className].filter(Boolean).join(" ")}
      data-size={size}
      data-surface={surface}
      data-disabled={disabled}
      onSubmit={submit}
    >
      {/* The bar is a label for the input, so a tap anywhere on the pill focuses it. */}
      <label htmlFor={inputId} className={styles.bar}>
        {onBack ? (
          <button type="button" className={`${styles.action} ${styles.back}`} aria-label={backLabel} onClick={onBack} disabled={disabled}>
            <Icon name="arrow-back" size={iconSize} />
          </button>
        ) : (
          <Icon name="search" size={iconSize} className={styles.icon} />
        )}
        <input
          {...rest}
          ref={setRef}
          id={inputId}
          type="search"
          enterKeyHint="search"
          className={styles.input}
          placeholder={placeholder}
          aria-label={ariaLabel}
          disabled={disabled}
        />
        <button type="button" className={`${styles.action} ${styles.clear}`} aria-label={clearLabel} onClick={clear}>
          <Icon name="cancel" size={iconSize} />
        </button>
        {trailingIcon &&
          (onTrailingIconClick ? (
            <button type="button" className={`${styles.action} ${styles.trailing}`} aria-label={trailingIconLabel} onClick={onTrailingIconClick} disabled={disabled}>
              <Icon name={trailingIcon} size={iconSize} />
            </button>
          ) : (
            <Icon name={trailingIcon} size={iconSize} className={`${styles.icon} ${styles.trailing}`} />
          ))}
      </label>
      {onCancel && (
        // preventDefault on mousedown keeps focus in the input, so the bar stays active until the click lands.
        <button type="button" className={styles.cancel} onMouseDown={(event) => event.preventDefault()} onClick={cancel}>
          {cancelLabel}
        </button>
      )}
    </form>
  );
}
