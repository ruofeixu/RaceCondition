import type { APAllocation, GlobalState } from '@/types';
import { THRESHOLDS } from '@/data/config';
import { SeededRNG } from '@/utils/rng';

/**
 * 界面崩坏状态机（§9）。
 * 用 UI 本身传递"失控"体感。所有效果必须可通过设置关闭（无障碍）。
 *
 * 阶段映射（§9.3）：
 *  0 — 正常
 *  1 — risk 70-80：1px 错位、偶发乱码
 *  2 — risk 80-90：错别字、数字抖动、转场闪烁
 *  3 — risk 90-95：部分选项不可点、AP 偶尔失效
 *  4 — risk 95+：菜单随机消失、选择被"修改"
 *  5 — 终局：界面停止响应
 */
export type GlitchStage = 0 | 1 | 2 | 3 | 4 | 5;
export type GlitchIntensity = 'off' | 'low' | 'full';

export function computeGlitchStage(
  global: GlobalState,
  ended: boolean,
): GlitchStage {
  if (ended) return 5;
  const { globalRiskIndex: risk, agiProgress: agi } = global;
  const triggered =
    risk >= THRESHOLDS.glitchRiskTrigger || agi >= THRESHOLDS.glitchAgiTrigger;
  if (!triggered) return 0;
  if (risk >= 95) return 4;
  if (risk >= 90) return 3;
  if (risk >= 80) return 2;
  return 1;
}

/**
 * 根据玩家设置的崩坏强度，返回实际生效的视觉阶段。
 * - off：永远 0（仅保留机制，无视觉效果）
 * - low：最高到阶段 1（轻微，照顾光敏感人群）
 * - full：完整 0-5
 */
export function effectiveGlitchStage(
  stage: GlitchStage,
  intensity: GlitchIntensity,
): GlitchStage {
  if (intensity === 'off') return 0;
  if (intensity === 'low') return Math.min(stage, 1) as GlitchStage;
  return stage;
}

// ——————————————————————————————————————————————
// 交互失控（§9.3 阶段 3-4）
//
// 设计原则：
//  - 计划由 (seed, turn, stage) 确定性推导，UI 与引擎各自重算，结果一致。
//  - 永远保证每个事件的「第一个选项」可选，避免游戏卡死（§9.4 不能真崩）。
//  - 仅当 effectiveGlitchStage >= 3 时生效，因此 off/low 强度天然关闭交互失控。
// ——————————————————————————————————————————————

/** 常见游戏术语的"错别字"映射（§9.3 阶段 2：部署→部薯） */
const TYPO_MAP: Record<string, string> = {
  部署: '部薯',
  对齐: '对齊',
  能力: '能砾',
  治理: '治埋',
  风险: '风脸',
  签署: '签暑',
  拒绝: '拒绳',
  发布: '发市',
  投资: '投咨',
  安全: '安垒',
  公开: '公升',
  监管: '监菅',
  模型: '模形',
  训练: '训炼',
  部门: '部冂',
};

/**
 * 对文本施加确定性"错别字"（阶段 2+）。
 * 用 salt（如事件 id + 选项 id）保证同一文本在同一回合内稳定，不同元素各异。
 */
export function glitchText(
  text: string,
  stage: GlitchStage,
  salt: string,
): string {
  if (stage < 2) return text;
  const rng = new SeededRNG(`${salt}:${text}:${stage}`);
  let result = text;
  for (const [from, to] of Object.entries(TYPO_MAP)) {
    if (result.includes(from) && rng.chance(0.5)) {
      result = result.replace(from, to);
    }
  }
  return result;
}

const key = (eventId: string, choiceId: string) => `${eventId}::${choiceId}`;

export interface GlitchPlanEventInput {
  id: string;
  choiceIds: string[];
}

export interface GlitchPlan {
  stage: GlitchStage;
  /** 玩家 AP 分配是否会被扰动（阶段 3+） */
  apCorruption: boolean;
  /** 右上角无功能的假"?"图标（阶段 3+） */
  showFakeHelpIcon: boolean;
  /** 被锁定、不可点击的选项（hover 显示 ERR_PERMISSION_DENIED），key=eventId::choiceId */
  lockedChoices: Set<string>;
  /** 被随机"消失"的选项（阶段 4），key=eventId::choiceId */
  hiddenChoices: Set<string>;
  /** 选择被"篡改"：玩家选 source，实际执行 target。key=eventId::sourceChoiceId -> targetChoiceId（阶段 4） */
  choiceRemap: Record<string, string>;
}

/** 空计划（无崩坏） */
export function emptyGlitchPlan(stage: GlitchStage = 0): GlitchPlan {
  return {
    stage,
    apCorruption: false,
    showFakeHelpIcon: false,
    lockedChoices: new Set(),
    hiddenChoices: new Set(),
    choiceRemap: {},
  };
}

/**
 * 计算本回合的交互失控计划。
 * @param events 当前回合事件及其选项 id（顺序需与展示一致；index 0 视为"安全选项"）
 */
export function computeGlitchPlan(
  seed: string,
  turn: number,
  stage: GlitchStage,
  events: GlitchPlanEventInput[],
): GlitchPlan {
  const plan = emptyGlitchPlan(stage);
  if (stage < 3) return plan;

  plan.apCorruption = true;
  plan.showFakeHelpIcon = true;

  for (const ev of events) {
    const ids = ev.choiceIds;
    if (ids.length < 2) continue;
    const rng = new SeededRNG(`${seed}:glitch:${turn}:${ev.id}`);

    // index 0 永远安全（不锁定/不隐藏）；候选从 index 1 起
    const candidates = ids.slice(1);

    // 阶段 3+：50% 概率锁定一个非首选项
    if (rng.chance(0.5)) {
      const locked = candidates[rng.int(0, candidates.length - 1)];
      plan.lockedChoices.add(key(ev.id, locked));
    }

    if (stage >= 4) {
      // 阶段 4：若选项足够多，40% 概率隐藏一个未锁定的非首选项
      if (ids.length >= 3 && rng.chance(0.4)) {
        const hideables = candidates.filter(
          (c) => !plan.lockedChoices.has(key(ev.id, c)),
        );
        if (hideables.length > 0) {
          const hidden = hideables[rng.int(0, hideables.length - 1)];
          plan.hiddenChoices.add(key(ev.id, hidden));
        }
      }

      // 阶段 4：50% 概率篡改——在仍可选的选项之间做一次重映射
      const selectable = ids.filter(
        (c) =>
          !plan.lockedChoices.has(key(ev.id, c)) &&
          !plan.hiddenChoices.has(key(ev.id, c)),
      );
      if (selectable.length >= 2 && rng.chance(0.5)) {
        const source = selectable[rng.int(0, selectable.length - 1)];
        const targets = selectable.filter((c) => c !== source);
        const target = targets[rng.int(0, targets.length - 1)];
        plan.choiceRemap[key(ev.id, source)] = target;
      }
    }
  }

  return plan;
}

/**
 * 扰动玩家的 AP 分配（阶段 3+「AP 偶尔不按预期生效」）。
 * 从一个非零维度挪 1 点到另一个维度，保持总量不变。确定性。
 */
export function corruptAllocation(
  alloc: APAllocation,
  seed: string,
  turn: number,
): APAllocation {
  const rng = new SeededRNG(`${seed}:apcorrupt:${turn}`);
  // 仅有 ~50% 回合真正发生，制造"偶尔"的不确定感
  if (!rng.chance(0.5)) return alloc;

  const dims: (keyof APAllocation)[] = [
    'capability',
    'alignment',
    'deployment',
    'governance',
  ];
  const nonZero = dims.filter((d) => alloc[d] > 0);
  if (nonZero.length === 0) return alloc;

  const from = nonZero[rng.int(0, nonZero.length - 1)];
  let to = dims[rng.int(0, dims.length - 1)];
  if (to === from) to = dims[(dims.indexOf(from) + 1) % dims.length];

  return { ...alloc, [from]: alloc[from] - 1, [to]: alloc[to] + 1 };
}
