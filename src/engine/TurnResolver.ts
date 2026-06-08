import type {
  CompanyState,
  Effect,
  GameEvent,
  GameState,
  GlobalState,
  Incident,
  PendingEffect,
  PlayerAction,
  QueuedEvent,
  ResolvedEvent,
  TurnRecord,
} from '@/types';
import { SeededRNG, clamp } from '@/utils/rng';
import { quarterLabel } from './quarter';
import {
  resolveCompanyTurn,
  rollIncidentSeverity,
  calcIncidentProbability,
  calcValuation,
  updateAgiProgress,
  updateGlobalRisk,
} from './EconomyCalculator';
import { INCIDENT_SEVERITY } from '@/data/config';
import { updateElenaTrust, applyElenaFlagEffects } from './ElenaStateMachine';
import { makeOpponentDecision } from './OpponentAI';
import {
  computeGlitchPlan,
  corruptAllocation,
  type GlitchStage,
} from './GlitchController';

/** 在 CompanyState 上施加单个 effect（不可变更新） */
function applyEffectToCompany(c: CompanyState, e: Effect): CompanyState {
  const field = e.field as keyof CompanyState;
  const current = c[field];
  if (typeof current !== 'number') return c;
  let nextVal = current;
  if (e.operation === 'add') nextVal = current + e.value;
  else if (e.operation === 'multiply') nextVal = current * e.value;
  else if (e.operation === 'set') nextVal = e.value;
  return { ...c, [field]: nextVal };
}

function applyEffectToGlobal(g: GlobalState, e: Effect): GlobalState {
  const field = e.field as keyof GlobalState;
  const current = g[field];
  if (typeof current !== 'number') return g;
  let nextVal = current;
  if (e.operation === 'add') nextVal = current + e.value;
  else if (e.operation === 'multiply') nextVal = current * e.value;
  else if (e.operation === 'set') nextVal = e.value;
  return { ...g, [field]: nextVal };
}

interface EffectContext {
  player: CompanyState;
  opponents: CompanyState[];
  global: GlobalState;
}

function applyEffect(ctx: EffectContext, e: Effect): EffectContext {
  if (e.target === 'player') {
    return { ...ctx, player: applyEffectToCompany(ctx.player, e) };
  }
  if (e.target === 'global') {
    return { ...ctx, global: applyEffectToGlobal(ctx.global, e) };
  }
  if (e.target === 'opponent') {
    // opponentId 'all' 或缺省时作用于全部对手
    const applyToAll = !e.opponentId || e.opponentId === 'all';
    return {
      ...ctx,
      opponents: ctx.opponents.map((o) =>
        applyToAll || o.id === e.opponentId ? applyEffectToCompany(o, e) : o,
      ),
    };
  }
  return ctx;
}

export interface TurnReport {
  turn: number;
  quarter: string;
  incidents: Incident[];
  playerDeceived: boolean;
  globalBefore: GlobalState;
  globalAfter: GlobalState;
  /** 本回合玩家资源变化（用于结算弹窗展示） */
  playerDeltas: {
    capabilityGain: number;
    alignmentGain: number;
    cashDelta: number;
    valuationDelta: number;
    publicTrustDelta: number;
  };
}

export interface ResolveTurnInput {
  state: GameState;
  action: PlayerAction;
  /** 本回合展示过的事件（用于读取被选择的 choice） */
  presentedEvents: GameEvent[];
  firedOneTimeIds: Set<string>;
  /**
   * 本回合实际生效的崩坏阶段（已按玩家强度设置折算）。
   * >= 3 时启用 AP 失效；>= 4 时启用选择被篡改。默认 0（无崩坏）。
   */
  glitchStage?: GlitchStage;
}

export interface ResolveTurnOutput {
  state: GameState;
  report: TurnReport;
}

/**
 * 结算一个回合（§13.3 TurnResolver）。
 * 顺序：玩家行动 → 事件 effects → AI 对手行动 → incident 判定 → 全球更新 → 记录历史 → 推进回合。
 */
export function resolveTurn(input: ResolveTurnInput): ResolveTurnOutput {
  const { state, action } = input;
  const rng = new SeededRNG(`${state.seed}:${state.currentTurn}`);

  // 快照：回合开始时的玩家状态，用于计算 deltas
  const playerBefore = state.player;

  // —— 交互失控计划（§9.3 阶段 3-4） ——
  const glitchStage = input.glitchStage ?? 0;
  const glitchPlan = computeGlitchPlan(
    state.seed,
    state.currentTurn,
    glitchStage,
    input.presentedEvents.map((e) => ({
      id: e.id,
      choiceIds: e.choices.map((c) => c.id),
    })),
  );

  // 阶段 3+：玩家 AP 分配"偶尔不按预期生效"
  const effectiveAllocation = glitchPlan.apCorruption
    ? corruptAllocation(action.apAllocation, state.seed, state.currentTurn)
    : action.apAllocation;

  let ctx: EffectContext = {
    player: { ...state.player },
    opponents: state.opponents.map((o) => ({ ...o })),
    global: { ...state.global },
  };

  const flags = { ...state.flags };
  const newDecisions = [...state.decisions];
  const resolvedEvents: ResolvedEvent[] = [];
  // 事件处理前的 flags 快照（用于检测新增的 Elena flags）
  const flagsBeforeEvents = { ...state.flags };

  // 延迟效果队列 / 跟进事件队列（克隆，避免改动入参）
  const pendingEffects: PendingEffect[] = (state.pendingEffects ?? []).map(
    (p) => ({ ...p }),
  );
  const queuedEvents: QueuedEvent[] = (state.queuedEvents ?? []).map((q) => ({
    ...q,
  }));

  // —— 0. 结算本回合到期的延迟效果 ——
  const remainingPending: PendingEffect[] = [];
  for (const p of pendingEffects) {
    if (p.applyOnTurn <= state.currentTurn) {
      ctx = applyEffect(ctx, p.effect);
    } else {
      remainingPending.push(p);
    }
  }

  // —— 1. 玩家 AP 分配结算（可能已被崩坏扰动） ——
  const playerResult = resolveCompanyTurn(ctx.player, effectiveAllocation, rng);
  ctx.player = playerResult.next;
  let totalCapGain = playerResult.capabilityGain;

  // Elena 信任值：根据本回合实际分配（未被崩坏前的分配反映玩家意图）自动调整
  Object.assign(flags, updateElenaTrust(
    { ...state, flags },
    action.apAllocation,  // 用玩家原始意图，而非被崩坏的分配
  ));

  // —— 2. 事件 effects + flags + 决策记录 ——
  for (const event of input.presentedEvents) {
    const choiceId = action.eventChoices[event.id];
    if (!choiceId) continue;

    // 阶段 4：选择可能被"篡改"——执行 executedId 的后果，但对玩家显示仍为所选 choiceId
    const executedId =
      glitchPlan.choiceRemap[`${event.id}::${choiceId}`] ?? choiceId;
    const choice = event.choices.find((c) => c.id === executedId);
    if (!choice) continue;

    // 历史/UI 记录玩家"以为"选择的项（§9.3：显示"已执行 A"）
    resolvedEvents.push({ eventId: event.id, chosenChoiceId: choiceId });

    // cash / ap 代价
    if (choice.cost?.cash) {
      ctx.player = { ...ctx.player, cash: ctx.player.cash - choice.cost.cash };
    }

    // effects：立即生效或按 delay 排期到未来回合
    for (const e of choice.effects) {
      if (!e.delay || e.delay <= 0) {
        ctx = applyEffect(ctx, e);
      } else {
        remainingPending.push({
          effect: e,
          applyOnTurn: state.currentTurn + e.delay,
          sourceEventId: event.id,
        });
      }
    }

    // 跟进事件排期（默认下一回合出现）
    for (const fid of choice.followupEventIds ?? []) {
      queuedEvents.push({ eventId: fid, turn: state.currentTurn + 1 });
    }

    // flags
    for (const f of choice.flagsToSet ?? []) flags[f] = state.currentTurn;
    for (const f of choice.flagsToRemove ?? []) delete flags[f];

    // 关键决策记录（用于结局回顾 §10.4）。按玩家所见的选项记录（篡改对玩家不可见）
    if (event.type === 'negotiation' || event.type === 'global') {
      const displayedChoice =
        event.choices.find((c) => c.id === choiceId) ?? choice;
      const decisionType = choiceId === 'A' ? 'agreement_sign' : 'agreement_reject';
      newDecisions.push({
        turn: state.currentTurn,
        type: decisionType,
        description: `${event.title} → ${displayedChoice.text}`,
        alternativesNotTaken: event.choices
          .filter((c) => c.id !== choiceId)
          .map((c) => c.text),
      });
    }
  }

  if (playerResult.deceived) {
    flags['deception_occurred'] = state.currentTurn;
  }

  // 事件完成后：同步 Elena 信任值（flags 变化触发）
  Object.assign(flags, applyElenaFlagEffects(flagsBeforeEvents, flags));

  // —— 3. AI 对手行动 ——
  ctx.opponents = ctx.opponents.map((o) => {
    if (!o.active) return o;
    const decision = makeOpponentDecision(o, ctx.global, rng);
    const result = resolveCompanyTurn(o, decision.apAllocation, rng);
    totalCapGain += result.capabilityGain;
    return result.next;
  });

  // —— 4. Incident 判定（玩家 + 对手） ——
  const incidents: Incident[] = [];

  /**
   * 按 balance §8 处理单家公司的 incident 判定 + 后果：
   * - 严重度按 rollIncidentSeverity 权重随机（而非硬阈值）
   * - 惩罚：publicTrust 扣分、valuation 按比例下降、globalRisk 上升、
   *   critical/major 有概率触发监管升级
   */
  const rollIncident = (c: CompanyState): CompanyState => {
    if (!c.active) return c;
    const p = calcIncidentProbability(c);
    if (!rng.chance(p)) return c;

    const severity = rollIncidentSeverity(c, rng);
    const cons = INCIDENT_SEVERITY.consequences[severity];

    incidents.push({
      companyId: c.id,
      severity,
      description: `${c.name} 的部署系统出现 ${severity} incident。`,
    });

    let updated: CompanyState = {
      ...c,
      publicTrust: clamp(c.publicTrust + cons.publicTrust, 0, 100),
      valuation: Math.max(0, c.valuation * (1 + cons.valuationPct)),
      incidentsThisQuarter: c.incidentsThisQuarter + 1,
      totalIncidents: c.totalIncidents + 1,
    };

    // 监管升级：仅对玩家生效（对手 governance 由 AI 自行处理）
    if (c.isPlayer && 'regulationChance' in cons) {
      if (rng.chance(cons.regulationChance as number)) {
        // governance 上涨代表监管压力增加
        updated = { ...updated, governance: clamp(c.governance + 5, 0, 100) };
        flags['regulation_triggered'] = state.currentTurn;
      }
    }

    return updated;
  };

  ctx.player = rollIncident(ctx.player);
  ctx.opponents = ctx.opponents.map(rollIncident);

  // 额外全球风险：critical incident 直接叠加 globalRisk（cons 已在 updateGlobalRisk 统计）
  const criticalCount = incidents.filter((i) => i.severity === 'critical').length;
  if (criticalCount > 0) {
    ctx.global = {
      ...ctx.global,
      globalRiskIndex: clamp(
        ctx.global.globalRiskIndex +
          criticalCount * INCIDENT_SEVERITY.consequences.critical.globalRisk,
        0,
        100,
      ),
    };
  }

  // 重大 incident 触发标记（供 NE04 等"危机后窗口"事件使用）
  if (incidents.some((i) => i.severity === 'major' || i.severity === 'critical')) {
    flags['major_incident_occurred'] = state.currentTurn;
    // 记录玩家受冲击的回合（用于 AP 惩罚，在 GameEngine 层读取）
    if (incidents.some((i) => i.companyId === 'player' && i.severity !== 'minor')) {
      flags['player_major_incident_turn'] = state.currentTurn;
    }
  }

  // —— 5. 全球状态更新 ——
  const allCompanies = [ctx.player, ...ctx.opponents];
  const globalBefore = state.global;
  ctx.global = {
    ...ctx.global,
    globalRiskIndex: updateGlobalRisk(ctx.global, allCompanies, incidents.length),
    agiProgress: updateAgiProgress(ctx.global, totalCapGain),
    totalIncidents: ctx.global.totalIncidents + incidents.length,
    incidentsLastTurn: incidents.length,
    publicAttention: clamp(
      ctx.global.publicAttention + incidents.length * 3,
      0,
      100,
    ),
  };

  // 回合末更新估值（market sentiment 反映最新 globalRisk）
  ctx.player = {
    ...ctx.player,
    valuation: calcValuation(ctx.player, ctx.global.globalRiskIndex),
  };
  ctx.opponents = ctx.opponents.map((o) => ({
    ...o,
    valuation: calcValuation(o, ctx.global.globalRiskIndex),
  }));

  // 玩家破产判定
  if (ctx.player.cash < -200) {
    ctx.player = { ...ctx.player, active: false };
  }

  // —— 6. 记录历史 ——
  const record: TurnRecord = {
    turn: state.currentTurn,
    quarter: quarterLabel(state.currentTurn),
    playerActions: [action],
    opponentActions: [],
    events: resolvedEvents,
    incidents,
    globalSnapshot: ctx.global,
  };

  // —— 7. 推进回合 + 重置季度 incident 计数 ——
  const nextState: GameState = {
    ...state,
    currentTurn: state.currentTurn + 1,
    player: { ...ctx.player, incidentsThisQuarter: 0 },
    opponents: ctx.opponents.map((o) => ({ ...o, incidentsThisQuarter: 0 })),
    global: ctx.global,
    flags,
    decisions: newDecisions,
    pendingEffects: remainingPending,
    queuedEvents,
    history: [...state.history, record],
    currentEvents: [],
    phase: 'briefing',
  };

  return {
    state: nextState,
    report: {
      turn: state.currentTurn,
      quarter: record.quarter,
      incidents,
      playerDeceived: playerResult.deceived,
      globalBefore,
      globalAfter: ctx.global,
      playerDeltas: {
        capabilityGain: playerResult.capabilityGain,
        alignmentGain: playerResult.alignmentGain,
        cashDelta: ctx.player.cash - playerBefore.cash,
        valuationDelta: ctx.player.valuation - playerBefore.valuation,
        publicTrustDelta: ctx.player.publicTrust - playerBefore.publicTrust,
      },
    },
  };
}
