/**
 * 可种子随机数生成器。
 * 设计要求（§15.1）：GameState 携带 seed，保证同一存档的随机过程可复现。
 * 使用 mulberry32：快速、确定性、足够均匀。
 */

function hashStringToSeed(str: string): number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

export class SeededRNG {
  private state: number;

  constructor(seed: string | number) {
    this.state =
      typeof seed === 'number' ? seed >>> 0 : hashStringToSeed(seed);
  }

  /** [0, 1) */
  next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** [min, max) */
  between(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  /** [min, max] 整数 */
  int(min: number, max: number): number {
    return Math.floor(this.between(min, max + 1));
  }

  /** 以概率 p (0-1) 返回 true */
  chance(p: number): boolean {
    return this.next() < p;
  }

  /** 从数组中按权重抽取一项；为空返回 undefined */
  weightedPick<T>(items: T[], weightOf: (item: T) => number): T | undefined {
    const total = items.reduce((s, it) => s + Math.max(0, weightOf(it)), 0);
    if (total <= 0) return undefined;
    let r = this.next() * total;
    for (const it of items) {
      r -= Math.max(0, weightOf(it));
      if (r <= 0) return it;
    }
    return items[items.length - 1];
  }

  /** 导出当前内部状态（用于持久化随机进度） */
  getState(): number {
    return this.state;
  }

  setState(state: number): void {
    this.state = state >>> 0;
  }
}

/** 生成一个随机种子字符串 */
export function generateSeed(): string {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
  );
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
