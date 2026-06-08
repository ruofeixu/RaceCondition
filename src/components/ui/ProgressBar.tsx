interface ProgressBarProps {
  value: number; // 0-100
  max?: number;
  /** 自定义颜色（hex 或 tailwind 类前的颜色变量） */
  color?: string;
  label?: string;
  showValue?: boolean;
}

export function ProgressBar({
  value,
  max = 100,
  color = '#00ff9d',
  label,
  showValue = true,
}: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="w-full">
      {label && (
        <div className="mb-1 flex items-center justify-between text-xs text-neutral-400">
          <span>{label}</span>
          {showValue && (
            <span className="glitch-number font-mono text-ink">
              {Math.round(value)}
            </span>
          )}
        </div>
      )}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-800">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
