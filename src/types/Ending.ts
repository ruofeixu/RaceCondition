import type { GameState } from './GameState';

export type EndingRarity = 'common' | 'uncommon' | 'rare' | 'secret';

export interface RelatedResearch {
  title: string;
  url: string;
}

/**
 * 结局定义。对应设计文档 §15.4。
 */
export interface Ending {
  id: string;
  name: string;
  nameZh: string;
  rarity: EndingRarity;
  /** 优先级：多个结局同时满足时取数值更高者 */
  priority: number;
  triggerCheck: (state: GameState) => boolean;
  title: string;
  body: string;
  timelineHighlights: (state: GameState) => string[];
  relatedResearch: RelatedResearch[];
  shareCardText: string;
}
