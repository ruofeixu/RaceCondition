import type { APAllocation } from './Company';

/** 情报获取方式（§6.4 信息不对称） */
export type IntelMethod = 'poach' | 'espionage' | 'govShare';

/**
 * 对某个对手的一份情报快照。
 * 不同方式揭示不同字段：
 * - poach（挖角）：capability（带噪声）
 * - espionage（间谍）：apAllocation（带噪声）
 * - govShare（政府共享）：capability + alignment（精确）
 */
export interface IntelReport {
  opponentId: string;
  method: IntelMethod;
  /** 获取时的回合号，用于显示"情报新鲜度" */
  gatheredTurn: number;
  capability?: number;
  alignment?: number;
  apAllocation?: APAllocation;
  /** 是否败露（仅 espionage 可能为 true） */
  exposed?: boolean;
  /** 可读的可靠性 / 精度标签 */
  accuracyLabel: string;
}
