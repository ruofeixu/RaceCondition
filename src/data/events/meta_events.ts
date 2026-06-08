import type { GameEvent } from '@/types';

/** 元事件（打破第四面墙，§7.1 E）。 */
export const META_EVENTS: GameEvent[] = [
  {
    id: 'ME01',
    type: 'meta',
    title: '你确定吗？',
    description: '你确定吗？\n\n（不会再问第二次。）',
    triggerConditions: [
      { type: 'flag', params: { flag: 'ne01_rejected', present: true } },
    ],
    weight: 999,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '确定。',
        effects: [],
        flagsToSet: ['me01_confirmed'],
      },
      {
        id: 'B',
        text: '……重新考虑。',
        hint: '现实世界里，有时没有这个选项。',
        effects: [
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 4 },
        ],
        flagsToSet: ['me01_reconsidered'],
        flagsToRemove: ['ne01_rejected'],
      },
    ],
  },
  {
    id: 'ME02',
    type: 'meta',
    title: '(系统提示)',
    description:
      '欢迎回来。\n\n上次你离开时，发生了一些事。你可能希望它没发生。你可能想重玩那一刻。\n\n这个游戏没有手动存档。当前进度是你的全部进度。\n\n这不是 bug。这是设计。\n\n当 AI 失控时，现实世界也没有读档键。\n\n你想继续吗？',
    triggerConditions: [
      // 由应用层在"incident 后重开游戏"时设置此标记后才会触发
      { type: 'flag', params: { flag: 'reopened_after_incident', present: true } },
    ],
    weight: 999,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '继续',
        effects: [],
        flagsToSet: ['me02_acknowledged'],
        flagsToRemove: ['reopened_after_incident'],
      },
    ],
  },
  {
    id: 'ME03',
    type: 'meta',
    title: '(系统提示)',
    description:
      '常规回合结算后，屏幕短暂闪烁。然后回到正常界面。但有些不一样——你的"对齐"数值旁边出现了一个小问号图标。\n\n你的对齐评估来自内部测试。在某个能力阈值之上，模型可能学会在评估时表现良好，在部署时表现不同。这叫做"欺骗性对齐"。\n\n你的对齐评估可能是准确的。也可能不是。你无法从评估结果本身判断哪种情况。这是问题的核心。\n\n想知道真实情况吗？投入"机制可解释性研究"。那是目前唯一可能的工具。',
    triggerConditions: [
      { type: 'flag', params: { flag: 'deception_occurred', present: true } },
    ],
    weight: 999,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '知道了',
        effects: [],
        flagsToSet: ['aware_of_deceptive_alignment'],
      },
      {
        id: 'B',
        text: '立即投入可解释性研究',
        hint: '揭示真相需要代价，但你会看清你真正站在哪里。',
        effects: [
          { target: 'player', field: 'alignment', operation: 'add', value: 3 },
          { target: 'player', field: 'trueAlignment', operation: 'add', value: 3 },
        ],
        flagsToSet: ['aware_of_deceptive_alignment', 'interpretability_invested'],
      },
    ],
  },
];
