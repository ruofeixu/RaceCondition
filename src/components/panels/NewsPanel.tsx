import { useTranslation } from 'react-i18next';
import type { GameState } from '@/types';
import { quarterLabel } from '@/engine';

interface NewsPanelProps {
  state: GameState;
}

/** 新闻流（§11.3）。 */
export function NewsPanel({ state }: NewsPanelProps) {
  const { t } = useTranslation();
  const { global } = state;
  const lines: string[] = [];

  if (global.globalRiskIndex >= 85) lines.push(t('news.risk.emergency'));
  else if (global.globalRiskIndex >= 70) lines.push(t('news.risk.high'));
  else if (global.globalRiskIndex >= 50) lines.push(t('news.risk.medium'));
  else lines.push(t('news.risk.low'));

  if (global.agiProgress >= 80) lines.push(t('news.agi.near'));
  if (global.incidentsLastTurn > 0) {
    lines.push(
      t('news.incidentsLastTurn', { count: global.incidentsLastTurn }),
    );
  }
  if (global.intlCooperation >= 60) lines.push(t('news.cooperation'));

  return (
    <div className="glitch-target rounded-lg border border-neutral-800 bg-neutral-950/60 p-4">
      <h2 className="mb-2 font-mono text-sm tracking-widest text-neutral-300">
        {t('news.title', { quarter: quarterLabel(state.currentTurn) })}
      </h2>
      <ul className="flex flex-col gap-2">
        {lines.map((h, i) => (
          <li
            key={i}
            className="border-l-2 border-neutral-700 pl-3 text-xs leading-relaxed text-neutral-400"
          >
            {h}
          </li>
        ))}
      </ul>
    </div>
  );
}
