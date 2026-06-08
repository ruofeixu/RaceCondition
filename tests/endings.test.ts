import { describe, expect, it } from 'vitest';
import { ENDINGS } from '@/data/endings';
import { resolveEnding } from '@/engine';
import { createNewGame } from '@/engine';
import type { GameState } from '@/types';

describe('结局库完整性', () => {
  it('共注册 8 个结局，id 唯一', () => {
    expect(ENDINGS).toHaveLength(8);
    const ids = new Set(ENDINGS.map((e) => e.id));
    expect(ids.size).toBe(8);
    for (const id of ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8']) {
      expect(ids.has(id)).toBe(true);
    }
  });

  it('每个结局都有正文、时间线、研究引用、分享文案', () => {
    const game = createNewGame('t');
    for (const e of ENDINGS) {
      expect(e.body.length).toBeGreaterThan(0);
      expect(e.relatedResearch.length).toBeGreaterThan(0);
      expect(e.shareCardText.length).toBeGreaterThan(0);
      expect(Array.isArray(e.timelineHighlights(game))).toBe(true);
    }
  });

  it('恰有一个兜底结局（priority 0 = E8）', () => {
    const fallback = ENDINGS.filter((e) => e.priority === 0);
    expect(fallback).toHaveLength(1);
    expect(fallback[0].id).toBe('E8');
  });
});

describe('结局判定优先级', () => {
  it('全球风险灾难 + 多次 incident → 失控末日 E1', () => {
    const game = createNewGame('end-test');
    const state: GameState = {
      ...game,
      global: { ...game.global, globalRiskIndex: 98, intlCooperation: 10 },
      history: Array.from({ length: 5 }, (_, i) => ({
        turn: i + 1,
        quarter: 'Q1 2027',
        playerActions: [],
        opponentActions: [],
        events: [],
        incidents: [{ companyId: 'player', severity: 'major' as const, description: 'x' }],
        globalSnapshot: game.global,
      })),
    };
    expect(resolveEnding(state).id).toBe('E1');
  });

  it('无明确条件 → 兜底不确定结局 E8', () => {
    const game = createNewGame('end-test-2');
    expect(resolveEnding(game).id).toBe('E8');
  });

  it('玩家退出/边缘化 → E7', () => {
    const game = createNewGame('end-test-3');
    const state: GameState = {
      ...game,
      player: { ...game.player, active: false },
    };
    expect(resolveEnding(state).id).toBe('E7');
  });
});
