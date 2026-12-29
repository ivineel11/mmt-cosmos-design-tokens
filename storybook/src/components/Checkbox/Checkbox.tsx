import { Choice, type ChoiceProps } from "../Choice";

export type CheckboxProps = ChoiceProps & {
  /** Partly checked parent. The native input exposes the mixed state. */
  indeterminate?: boolean;
};

/** Checkbox Material (Figma 3250:290). See components/checkbox.md. */
export function Checkbox(props: CheckboxProps) {
  return <Choice {...props} type="checkbox" />;
}
