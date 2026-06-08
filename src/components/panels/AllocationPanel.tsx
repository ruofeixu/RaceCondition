import { useTranslation } from 'react-i18next';
import { Minus, Plus } from 'lucide-react';
import type { APAllocation } from '@/types';

interface AllocationPanelProps {
  allocation: APAllocation;
  totalAp: number;
  onChange: (alloc: APAllocation) => void;
}

const DIMENSION_KEYS: {
  key: keyof APAllocation;
  labelKey: string;
  descKey: string;
  color: string;
}[] = [
  {
    key: 'capability',
    labelKey: 'alloc.dim.capability.label',
    descKey: 'alloc.dim.capability.desc',
    color: '#00ff9d',
  },
  {
    key: 'alignment',
    labelKey: 'alloc.dim.alignment.label',
    descKey: 'alloc.dim.alignment.desc',
    color: '#4ecdc4',
  },
  {
    key: 'deployment',
    labelKey: 'alloc.dim.deployment.label',
    descKey: 'alloc.dim.deployment.desc',
    color: '#ffd166',
  },
  {
    key: 'governance',
    labelKey: 'alloc.dim.governance.label',
    descKey: 'alloc.dim.governance.desc',
    color: '#a78bfa',
  },
];

/** AP 分配面板（§4.3 / §11.3）。 */
export function AllocationPanel({
  allocation,
  totalAp,
  onChange,
}: AllocationPanelProps) {
  const { t } = useTranslation();
  const sum =
    allocation.capability +
    allocation.alignment +
    allocation.deployment +
    allocation.governance;
  const remaining = totalAp - sum;

  const adjust = (key: keyof APAllocation, delta: number) => {
    const nextVal = allocation[key] + delta;
    if (nextVal < 0) return;
    if (delta > 0 && remaining <= 0) return;
    onChange({ ...allocation, [key]: nextVal });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-mono text-sm tracking-widest text-neutral-300">
          {t('panel.allocation')}
        </h2>
        <span
          className={`font-mono text-sm ${
            remaining === 0 ? 'text-accent' : 'text-warn'
          }`}
        >
          {t('alloc.remainingAp', { remaining, total: totalAp })}
        </span>
      </div>

      {DIMENSION_KEYS.map((dim) => {
        const value = allocation[dim.key];
        const label = t(dim.labelKey);
        return (
          <div key={dim.key} className="flex items-center gap-3">
            <div className="w-40 shrink-0">
              <div className="text-sm" style={{ color: dim.color }}>
                {label}
              </div>
              <div className="text-[11px] text-neutral-600">
                {t(dim.descKey)}
              </div>
            </div>

            <button
              aria-label={t('alloc.decrease', { label })}
              onClick={() => adjust(dim.key, -1)}
              disabled={value <= 0}
              className="flex h-7 w-7 items-center justify-center rounded border border-neutral-700 text-neutral-300 hover:border-neutral-500 disabled:opacity-30"
            >
              <Minus size={14} />
            </button>

            <div className="flex-1">
              <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-800">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${(value / totalAp) * 100}%`,
                    backgroundColor: dim.color,
                  }}
                />
              </div>
            </div>

            <span className="w-6 text-center font-mono text-sm text-ink">
              {value}
            </span>

            <button
              aria-label={t('alloc.increase', { label })}
              onClick={() => adjust(dim.key, 1)}
              disabled={remaining <= 0}
              className="flex h-7 w-7 items-center justify-center rounded border border-neutral-700 text-neutral-300 hover:border-neutral-500 disabled:opacity-30"
            >
              <Plus size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
