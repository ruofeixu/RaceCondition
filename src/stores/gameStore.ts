import { create } from 'zustand';
import type {
  APAllocation,
  GameState,
  IntelMethod,
  PlayerAction,
} from '@/types';
import {
  advanceTurn,
  beginTurn,
  computeGlitchStage,
  createNewGame,
  effectiveGlitchStage,
  gatherIntel,
  validateAllocation,
  type TurnReport,
} from '@/engine';
import { clearSave, loadGame, saveGame } from '@/utils/persist';
import { useMetaStore } from './metaStore';
import { useSettingsStore } from './settingsStore';

const EMPTY_ALLOCATION: APAllocation = {
  capability: 0,
  alignment: 0,
  deployment: 0,
  governance: 0,
};

interface GameStore {
  state: GameState | null;
  /** 玩家本回合的 AP 分配草稿 */
  allocationDraft: APAllocation;
  /** 玩家本回合的事件选择草稿：eventId -> choiceId */
  eventChoices: Record<string, string>;
  /** 上一回合结算报告（用于结算动画 / 提示） */
  lastReport: TurnReport | null;

  newGame: () => void;
  continueGame: () => boolean;
  beginCurrentTurn: () => void;
  setAllocation: (alloc: APAllocation) => void;
  chooseEvent: (eventId: string, choiceId: string) => void;
  /** 获取对手情报，返回是否成功及失败原因 */
  runIntel: (
    opponentId: string,
    method: IntelMethod,
  ) => { ok: boolean; reason?: string };
  endTurn: () => void;
  abandonGame: () => void;

  dismissReport: () => void;

  // 选择器
  allocationSum: () => number;
  allocationValid: () => boolean;
  allEventsChosen: () => boolean;
}

export const useGameStore = create<GameStore>((set, get) => ({
  state: null,
  allocationDraft: { ...EMPTY_ALLOCATION },
  eventChoices: {},
  lastReport: null,

  newGame: () => {
    const fresh = beginTurn(createNewGame());
    saveGame(fresh);
    useMetaStore.getState().recordPlay();
    set({
      state: fresh,
      allocationDraft: { ...EMPTY_ALLOCATION },
      eventChoices: {},
      lastReport: null,
    });
  },

  continueGame: () => {
    const loaded = loadGame();
    if (!loaded) return false;
    // 若存档停在结算前的某阶段，确保有当回合事件
    const ready =
      loaded.phase === 'ended' || loaded.currentEvents.length > 0
        ? loaded
        : beginTurn(loaded);
    set({
      state: ready,
      allocationDraft: { ...EMPTY_ALLOCATION },
      eventChoices: {},
    });
    return true;
  },

  beginCurrentTurn: () => {
    const { state } = get();
    if (!state) return;
    const next = beginTurn(state);
    saveGame(next);
    set({
      state: next,
      allocationDraft: { ...EMPTY_ALLOCATION },
      eventChoices: {},
    });
  },

  setAllocation: (alloc) => set({ allocationDraft: alloc }),

  chooseEvent: (eventId, choiceId) =>
    set((s) => ({
      eventChoices: { ...s.eventChoices, [eventId]: choiceId },
    })),

  runIntel: (opponentId, method) => {
    const { state } = get();
    if (!state) return { ok: false, reason: '无进行中的游戏' };
    const result = gatherIntel(state, opponentId, method);
    if (!result.ok) return { ok: false, reason: result.reason };
    saveGame(result.state);
    set({ state: result.state });
    return { ok: true };
  },

  endTurn: () => {
    const { state, allocationDraft, eventChoices } = get();
    if (!state) return;
    if (!validateAllocation(allocationDraft, state.player.apThisTurn)) return;

    const action: PlayerAction = {
      apAllocation: allocationDraft,
      eventChoices,
      specialActionIds: [],
    };

    // 计算本回合实际生效的崩坏阶段（按玩家强度设置折算），驱动 AP 失效 / 选择篡改
    const intensity = useSettingsStore.getState().glitchIntensity;
    const glitchStage = effectiveGlitchStage(
      computeGlitchStage(state.global, false),
      intensity,
    );

    const { state: nextState, report, ended } = advanceTurn(
      state,
      action,
      glitchStage,
    );

    if (ended && nextState.endingId) {
      useMetaStore.getState().recordEnding(nextState.endingId);
      saveGame(nextState);
      set({ state: nextState, lastReport: report });
      return;
    }

    // 自动进入下一回合（briefing -> allocation），覆盖式存档（§13.5）
    const ready = beginTurn(nextState);
    saveGame(ready);
    set({
      state: ready,
      allocationDraft: { ...EMPTY_ALLOCATION },
      eventChoices: {},
      lastReport: report,
    });
  },

  dismissReport: () => set({ lastReport: null }),

  abandonGame: () => {    clearSave();
    set({
      state: null,
      allocationDraft: { ...EMPTY_ALLOCATION },
      eventChoices: {},
      lastReport: null,
    });
  },

  allocationSum: () => {
    const a = get().allocationDraft;
    return a.capability + a.alignment + a.deployment + a.governance;
  },

  allocationValid: () => {
    const { state, allocationDraft } = get();
    if (!state) return false;
    return validateAllocation(allocationDraft, state.player.apThisTurn);
  },

  allEventsChosen: () => {
    const { state, eventChoices } = get();
    if (!state) return true;
    return state.currentEvents.every((e) => eventChoices[e.id]);
  },
}));
