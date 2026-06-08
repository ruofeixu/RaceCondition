import type { APAllocation, CompanyState } from './Company';
import type { Effect, GameEvent, ResolvedEvent } from './Event';
import type { IntelReport } from './Intel';
import type { OpponentDecision } from './Opponent';

/** 一条已排期、将在 applyOnTurn 回合结算时生效的延迟效果 */
export interface PendingEffect {
  effect: Effect;
  applyOnTurn: number;
  /** 来源事件 id，便于调试与新闻提示 */
  sourceEventId?: string;
}

/** 一个已排期、将在指定回合出现的跟进事件 */
export interface QueuedEvent {
  eventId: string;
  /** 计划出现的回合号 */
  turn: number;
}

export interface GlobalState {
  globalRiskIndex: number; // 0-100
  agiProgress: number; // 0-100
  intlCooperation: number; // 0-100
  regulationLevel: number; // 0-5
  totalIncidents: number;
  activeAgreements: Agreement[];
  geopoliticalTension: number; // 0-100
  publicAttention: number; // 0-100
  incidentsLastTurn: number;
}

export interface Agreement {
  id: string;
  name: string;
  signedBy: string[]; // company ids
  turnSigned: number;
}

export interface Incident {
  companyId: string;
  severity: 'minor' | 'major' | 'critical';
  description: string;
}

export interface PlayerAction {
  apAllocation: APAllocation;
  /** 本回合事件选择：eventId -> choiceId */
  eventChoices: Record<string, string>;
  specialActionIds: string[];
}

export interface OpponentAction {
  companyId: string;
  decision: OpponentDecision;
}

export interface TurnRecord {
  turn: number;
  quarter: string;
  playerActions: PlayerAction[];
  opponentActions: OpponentAction[];
  events: ResolvedEvent[];
  incidents: Incident[];
  globalSnapshot: GlobalState;
}

export interface Decision {
  turn: number;
  /** "agreement_sign" | "agreement_reject" | "incident_response" | ... */
  type: string;
  description: string;
  alternativesNotTaken: string[];
}

/**
 * flags 值类型。
 * 设计说明：原文档 §15 写的是 `Set<string>`，但结局文档使用 `flags.get(key)`
 * 取出回合号等值，且 Set/Map 无法直接 JSON 序列化进 IndexedDB。
 * 因此这里改用 JSON 友好的 Record，既能用 `key in flags` 判断存在，
 * 也能存储数值/字符串。
 */
export type FlagValue = boolean | number | string;

export interface GameState {
  version: string;
  seed: string;
  startTime: number;
  currentTurn: number; // 1-40

  player: CompanyState;
  opponents: CompanyState[];
  global: GlobalState;

  history: TurnRecord[];
  decisions: Decision[];

  flags: Record<string, FlagValue>;

  /** 已收集的对手情报：opponentId -> 最新一份情报快照（§6.4） */
  intel: Record<string, IntelReport>;

  /** 已排期的延迟效果（来自选择的 effect.delay） */
  pendingEffects: PendingEffect[];

  /** 已排期的跟进事件（来自选择的 followupEventIds） */
  queuedEvents: QueuedEvent[];

  /** 本回合待响应的事件 */
  currentEvents: GameEvent[];

  /** 游戏阶段 */
  phase: GamePhase;
  /** 已达成的结局 id（游戏结束时设置） */
  endingId?: string;
}

export type GamePhase =
  | 'briefing' // 季度简报
  | 'allocation' // 资源分配
  | 'decision' // 战略决策
  | 'events' // 事件响应
  | 'resolution' // 季度结算
  | 'ended'; // 游戏结束
