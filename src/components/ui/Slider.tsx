interface SliderProps {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  color?: string;
  disabled?: boolean;
}

/** 基础范围滑块。AP 分配的整数和约束由 AllocationPanel 用步进器实现。 */
export function Slider({
  value,
  min = 0,
  max,
  onChange,
  color = '#00ff9d',
  disabled,
}: SliderProps) {
  return (
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(Number(e.target.value))}
      className="h-1 w-full cursor-pointer appearance-none rounded-full bg-neutral-800 accent-accent disabled:cursor-not-allowed"
      style={{ accentColor: color }}
    />
  );
}
