import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TurnReport } from '@/engine';
import { Modal } from '@/components/ui';
import { AP_MODIFIERS } from '@/data/config';

interface TurnReportModalProps {
  report: TurnReport | null;
  onClose: () => void;
}

function Delta({ value, unit = '' }: { value: number; unit?: string }) {
  if (value === 0) return <span className="text-neutral-500">±0</span>;
  const positive = value > 0;
  const color = positive ? 'text-green-400' : 'text-red-400';
  return (
    <span className={`font-mono ${color}`}>
      {positive ? '+' : ''}
      {unit === '$' ? `$${Math.round(value)}` : `${Math.round(value)}${unit}`}
    </span>
  );
}

const SEVERITY_STYLES: Record<string, string> = {
  minor: 'border-yellow-700/50 bg-yellow-950/30 text-yellow-400',
  major: 'border-orange-600/50 bg-orange-950/30 text-orange-400',
  critical: 'border-red-600/50 bg-red-950/30 text-red-400',
};

/** 回合结算摘要弹窗（§11 UI 规范）。 */
export function TurnReportModal({ report, onClose }: TurnReportModalProps) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (report) setVisible(true);
  }, [report]);

  if (!report || !visible) return null;

  const {
    quarter,
    incidents,
    playerDeltas,
    globalBefore,
    globalAfter,
    playerDeceived,
  } = report;
  const riskDelta = globalAfter.globalRiskIndex - globalBefore.globalRiskIndex;
  const agiDelta = globalAfter.agiProgress - globalBefore.agiProgress;
  const hasIncidents = incidents.length > 0;
  const playerIncidents = incidents.filter((i) => i.companyId === 'player');

  const handleClose = () => {
    setVisible(false);
    onClose();
  };

  return (
    <Modal open={visible} onClose={handleClose}>
      <div className="flex flex-col gap-4">
        <h2 className="font-mono text-base tracking-widest text-neutral-200">
          {quarter}{' '}
          <span className="text-neutral-500">· {t('report.quarterSummary')}</span>
        </h2>

        <section>
          <h3 className="mb-2 font-mono text-xs tracking-widest text-neutral-500 uppercase">
            {t('report.changes')}
          </h3>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-neutral-400">{t('res.capability')}</span>
              <Delta value={playerDeltas.capabilityGain} />
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-neutral-400">{t('res.alignment')}</span>
              <Delta value={playerDeltas.alignmentGain} />
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-neutral-400">{t('res.cash')}</span>
              <Delta value={playerDeltas.cashDelta} unit="$" />
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-neutral-400">{t('res.valuation')}</span>
              <Delta value={playerDeltas.valuationDelta} unit="$" />
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-neutral-400">{t('res.publicTrust')}</span>
              <Delta value={playerDeltas.publicTrustDelta} />
            </div>
          </div>
        </section>

        <section className="border-t border-neutral-800 pt-3">
          <h3 className="mb-2 font-mono text-xs tracking-widest text-neutral-500 uppercase">
            {t('report.global')}
          </h3>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-neutral-400">{t('global.risk')}</span>
              <Delta value={riskDelta} />
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-neutral-400">{t('global.agi')}</span>
              <Delta value={agiDelta} />
            </div>
          </div>
        </section>

        {hasIncidents && (
          <section className="border-t border-neutral-800 pt-3">
            <h3 className="mb-2 font-mono text-xs tracking-widest text-neutral-500 uppercase">
              {t('report.incidents')}
            </h3>
            <ul className="flex flex-col gap-2">
              {incidents.map((inc, i) => (
                <li
                  key={i}
                  className={`rounded border px-3 py-2 text-sm ${SEVERITY_STYLES[inc.severity]}`}
                >
                  <span className="mr-2 font-mono text-xs font-semibold uppercase">
                    [{t(`report.severity.${inc.severity}`)}]
                  </span>
                  {inc.description}
                  {inc.companyId !== 'player' && (
                    <span className="ml-1 text-xs opacity-60">
                      {t('report.competitor')}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {playerDeceived && (
          <section className="rounded border border-neutral-700 bg-neutral-900/60 px-3 py-2">
            <p className="font-mono text-xs text-neutral-500">
              <span className="mr-1 text-yellow-500">⚠</span>
              {t('report.deceptionHint')}
            </p>
          </section>
        )}

        {playerIncidents.some((i) => i.severity !== 'minor') && (
          <section className="rounded border border-red-800/60 bg-red-950/30 px-3 py-2">
            <p className="font-mono text-xs text-red-400">
              <span className="mr-1">🔴</span>
              {t('report.regulationWarning', {
                turns: AP_MODIFIERS.incidentPenaltyDuration,
              })}
            </p>
          </section>
        )}

        <button
          type="button"
          onClick={handleClose}
          className="mt-1 w-full rounded border border-neutral-700 py-2 font-mono text-sm text-neutral-300 transition-colors hover:border-accent hover:text-accent"
        >
          {t('report.confirm')}
        </button>
      </div>
    </Modal>
  );
}
