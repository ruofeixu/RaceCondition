import { useTranslation } from 'react-i18next';
import type { GlobalState } from '@/types';
import { ProgressBar } from '@/components/ui';

interface GlobalPanelProps {
  global: GlobalState;
}

function riskColor(risk: number): string {
  if (risk >= 85) return '#ff003c';
  if (risk >= 70) return '#ff6b6b';
  if (risk >= 50) return '#ffd166';
  return '#4ecdc4';
}

/** 全球仪表盘（§11.2 右栏 / §4.2）。 */
export function GlobalPanel({ global }: GlobalPanelProps) {
  const { t } = useTranslation();

  return (
    <div className="glitch-target flex flex-col gap-3 rounded-lg border border-neutral-800 bg-neutral-950/60 p-4">
      <h2 className="font-mono text-sm tracking-widest text-neutral-300">
        {t('panel.global')}
      </h2>

      <ProgressBar
        label={t('global.risk')}
        value={global.globalRiskIndex}
        color={riskColor(global.globalRiskIndex)}
      />
      <ProgressBar
        label={t('global.agi')}
        value={global.agiProgress}
        color="#ff6b6b"
      />
      <ProgressBar
        label={t('global.cooperation')}
        value={global.intlCooperation}
        color="#4ecdc4"
      />
      <ProgressBar
        label={t('global.geopolitical')}
        value={global.geopoliticalTension}
        color="#ffd166"
      />

      <div className="flex flex-col gap-1 border-t border-neutral-800 pt-2 text-xs text-neutral-500">
        <div className="flex justify-between">
          <span>{t('global.regulation')}</span>
          <span className="glitch-number font-mono text-ink">
            {global.regulationLevel}/5
          </span>
        </div>
        <div className="flex justify-between">
          <span>{t('global.totalIncidents')}</span>
          <span className="glitch-number font-mono text-ink">
            {global.totalIncidents}
          </span>
        </div>
      </div>
    </div>
  );
}
