import { START_YEAR } from '@/data/config';

/**
 * 将回合号（1-40）转换为季度标签，如 "Q1 2027"。
 * 回合 1 = Q1 2027，每 4 回合一年。
 */
export function quarterLabel(turn: number): string {
  const idx = turn - 1;
  const year = START_YEAR + Math.floor(idx / 4);
  const q = (idx % 4) + 1;
  return `Q${q} ${year}`;
}
