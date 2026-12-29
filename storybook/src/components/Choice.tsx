import { useEffect, useId, useRef, type InputHTMLAttributes } from "react";
import "./label-alignment";
import styles from "./Choice.module.css";

export type ChoiceProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> & {
  /** Omit only for a bare control with an accessible name such as aria-label. */
  label?: string;
  /** Supporting copy, or the error message when invalid. */
  description?: string;
  size?: "small" | "medium" | "large";
  /** Recolour the glyph and description. Disabled takes precedence. */
  invalid?: boolean;
  /** Use span inside a List row that already supplies the label. */
  wrapper?: "label" | "span";
};

type ChoiceInput = ChoiceProps & (
  | { type: "checkbox"; indeterminate?: boolean }
  | { type: "radio"; name: string; indeterminate?: never }
);

/** Both Material controls follow the native input, including uncontrolled changes. */
export function Choice({
  type, label, description, size = "medium", invalid = false, disabled = false,
  indeterminate = false, wrapper: Wrapper = "label", className, id, ...rest
}: ChoiceInput) {
  const ref = useRef<HTMLInputElement>(null);
  const autoId = useId();
  const inputId = id ?? autoId;
  const descriptionId = description ? `${inputId}-description` : undefined;
  // Keep the supporting copy out of the accessible name when the label wraps both lines.
  const labelId = label && description && !rest["aria-label"] && !rest["aria-labelledby"]
    ? `${inputId}-label` : undefined;
  useEffect(() => {
    if (type === "checkbox" && ref.current) ref.current.indeterminate = indeterminate;
  }, [type, indeterminate]);

  return (
    <Wrapper
      className={[styles.field, styles[type], className].filter(Boolean).join(" ")}
      data-size={size} data-invalid={invalid} data-disabled={disabled}
    >
      <input
        {...rest}
        ref={ref}
        id={inputId}
        type={type}
        className={styles.input}
        disabled={disabled}
        aria-invalid={invalid && !disabled ? true : undefined}
        aria-labelledby={rest["aria-labelledby"] ?? labelId}
        aria-describedby={[rest["aria-describedby"], descriptionId].filter(Boolean).join(" ") || undefined}
      />
      <span className={styles.control} aria-hidden="true" />
      {(label || description) && (
        <span className={styles.text}>
          {label && <span id={labelId} className={styles.label}>{label}</span>}
          {description && <span id={descriptionId} className={styles.description}>{description}</span>}
        </span>
      )}
    </Wrapper>
  );
}
