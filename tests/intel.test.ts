import { describe, expect, it } from 'vitest';
import { createNewGame, gatherIntel, intelUnavailableReason } from '@/engine';
import { INTEL } from '@/data/config';

function freshGame() {
  return createNewGame('intel-seed');
}

describe('情报系统', () => {
  it('挖角员工：扣除现金并揭示能力读数', () => {
    const state = freshGame();
    const target = state.opponents[0];
    const cashBefore = state.player.cash;

    const res = gatherIntel(state, target.id, 'poach');
    expect(res.ok).toBe(true);
    expect(res.state.player.cash).toBe(cashBefore - INTEL.poach.cashCost);

    const report = res.state.intel[target.id];
    expect(report).toBeDefined();
    expect(report.method).toBe('poach');
    expect(typeof report.capability).toBe('number');
    // ±10% 噪声范围内
    expect(report.capability!).toBeGreaterThan(target.capability * 0.85);
    expect(report.capability!).toBeLessThan(target.capability * 1.15);
  });

  it('政府情报需要治理阈值', () => {
    const state = freshGame();
    const target = state.opponents[0];
    // 初始治理远低于阈值
    expect(intelUnavailableReason(state, target.id, 'govShare')).toContain(
      '治理',
    );

    state.player.governance = INTEL.govShare.governanceRequirement;
    const res = gatherIntel(state, target.id, 'govShare');
    expect(res.ok).toBe(true);
    // 精确读数
    expect(res.state.intel[target.id].capability).toBe(target.capability);
    expect(res.state.intel[target.id].alignment).toBe(target.alignment);
  });

  it('现金不足时失败且不改变状态', () => {
    const state = freshGame();
    state.player.cash = 0;
    const target = state.opponents[0];
    const res = gatherIntel(state, target.id, 'poach');
    expect(res.ok).toBe(false);
    expect(res.reason).toBe('现金不足');
    expect(res.state).toBe(state);
  });

  it('同一方式在冷却期内不可重复', () => {
    const state = freshGame();
    const target = state.opponents[0];
    const first = gatherIntel(state, target.id, 'poach');
    expect(first.ok).toBe(true);
    // 同回合立即再来一次
    const reason = intelUnavailableReason(first.state, target.id, 'poach');
    expect(reason).toBe('冷却中');
  });

  it('间谍获取 AP 分配读数（纯函数不改原状态）', () => {
    const state = freshGame();
    const target = state.opponents[0];
    const res = gatherIntel(state, target.id, 'espionage');
    expect(res.ok).toBe(true);
    expect(res.state.intel[target.id].apAllocation).toBeDefined();
    // 原状态未被修改
    expect(state.intel[target.id]).toBeUndefined();
  });
});
