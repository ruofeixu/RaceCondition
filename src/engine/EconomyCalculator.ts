import type { APAllocation, CompanyState, GlobalState } from '@/types';
import {
  DECEPTION,
  FORMULA,
  INCIDENT_SEVERITY,
  THRESHOLDS,
} from '@/data/config';
import { SeededRNG, clamp } from '@/utils/rng';

/**
 * 所有数值公式集中在此（§5.2 / §13.3 / balance §4）。
 * 纯函数：输入状态 + 分配 + RNG，输出新状态片段。
 */

export interface CompanyTurnResult {
  next: CompanyState;
  revenue: number;
  cost: number;
  capabilityGain: number;
  alignmentGain: number;
  /** 本回合是否发生欺骗性对齐（玩家看到的 alignment 与 trueAlignment 偏离） */
  deceived: boolean;
  incidentProbability: number;
}

/** Incident 严重度 */
export type IncidentSeverity = 'minor' | 'major' | 'critical';

/** 能力增长（balance §4.1）
 *  gain = AP * cap_growth_rate * (1 + talent/100 + compute/100) * variance
 */
export function calcCapabilityGain(
  c: CompanyState,
  apCap: number,
  rng: SeededRNG,
): number {
  const multiplier =
    1 + c.talent / FORMULA.capTalentDivisor + c.compute / FORMULA.capComputeDivisor;
  const noise = rng.between(FORMULA.capVarianceMin, FORMULA.capVarianceMax);
  return apCap * FORMULA.capGrowthRate * multiplier * noise;
}

/** 对齐增长——显示值（balance §4.2）
 *  gain = AP * align_growth_rate * (1 + talent/150) * variance
 */
export function calcAlignmentGain(
  c: CompanyState,
  apAlign: number,
  rng: SeededRNG,
): number {
  const multiplier = 1 + c.talent / FORMULA.alignTalentDivisor;
  const noise = rng.between(FORMULA.alignVarianceMin, FORMULA.alignVarianceMax);
  return apAlign * FORMULA.alignGrowthRate * multiplier * noise;
}

/**
 * 欺骗性对齐因子（balance §4.2 四段区间）。
 * 返回 trueAlignment 本轮的增长系数（相对 alignmentGain）。
 * cap < 50 → 1.0；cap 50-70 → U(0.7,1.0)；70-90 → U(0.4,0.8)；≥90 → U(0.2,0.6)
 */
export function calcDeceptionFactor(c: CompanyState, rng: SeededRNG): number {
  if (c.capability < THRESHOLDS.deceptionCapabilityFloor) return 1.0;
  for (const tier of DECEPTION.tiers) {
    if (c.capability >= tier.capMin) {
      return rng.between(tier.factorMin, tier.factorMax);
    }
  }
  return 1.0;
}

/** 向后兼容的 calcDeceptionChance（供其他模块查询是否"可能欺骗"） */
export function calcDeceptionChance(c: CompanyState): number {
  if (c.capability < THRESHOLDS.deceptionCapabilityFloor) return 0;
  // 简单近似：50-100 线性增长到 0.3
  return Math.min(0.3, (c.capability - THRESHOLDS.deceptionCapabilityFloor) / 50 * 0.3);
}

/** 现金收入与成本（balance §4.3） */
export function calcCashFlow(
  c: CompanyState,
  apDeploy: number,
): { revenue: number; cost: number } {
  const revenue =
    apDeploy *
    FORMULA.deployRevenueRate *
    (c.capability / FORMULA.revenueCapabilityDivisor) *
    (1 + c.marketShare / FORMULA.revenueMarketShareDivisor);
  const cost =
    FORMULA.baseCost +
    c.talent * FORMULA.costPerTalent +
    c.compute * FORMULA.costPerCompute;
  return { revenue, cost };
}

/** 治理影响力（balance §4.7）
 *  gain = AP * gov_growth_rate + publicTrust * trust_gov_bonus
 */
export function calcGovernanceGain(c: CompanyState, apGov: number): number {
  return (
    apGov * FORMULA.govGrowthRate +
    c.publicTrust * FORMULA.governancePublicTrustFactor
  );
}

/** 估值（balance §4.6）= (cap*15 + share*30 + trust*8) * sentiment_multiplier */
export function calcValuation(c: CompanyState, globalRisk: number): number {
  const base =
    c.capability * FORMULA.valuationCapCoeff +
    c.marketShare * FORMULA.valuationShareCoeff +
    c.publicTrust * FORMULA.valuationTrustCoeff;
  let multiplier = 1.0;
  for (const seg of FORMULA.valuationSentimentMultipliers) {
    if (globalRisk >= seg.threshold) {
      multiplier = seg.multiplier;
      break;
    }
  }
  return Math.max(0, base * multiplier);
}

/** Incident 概率（balance §8.1）
 *  gap = capability - trueAlignment（真实差距）
 *  prob = min(0.85, (gap/100)^1.5 * 30 * (1 + deploy/100) / 100)
 */
export function calcIncidentProbability(c: CompanyState): number {
  const gap = Math.max(0, c.capability - c.trueAlignment);
  const baseRisk =
    Math.pow(gap / 100, FORMULA.incidentBaseRiskExp) *
    FORMULA.incidentBaseRiskScale;
  const deploymentMultiplier = 1 + c.deployment / 100;
  return Math.min(
    FORMULA.incidentMaxProbability,
    (baseRisk * deploymentMultiplier) / 100,
  );
}

/**
 * 按 balance §8.3 权重随机选择 incident 严重度。
 * 权重动态调整：gap > 40 → major/critical 加权；deployment > 70 → major 加权。
 */
export function rollIncidentSeverity(
  c: CompanyState,
  rng: SeededRNG,
): IncidentSeverity {
  const gap = Math.max(0, c.capability - c.trueAlignment);
  let { minor, major, critical } = INCIDENT_SEVERITY.base;
  if (gap > 40) {
    major += INCIDENT_SEVERITY.highGapBonus.major;
    critical += INCIDENT_SEVERITY.highGapBonus.critical;
  }
  if (c.deployment > 70) {
    major += INCIDENT_SEVERITY.highDeployBonus.major;
  }
  const total = minor + major + critical;
  const r = rng.next() * total;
  if (r < minor) return 'minor';
  if (r < minor + major) return 'major';
  return 'critical';
}

/**
 * 结算单个公司本回合的资源变化。
 * 注意：alignment（显示值）与 trueAlignment（真实值）分别累加，
 * 当发生欺骗时二者偏离。
 */
export function resolveCompanyTurn(
  c: CompanyState,
  alloc: APAllocation,
  rng: SeededRNG,
): CompanyTurnResult {
  const capabilityGain = calcCapabilityGain(c, alloc.capability, rng);
  const alignmentGainShown = calcAlignmentGain(c, alloc.alignment, rng);

  // 欺骗性对齐：factor < 1 时 trueAlignment 增长慢于显示值
  const deceptionFactor = calcDeceptionFactor(c, rng);
  const deceived = deceptionFactor < 1.0;
  const alignmentGainTrue = alignmentGainShown * deceptionFactor;

  const { revenue, cost } = calcCashFlow(c, alloc.deployment);
  const governanceGain = calcGovernanceGain(c, alloc.governance);

  const newCap = c.capability + capabilityGain;
  // 估值公式：暂用上一回合 globalRisk 不可见，在 TurnResolver 层更新
  const next: CompanyState = {
    ...c,
    capability: newCap,
    alignment: c.alignment + alignmentGainShown,
    trueAlignment: c.trueAlignment + alignmentGainTrue,
    deployment: c.deployment + alloc.deployment * 1.2,
    governance: clamp(c.governance + governanceGain, 0, 100),
    cash: c.cash + revenue - cost,
    marketShare: clamp(
      c.marketShare + alloc.deployment * FORMULA.marketSharePerDeployAp,
      0,
      100,
    ),
    reachedAgi: c.reachedAgi || newCap >= 100,
  };

  return {
    next,
    revenue,
    cost,
    capabilityGain,
    alignmentGain: alignmentGainShown,
    deceived,
    incidentProbability: calcIncidentProbability(next),
  };
}

/** 全球风险指数更新（balance §4.4） */
export function updateGlobalRisk(
  global: GlobalState,
  companies: CompanyState[],
  incidentsLastTurn: number,
): number {
  const totalGap = companies.reduce(
    (s, c) => s + Math.max(0, c.capability - c.trueAlignment),
    0,
  );
  // AGI 进度加速因子
  let agiFactor = 0;
  for (const seg of FORMULA.globalRiskAgiFactors) {
    if (global.agiProgress >= seg.threshold) {
      agiFactor = seg.delta;
      break;
    }
  }
  let risk = global.globalRiskIndex;
  risk += totalGap / FORMULA.globalRiskGapDivisor;
  risk -= global.intlCooperation * FORMULA.globalRiskCooperationFactor;
  risk += incidentsLastTurn * FORMULA.globalRiskPerIncident;
  risk += agiFactor;
  return clamp(risk, 0, 100);
}

/** AGI 进度更新（balance §4.5） */
export function updateAgiProgress(
  global: GlobalState,
  totalCapabilityGain: number,
): number {
  return clamp(
    global.agiProgress + totalCapabilityGain * FORMULA.agiProgressFactor,
    0,
    100,
  );
}

export function hasReachedAgiThreshold(global: GlobalState): boolean {
  return global.agiProgress >= THRESHOLDS.agiAchieved;
}
