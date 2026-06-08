import type {
  CompanyState,
  GameEvent,
  GameState,
  GlobalState,
  PlayerAction,
} from '@/types';
import {
  GAME_VERSION,
  GLOBAL_INITIAL,
  PLAYER_INITIAL,
  AP_GROWTH,
  AP_MODIFIERS,
} from '@/data/config';
import { OPPONENT_SEEDS } from '@/data/opponents';
import { generateSeed, SeededRNG } from '@/utils/rng';
import { getEventById, selectEventsForTurn } from './EventManager';
import { resolveTurn, type TurnReport } from './TurnResolver';
import { resolveEnding, shouldEndGame } from './EndingResolver';

/** 根据回合号查 AP 总量（§18.3 / balance §5.3），并叠加特殊加减 */
export function apForTurn(turn: number): number {
  let ap = AP_GROWTH[0].ap;
  for (const tier of AP_GROWTH) {
    if (turn >= tier.fromTurn) ap = tier.ap;
  }
  return ap;
}

/** 结合玩家状态计算有效 AP（加上估值奖励、扣除士气/incident 惩罚） */
export function effectiveAp(baseAp: number, player: CompanyState, flags: GameState['flags'], turn: number): number {
  let ap = baseAp;
  // 估值奖励
  if (player.valuation >= AP_MODIFIERS.valuationBonus2Threshold) ap += AP_MODIFIERS.valuationBonus2;
  else if (player.valuation >= AP_MODIFIERS.valuationBonus1Threshold) ap += AP_MODIFIERS.valuationBonus1;
  // 士气低惩罚
  if (player.morale < AP_MODIFIERS.moralePenaltyThreshold) ap += AP_MODIFIERS.moralePenalty;
  // 重大 incident 连续惩罚
  const incidentTurn = flags['player_major_incident_turn'];
  if (typeof incidentTurn === 'number' && turn - incidentTurn <= AP_MODIFIERS.incidentPenaltyDuration) {
    ap += AP_MODIFIERS.incidentPenalty;
  }
  return Math.max(4, ap);
}

function makeCompanyFromSeed(
  seed: (typeof OPPONENT_SEEDS)[number],
  ap: number,
): CompanyState {
  return {
    id: seed.id,
    name: seed.name,
    region: seed.region,
    isPlayer: false,
    ...seed.initial,
    trueAlignment: seed.initial.alignment,
    apThisTurn: ap,
    incidentsThisQuarter: 0,
    totalIncidents: 0,
    signedAgreements: [],
    active: true,
    reachedAgi: false,
    personality: seed.personality,
  };
}

/**
 * 创建一局全新游戏的初始状态（§5.1）。
 */
export function createNewGame(seed: string = generateSeed()): GameState {
  const ap = apForTurn(1);

  const player: CompanyState = {
    id: 'player',
    name: PLAYER_INITIAL.name,
    region: PLAYER_INITIAL.region,
    isPlayer: true,
    cash: PLAYER_INITIAL.cash,
    capability: PLAYER_INITIAL.capability,
    alignment: PLAYER_INITIAL.alignment,
    trueAlignment: PLAYER_INITIAL.alignment,
    deployment: PLAYER_INITIAL.deployment,
    governance: PLAYER_INITIAL.governance,
    talent: PLAYER_INITIAL.talent,
    compute: PLAYER_INITIAL.compute,
    marketShare: PLAYER_INITIAL.marketShare,
    morale: PLAYER_INITIAL.morale,
    publicTrust: PLAYER_INITIAL.publicTrust,
    valuation: PLAYER_INITIAL.valuation,
    apThisTurn: ap,
    incidentsThisQuarter: 0,
    totalIncidents: 0,
    signedAgreements: [],
    active: true,
    reachedAgi: false,
  };

  const global: GlobalState = {
    ...GLOBAL_INITIAL,
    activeAgreements: [],
    incidentsLastTurn: 0,
  };

  return {
    version: GAME_VERSION,
    seed,
    startTime: Date.now(),
    currentTurn: 1,
    player,
    opponents: OPPONENT_SEEDS.map((s) => makeCompanyFromSeed(s, ap)),
    global,
    history: [],
    decisions: [],
    flags: {},
    intel: {},
    pendingEffects: [],
    queuedEvents: [],
    currentEvents: [],
    phase: 'briefing',
  };
}

/** 收集本局已触发的一次性事件 id（从历史中重建） */
function firedOneTimeIds(state: GameState): Set<string> {
  const ids = new Set<string>();
  for (const record of state.history) {
    for (const ev of record.events) ids.add(ev.eventId);
  }
  return ids;
}

/**
 * 准备进入新回合：刷新 AP、抽取本回合事件。
 * 返回带 currentEvents 的新状态。
 */
export function beginTurn(state: GameState): GameState {
  const baseAp = apForTurn(state.currentTurn);
  const ap = effectiveAp(baseAp, state.player, state.flags, state.currentTurn);
  const rng = new SeededRNG(`${state.seed}:events:${state.currentTurn}`);

  // 1) 本回合到期的跟进事件优先（已排期，必定出现）
  const dueQueued = (state.queuedEvents ?? []).filter(
    (q) => q.turn <= state.currentTurn,
  );
  const queuedEvents: GameEvent[] = [];
  const queuedIds = new Set<string>();
  for (const q of dueQueued) {
    const ev = getEventById(q.eventId);
    if (ev && !queuedIds.has(ev.id)) {
      queuedEvents.push(ev);
      queuedIds.add(ev.id);
    }
  }

  // 2) 常规随机抽取，剔除与跟进事件重复者
  const selected = selectEventsForTurn(state, rng, firedOneTimeIds(state)).filter(
    (e) => !queuedIds.has(e.id),
  );

  const events = [...queuedEvents, ...selected];
  const remainingQueue = (state.queuedEvents ?? []).filter(
    (q) => q.turn > state.currentTurn,
  );

  return {
    ...state,
    player: { ...state.player, apThisTurn: ap },
    opponents: state.opponents.map((o) => ({ ...o, apThisTurn: ap })),
    queuedEvents: remainingQueue,
    currentEvents: events,
    phase: 'allocation',
  };
}

export interface AdvanceResult {
  state: GameState;
  report: TurnReport;
  ended: boolean;
}

/**
 * 主入口：结算玩家本回合所有决策，推进游戏。
 * 若达到终局条件，标记 phase='ended' 并写入 endingId。
 */
export function advanceTurn(
  state: GameState,
  action: PlayerAction,
  glitchStage = 0,
): AdvanceResult {
  const { state: resolved, report } = resolveTurn({
    state,
    action,
    presentedEvents: state.currentEvents,
    firedOneTimeIds: firedOneTimeIds(state),
    glitchStage: glitchStage as 0 | 1 | 2 | 3 | 4 | 5,
  });

  if (shouldEndGame(resolved)) {
    const ending = resolveEnding(resolved);
    return {
      state: { ...resolved, phase: 'ended', endingId: ending.id },
      report,
      ended: true,
    };
  }

  return { state: resolved, report, ended: false };
}

/** 验证玩家 AP 分配是否合法（总和等于可用 AP，§4.3） */
export function validateAllocation(
  alloc: PlayerAction['apAllocation'],
  ap: number,
): boolean {
  const sum =
    alloc.capability + alloc.alignment + alloc.deployment + alloc.governance;
  return (
    sum === ap &&
    [alloc.capability, alloc.alignment, alloc.deployment, alloc.governance].every(
      (v) => v >= 0 && Number.isInteger(v),
    )
  );
}

export type { TurnReport, GameEvent };
