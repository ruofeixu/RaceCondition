import { describe, expect, it } from 'vitest';
import {
  createNewGame,
  beginTurn,
  advanceTurn,
  validateAllocation,
  apForTurn,
} from '@/engine';
import { TOTAL_TURNS } from '@/data/config';
import type { PlayerAction } from '@/types';

function balancedAction(ap: number): PlayerAction {
  const each = Math.floor(ap / 4);
  return {
    apAllocation: {
      capability: each,
      alignment: each,
      deployment: each,
      governance: ap - each * 3,
    },
    eventChoices: {},
    specialActionIds: [],
  };
}

describe('GameEngine 初始化', () => {
  it('创建新游戏：玩家 + 4 个对手，回合从 1 开始', () => {
    const game = createNewGame('test-seed');
    expect(game.currentTurn).toBe(1);
    expect(game.opponents).toHaveLength(4);
    expect(game.player.isPlayer).toBe(true);
    expect(game.player.trueAlignment).toBe(game.player.alignment);
  });

  it('相同 seed 产生确定性结果', () => {
    const a = beginTurn(createNewGame('same-seed'));
    const b = beginTurn(createNewGame('same-seed'));
    expect(a.currentEvents.map((e) => e.id)).toEqual(
      b.currentEvents.map((e) => e.id),
    );
  });
});

describe('AP 分配校验', () => {
  it('总和等于可用 AP 才合法', () => {
    expect(
      validateAllocation(
        { capability: 4, alignment: 2, deployment: 3, governance: 1 },
        10,
      ),
    ).toBe(true);
    expect(
      validateAllocation(
        { capability: 4, alignment: 2, deployment: 3, governance: 2 },
        10,
      ),
    ).toBe(false);
  });
});

describe('回合推进', () => {
  it('结算一回合后回合号 +1', () => {
    const game = beginTurn(createNewGame('test'));
    const ap = apForTurn(1);
    const { state, ended } = advanceTurn(game, balancedAction(ap));
    expect(state.currentTurn).toBe(2);
    expect(ended).toBe(false);
    expect(state.history).toHaveLength(1);
  });

  it('能从头玩到第 40 回合并触发结局', () => {
    let game = beginTurn(createNewGame('full-run'));
    let ended = false;
    let guard = 0;
    while (!ended && guard < TOTAL_TURNS + 5) {
      const ap = apForTurn(game.currentTurn);
      const result = advanceTurn(game, balancedAction(ap));
      ended = result.ended;
      game = result.ended ? result.state : beginTurn(result.state);
      guard++;
    }
    expect(ended).toBe(true);
    expect(game.endingId).toBeDefined();
  });
});
