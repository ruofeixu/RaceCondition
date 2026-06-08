import type { OpponentPersonality } from './Opponent';

/**
 * 单个实验室（玩家或 AI 对手）的状态。
 * 对应设计文档 §15.1 CompanyState。
 */
export interface CompanyState {
  id: string;
  name: string;
  /** 国别 / 地区标签，用于行业仪表盘展示 */
  region: string;
  isPlayer: boolean;

  // —— 四大资源维度 ——
  cash: number; // million USD
  capability: number;
  alignment: number;
  /** 内部真实对齐值，玩家不可见（欺骗性对齐机制 §8） */
  trueAlignment: number;
  deployment: number;
  governance: number;

  // —— 衍生指标 ——
  talent: number;
  compute: number;
  marketShare: number; // %
  morale: number;
  publicTrust: number;
  valuation: number;

  // —— 回合状态 ——
  apThisTurn: number;
  incidentsThisQuarter: number;
  totalIncidents: number;
  signedAgreements: string[];

  /** 是否已退出 / 破产 */
  active: boolean;
  /** 是否已达成 AGI */
  reachedAgi: boolean;

  /** AI 对手专属性格配置 */
  personality?: OpponentPersonality;
}

/** AP 在四个维度上的分配 */
export interface APAllocation {
  capability: number;
  alignment: number;
  deployment: number;
  governance: number;
}
