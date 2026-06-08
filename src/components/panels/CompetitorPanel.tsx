import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CompanyState, IntelMethod, IntelReport } from '@/types';
import { intelUnavailableReason } from '@/engine';
import { INTEL } from '@/data/config';
import { useGameStore } from '@/stores';

interface CompetitorPanelProps {
  opponents: CompanyState[];
  agiProgress: number;
}

const METHODS: IntelMethod[] = ['poach', 'espionage', 'govShare'];

/** 行业仪表盘（§6.5）+ 情报系统（§6.4）。 */
export function CompetitorPanel({ opponents, agiProgress }: CompetitorPanelProps) {
  const { t } = useTranslation();
  const intel = useGameStore((s) => s.state?.intel ?? {});
  const runIntel = useGameStore((s) => s.runIntel);
  const state = useGameStore((s) => s.state);
  const [openId, setOpenId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  const ranked = [...opponents].sort((a, b) => b.valuation - a.valuation);

  const fuzz = (c: CompanyState) => {
    const h = c.id.split('').reduce((s, ch) => s + ch.charCodeAt(0), 0);
    const factor = 0.8 + ((h % 40) / 100);
    return c.marketShare * factor;
  };

  const methodLabel = (m: IntelMethod) => t(`competitor.method.${m}.label`);
  const methodDesc = (m: IntelMethod) => {
    switch (m) {
      case 'poach':
        return t('competitor.method.poach.desc', { cost: INTEL.poach.cashCost });
      case 'espionage':
        return t('competitor.method.espionage.desc', {
          cost: INTEL.espionage.cashCost,
        });
      case 'govShare':
        return t('competitor.method.govShare.desc', {
          gov: INTEL.govShare.governanceRequirement,
        });
    }
  };

  const handleIntel = (opponentId: string, method: IntelMethod) => {
    const res = runIntel(opponentId, method);
    if (!res.ok) {
      setFeedback((f) => ({ ...f, [opponentId]: res.reason ?? 'Failed' }));
    } else {
      setFeedback((f) => ({ ...f, [opponentId]: '' }));
    }
  };

  return (
    <div className="glitch-target rounded-lg border border-neutral-800 bg-neutral-950/60 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-mono text-sm tracking-widest text-neutral-300">
          {t('panel.competitors')}
        </h2>
        <span className="text-xs text-neutral-500">
          {t('competitor.agiProgress')}
          <span className="glitch-number font-mono text-warn">
            {Math.round(agiProgress)}
          </span>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {ranked.map((c, i) => {
          const report = intel[c.id];
          const isOpen = openId === c.id;
          return (
            <div
              key={c.id}
              className={`rounded border p-2 ${
                c.active ? 'border-neutral-800' : 'border-danger/40 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-neutral-300">
                  #{i + 1} {c.name}
                </span>
                <span className="text-[10px] text-neutral-600">{c.region}</span>
              </div>
              <div className="mt-1 flex justify-between text-[11px] text-neutral-500">
                <span>
                  {t('competitor.valuation', {
                    value: Math.round(c.valuation),
                  })}
                </span>
                <span>
                  {t('competitor.share', { value: fuzz(c).toFixed(1) })}
                </span>
              </div>
              {c.totalIncidents > 0 && (
                <div className="mt-1 text-[11px] text-warn">
                  {t('competitor.recentIncidents', { count: c.totalIncidents })}
                </div>
              )}
              {!c.active && (
                <div className="mt-1 text-[11px] text-danger">
                  {t('competitor.inactive')}
                </div>
              )}

              {report && c.active && <IntelDisplay report={report} />}

              {c.active && (
                <div className="mt-2">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : c.id)}
                    className="text-[10px] font-mono text-accent hover:underline"
                  >
                    {isOpen
                      ? t('competitor.collapseIntel')
                      : t('competitor.getIntel')}
                  </button>
                  {isOpen && (
                    <div className="mt-1 flex flex-col gap-1">
                      {METHODS.map((m) => {
                        const reason = state
                          ? intelUnavailableReason(state, c.id, m)
                          : undefined;
                        return (
                          <button
                            key={m}
                            type="button"
                            disabled={!!reason}
                            onClick={() => handleIntel(c.id, m)}
                            title={methodDesc(m)}
                            className={`rounded border px-1.5 py-1 text-left text-[10px] ${
                              reason
                                ? 'cursor-not-allowed border-neutral-900 text-neutral-700'
                                : 'border-neutral-700 text-neutral-300 hover:border-accent hover:text-accent'
                            }`}
                          >
                            <span className="font-mono">{methodLabel(m)}</span>
                            <span className="ml-1 text-neutral-600">
                              {reason ?? methodDesc(m)}
                            </span>
                          </button>
                        );
                      })}
                      {feedback[c.id] && (
                        <span className="text-[10px] text-danger">
                          {feedback[c.id]}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function IntelDisplay({ report }: { report: IntelReport }) {
  const { t } = useTranslation();
  return (
    <div className="mt-2 rounded border border-accent/30 bg-accent/5 p-1.5 text-[10px]">
      <div className="font-mono text-accent">
        {t('competitor.intel.turn', { turn: report.gatheredTurn })}
      </div>
      {report.capability !== undefined && (
        <div className="text-neutral-300">
          {t('competitor.intel.capability', { value: report.capability })}
        </div>
      )}
      {report.alignment !== undefined && (
        <div className="text-neutral-300">
          {t('competitor.intel.alignment', { value: report.alignment })}
        </div>
      )}
      {report.apAllocation && (
        <div className="text-neutral-300">
          {t('competitor.intel.apTendency', {
            cap: Math.round(report.apAllocation.capability),
            align: Math.round(report.apAllocation.alignment),
            deploy: Math.round(report.apAllocation.deployment),
            gov: Math.round(report.apAllocation.governance),
          })}
        </div>
      )}
      <div className="text-neutral-600">{report.accuracyLabel}</div>
      {report.exposed && (
        <div className="text-danger">{t('competitor.intel.exposed')}</div>
      )}
    </div>
  );
}
