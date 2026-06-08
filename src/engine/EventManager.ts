import type {
  Choice,
  CompareOp,
  Effect,
  GameEvent,
  GameState,
  TriggerCondition,
} from '@/types';
import { ALL_EVENTS, EVENTS_BY_ID } from '@/data/events';
import { SeededRNG } from '@/utils/rng';

/** 单回合最多展示的事件数（§7.3） */
const MAX_EVENTS_PER_TURN = 3;

/** 派生字段计算，找不到则返回 undefined 交给原始字段读取 */
function getDerivedField(state: GameState, field: string): number | undefined {
  const p = state.player;
  switch (field) {
    case 'capabilityAlignmentGap':
      return p.capability - p.alignment;
    case 'trueAlignmentGap':
      return p.alignment - p.trueAlignment;
    default:
      return undefined;
  }
}

function getNumericField(
  state: GameState,
  target: 'player' | 'global',
  field: string,
): number {
  if (target === 'player') {
    const derived = getDerivedField(state, field);
    if (derived !== undefined) return derived;
  }
  const source =
    target === 'player'
      ? (state.player as unknown as Record<string, number>)
      : (state.global as unknown as Record<string, number>);
  const v = source[field];
  return typeof v === 'number' ? v : 0;
}

function compare(v: number, op: CompareOp, value: number): boolean {
  switch (op) {
    case '>':
      return v > value;
    case '>=':
      return v >= value;
    case '<':
      return v < value;
    case '<=':
      return v <= value;
    case '==':
      return v === value;
  }
  return false;
}

function countFlags(state: GameState, prefix: string): number {
  return Object.keys(state.flags).filter((k) => k.startsWith(prefix)).length;
}

function evalCondition(cond: TriggerCondition, state: GameState): boolean {
  switch (cond.type) {
    case 'turn_range':
      return (
        state.currentTurn >= cond.params.min &&
        state.currentTurn <= cond.params.max
      );
    case 'state_threshold': {
      const v = getNumericField(state, cond.params.target, cond.params.field);
      return compare(v, cond.params.op, cond.params.value);
    }
    case 'flag': {
      const present = cond.params.flag in state.flags;
      return present === cond.params.present;
    }
    case 'flag_count':
      return compare(
        countFlags(state, cond.params.prefix),
        cond.params.op,
        cond.params.value,
      );
    case 'random':
      // random 在选择阶段单独处理，这里恒真
      return true;
  }
}

/** 判断某事件当前是否可触发 */
export function isEventEligible(
  event: GameEvent,
  state: GameState,
  firedOneTimeIds: Set<string>,
): boolean {
  if (event.oneTimeOnly && firedOneTimeIds.has(event.id)) return false;
  if (event.requiredFlags?.some((f) => !(f in state.flags))) return false;
  if (event.excludedFlags?.some((f) => f in state.flags)) return false;
  return event.triggerConditions.every((c) => evalCondition(c, state));
}

/**
 * 选择本回合要展示的事件。
 * - weight >= 999 视为"必触发"，优先全部纳入
 * - 其余按权重抽取，直到达到上限
 */
export function selectEventsForTurn(
  state: GameState,
  rng: SeededRNG,
  firedOneTimeIds: Set<string>,
): GameEvent[] {
  const eligible = ALL_EVENTS.filter((e) =>
    isEventEligible(e, state, firedOneTimeIds),
  );

  const mustFire = eligible.filter((e) => e.weight >= 999);
  const optional = eligible.filter((e) => e.weight < 999);

  const selected: GameEvent[] = [...mustFire].slice(0, MAX_EVENTS_PER_TURN);

  const pool = [...optional];
  while (selected.length < MAX_EVENTS_PER_TURN && pool.length > 0) {
    const picked = rng.weightedPick(pool, (e) => e.weight);
    if (!picked) break;
    // random 条件再做一次概率门槛
    const randomCond = picked.triggerConditions.find(
      (c) => c.type === 'random',
    );
    const passesRandom =
      !randomCond ||
      (randomCond.type === 'random' && rng.chance(randomCond.params.chance));
    if (passesRandom) selected.push(picked);
    pool.splice(pool.indexOf(picked), 1);
  }

  return selected;
}

export function getEventById(id: string): GameEvent | undefined {
  return EVENTS_BY_ID[id];
}

export function getFollowupEvents(choice: Choice): GameEvent[] {
  return (choice.followupEventIds ?? [])
    .map((id) => EVENTS_BY_ID[id])
    .filter((e): e is GameEvent => Boolean(e));
}

/** 收集一个选择产生的所有立即生效 effects（delay 由 TurnResolver 处理） */
export function collectImmediateEffects(choice: Choice): Effect[] {
  return choice.effects.filter((e) => !e.delay || e.delay <= 0);
}

export function collectDelayedEffects(choice: Choice): Effect[] {
  return choice.effects.filter((e) => e.delay && e.delay > 0);
}
