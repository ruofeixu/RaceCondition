import type { Ending, GameState } from '@/types';
import { ENDINGS } from '@/data/endings';
import { TOTAL_TURNS, THRESHOLDS } from '@/data/config';

/**
 * 结局判定（§10）。
 * 在两种时机评估：
 *  1. 提前终局：全球风险达到灾难阈值（失控类结局可提前触发）
 *  2. 正常终局：到达第 40 回合
 */

/** 是否应当进入终局判定 */
export function shouldEndGame(state: GameState): boolean {
  if (state.currentTurn >= TOTAL_TURNS) return true;
  if (state.global.globalRiskIndex >= THRESHOLDS.globalRiskCatastrophe) {
    // 灾难阈值 + 近期多次 incident -> 允许提前失控
    const recentIncidents = state.history
      .slice(-5)
      .reduce((s, t) => s + t.incidents.length, 0);
    if (recentIncidents >= 3) return true;
  }
  // 玩家破产或退出
  if (!state.player.active) return true;
  return false;
}

/** 按 priority 从高到低，返回第一个满足条件的结局 */
export function resolveEnding(state: GameState): Ending {
  const sorted = [...ENDINGS].sort((a, b) => b.priority - a.priority);
  for (const ending of sorted) {
    if (ending.triggerCheck(state)) return ending;
  }
  // ENDINGS 中包含 priority=0 的兜底 E8，理论上不会到这里
  return sorted[sorted.length - 1];
}
