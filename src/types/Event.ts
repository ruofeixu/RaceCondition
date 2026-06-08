import type { CompanyState } from './Company';
import type { GlobalState } from './GameState';

export type EventType =
  | 'company'
  | 'global'
  | 'incident'
  | 'negotiation'
  | 'meta';

export type CompareOp = '>' | '>=' | '<' | '<=' | '==';

/**
 * 可用于 state_threshold 的派生字段（除 CompanyState/GlobalState 原始数值字段外）。
 * - capabilityAlignmentGap: player.capability - player.alignment
 * - trueAlignmentGap: player.alignment - player.trueAlignment（对齐欺骗差，玩家不可见）
 */
export type DerivedPlayerField = 'capabilityAlignmentGap' | 'trueAlignmentGap';

/** 触发条件类型，对应设计文档 §15.2 */
export type TriggerCondition =
  | { type: 'turn_range'; params: { min: number; max: number } }
  | {
      type: 'state_threshold';
      params: {
        target: 'player' | 'global';
        field: string;
        op: CompareOp;
        value: number;
      };
    }
  | { type: 'flag'; params: { flag: string; present: boolean } }
  | {
      type: 'flag_count';
      params: { prefix: string; op: CompareOp; value: number };
    }
  | { type: 'random'; params: { chance: number } };

export type EffectTarget = 'player' | 'global' | 'opponent';
export type EffectOperation = 'add' | 'multiply' | 'set';

export interface Effect {
  target: EffectTarget;
  opponentId?: string;
  /** CompanyState 或 GlobalState 上的数值字段名 */
  field: keyof CompanyState | keyof GlobalState | string;
  operation: EffectOperation;
  value: number;
  /** 延迟生效的回合数 */
  delay?: number;
}

export interface Choice {
  id: string;
  text: string;
  /** 鼠标悬停提示，给方向感但不暴露具体数值（§7.2） */
  hint?: string;
  cost?: { cash?: number; ap?: number };
  effects: Effect[];
  followupEventIds?: string[];
  flagsToSet?: string[];
  flagsToRemove?: string[];
}

export interface GameEvent {
  id: string;
  type: EventType;
  title: string;
  description: string;
  triggerConditions: TriggerCondition[];
  /** 触发权重；约定 >= 999 视为"必触发" */
  weight: number;
  choices: Choice[];
  oneTimeOnly?: boolean;
  requiredFlags?: string[];
  excludedFlags?: string[];
}

/** 已结算的事件记录 */
export interface ResolvedEvent {
  eventId: string;
  chosenChoiceId: string;
}
