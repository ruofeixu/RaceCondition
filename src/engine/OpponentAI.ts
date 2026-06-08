import type {
  APAllocation,
  CompanyState,
  GlobalState,
  OpponentDecision,
} from '@/types';
import { SeededRNG } from '@/utils/rng';

/**
 * 对手 AI（§6.3）。规则 + 简单评估，不需要真 LLM。
 *
 * 每回合每个对手：
 *  1. 以性格权重为基线
 *  2. 根据当前局势微调（落后则更激进追能力 / 风险高则补对齐）
 *  3. 加入随机扰动（±15%）
 *  4. 归一化为整数 AP 分配
 */
export function decideOpponentAllocation(
  c: CompanyState,
  global: GlobalState,
  rng: SeededRNG,
): APAllocation {
  const p = c.personality;
  const ap = c.apThisTurn;
  if (!p) {
    // 没有性格配置时平均分配
    const each = Math.floor(ap / 4);
    return {
      capability: each,
      alignment: each,
      deployment: each,
      governance: ap - each * 3,
    };
  }

  const w = { ...p.weights };

  // 局势微调：自身 cap-align 差距过大且风险容忍低 -> 补对齐
  const gap = c.capability - c.alignment;
  if (gap > 25 && p.riskTolerance < 0.6) {
    w.alignment += 0.15;
    w.capability -= 0.1;
  }
  // 全球监管收紧 -> 提升治理权重
  if (global.regulationLevel >= 3) {
    w.governance += 0.1;
  }
  // 现金紧张 -> 提升商业化
  if (c.cash < 200) {
    w.deployment += 0.15;
  }

  // 随机扰动 ±15%
  const keys: (keyof APAllocation)[] = [
    'capability',
    'alignment',
    'deployment',
    'governance',
  ];
  const noisy: Record<keyof APAllocation, number> = {
    capability: 0,
    alignment: 0,
    deployment: 0,
    governance: 0,
  };
  let total = 0;
  for (const k of keys) {
    const v = Math.max(0, w[k] * rng.between(0.85, 1.15));
    noisy[k] = v;
    total += v;
  }

  // 归一化到 ap，并取整
  const alloc: APAllocation = {
    capability: 0,
    alignment: 0,
    deployment: 0,
    governance: 0,
  };
  let assigned = 0;
  for (const k of keys) {
    const v = Math.round((noisy[k] / total) * ap);
    alloc[k] = v;
    assigned += v;
  }
  // 修正取整误差，差额加到权重最高的维度
  const diff = ap - assigned;
  if (diff !== 0) {
    const top = keys.reduce((a, b) => (w[a] >= w[b] ? a : b));
    alloc[top] = Math.max(0, alloc[top] + diff);
  }
  return alloc;
}

/** 对手对协议的响应（§6.3 step 4） */
export function decideAgreementResponse(
  c: CompanyState,
  rng: SeededRNG,
): 'accept' | 'reject' {
  const tendency = c.personality?.cooperationTendency ?? 0.5;
  return rng.chance(tendency) ? 'accept' : 'reject';
}

export function makeOpponentDecision(
  c: CompanyState,
  global: GlobalState,
  rng: SeededRNG,
): OpponentDecision {
  return {
    apAllocation: decideOpponentAllocation(c, global, rng),
    specialActions: [],
    agreementResponses: {},
  };
}
