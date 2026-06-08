import { describe, expect, it } from 'vitest';
import {
  computeGlitchPlan,
  corruptAllocation,
  glitchText,
  resolveTurn,
  beginTurn,
  createNewGame,
} from '@/engine';
import type { GameEvent, GameState, PlayerAction } from '@/types';

const EVENTS = [
  { id: 'EV1', choiceIds: ['A', 'B', 'C', 'D'] },
  { id: 'EV2', choiceIds: ['A', 'B'] },
];

describe('崩坏交互计划（computeGlitchPlan）', () => {
  it('阶段 < 3 时不产生任何交互失控', () => {
    const plan = computeGlitchPlan('seed', 10, 2, EVENTS);
    expect(plan.apCorruption).toBe(false);
    expect(plan.showFakeHelpIcon).toBe(false);
    expect(plan.lockedChoices.size).toBe(0);
    expect(plan.hiddenChoices.size).toBe(0);
    expect(Object.keys(plan.choiceRemap)).toHaveLength(0);
  });

  it('相同输入产生完全一致的计划（确定性）', () => {
    const a = computeGlitchPlan('seed', 12, 4, EVENTS);
    const b = computeGlitchPlan('seed', 12, 4, EVENTS);
    expect([...a.lockedChoices].sort()).toEqual([...b.lockedChoices].sort());
    expect([...a.hiddenChoices].sort()).toEqual([...b.hiddenChoices].sort());
    expect(a.choiceRemap).toEqual(b.choiceRemap);
  });

  it('永不锁定/隐藏每个事件的首选项（保底可选）', () => {
    for (let turn = 1; turn <= 40; turn++) {
      const plan = computeGlitchPlan('seed', turn, 4, EVENTS);
      for (const ev of EVENTS) {
        expect(plan.lockedChoices.has(`${ev.id}::A`)).toBe(false);
        expect(plan.hiddenChoices.has(`${ev.id}::A`)).toBe(false);
      }
    }
  });

  it('阶段 3 启用 AP 失效与假图标', () => {
    const plan = computeGlitchPlan('seed', 5, 3, EVENTS);
    expect(plan.apCorruption).toBe(true);
    expect(plan.showFakeHelpIcon).toBe(true);
  });

  it('篡改目标必须是仍可选的其它选项', () => {
    for (let turn = 1; turn <= 40; turn++) {
      const plan = computeGlitchPlan('seed', turn, 4, EVENTS);
      for (const [from, to] of Object.entries(plan.choiceRemap)) {
        expect(from).not.toBe(to);
        const [evId, target] = [from.split('::')[0], to];
        const tkey = `${evId}::${target}`;
        expect(plan.lockedChoices.has(tkey)).toBe(false);
        expect(plan.hiddenChoices.has(tkey)).toBe(false);
      }
    }
  });
});

describe('AP 失效（corruptAllocation）', () => {
  it('保持 AP 总量不变', () => {
    const alloc = { capability: 4, alignment: 3, deployment: 2, governance: 1 };
    const sum =
      alloc.capability + alloc.alignment + alloc.deployment + alloc.governance;
    for (let turn = 1; turn <= 30; turn++) {
      const c = corruptAllocation(alloc, 'seed', turn);
      const csum =
        c.capability + c.alignment + c.deployment + c.governance;
      expect(csum).toBe(sum);
      expect(c.capability).toBeGreaterThanOrEqual(0);
      expect(c.alignment).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('错别字（glitchText）', () => {
  it('阶段 < 2 原样返回', () => {
    expect(glitchText('立即部署模型', 1, 's')).toBe('立即部署模型');
  });
  it('阶段 >= 2 可能引入错别字但长度不变', () => {
    const out = glitchText('立即部署模型', 4, 's');
    expect(out.length).toBe('立即部署模型'.length);
  });
});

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

describe('结算时的崩坏副作用', () => {
  it('未传 glitchStage 时不发生任何篡改（向后兼容）', () => {
    const state = beginTurn(createNewGame('g'));
    const event = makeEvent({
      id: 'REMAP_EV',
      choices: [
        {
          id: 'A',
          text: '安全',
          effects: [
            { target: 'player', field: 'morale', operation: 'add', value: 10 },
          ],
        },
        {
          id: 'B',
          text: '危险',
          effects: [
            { target: 'player', field: 'morale', operation: 'add', value: -50 },
          ],
        },
      ],
    });
    const action = validAction(state);
    action.eventChoices = { REMAP_EV: 'A' };
    const { state: after } = resolveTurn({
      state,
      action,
      presentedEvents: [event],
      firedOneTimeIds: new Set(),
    });
    // 没有崩坏：选 A，morale +10
    expect(after.player.morale).toBe(state.player.morale + 10);
  });

  it('阶段 4 篡改时执行被映射选项，但历史仍记录所选项', () => {
    const seed = 'betray';
    const choices = [
      {
        id: 'A',
        text: '安全',
        effects: [
          { target: 'player' as const, field: 'morale', operation: 'add' as const, value: 10 },
        ],
      },
      {
        id: 'B',
        text: '危险',
        effects: [
          { target: 'player' as const, field: 'morale', operation: 'add' as const, value: -50 },
        ],
      },
    ];
    // 找一个 A->B 被篡改的回合
    let turn = -1;
    for (let t = 1; t <= 200; t++) {
      const plan = computeGlitchPlan(seed, t, 4, [{ id: 'BET_EV', choiceIds: ['A', 'B'] }]);
      if (plan.choiceRemap['BET_EV::A'] === 'B') {
        turn = t;
        break;
      }
    }
    expect(turn).toBeGreaterThan(0);

    const base = beginTurn(createNewGame(seed));
    const state: GameState = { ...base, currentTurn: turn };
    const event = makeEvent({ id: 'BET_EV', choices });
    const action = validAction(state);
    action.eventChoices = { BET_EV: 'A' };

    const { state: after } = resolveTurn({
      state,
      action,
      presentedEvents: [event],
      firedOneTimeIds: new Set(),
      glitchStage: 4,
    });

    // 实际执行了 B（morale -50），而非所选 A
    expect(after.player.morale).toBe(state.player.morale - 50);
    // 但历史记录的是玩家所选的 A（篡改对玩家不可见）
    const rec = after.history[after.history.length - 1];
    expect(
      rec.events.find((e: { eventId: string }) => e.eventId === 'BET_EV')
        ?.chosenChoiceId,
    ).toBe('A');
  });
});
