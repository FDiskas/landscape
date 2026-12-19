import type { CSSProperties } from "react";

export interface SliderProps {
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly value: number;
  readonly unit?: string;
  readonly format?: (value: number) => string;
  readonly warning?: string | null;
  readonly onChange: (value: number) => void;
}

function decimalsOf(step: number): number {
  return step >= 1 ? 0 : Math.min(2, Math.ceil(-Math.log10(step)));
}

export function Slider({ label, min, max, step, value, unit = "", format, warning, onChange }: SliderProps) {
  const fill = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const shown = format ? format(value) : `${value.toFixed(decimalsOf(step))}${unit}`;
  return (
    <label className="slider">
      <span className="slider-head">
        <span>{label}</span>
        <output>{shown}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ "--fill": `${fill}%` } as CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {warning && (
        <span className="slider-warning" role="status">
          {warning}
        </span>
      )}
    </label>
  );
}
