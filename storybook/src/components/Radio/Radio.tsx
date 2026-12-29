import { Choice, type ChoiceProps } from "../Choice";

export type RadioProps = ChoiceProps & {
  /** Radios sharing a name are mutually exclusive. */
  name: string;
};

/** Radio Material (Figma 3255:206). See components/radio.md. */
export function Radio(props: RadioProps) {
  return <Choice {...props} type="radio" />;
}
