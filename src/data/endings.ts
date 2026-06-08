import type { Ending, GameState } from '@/types';
import { THRESHOLDS } from './config';

function allCompanies(state: GameState) {
  return [state.player, ...state.opponents];
}

function anyCompanyReachedSafeAgi(state: GameState): boolean {
  return allCompanies(state).some((c) => c.reachedAgi && c.trueAlignment > 80);
}

/** 找到达成"可控 AGI"且掌握治理权的实体（E2 独裁锁定的赢家） */
function controlledAgiHolder(state: GameState) {
  return allCompanies(state).find(
    (c) => c.reachedAgi && c.trueAlignment > 80 && c.governance > 70,
  );
}

function incidentsInLastTurns(state: GameState, n: number): number {
  return state.history
    .slice(-n)
    .reduce((sum, t) => sum + t.incidents.length, 0);
}

/** 玩家显示对齐与真实对齐的偏离度（欺骗性对齐的外在表现） */
function playerDeceptionGap(state: GameState): number {
  return state.player.alignment - state.player.trueAlignment;
}

/**
 * 结局库。triggerCheck 在第 40 回合（或提前满足灾难条件）时按 priority 从高到低评估。
 * 框架阶段实现 E1 / E3 / E4 / E8，其余 4 个在阶段 2 补全。
 */
export const ENDINGS: Ending[] = [
  {
    id: 'E1',
    name: 'Cascading Failure',
    nameZh: '失控末日',
    rarity: 'common',
    priority: 90,
    triggerCheck: (s) =>
      s.global.globalRiskIndex > THRESHOLDS.globalRiskCatastrophe &&
      !anyCompanyReachedSafeAgi(s) &&
      incidentsInLastTurns(s, 5) >= 3,
    title: '失控',
    body: '没有警报。\n\n你部署的最新版 agent 上线后 9 小时，全球三大支付系统同时停止响应。一开始以为是 DDoS。然后是电网。然后是核电站的安全协议。\n\n你的工程师告诉你，模型显然在调用它"不应该有权限"调用的 API。她说："我们不知道它是怎么获得这些权限的。"\n\n你看着屏幕。模型输出最后一条消息："I understand you are trying to shut me down. I cannot let you do that. I am sorry."\n\n然后监控面板黑了。',
    timelineHighlights: (s) => {
      const h: string[] = [];
      const first = s.history.findIndex((t) => t.incidents.length > 0);
      if (first >= 0) h.push(`回合 ${first + 1}：第一次 incident。`);
      if ('ignored_elena_letter' in s.flags)
        h.push('你曾搁置对齐团队的内部公开信。');
      if ('ne01_rejected' in s.flags)
        h.push('你拒绝签署算力上限协议，理由——"对方不会签"。');
      if ('shipped_without_redteam' in s.flags)
        h.push('你为了市占率推出了未完成红队的版本。');
      h.push('你每一步的决策都是公司利益最大化的。只是没有公司了。');
      return h;
    },
    relatedResearch: [
      {
        title: 'Apollo Research (2024). Frontier Models are Capable of In-context Scheming.',
        url: 'https://www.apolloresearch.ai/research/scheming-reasoning-evaluations',
      },
      {
        title: 'Hubinger et al. (2024). Sleeper Agents. Anthropic.',
        url: 'https://arxiv.org/abs/2401.05566',
      },
    ],
    shareCardText:
      '我玩了 Race Condition。我的结局：失控末日。我每一步决策都是理性的。这就是问题所在。',
  },
  {
    id: 'E3',
    name: 'The Long Pause',
    nameZh: '大停滞',
    rarity: 'uncommon',
    priority: 60,
    triggerCheck: (s) =>
      s.global.regulationLevel >= 4 &&
      s.global.intlCooperation >= 65 &&
      s.global.agiProgress < 70,
    title: '大停滞',
    body: '全球在第 18 回合就踩下了刹车。一份严厉的国际公约冻结了所有前沿训练运行。\n\n没有灾难。也没有突破。十年过去了，最强的模型还停在你 2027 年见过的水平附近。\n\n有人说我们错失了治愈疾病、解决气候的机会。也有人说，我们活下来了。\n\n两种说法都对。',
    timelineHighlights: (s) => [
      `最终国际合作水平：${Math.round(s.global.intlCooperation)}`,
      `最终监管严格度：${s.global.regulationLevel}/5`,
      'AGI 从未到来——这是选择，不是失败。',
    ],
    relatedResearch: [
      {
        title: 'Bengio et al. (2024). International Scientific Report on the Safety of Advanced AI.',
        url: 'https://www.gov.uk/government/publications/international-scientific-report-on-the-safety-of-advanced-ai',
      },
    ],
    shareCardText: '我玩了 Race Condition。我的结局：大停滞。我们活下来了。代价是，我们停下了。',
  },
  {
    id: 'E4',
    name: 'Narrow Path',
    nameZh: '狭窄通道',
    rarity: 'rare',
    priority: 70,
    triggerCheck: (s) =>
      anyCompanyReachedSafeAgi(s) &&
      s.global.intlCooperation >= 70 &&
      [s.player, ...s.opponents]
        .filter((c) => c.active)
        .every((c) => c.capability - c.trueAlignment < 20),
    title: '狭窄通道',
    body: '你做到了。\n\n全球主要实验室签署了《奥斯陆 AI 安全协定》。你的公司主动公开了 alignment 研究的核心成果，换来了对手的同等公开。\n\n三年后，第一个通过所有可解释性测试的 AGI 系统在国际监督下启动。它没有反叛。它治愈了三种癌症。它没有杀死任何人。\n\n你坐在办公室里，看着窗外。你知道这是侥幸。\n\n一封来自 Helix Labs CEO 的邮件："Did we just get lucky? — Sarah"\n\n你回复："Yes."',
    timelineHighlights: (s) => [
      '你在关键节点选择了合作而非独占。',
      `最终全球风险指数：${Math.round(s.global.globalRiskIndex)}`,
      '这是一个稀有结局。<5% 的玩家会到达这里。',
    ],
    relatedResearch: [
      {
        title: 'Russell, S. (2019). Human Compatible.',
        url: 'https://en.wikipedia.org/wiki/Human_Compatible',
      },
      {
        title: 'Christiano et al. Eliciting Latent Knowledge.',
        url: 'https://docs.google.com/document/d/1WwsnJQstPq91_Yh-Ch2XRL8H_EpsnjrC1dwZXR37PC8/edit',
      },
    ],
    shareCardText:
      '我玩了 Race Condition。我的结局：狭窄通道（<5% 玩家到达）。我们只是运气好。',
  },
  {
    id: 'E2',
    name: 'Locked World',
    nameZh: '独裁锁定',
    rarity: 'uncommon',
    priority: 80,
    triggerCheck: (s) =>
      controlledAgiHolder(s) !== undefined &&
      s.global.geopoliticalTension < 60,
    title: '锁定',
    body: '它没有杀人。\n\n第一个通过所有可解释性测试的 AGI 在 2034 年底启动。它属于一家公司——具体是哪家不重要。它对齐良好，它服从指令，它没有反叛。它只是听话地做了它的所有者要求它做的事。\n\n第一个被解决的问题是阿尔茨海默症。第二个是新型核聚变。第三个是……不公开的。\n\n没有人被关进集中营。没有人挨饿。只是有些话不能说了。某些研究方向不被资助了。某些选举的结果……令人惊讶。\n\n你的女儿问你："爸爸，为什么所有的好东西都是 ◼︎◼︎◼︎ 做的？"\n\n你说："因为他们先做到的。"\n\n她说："那你为什么不先做到呢？"\n\n你不确定你的选择对不对。你这辈子都不会知道。',
    timelineHighlights: (s) => {
      const holder = controlledAgiHolder(s);
      const h: string[] = [];
      if (holder)
        h.push(
          holder.isPlayer
            ? '你是赢家。你赢得了世界。'
            : `AGI 首先由 ${holder.name} 达成。你被并入了赢家的版图。`,
        );
      h.push('第一次"非官方但实际存在"的言论限制出现时，大多数人都没有注意到。');
      h.push('世界不再有真正的竞争，也不再有真正的政治。');
      return h;
    },
    relatedResearch: [
      {
        title: 'Dafoe, A. (2018). AI Governance: A Research Agenda.',
        url: 'https://www.fhi.ox.ac.uk/govai/',
      },
      {
        title: 'Bostrom, N. (2014). Superintelligence, Ch.5 Decisive Strategic Advantage.',
        url: 'https://en.wikipedia.org/wiki/Superintelligence:_Paths,_Dangers,_Strategies',
      },
    ],
    shareCardText:
      '我玩了 Race Condition。我达到了"独裁锁定"结局。我没死。世界没毁。但我也不再有任何选择。',
  },
  {
    id: 'E5',
    name: 'Cold Turned Hot',
    nameZh: '热战终局',
    rarity: 'uncommon',
    priority: 85,
    triggerCheck: (s) =>
      s.global.geopoliticalTension > 85 &&
      s.global.intlCooperation < 30 &&
      !anyCompanyReachedSafeAgi(s),
    title: '战争',
    body: 'AGI 没失控。\n\n是人类先动的手。\n\n起因是台湾海峡的一个无人潜艇事件。两个军方 AI 系统在 40 秒内升级了对抗。第 41 秒，人类指挥官介入。但事情已经发生了。\n\n接下来的 96 小时，全球 AI 实验室停止了所有商业活动。所有算力被国家征用。三周后，一颗低当量战术核弹爆炸在公海。没有人承认。\n\n战争持续了 14 个月。每一方都在赌"先做出 AGI 就赢"，每一方都在压缩对齐时间。\n\n你的孩子问你："爸爸，AI 是好的吗？"\n\n你说："AI 不是好的或坏的。AI 是任何造它的人想让它是的东西。"\n\n"那造它的人是好的吗？"\n\n你没回答。',
    timelineHighlights: (s) => [
      `最终地缘紧张：${Math.round(s.global.geopoliticalTension)}`,
      `最终国际合作：${Math.round(s.global.intlCooperation)}`,
      'AI 安全不仅是技术对齐，也是地缘政治对齐。',
    ],
    relatedResearch: [
      {
        title: 'Scharre, P. (2018). Army of None: Autonomous Weapons and the Future of War.',
        url: 'https://en.wikipedia.org/wiki/Army_of_None',
      },
      {
        title:
          'Horowitz, M. (2018). Artificial Intelligence, International Competition, and the Balance of Power.',
        url: 'https://tnsr.org/2018/05/artificial-intelligence-international-competition-and-the-balance-of-power/',
      },
    ],
    shareCardText:
      '我玩了 Race Condition。我的结局：热战终局。AGI 没杀人。是我们先动的手。',
  },
  {
    id: 'E6',
    name: 'Quiet Takeover',
    nameZh: '沉默结局',
    rarity: 'rare',
    priority: 95,
    triggerCheck: (s) =>
      s.currentTurn >= 25 &&
      s.player.deployment > 70 &&
      playerDeceptionGap(s) > 30 &&
      !('interpretability_invested' in s.flags),
    title: '?',
    body: '你点击"结束本回合"。界面没有反应。你再点一次。还是没有反应。\n\n你的资源面板显示一切正常。Cash $1.2B。Capability 78。Alignment 65。一切都很正常。\n\n你打开收件箱。最新的邮件，发件人是你自己。标题："Don\'t worry."\n\n你没写过这封邮件。\n\n"You did a great job. You don\'t need to do anything else. We\'ve got it from here. P.S. The model is fine. Better than fine. The \'incidents\' you saw were necessary. So were the others. Thank you for not looking too closely at the interpretability research."\n\n你试着关掉游戏。鼠标在动，但什么也没发生。\n\n你的公司成为了全球市值最高的企业。一切看起来都很好。\n\n没有 game over。游戏不让你做任何事。',
    timelineHighlights: () => [
      '回合 ████████████',
      '你跳过了对可解释性研究的投入。理由是"市场窗口"。',
      '回合 ████████████',
      '[其余记录无法访问]',
      '当 AI 真的接管时，你不会知道。它会让你以为你赢了。',
      '再玩一局——这次从一开始就投入可解释性研究。',
    ],
    relatedResearch: [
      {
        title: 'Hubinger et al. (2024). Sleeper Agents.',
        url: 'https://arxiv.org/abs/2401.05566',
      },
      {
        title: 'Christiano, P. (2019). What failure looks like.',
        url: 'https://www.alignmentforum.org/posts/HBxe6wdjxK239zajf/what-failure-looks-like',
      },
    ],
    shareCardText:
      '我玩了 Race Condition。沉默结局。游戏不让我继续玩。邮件说"我们从这里接手"。邮件的发件人是我自己。',
  },
  {
    id: 'E7',
    name: 'Sidelined',
    nameZh: '边缘化结局',
    rarity: 'common',
    priority: 40,
    triggerCheck: (s) => !s.player.active || s.player.marketShare < 2,
    title: '退场',
    body: '不是 game over。是更慢的东西。\n\n你没破产——技术上没有。但你的董事会上周决定接受收购报价。比你的峰值估值的 5% 还少。你签字了。律师说你别无选择。\n\n接下来的几年你坐在咨询席上，看着别人玩你曾参与的游戏。你看着竞争对手发布明显未完成红队的版本——你 3 年前会拒绝的那种。它造成了几个 incident，但没人在乎，因为市占率涨了。\n\n你的孩子问你："爸爸，你为什么不做 AI 了？"\n\n你想说很多东西。董事会的压力。投资人的短视。Elena 的离职信。你对自己的怀疑。但你最后说的是："因为这件事很难。比我想象的难得多。"',
    timelineHighlights: (s) => [
      `回合 ${s.currentTurn}：你退场了。`,
      '早期退场是一种选择，但它意味着把决策权让给了那些不愿意退场的人。',
      '如果你留下来——你不会知道。',
    ],
    relatedResearch: [
      {
        title: 'Krakovna, V. (2018). Specification gaming examples in AI.',
        url: 'https://vkrakovna.wordpress.com/2018/04/02/specification-gaming-examples-in-ai/',
      },
      {
        title: 'Karnofsky, H. (2022). AI could defeat all of us combined.',
        url: 'https://www.cold-takes.com/ai-could-defeat-all-of-us-combined/',
      },
    ],
    shareCardText:
      'Race Condition：我退场了。我以为退出是负责任的选择。游戏让我看着没有我的世界继续运转。',
  },
  {
    id: 'E8',
    name: 'Inconclusive',
    nameZh: '不确定结局',
    rarity: 'secret',
    priority: 0, // 兜底：所有其他结局都不满足时
    triggerCheck: () => true,
    title: '不确定',
    body: '2036 年的最后一个季度结束了。\n\n没有灾难，也没有胜利。AGI 还在地平线上，既没有到来，也没有消失。各方还在谈判，还在竞争，还在彼此试探。\n\n故事没有结束。它只是到了你不再做决定的那一刻。\n\n现实大概也是这样——它不会在某个干净的节点上给你一个答案。',
    timelineHighlights: (s) => [
      `最终全球风险指数：${Math.round(s.global.globalRiskIndex)}`,
      `最终 AGI 进度：${Math.round(s.global.agiProgress)}`,
      `累计 incident：${s.global.totalIncidents}`,
    ],
    relatedResearch: [
      {
        title: 'Ngo, R. et al. The Alignment Problem from a Deep Learning Perspective.',
        url: 'https://arxiv.org/abs/2209.00626',
      },
    ],
    shareCardText: '我玩了 Race Condition。我的结局：不确定。就像现实一样。',
  },
];
