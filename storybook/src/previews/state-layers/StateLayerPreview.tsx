import type { SelectHTMLAttributes } from "react";
import { Icon } from "../../components/Icon/Icon";
import { Slider } from "../../components/Slider/Slider";
import styles from "./StateLayerPreview.module.css";

export function PreviewSelect({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className={[styles.select, className].filter(Boolean).join(" ")}>
      <select {...props} />
      <Icon name="chevron-down" weight={500} size="var(--icon-xs)" />
    </span>
  );
}

export function OpacitySlider({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <Slider
      label={label}
      value={value}
      min={0}
      max={100}
      step={1}
      showTooltip={false}
      formatValue={v => `${v}%`}
      onChange={next => { if (typeof next === "number") onChange(next); }}
    />
  );
}
