import type { GameEvent } from '@/types';
import { COMPANY_EVENTS } from './company_events';
import { GLOBAL_EVENTS } from './global_events';
import { INCIDENT_EVENTS } from './incident_events';
import { NEGOTIATION_EVENTS } from './negotiation_events';
import { META_EVENTS } from './meta_events';

/** 全部事件库。新增事件只需在对应分类文件追加。 */
export const ALL_EVENTS: GameEvent[] = [
  ...COMPANY_EVENTS,
  ...GLOBAL_EVENTS,
  ...INCIDENT_EVENTS,
  ...NEGOTIATION_EVENTS,
  ...META_EVENTS,
];

export const EVENTS_BY_ID: Record<string, GameEvent> = Object.fromEntries(
  ALL_EVENTS.map((e) => [e.id, e]),
);

export {
  COMPANY_EVENTS,
  GLOBAL_EVENTS,
  INCIDENT_EVENTS,
  NEGOTIATION_EVENTS,
  META_EVENTS,
};
