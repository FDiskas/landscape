import { memo, type CSSProperties } from "react";

export interface SliderProps {
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly value: number;
  readonly unit?: string;
  readonly format?: (value: number) => string;
  readonly warning?: string | null;
  readonly active?: boolean;
  readonly onDragStart?: () => void;
  readonly onChange: (value: number) => void;
}

function decimalsOf(step: number): number {
  return step >= 1 ? 0 : Math.min(2, Math.ceil(-Math.log10(step)));
}

export const Slider = memo(function Slider({
  label,
  min,
  max,
  step,
  value,
  unit = "",
  format,
  warning,
  active = false,
  onDragStart,
  onChange,
}: SliderProps) {
  const fill = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const shown = format ? format(value) : `${value.toFixed(decimalsOf(step))}${unit}`;
  return (
    <label className={active ? "slider slider-active" : "slider"}>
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
        onPointerDown={onDragStart}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {warning && (
        <span className="slider-warning" role="status">
          {warning}
        </span>
      )}
    </label>
  );
});
