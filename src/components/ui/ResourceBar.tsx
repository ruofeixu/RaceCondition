import { ArrowDown, ArrowUp, Minus } from 'lucide-react';

interface ResourceBarProps {
  label: string;
  value: number;
  /** 与上一回合相比的变化，用于箭头与趋势 */
  delta?: number;
  unit?: string;
  color?: string;
}

export function ResourceBar({
  label,
  value,
  delta,
  unit,
  color = '#e5e5e5',
}: ResourceBarProps) {
  const trend =
    delta === undefined || Math.abs(delta) < 0.01
      ? 'flat'
      : delta > 0
        ? 'up'
        : 'down';

  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-xs text-neutral-400">{label}</span>
      <span className="glitch-number flex items-center gap-1 font-mono text-sm">
        <span style={{ color }}>
          {unit === '$' ? '$' : ''}
          {Math.round(value)}
          {unit && unit !== '$' ? unit : ''}
        </span>
        {trend === 'up' && <ArrowUp size={12} className="text-accent" />}
        {trend === 'down' && <ArrowDown size={12} className="text-warn" />}
        {trend === 'flat' && <Minus size={12} className="text-neutral-600" />}
      </span>
    </div>
  );
}
