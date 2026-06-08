import type { APAllocation } from './Company';

export type OpponentArchetype =
  | 'commercial'
  | 'safety'
  | 'state'
  | 'governance'
  | 'hidden';

/**
 * AI 对手性格。决定其 AP 分配权重与行为倾向。
 * 对应设计文档 §15.3。
 */
export interface OpponentPersonality {
  archetype: OpponentArchetype;
  weights: {
    capability: number;
    alignment: number;
    deployment: number;
    governance: number;
  };
  /** 0-1，风险容忍度（越高越敢拉大 cap-align 差距） */
  riskTolerance: number;
  /** 0-1，合作倾向（影响协议响应） */
  cooperationTendency: number;
  /** 0-1，信息透明度（影响玩家可见的情报精度） */
  transparency: number;
}

export interface SpecialAction {
  id: string;
  label: string;
}

export interface OpponentDecision {
  apAllocation: APAllocation;
  specialActions: SpecialAction[];
  agreementResponses: Record<string, 'accept' | 'reject'>;
}
