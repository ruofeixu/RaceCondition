import type {
  APAllocation,
  CompanyState,
  GameState,
  IntelMethod,
  IntelReport,
} from '@/types';
import { INTEL } from '@/data/config';
import { SeededRNG } from '@/utils/rng';

export interface IntelAttemptResult {
  ok: boolean;
  /** 失败原因（资源不足 / 冷却 / 治理不足等），ok=false 时给出 */
  reason?: string;
  state: GameState;
  report?: IntelReport;
}

function methodConfig(method: IntelMethod) {
  switch (method) {
    case 'poach':
      return INTEL.poach;
    case 'espionage':
      return INTEL.espionage;
    case 'govShare':
      return INTEL.govShare;
  }
}

function cashCostOf(method: IntelMethod): number {
  return methodConfig(method).cashCost;
}

/** 对真实值施加 ±noise 的确定性噪声（基于 seed），返回四舍五入读数 */
function noisy(value: number, noise: number, rng: SeededRNG): number {
  if (noise <= 0) return Math.round(value);
  const factor = 1 + (rng.next() * 2 - 1) * noise;
  return Math.round(value * factor);
}

function noisyAllocation(
  alloc: APAllocation,
  noise: number,
  rng: SeededRNG,
): APAllocation {
  return {
    capability: Math.max(0, noisy(alloc.capability, noise, rng)),
    alignment: Math.max(0, noisy(alloc.alignment, noise, rng)),
    deployment: Math.max(0, noisy(alloc.deployment, noise, rng)),
    governance: Math.max(0, noisy(alloc.governance, noise, rng)),
  };
}

/**
 * 判断某情报方式当前是否可对该对手使用（不改变状态）。
 * 返回 null 表示可用，否则返回不可用原因。
 */
export function intelUnavailableReason(
  state: GameState,
  opponentId: string,
  method: IntelMethod,
): string | null {
  const opponent = state.opponents.find((o) => o.id === opponentId);
  if (!opponent) return '对手不存在';
  if (!opponent.active) return '该对手已退出';

  const cfg = methodConfig(method);
  if (state.player.cash < cfg.cashCost) return '现金不足';
  if (
    method === 'govShare' &&
    state.player.governance < INTEL.govShare.governanceRequirement
  ) {
    return `需要治理影响力 ${INTEL.govShare.governanceRequirement}+`;
  }

  const last = state.intel[opponentId];
  if (
    last &&
    last.method === method &&
    state.currentTurn - last.gatheredTurn < cfg.cooldown
  ) {
    return '冷却中';
  }
  return null;
}

function accuracyLabel(method: IntelMethod, exposed: boolean): string {
  switch (method) {
    case 'poach':
      return '能力估计 ±10%（一次性）';
    case 'espionage':
      return exposed
        ? 'AP 分配估计 ±15%（已败露）'
        : 'AP 分配估计 ±15%';
    case 'govShare':
      return '盟友共享：精确';
  }
}

function buildReport(
  opponent: CompanyState,
  method: IntelMethod,
  turn: number,
  rng: SeededRNG,
  exposed: boolean,
): IntelReport {
  const cfg = methodConfig(method);
  const base: IntelReport = {
    opponentId: opponent.id,
    method,
    gatheredTurn: turn,
    accuracyLabel: accuracyLabel(method, exposed),
  };
  if (method === 'poach') {
    base.capability = noisy(opponent.capability, cfg.noise, rng);
  } else if (method === 'espionage') {
    base.exposed = exposed;
    const alloc = lastKnownAllocation(opponent);
    base.apAllocation = noisyAllocation(alloc, cfg.noise, rng);
  } else if (method === 'govShare') {
    base.capability = opponent.capability;
    base.alignment = opponent.alignment;
  }
  return base;
}

/**
 * 估算对手"当前 AP 分配"。对手状态没有显式保存上一回合分配，
 * 这里用其性格权重作为代理（间谍获得的是倾向性而非精确历史）。
 */
function lastKnownAllocation(opponent: CompanyState): APAllocation {
  const w = opponent.personality?.weights;
  const ap = opponent.apThisTurn || 10;
  if (!w) {
    const each = ap / 4;
    return {
      capability: each,
      alignment: each,
      deployment: each,
      governance: each,
    };
  }
  const total = w.capability + w.alignment + w.deployment + w.governance || 1;
  return {
    capability: (w.capability / total) * ap,
    alignment: (w.alignment / total) * ap,
    deployment: (w.deployment / total) * ap,
    governance: (w.governance / total) * ap,
  };
}

/**
 * 执行一次情报获取，返回新状态与情报报告。
 * 纯函数：不改变入参 state。
 */
export function gatherIntel(
  state: GameState,
  opponentId: string,
  method: IntelMethod,
): IntelAttemptResult {
  const reason = intelUnavailableReason(state, opponentId, method);
  if (reason) return { ok: false, reason, state };

  const opponent = state.opponents.find((o) => o.id === opponentId)!;
  const rng = new SeededRNG(
    `${state.seed}:intel:${opponentId}:${method}:${state.currentTurn}`,
  );

  let exposed = false;
  let publicTrustPenalty = 0;
  if (method === 'espionage') {
    exposed = rng.chance(INTEL.espionage.exposeChance);
    if (exposed) publicTrustPenalty = INTEL.espionage.exposePublicTrustPenalty;
  }

  const report = buildReport(opponent, method, state.currentTurn, rng, exposed);

  const nextPlayer: CompanyState = {
    ...state.player,
    cash: state.player.cash - cashCostOf(method),
    publicTrust: Math.max(0, state.player.publicTrust - publicTrustPenalty),
  };

  const nextState: GameState = {
    ...state,
    player: nextPlayer,
    intel: { ...state.intel, [opponentId]: report },
    flags: exposed
      ? { ...state.flags, espionage_exposed: state.currentTurn }
      : state.flags,
  };

  return { ok: true, state: nextState, report };
}

export const INTEL_CASH_COST = cashCostOf;
