import { describe, it, expect } from 'vitest';
import { createNewGame } from '@/engine/GameEngine';
import {
  applyElenaFlagEffects,
  getElenaDisappointmentCount,
  getElenaStage,
  getElenaTrust,
  isElenaPresent,
  updateElenaTrust,
} from '@/engine/ElenaStateMachine';

describe('ElenaStateMachine', () => {
  it('初始信任值为 70', () => {
    const state = createNewGame('elena-test');
    expect(getElenaTrust(state.flags)).toBe(70);
    expect(getElenaStage(state.flags)).toBe('engaged');
    expect(isElenaPresent(state.flags)).toBe(true);
  });

  it('对齐 AP 占比过低时降低信任并记录失望', () => {
    const state = createNewGame('elena-test');
    const flags = updateElenaTrust(state, {
      capability: 8,
      alignment: 0,
      deployment: 1,
      governance: 1,
    });
    expect(getElenaTrust(flags)).toBe(62);
    expect(getElenaDisappointmentCount(flags)).toBe(1);
    expect(flags['elena_disappointed_1']).toBe(1);
  });

  it('对齐 AP 占比充分时提升信任', () => {
    const state = createNewGame('elena-test');
    const flags = updateElenaTrust(state, {
      capability: 2,
      alignment: 5,
      deployment: 2,
      governance: 1,
    });
    expect(getElenaTrust(flags)).toBe(75);
  });

  it('事件 flag 同步：新增 elena_disappointed 降低信任', () => {
    const before = {};
    const after = { elena_disappointed_1: 5, elena_trust: 70 };
    const flags = applyElenaFlagEffects(before, after);
    expect(getElenaTrust(flags)).toBe(62);
  });

  it('player_crossed_line 触发立即离职', () => {
    const before = { elena_trust: 70 };
    const after = { ...before, player_crossed_line: 12 };
    const flags = applyElenaFlagEffects(before, after);
    expect(flags['elena_resigned']).toBe(true);
    expect(getElenaTrust(flags)).toBe(0);
    expect(getElenaStage(flags)).toBe('resigned');
  });
});
