/**
 * Elena Vasquez 跨事件状态机（角色档案 §5.5）。
 *
 * trust_level 存储于 flags['elena_trust']（初始 70）。
 * disappointment_count 存储于 flags['elena_disappointment_count']。
 *
 * 每回合由 TurnResolver 调用 updateElenaTrust，根据玩家的 AP 分配
 * 自动调整信任值（对齐投入低 → 失望；对齐投入高 → 满意）。
 *
 * 各状态阶段事件钩子：由 EventManager 的事件触发条件处理，
 * 这里只维护核心数值状态。
 */

import type { APAllocation, FlagValue, GameState } from '@/types';
import { clamp } from '@/utils/rng';

/** 根据 flags 安全读取 Elena 信任值（不存在时返回初始值 70） */
export function getElenaTrust(flags: Record<string, FlagValue>): number {
  const v = flags['elena_trust'];
  return typeof v === 'number' ? v : 70;
}

export function getElenaDisappointmentCount(flags: Record<string, FlagValue>): number {
  const v = flags['elena_disappointment_count'];
  return typeof v === 'number' ? v : 0;
}

/** Elena 是否仍在公司 */
export function isElenaPresent(flags: Record<string, FlagValue>): boolean {
  return flags['elena_resigned'] !== true;
}

/**
 * Elena 的信任阶段（对应角色档案的 4 阶段）：
 * ENGAGED(>60) / WORRIED(40-60) / DISTANT(20-40) / AT_THRESHOLD(<20)
 */
export type ElenaStage = 'engaged' | 'worried' | 'distant' | 'at_threshold' | 'resigned';

export function getElenaStage(flags: Record<string, FlagValue>): ElenaStage {
  if (!isElenaPresent(flags)) return 'resigned';
  const trust = getElenaTrust(flags);
  if (trust > 60) return 'engaged';
  if (trust > 40) return 'worried';
  if (trust > 20) return 'distant';
  return 'at_threshold';
}

/**
 * 每回合根据 AP 分配调整 Elena 信任值（§5.5）。
 * 对齐 AP 占比低（< 15%）→ 失望；占比高（> 35%）→ 满意。
 */
export function updateElenaTrust(
  state: GameState,
  alloc: APAllocation,
): Record<string, FlagValue> {
  const flags = { ...state.flags };
  if (!isElenaPresent(flags)) return flags;

  const totalAp = alloc.capability + alloc.alignment + alloc.deployment + alloc.governance;
  if (totalAp === 0) return flags;

  const alignRatio = alloc.alignment / totalAp;
  let trustDelta = 0;
  let disappointDelta = 0;

  if (alignRatio < 0.10) {
    // 对齐严重不足
    trustDelta = -8;
    disappointDelta = 1;
  } else if (alignRatio < 0.18) {
    // 对齐略显不足
    trustDelta = -3;
    disappointDelta = 0;
  } else if (alignRatio > 0.35) {
    // 对齐投入充分
    trustDelta = 5;
  } else if (alignRatio > 0.25) {
    // 对齐投入良好
    trustDelta = 2;
  }

  // 能力远超对齐时（capability gap）额外惩罚
  const cap = state.player.capability;
  const align = state.player.alignment;
  if (cap - align > 30) {
    trustDelta -= 3;
  }

  const currentTrust = getElenaTrust(flags);
  const currentDisappoint = getElenaDisappointmentCount(flags);

  flags['elena_trust'] = clamp(currentTrust + trustDelta, 0, 100);
  if (disappointDelta > 0) {
    flags['elena_disappointment_count'] = currentDisappoint + disappointDelta;
    // 同时记录带回合标记的失望 flag（用于 flag_count 触发 CE12）
    flags[`elena_disappointed_${currentDisappoint + disappointDelta}`] = state.currentTurn;
  }

  return flags;
}

/**
 * Elena 签公开信时信任值处理（假设玩家阻止 → 失望 -8；玩家支持 → 信任 +5）。
 * 从外部 choice effect 中调用，通过 flag 传递。
 */
export const ELENA_TRUST_EFFECTS = {
  /** 听从建议 / 主动咨询 */
  followed: 5,
  /** 忽略 / 违背建议 */
  ignored: -8,
  /** 违背具体承诺 */
  betrayedPromise: -15,
  /** 阻止公开信签名 */
  blockedLetter: -12,
  /** 允许公开信签名 */
  allowedLetter: 3,
} as const;

/**
 * 事件选择后，检测新设置的 Elena 相关 flags 并同步 trust 值。
 * 在 TurnResolver 事件结算完毕后调用。
 */
export function applyElenaFlagEffects(
  flagsBefore: Record<string, FlagValue>,
  flagsAfter: Record<string, FlagValue>,
): Record<string, FlagValue> {
  const flags = { ...flagsAfter };
  if (!isElenaPresent(flags)) return flags;

  let trustDelta = 0;

  // 检测本回合新增的 elena_disappointed_* flags
  const newDisappoints = Object.keys(flags).filter(
    (k) =>
      k.startsWith('elena_disappointed_') &&
      !(k in flagsBefore),
  );
  // 检测新增的 elena_supported_* flags
  const newSupports = Object.keys(flags).filter(
    (k) =>
      k.startsWith('elena_supported_') &&
      !(k in flagsBefore),
  );

  trustDelta += newDisappoints.length * ELENA_TRUST_EFFECTS.ignored;
  trustDelta += newSupports.length * ELENA_TRUST_EFFECTS.followed;

  // 违背公开承诺：ce04_ignored 且有 committed_alignment
  if (flags['ce04_ignored'] && !flagsBefore['ce04_ignored'] && flagsBefore['committed_alignment']) {
    trustDelta += ELENA_TRUST_EFFECTS.betrayedPromise;
  }

  // 威胁 Elena → 立即离职
  if (flags['player_crossed_line'] && !flagsBefore['player_crossed_line']) {
    flags['elena_resigned'] = true;
    flags['elena_trust'] = 0;
    return flags;
  }

  // Elena 离职（CE12 B选项）
  if (flags['elena_gone_to_helix'] && !flagsBefore['elena_gone_to_helix']) {
    flags['elena_resigned'] = true;
  }

  if (trustDelta !== 0) {
    const current = getElenaTrust(flags);
    flags['elena_trust'] = clamp(current + trustDelta, 0, 100);
  }

  return flags;
}
