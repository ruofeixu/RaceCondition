import type { GameState } from '@/types';

/**
 * 持久化封装。
 *
 * 设计文档 §13.5 关键设计：当前存档只有一个，每回合自动覆盖——这是"不可逆性"
 * 原则的技术保证。
 *
 * 框架阶段使用 localStorage（GameState 为纯 JSON，单存档体积小）。
 * 后续阶段可将下方 storage 适配器替换为 IndexedDB / Dexie，接口保持不变。
 */

const KEYS = {
  save: 'race_condition_current_save',
  settings: 'race_condition_settings',
  meta: 'race_condition_meta',
} as const;

interface StorageAdapter {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
}

const localStorageAdapter: StorageAdapter = {
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // 存储失败（如隐私模式）静默忽略，不阻断游戏
    }
  },
  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  },
};

const storage = localStorageAdapter;

// —— 存档（单存档，覆盖式） ——
export function saveGame(state: GameState): void {
  storage.set(KEYS.save, state);
}

export function loadGame(): GameState | null {
  const state = storage.get<GameState>(KEYS.save);
  if (!state) return null;
  // 向后兼容：旧存档可能缺少后续版本新增字段
  if (!state.intel) state.intel = {};
  if (!state.pendingEffects) state.pendingEffects = [];
  if (!state.queuedEvents) state.queuedEvents = [];
  return state;
}

export function hasSave(): boolean {
  return loadGame() !== null;
}

export function clearSave(): void {
  storage.remove(KEYS.save);
}

// —— 设置 ——
export interface PersistedSettings {
  language: 'zh-CN' | 'en-US';
  sound: boolean;
  glitchIntensity: 'off' | 'low' | 'full';
  highContrast: boolean;
}

export function saveSettings(settings: PersistedSettings): void {
  storage.set(KEYS.settings, settings);
}

export function loadSettings(): PersistedSettings | null {
  return storage.get<PersistedSettings>(KEYS.settings);
}

// —— 元数据（成就 / 统计） ——
export interface PersistedMeta {
  totalPlays: number;
  endingsAchieved: string[];
  lastPlayed: number | null;
}

export function saveMeta(meta: PersistedMeta): void {
  storage.set(KEYS.meta, meta);
}

export function loadMeta(): PersistedMeta {
  return (
    storage.get<PersistedMeta>(KEYS.meta) ?? {
      totalPlays: 0,
      endingsAchieved: [],
      lastPlayed: null,
    }
  );
}
