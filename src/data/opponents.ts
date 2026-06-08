import type { CompanyState } from '@/types';

/**
 * AI 对手定义（§6.2 / balance §6）。
 * 初始数值来源：docs/race_condition_balance.md Tab 4。
 * 注意：Project Sentinel（隐藏对手）默认不加入，留待"第 25 回合后才可能被发现"阶段实现。
 */

export interface OpponentSeed {
  id: string;
  name: string;
  region: string;
  initial: Pick<
    CompanyState,
    | 'cash'
    | 'capability'
    | 'alignment'
    | 'deployment'
    | 'governance'
    | 'talent'
    | 'compute'
    | 'marketShare'
    | 'morale'
    | 'publicTrust'
    | 'valuation'
  >;
  personality: NonNullable<CompanyState['personality']>;
}

export const OPPONENT_SEEDS: OpponentSeed[] = [
  {
    id: 'apex',
    name: 'ApexAI',
    region: 'US',
    initial: {
      cash: 1200,
      capability: 35,
      alignment: 20,
      deployment: 30,
      governance: 8,
      talent: 40,
      compute: 38,
      marketShare: 22,
      morale: 65,
      publicTrust: 50,
      valuation: 1800,
    },
    personality: {
      archetype: 'commercial',
      weights: { capability: 0.45, alignment: 0.10, deployment: 0.35, governance: 0.10 },
      riskTolerance: 0.85,
      cooperationTendency: 0.15,
      transparency: 0.30,
    },
  },
  {
    id: 'helix',
    name: 'Helix Labs',
    region: 'US',
    initial: {
      cash: 400,
      capability: 22,
      alignment: 25,
      deployment: 12,
      governance: 18,
      talent: 38,
      compute: 22,
      marketShare: 6,
      morale: 78,
      publicTrust: 75,
      valuation: 600,
    },
    personality: {
      archetype: 'safety',
      weights: { capability: 0.25, alignment: 0.35, deployment: 0.15, governance: 0.25 },
      riskTolerance: 0.30,
      cooperationTendency: 0.85,
      transparency: 0.80,
    },
  },
  {
    id: 'hongmeng',
    name: '鸿蒙智能',
    region: 'CN',
    initial: {
      cash: 2000,
      capability: 30,
      alignment: 18,
      deployment: 22,
      governance: 15,
      talent: 45,
      compute: 50,
      marketShare: 18,
      morale: 72,
      publicTrust: 55,
      valuation: 2200,
    },
    personality: {
      archetype: 'state',
      weights: { capability: 0.40, alignment: 0.15, deployment: 0.25, governance: 0.20 },
      riskTolerance: 0.65,
      cooperationTendency: 0.40,
      transparency: 0.35,
    },
  },
  {
    id: 'lumen',
    name: 'Lumen Research',
    region: 'EU',
    initial: {
      cash: 500,
      capability: 20,
      alignment: 22,
      deployment: 12,
      governance: 22,
      talent: 30,
      compute: 18,
      marketShare: 5,
      morale: 76,
      publicTrust: 72,
      valuation: 500,
    },
    personality: {
      archetype: 'governance',
      weights: { capability: 0.20, alignment: 0.30, deployment: 0.15, governance: 0.35 },
      riskTolerance: 0.35,
      cooperationTendency: 0.80,
      transparency: 0.75,
    },
  },
];
