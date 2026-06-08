import { describe, expect, it } from 'vitest';
import { ALL_EVENTS } from '@/data/events';
import { createNewGame } from '@/engine';
import { isEventEligible } from '@/engine/EventManager';
import type { GameEvent } from '@/types';

function makeEvent(partial: Partial<GameEvent>): GameEvent {
  return {
    id: 'TEST',
    type: 'incident',
    title: 't',
    description: 'd',
    weight: 10,
    choices: [{ id: 'A', text: 'a', effects: [] }],
    triggerConditions: [],
    ...partial,
  };
}

// effect 允许作用的数值字段（与 CompanyState / GlobalState 的 number 字段对应）
const COMPANY_NUMERIC_FIELDS = new Set([
  'cash',
  'capability',
  'alignment',
  'trueAlignment',
  'deployment',
  'governance',
  'talent',
  'compute',
  'marketShare',
  'morale',
  'publicTrust',
  'valuation',
  'apThisTurn',
]);

const GLOBAL_NUMERIC_FIELDS = new Set([
  'globalRiskIndex',
  'agiProgress',
  'intlCooperation',
  'regulationLevel',
  'totalIncidents',
  'geopoliticalTension',
  'publicAttention',
  'incidentsLastTurn',
]);

describe('事件库完整性', () => {
  it('所有事件 id 唯一', () => {
    const ids = ALL_EVENTS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('每个事件至少 1 个选项，选项 id 在事件内唯一', () => {
    for (const e of ALL_EVENTS) {
      expect(e.choices.length).toBeGreaterThanOrEqual(1);
      const cids = e.choices.map((c) => c.id);
      expect(new Set(cids).size).toBe(cids.length);
    }
  });

  it('所有 effect 引用合法的数值字段', () => {
    for (const e of ALL_EVENTS) {
      for (const choice of e.choices) {
        for (const eff of choice.effects) {
          if (eff.target === 'global') {
            expect(
              GLOBAL_NUMERIC_FIELDS.has(eff.field as string),
              `${e.id}/${choice.id} global 字段非法: ${eff.field}`,
            ).toBe(true);
          } else {
            expect(
              COMPANY_NUMERIC_FIELDS.has(eff.field as string),
              `${e.id}/${choice.id} company 字段非法: ${eff.field}`,
            ).toBe(true);
          }
          expect(Number.isFinite(eff.value)).toBe(true);
        }
      }
    }
  });

  it('opponent effect 的 opponentId 指向真实对手或 all', () => {
    const validIds = new Set([...createNewGame('t').opponents.map((o) => o.id), 'all']);
    for (const e of ALL_EVENTS) {
      for (const choice of e.choices) {
        for (const eff of choice.effects) {
          if (eff.target === 'opponent' && eff.opponentId) {
            expect(
              validIds.has(eff.opponentId),
              `${e.id}/${choice.id} opponentId 非法: ${eff.opponentId}`,
            ).toBe(true);
          }
        }
      }
    }
  });

  it('事件库覆盖全部 5 种类型', () => {
    const types = new Set(ALL_EVENTS.map((e) => e.type));
    for (const t of ['company', 'global', 'incident', 'negotiation', 'meta']) {
      expect(types.has(t as never)).toBe(true);
    }
  });

  it('事件库达到设计目标 40+ 个', () => {
    expect(ALL_EVENTS.length).toBeGreaterThanOrEqual(40);
  });
});

describe('触发条件求值', () => {
  const fired = new Set<string>();

  it('派生字段 capabilityAlignmentGap 正确计算', () => {
    const state = createNewGame('seed');
    state.player.capability = 80;
    state.player.alignment = 50; // gap = 30
    const event = makeEvent({
      triggerConditions: [
        {
          type: 'state_threshold',
          params: {
            target: 'player',
            field: 'capabilityAlignmentGap',
            op: '>',
            value: 25,
          },
        },
      ],
    });
    expect(isEventEligible(event, state, fired)).toBe(true);

    state.player.alignment = 60; // gap = 20，不满足 > 25
    expect(isEventEligible(event, state, fired)).toBe(false);
  });

  it('派生字段 trueAlignmentGap 反映对齐欺骗差', () => {
    const state = createNewGame('seed');
    state.player.alignment = 70;
    state.player.trueAlignment = 50; // gap = 20
    const event = makeEvent({
      triggerConditions: [
        {
          type: 'state_threshold',
          params: {
            target: 'player',
            field: 'trueAlignmentGap',
            op: '>',
            value: 15,
          },
        },
      ],
    });
    expect(isEventEligible(event, state, fired)).toBe(true);
  });

  it('flag_count 按前缀统计不同 flag 数量', () => {
    const state = createNewGame('seed');
    state.flags['elena_disappointed_1'] = true;
    state.flags['elena_disappointed_2'] = 3;
    const event = makeEvent({
      triggerConditions: [
        {
          type: 'flag_count',
          params: { prefix: 'elena_disappointed_', op: '>=', value: 2 },
        },
      ],
    });
    expect(isEventEligible(event, state, fired)).toBe(true);

    delete state.flags['elena_disappointed_2'];
    expect(isEventEligible(event, state, fired)).toBe(false);
  });
});
