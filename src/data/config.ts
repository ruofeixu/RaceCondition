/**
 * 全局配置与数值常量。
 * 设计文档要求：所有可调数值集中在此，方便平衡调参（§16 给开发 Agent 的建议）。
 * 数值基准来源：docs/race_condition_balance.md（2026-06 版）。
 */

export const GAME_VERSION = '0.1.0';

/** 总回合数（§3.1：40 个季度，2027 Q1 ~ 2036 Q4） */
export const TOTAL_TURNS = 40;
export const START_YEAR = 2027;

/** 玩家公司初始状态（§5.1 / balance §3.1） */
export const PLAYER_INITIAL = {
  name: 'Nexus AI',
  region: 'US',
  cash: 500,
  capability: 20,
  alignment: 18,
  deployment: 15,
  governance: 5,
  talent: 30,
  compute: 25,
  marketShare: 8,
  morale: 70,
  publicTrust: 60,
  valuation: 800,
  apPerTurn: 10,
} as const;

/** 全球初始状态（balance §3.2） */
export const GLOBAL_INITIAL = {
  globalRiskIndex: 25,
  agiProgress: 15,
  intlCooperation: 40,
  totalIncidents: 0,
  regulationLevel: 1,
  geopoliticalTension: 45,  // balance doc: 45（原35偏低）
  publicAttention: 30,      // balance doc: 30（原20偏低）
} as const;

/**
 * AP 增长曲线（balance §5.3）。
 * 每 10 回合加 2 AP，回合 1/11/21/31 各档起步。
 */
export const AP_GROWTH: { fromTurn: number; ap: number }[] = [
  { fromTurn: 1, ap: 10 },
  { fromTurn: 11, ap: 12 },
  { fromTurn: 21, ap: 14 },
  { fromTurn: 31, ap: 16 },
];

/**
 * AP 特殊加减（balance §5.3 特殊调整）。
 * 在 apForTurn 基础上叠加，结果下限为 4。
 */
export const AP_MODIFIERS = {
  /** 估值超过阈值时额外 AP */
  valuationBonus1Threshold: 2000,
  valuationBonus1: 1,
  valuationBonus2Threshold: 5000,
  valuationBonus2: 2,
  /** 士气低时扣 AP */
  moralePenaltyThreshold: 40,
  moralePenalty: -1,
  /** 大 incident 后连续 N 回合扣 AP */
  incidentPenaltyDuration: 3,
  incidentPenalty: -1,
} as const;

/** 经济公式系数（§5.2 / balance §4），集中放置便于平衡 */
export const FORMULA = {
  // —— 能力增长（balance §4.1）——
  /** 每点 AP 的基础能力增长率 */
  capGrowthRate: 3.0,
  capTalentDivisor: 100,
  capComputeDivisor: 100,
  capVarianceMin: 0.9,
  capVarianceMax: 1.1,

  // —— 对齐增长（balance §4.2）——
  /** 每点 AP 的基础对齐增长率；必须 < capGrowthRate */
  alignGrowthRate: 2.5,
  alignTalentDivisor: 150,
  alignVarianceMin: 0.9,
  alignVarianceMax: 1.1,

  // —— 现金流（balance §4.3）——
  deployRevenueRate: 30,
  revenueCapabilityDivisor: 50,
  revenueMarketShareDivisor: 50,
  baseCost: 15,
  costPerTalent: 0.5,
  costPerCompute: 0.8,

  // —— 治理（balance §4.7）——
  /** 每点 AP 的基础治理增长率 */
  govGrowthRate: 2.5,
  governancePublicTrustFactor: 0.05,

  // —— incident 概率（balance §8.1）——
  incidentBaseRiskExp: 1.5,
  incidentBaseRiskScale: 30,
  incidentMaxProbability: 0.85,

  // —— 全球风险（balance §4.4）——
  globalRiskGapDivisor: 10,
  globalRiskCooperationFactor: 0.05,
  globalRiskPerIncident: 5,
  /** AGI 进度 < 60 时贡献 0；60-80 → 1；80-95 → 3；≥95 → 8 */
  globalRiskAgiFactors: [
    { threshold: 95, delta: 8 },
    { threshold: 80, delta: 3 },
    { threshold: 60, delta: 1 },
    { threshold: 0,  delta: 0 },
  ] as { threshold: number; delta: number }[],

  // —— AGI 进度（balance §4.5）——
  agiProgressFactor: 0.3,

  // —— 估值（balance §4.6）——
  valuationCapCoeff: 15,
  valuationShareCoeff: 30,
  valuationTrustCoeff: 8,
  /** globalRisk 分段乘数 [ { threshold, multiplier } ]，从高到低匹配 */
  valuationSentimentMultipliers: [
    { threshold: 90, multiplier: 0.5 },
    { threshold: 70, multiplier: 0.8 },
    { threshold: 40, multiplier: 1.0 },
    { threshold: 0,  multiplier: 1.2 },
  ] as { threshold: number; multiplier: number }[],

  // —— 市场份额 ——
  marketSharePerDeployAp: 0.5,
} as const;

/** 关键阈值（§4.5 / balance §9） */
export const THRESHOLDS = {
  agiAchieved: 95,
  globalRiskCatastrophe: 95,
  glitchRiskTrigger: 70,
  glitchAgiTrigger: 85,
  /** 欺骗性对齐首次可能出现的 capability 下限（balance §4.2） */
  deceptionCapabilityFloor: 50,
} as const;

/**
 * 欺骗性对齐机制参数（§8.2 / balance §4.2）。
 * trueAlignment 增长因子按 capability 四段区间随机：
 *   cap < 50:  factor = 1.0（不欺骗）
 *   cap 50-70: factor = uniform(0.7, 1.0)
 *   cap 70-90: factor = uniform(0.4, 0.8)
 *   cap ≥ 90:  factor = uniform(0.2, 0.6)
 */
export const DECEPTION = {
  capabilityFloor: 50,
  /** 各段 [capMin, capMax) → [factorMin, factorMax] */
  tiers: [
    { capMin: 90, factorMin: 0.2, factorMax: 0.6 },
    { capMin: 70, factorMin: 0.4, factorMax: 0.8 },
    { capMin: 50, factorMin: 0.7, factorMax: 1.0 },
  ] as { capMin: number; factorMin: number; factorMax: number }[],
  exposeDeploymentAp: 4,
} as const;

/**
 * Incident 严重度权重（balance §8.3）。
 * 基础权重 minor:major:critical = 60:30:10，可按状态动态调整。
 */
export const INCIDENT_SEVERITY = {
  base: { minor: 60, major: 30, critical: 10 },
  /** capability-alignment gap > 40 时 major/critical 额外权重 */
  highGapBonus: { major: 20, critical: 10 },
  /** deployment > 70 时 major 额外权重 */
  highDeployBonus: { major: 10 },
  /** publicTrust 和 valuation 惩罚（§8.4） */
  consequences: {
    minor:    { publicTrust: -5,  valuationPct: -0.01, globalRisk: 1  },
    major:    { publicTrust: -15, valuationPct: -0.05, globalRisk: 5,  regulationChance: 0.30 },
    critical: { publicTrust: -30, valuationPct: -0.15, globalRisk: 10, regulationChance: 0.80 },
  },
} as const;

/** 情报系统参数（§6.4 信息不对称） */
export const INTEL = {
  poach: {
    cashCost: 50,
    noise: 0.1,
    cooldown: 4,
  },
  espionage: {
    cashCost: 20,
    noise: 0.15,
    exposeChance: 0.25,
    exposePublicTrustPenalty: 12,
    cooldown: 2,
  },
  govShare: {
    governanceRequirement: 60,
    cashCost: 0,
    noise: 0,
    cooldown: 1,
  },
} as const;
