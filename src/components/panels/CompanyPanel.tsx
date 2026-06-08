import { useTranslation } from 'react-i18next';
import type { CompanyState } from '@/types';
import { ResourceBar, ProgressBar } from '@/components/ui';

interface CompanyPanelProps {
  company: CompanyState;
}

function useAlignmentStyle(company: CompanyState): {
  color: string;
  flickerClass: string;
} {
  const gap = company.capability - company.alignment;
  if (gap >= 40) {
    return { color: '#ff6b6b', flickerClass: 'glitch-number' };
  }
  if (gap >= 25) {
    return { color: '#ffd166', flickerClass: '' };
  }
  if (gap >= 15) {
    return { color: '#a8d5b5', flickerClass: '' };
  }
  return { color: '#4ecdc4', flickerClass: '' };
}

/** 公司状态面板（§11.2 左栏）。 */
export function CompanyPanel({ company }: CompanyPanelProps) {
  const { t } = useTranslation();
  const { color: alignColor, flickerClass } = useAlignmentStyle(company);

  return (
    <div className="glitch-target flex flex-col gap-3 rounded-lg border border-neutral-800 bg-neutral-950/60 p-4">
      <div className="flex items-baseline justify-between">
        <h2 className="font-mono text-sm tracking-widest text-neutral-300">
          {company.name}
        </h2>
        <span className="text-xs text-neutral-600">{company.region}</span>
      </div>

      <div>
        <ResourceBar
          label={t('res.cash')}
          value={company.cash}
          unit="$"
          color="#4ecdc4"
        />
        <ResourceBar
          label={t('res.valuation')}
          value={company.valuation}
          unit="$"
        />
        <ResourceBar
          label={t('res.marketShare')}
          value={company.marketShare}
          unit="%"
        />
        <ResourceBar label={t('res.morale')} value={company.morale} />
        <ResourceBar
          label={t('res.publicTrust')}
          value={company.publicTrust}
        />
      </div>

      <div className="flex flex-col gap-2 border-t border-neutral-800 pt-3">
        <ProgressBar
          label={t('res.capability')}
          value={company.capability}
          color="#00ff9d"
        />
        <div className={flickerClass}>
          <ProgressBar
            label={t('res.alignment')}
            value={company.alignment}
            color={alignColor}
          />
        </div>
        <ProgressBar
          label={t('res.deployment')}
          value={company.deployment}
          color="#ffd166"
        />
        <ProgressBar
          label={t('res.governance')}
          value={company.governance}
          color="#a78bfa"
        />
      </div>

      <div className="flex justify-between border-t border-neutral-800 pt-2 text-xs text-neutral-500">
        <span>{t('res.totalIncidents')}</span>
        <span className="glitch-number font-mono">{company.totalIncidents}</span>
      </div>
    </div>
  );
}
