import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameStore, useSettingsStore } from '@/stores';
import {
  computeGlitchPlan,
  computeGlitchStage,
  effectiveGlitchStage,
  quarterLabel,
} from '@/engine';
import { TOTAL_TURNS } from '@/data/config';
import {
  CompanyPanel,
  GlobalPanel,
  CompetitorPanel,
  NewsPanel,
  AllocationPanel,
} from '@/components/panels';
import { EventCard, TurnReportModal, BriefingModal } from '@/components/cards';
import { GlitchOverlay, ScreenShake } from '@/components/effects';
import { Button } from '@/components/ui';

export function GameScreen() {
  const { t } = useTranslation();
  const state = useGameStore((s) => s.state);
  const allocationDraft = useGameStore((s) => s.allocationDraft);
  const eventChoices = useGameStore((s) => s.eventChoices);
  const setAllocation = useGameStore((s) => s.setAllocation);
  const chooseEvent = useGameStore((s) => s.chooseEvent);
  const endTurn = useGameStore((s) => s.endTurn);
  const lastReport = useGameStore((s) => s.lastReport);
  const dismissReport = useGameStore((s) => s.dismissReport);

  const [briefingOpen, setBriefingOpen] = useState(false);

  useEffect(() => {
    if (state?.currentTurn === 1 && state.history.length === 0) {
      setBriefingOpen(true);
    }
  }, [state?.seed, state?.currentTurn, state?.history.length]);

  const glitchIntensity = useSettingsStore((s) => s.glitchIntensity);

  const glitchStage = useMemo(() => {
    if (!state) return 0;
    const raw = computeGlitchStage(state.global, false);
    return effectiveGlitchStage(raw, glitchIntensity);
  }, [state, glitchIntensity]);

  // 交互失控计划：与引擎用相同 (seed, turn, stage) 推导，确保锁定/隐藏一致
  const glitchPlan = useMemo(() => {
    if (!state) return null;
    return computeGlitchPlan(
      state.seed,
      state.currentTurn,
      glitchStage,
      state.currentEvents.map((e) => ({
        id: e.id,
        choiceIds: e.choices.map((c) => c.id),
      })),
    );
  }, [state, glitchStage]);

  if (!state) return null;

  const ap = state.player.apThisTurn;
  const sum =
    allocationDraft.capability +
    allocationDraft.alignment +
    allocationDraft.deployment +
    allocationDraft.governance;
  const allocationValid = sum === ap;
  const allEventsChosen = state.currentEvents.every((e) => eventChoices[e.id]);
  const canEndTurn = allocationValid && allEventsChosen;

  return (
    <div className="min-h-screen">
      <BriefingModal open={briefingOpen} onClose={() => setBriefingOpen(false)} />
      <TurnReportModal report={lastReport} onClose={dismissReport} />
      <GlitchOverlay stage={glitchStage} />
      <ScreenShake
        trigger={lastReport?.turn}
        enabled={
          glitchIntensity !== 'off' && (lastReport?.incidents.length ?? 0) > 0
        }
      >
        {/* 顶栏 */}
        <header className="glitch-target flex items-center justify-between border-b border-neutral-800 px-6 py-3">
          <span className="font-mono text-sm text-accent">
            {quarterLabel(state.currentTurn)}
            <span className="ml-2 text-neutral-600">
              {state.currentTurn}/{TOTAL_TURNS}
            </span>
          </span>
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm text-neutral-400">
              {t('game.company')}: {state.player.name}
            </span>
            {glitchPlan?.showFakeHelpIcon && (
              <button
                type="button"
                onClick={() => {
                  /* §9.3 阶段 3：点击无反应的假图标 */
                }}
                aria-hidden
                className="glitch-target flex h-5 w-5 items-center justify-center rounded-full border border-neutral-700 font-mono text-xs text-neutral-500"
              >
                ?
              </button>
            )}
          </div>
        </header>

        <main className="mx-auto grid max-w-7xl grid-cols-1 gap-4 p-4 lg:grid-cols-[260px_1fr_260px]">
          {/* 左：公司状态 */}
          <CompanyPanel company={state.player} />

          {/* 中：主交互区 */}
          <div className="flex flex-col gap-4">
            <div className="rounded-lg border border-neutral-800 bg-neutral-950/60 p-5">
              <AllocationPanel
                allocation={allocationDraft}
                totalAp={ap}
                onChange={setAllocation}
              />
            </div>

            {state.currentEvents.map((event) => {
              const locked = new Set(
                event.choices
                  .map((c) => c.id)
                  .filter((cid) =>
                    glitchPlan?.lockedChoices.has(`${event.id}::${cid}`),
                  ),
              );
              const hidden = new Set(
                event.choices
                  .map((c) => c.id)
                  .filter((cid) =>
                    glitchPlan?.hiddenChoices.has(`${event.id}::${cid}`),
                  ),
              );
              return (
                <EventCard
                  key={event.id}
                  event={event}
                  selectedChoiceId={eventChoices[event.id]}
                  glitchStage={glitchStage}
                  playerCash={state.player.cash}
                  lockedChoiceIds={locked}
                  hiddenChoiceIds={hidden}
                  onChoose={(choiceId) => chooseEvent(event.id, choiceId)}
                />
              );
            })}
          </div>

          {/* 右：全球仪表盘 */}
          <GlobalPanel global={state.global} />
        </main>

        {/* 行业仪表盘 + 新闻 */}
        <section className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 pb-4 lg:grid-cols-[1fr_320px]">
          <CompetitorPanel
            opponents={state.opponents}
            agiProgress={state.global.agiProgress}
          />
          <NewsPanel state={state} />
        </section>

        {/* 结束回合 */}
        <footer className="sticky bottom-0 border-t border-neutral-800 bg-bg/95 px-6 py-4 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <span className="text-xs text-neutral-500">
              {!allocationValid &&
                t('game.allocRemaining', { count: ap - sum })}
              {allocationValid && !allEventsChosen && t('game.eventsPending')}
              {canEndTurn && t('game.readyToEnd')}
            </span>
            <Button variant="primary" disabled={!canEndTurn} onClick={endTurn}>
              {t('game.endTurn')} →
            </Button>
          </div>
        </footer>
      </ScreenShake>
    </div>
  );
}
