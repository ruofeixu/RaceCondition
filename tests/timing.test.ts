import { describe, expect, it } from 'vitest';
import { beginTurn, createNewGame, resolveTurn } from '@/engine';
import type { GameEvent, GameState, PlayerAction } from '@/types';

function validAction(state: GameState): PlayerAction {
  const ap = state.player.apThisTurn;
  return {
    apAllocation: { capability: ap, alignment: 0, deployment: 0, governance: 0 },
    eventChoices: {},
    specialActionIds: [],
  };
}

function makeEvent(partial: Partial<GameEvent>): GameEvent {
  return {
    id: 'TST',
    type: 'company',
    title: 't',
    description: 'd',
    weight: 10,
    triggerConditions: [],
    choices: [{ id: 'A', text: 'a', effects: [] }],
    ...partial,
  };
}

describe('延迟效果与跟进事件', () => {
  it('带 delay 的 effect 不立即生效，而是排期到未来回合', () => {
    const state = beginTurn(createNewGame('timing'));
    const event = makeEvent({
      id: 'DELAY_EV',
      choices: [
        {
          id: 'A',
          text: '延迟惩罚',
          effects: [
            {
              target: 'player',
              field: 'cash',
              operation: 'add',
              value: -100,
              delay: 2,
            },
          ],
        },
      ],
    });
    const cashBefore = state.player.cash;

    const action = validAction(state);
    action.eventChoices = { DELAY_EV: 'A' };

    const { state: after } = resolveTurn({
      state,
      action,
      presentedEvents: [event],
      firedOneTimeIds: new Set(),
    });

    // 本回合现金不应被扣（延迟尚未到期），允许 AP 结算带来的现金变化
    expect(after.pendingEffects).toHaveLength(1);
    expect(after.pendingEffects[0].applyOnTurn).toBe(state.currentTurn + 2);
    // 排期效果尚未生效：现金不会因为这 -100 而立刻减少
    expect(after.player.cash).toBeGreaterThan(cashBefore - 100);
  });

  it('排期效果在到期回合被结算', () => {
    let state = beginTurn(createNewGame('timing2'));
    const targetTurn = state.currentTurn + 1;
    state = {
      ...state,
      pendingEffects: [
        {
          effect: {
            target: 'player',
            field: 'morale',
            operation: 'add',
            value: 20,
          },
          applyOnTurn: targetTurn,
        },
      ],
    };
    // morale 不受经济结算影响，可精确断言
    const moraleBefore = state.player.morale;

    // 当前回合（< targetTurn）：不生效
    let res = resolveTurn({
      state,
      action: validAction(state),
      presentedEvents: [],
      firedOneTimeIds: new Set(),
    });
    expect(res.state.player.morale).toBe(moraleBefore);
    expect(res.state.pendingEffects).toHaveLength(1);

    // 到期回合：生效
    const ready = beginTurn(res.state);
    res = resolveTurn({
      state: ready,
      action: validAction(ready),
      presentedEvents: [],
      firedOneTimeIds: new Set(),
    });
    expect(res.state.player.morale).toBe(moraleBefore + 20);
    expect(res.state.pendingEffects).toHaveLength(0);
  });

  it('followupEventIds 排期后在下一回合出现', () => {
    const state = beginTurn(createNewGame('timing3'));
    const event = makeEvent({
      id: 'FOLLOW_EV',
      choices: [
        { id: 'A', text: '触发跟进', effects: [], followupEventIds: ['CE01'] },
      ],
    });
    const action = validAction(state);
    action.eventChoices = { FOLLOW_EV: 'A' };

    const { state: after } = resolveTurn({
      state,
      action,
      presentedEvents: [event],
      firedOneTimeIds: new Set(),
    });
    expect(after.queuedEvents).toEqual([
      { eventId: 'CE01', turn: state.currentTurn + 1 },
    ]);

    // 进入下一回合后，CE01 应出现在 currentEvents
    const next = beginTurn(after);
    expect(next.currentEvents.some((e) => e.id === 'CE01')).toBe(true);
    // 已出列
    expect(next.queuedEvents).toHaveLength(0);
  });
});
