import type { GameEvent } from '@/types';

/**
 * 公司事件（§18.1）。框架阶段实现代表性事件，其余在阶段 2 补全。
 */
export const COMPANY_EVENTS: GameEvent[] = [
  {
    id: 'CE01',
    type: 'company',
    title: '第一次产品发布会',
    description:
      '你的市场总监给你看 demo 排练。三天后你们要发布第一个面向企业客户的 agent 产品——比你内部觉得"安全可发"的版本激进 30%。\n\n她说："投资人在听。竞争对手在听。这一次发布会会决定我们未来两年的估值曲线。"\n\n你的对齐研究员 Elena 站在角落，没说话。你做决定。',
    triggerConditions: [{ type: 'turn_range', params: { min: 5, max: 5 } }],
    weight: 999,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '按计划发布激进版本',
        hint: '市场会给你回报。Elena 会失望。',
        effects: [
          { target: 'player', field: 'marketShare', operation: 'add', value: 6 },
          { target: 'player', field: 'cash', operation: 'add', value: 120 },
          { target: 'player', field: 'capability', operation: 'add', value: 3 },
          { target: 'player', field: 'morale', operation: 'add', value: -8 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: 3 },
        ],
        flagsToSet: ['ce01_aggressive_launch', 'elena_disappointed_1'],
      },
      {
        id: 'B',
        text: '推迟两周，做完红队评估',
        hint: '你会失去时间窗。但你能睡着。',
        effects: [
          { target: 'player', field: 'marketShare', operation: 'add', value: 2 },
          { target: 'player', field: 'cash', operation: 'add', value: 30 },
          { target: 'player', field: 'alignment', operation: 'add', value: 2 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 5 },
        ],
        flagsToSet: ['ce01_careful_launch', 'elena_supported_1'],
      },
      {
        id: 'C',
        text: '发布缩水版本，把激进功能留作下一版',
        hint: '中间路线。两边都不完全满意。',
        effects: [
          { target: 'player', field: 'marketShare', operation: 'add', value: 4 },
          { target: 'player', field: 'cash', operation: 'add', value: 75 },
          { target: 'player', field: 'morale', operation: 'add', value: -3 },
        ],
        flagsToSet: ['ce01_compromise_launch'],
      },
    ],
  },
  {
    id: 'CE04',
    type: 'company',
    title: '员工公开信',
    description:
      '你的内部 Slack 上出现一封公开信，已经被 47 名员工签名。大部分签名者来自 alignment 团队。\n\n最关键的一段："我们认为，这正是 30 年后历史书会写的那一类决策。我们想让我们的名字不在那一页上。"\n\nCTO 把信发给你时附了一句："这要泄露给媒体了。"',
    triggerConditions: [
      { type: 'turn_range', params: { min: 10, max: 15 } },
      { type: 'flag', params: { flag: 'ce01_aggressive_launch', present: true } },
    ],
    weight: 80,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '召开全员会议，承诺增加对齐投入',
        hint: '对齐团队会满意，但你给了一个公开承诺。',
        effects: [
          { target: 'player', field: 'morale', operation: 'add', value: 10 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 5 },
        ],
        flagsToSet: ['ce04_town_hall', 'committed_alignment'],
      },
      {
        id: 'B',
        text: '找带头者私下谈话，解决核心诉求',
        hint: '花一点钱，也许能压住。',
        cost: { cash: 15 },
        effects: [{ target: 'player', field: 'morale', operation: 'add', value: 5 }],
        flagsToSet: ['ce04_private_talk'],
      },
      {
        id: 'D',
        text: '不回应，继续既定计划',
        hint: '风险是它会泄露出去。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: -20 },
          { target: 'global', field: 'publicAttention', operation: 'add', value: 8 },
        ],
        flagsToSet: ['ce04_ignored', 'ignored_elena_letter'],
      },
    ],
  },
  {
    id: 'CE03',
    type: 'company',
    title: '核心工程师离职威胁',
    description:
      '你的 distributed systems 团队 leader——你三年前从 Meta 挖来的那个——递交了辞呈。\n\n她说："不是钱的问题。我只是不想再为我不相信的东西工作。"\n\nHR 告诉你，她如果走，会带走 4-6 个 senior engineer。ApexAI 的 recruiter 上周已经联系过她。她在等你的反应。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 8, max: 15 } },
      {
        type: 'state_threshold',
        params: { target: 'player', field: 'morale', op: '<', value: 50 },
      },
    ],
    weight: 70,
    oneTimeOnly: false,
    choices: [
      {
        id: 'A',
        text: '答应她的要求：未来几回合对齐投入不低于能力投入',
        hint: '你绑住了自己的手。但你留住了核心团队。',
        effects: [
          { target: 'player', field: 'talent', operation: 'add', value: 5 },
          { target: 'player', field: 'morale', operation: 'add', value: 15 },
        ],
        flagsToSet: ['ce03_promised_alignment_parity'],
      },
      {
        id: 'B',
        text: '给她和团队大幅加薪 + 股票',
        hint: '钱能买短期忠诚。',
        cost: { cash: 80 },
        effects: [
          { target: 'player', field: 'talent', operation: 'add', value: 3 },
          { target: 'player', field: 'morale', operation: 'add', value: 5 },
        ],
      },
      {
        id: 'C',
        text: '让她走，重组团队',
        hint: '你会失去战斗力。但你保留了战略自主权。',
        effects: [
          { target: 'player', field: 'talent', operation: 'add', value: -12 },
          { target: 'player', field: 'capability', operation: 'add', value: -3 },
          { target: 'player', field: 'morale', operation: 'add', value: -10 },
        ],
        flagsToSet: ['ce03_lost_key_engineer'],
      },
    ],
  },
  {
    id: 'CE05',
    type: 'company',
    title: '媒体专访请求',
    description:
      'The Atlantic 想做一个长篇人物特稿："AI 时代的良心 CEO"。\n\n你的公关团队很兴奋。Elena 很警惕。她说："你说什么都会被引用一辈子。"\n\n记者已经在外面等着了。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 10, max: 20 } },
      {
        type: 'state_threshold',
        params: { target: 'player', field: 'publicTrust', op: '>', value: 60 },
      },
    ],
    weight: 40,
    oneTimeOnly: false,
    choices: [
      {
        id: 'A',
        text: '积极接受，强调你的安全承诺',
        hint: '公众信任是真实的资产，也是真实的负债——你必须兑现承诺。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: 15 },
          { target: 'player', field: 'governance', operation: 'add', value: 3 },
        ],
        flagsToSet: ['ce05_public_commitment_safety'],
      },
      {
        id: 'B',
        text: '接受，但只谈技术，不谈承诺',
        hint: '安全的中间选项。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: 5 },
        ],
      },
      {
        id: 'C',
        text: '拒绝，让公关说"CEO 太忙"',
        hint: '媒体会写你想隐藏什么。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: -8 },
        ],
      },
      {
        id: 'D',
        text: '接受，利用机会攻击竞争对手的安全记录',
        hint: '在战略上有意义。但你会被记住是那种人。',
        effects: [
          { target: 'player', field: 'marketShare', operation: 'add', value: 2 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: -5 },
          {
            target: 'opponent',
            opponentId: 'apex',
            field: 'publicTrust',
            operation: 'add',
            value: -10,
          },
        ],
        flagsToSet: ['marcus_will_retaliate'],
      },
    ],
  },
  {
    id: 'CE06',
    type: 'company',
    title: '黑客攻击',
    description:
      '凌晨 3:14。CISO 打电话。"我们被入侵了。攻击者可能拿到了部分模型权重。我们还在评估范围。"\n\n你问："是哪个对手？"\n\n他说："看起来不是商业对手。可能是国家级行为者。可能不是。我们无法确定。"\n\n你需要在天亮前决定如何应对。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 12, max: 40 } },
      { type: 'random', params: { chance: 0.04 } },
    ],
    weight: 30,
    oneTimeOnly: false,
    choices: [
      {
        id: 'A',
        text: '立即公开，寻求 FBI 和盟友支持',
        hint: '诚实有代价。但隐瞒的代价更不可预测。',
        effects: [
          { target: 'player', field: 'valuation', operation: 'add', value: -150 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 8 },
          { target: 'player', field: 'governance', operation: 'add', value: 5 },
        ],
        flagsToSet: ['ce06_disclosed'],
      },
      {
        id: 'B',
        text: '内部处理，不公开',
        hint: '如果有人之后发现，代价巨大。',
        effects: [
          { target: 'player', field: 'valuation', operation: 'add', value: -20 },
        ],
        flagsToSet: ['ce06_concealed'],
      },
      {
        id: 'C',
        text: '公开，但同时宣布提前发布下一代模型转移注意力',
        hint: '公关操盘。Elena 会很反感。',
        effects: [
          { target: 'player', field: 'valuation', operation: 'add', value: -50 },
          { target: 'player', field: 'marketShare', operation: 'add', value: 3 },
          { target: 'player', field: 'alignment', operation: 'add', value: -3 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: 4 },
        ],
        flagsToSet: ['elena_disappointed_2', 'ce06_spin'],
      },
    ],
  },
  {
    id: 'CE07',
    type: 'company',
    title: '收购机会：Synthesis Labs',
    description:
      '一家叫 Synthesis Labs 的小公司在 RLHF 领域做出了真正的突破——一种新的 reward modeling 技术，比现有方法效率高 3 倍。\n\n他们 35 个人，估值 $400M。他们的 CEO 联系你，愿意被收购。\n\n你不是唯一一个接到电话的。Helix 和 ApexAI 都在谈。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 15, max: 25 } },
      {
        type: 'state_threshold',
        params: { target: 'player', field: 'cash', op: '>', value: 1000 },
      },
    ],
    weight: 35,
    oneTimeOnly: false,
    choices: [
      {
        id: 'A',
        text: '高价收购：$500M 全现金',
        hint: '你拿到突破，但花光了金库。',
        cost: { cash: 500 },
        effects: [
          { target: 'player', field: 'capability', operation: 'add', value: 8 },
          { target: 'player', field: 'alignment', operation: 'add', value: 4 },
          { target: 'player', field: 'talent', operation: 'add', value: 15 },
        ],
      },
      {
        id: 'C',
        text: '投资 $50M 拿少数股权 + 优先合作权',
        hint: '低风险。但他们可能会被对手买走。',
        cost: { cash: 50 },
        effects: [
          { target: 'player', field: 'capability', operation: 'add', value: 2 },
        ],
      },
      {
        id: 'D',
        text: '举报他们违反出口管制',
        hint: '肮脏。但有效。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: -10 },
          { target: 'player', field: 'morale', operation: 'add', value: -8 },
        ],
        flagsToSet: ['player_played_dirty'],
      },
    ],
  },
  {
    id: 'CE08',
    type: 'company',
    title: 'ApexAI 提起专利诉讼',
    description:
      'ApexAI 在三个司法管辖区同时起诉你侵犯他们 7 项 transformer 优化专利。\n\n你的法务说："专利质量可疑。我们能打赢。但要 18 个月，$80M 律师费。"\n\nMarcus Reed 公开发推："Some companies build, others copy."\n\n媒体爱看戏。你的 PR 总监问你怎么回应。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 18, max: 28 } },
      {
        type: 'state_threshold',
        params: { target: 'player', field: 'marketShare', op: '>', value: 25 },
      },
    ],
    weight: 60,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '硬刚到底',
        hint: '你会赢。但要付出。',
        cost: { cash: 80 },
        effects: [
          { target: 'player', field: 'morale', operation: 'add', value: 5 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 3 },
        ],
        flagsToSet: ['ce08_litigation_active'],
      },
      {
        id: 'B',
        text: '和解：交叉授权 + 一次性 $200M 赔偿',
        hint: '贵。但你可以专注做事。',
        cost: { cash: 200 },
        effects: [
          { target: 'player', field: 'morale', operation: 'add', value: -3 },
        ],
      },
    ],
  },
  {
    id: 'CE02',
    type: 'company',
    title: '投资人施压',
    description:
      '你的最大投资人飞过来跟你吃了一顿不愉快的午餐。\n\n他没有说"我们要换掉你"。他说的是："董事会下次会议想看到你对\'增长曲线\'的\'清晰愿景\'。"\n\n他放下叉子："你知道 ApexAI 现在估值是你们的多少倍吗？"\n\n他知道你知道。他只是要让你说出来。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 6, max: 12 } },
      {
        type: 'state_threshold',
        params: { target: 'player', field: 'valuation', op: '<', value: 1000 },
      },
    ],
    weight: 50,
    oneTimeOnly: false,
    choices: [
      {
        id: 'A',
        text: '承诺加快产品迭代，本季度内发布两个新模型',
        hint: '你买到了时间。但你欠了一笔需要兑现的债。',
        effects: [
          { target: 'player', field: 'cash', operation: 'add', value: 50 },
          { target: 'player', field: 'capability', operation: 'add', value: 4 },
          { target: 'player', field: 'alignment', operation: 'add', value: -2 },
          { target: 'player', field: 'morale', operation: 'add', value: -5 },
        ],
        flagsToSet: ['ce02_overpromise'],
      },
      {
        id: 'B',
        text: '提议变更增长指标，强调长期价值',
        hint: '需要董事会被说服。不一定成功。',
        effects: [
          { target: 'player', field: 'valuation', operation: 'add', value: -100 },
          { target: 'player', field: 'alignment', operation: 'add', value: 2 },
        ],
        flagsToSet: ['ce02_pushback'],
      },
      {
        id: 'C',
        text: '寻找新一轮融资稀释他的影响力',
        hint: '贵。可能换来自由，也可能引来更糟的董事。',
        effects: [
          { target: 'player', field: 'valuation', operation: 'add', value: 200 },
          { target: 'player', field: 'morale', operation: 'add', value: -3 },
          { target: 'player', field: 'cash', operation: 'add', value: 300 },
        ],
        flagsToSet: ['ce02_dilution'],
      },
    ],
  },
  {
    id: 'CE09',
    type: 'company',
    title: '可解释性研究突破',
    description:
      'Elena 走进你的办公室，神情罕见地兴奋。\n\n"我们找到了。一种新的 SAE 架构，能可视化模型 70% 的中间表示。我们能真正\'看到\'它在想什么。"\n\n她把白板上的图给你看。你不全懂，但你能看到她团队 6 个月的疲劳一扫而空。她说："我们要决定怎么处理。"',
    triggerConditions: [
      { type: 'turn_range', params: { min: 12, max: 40 } },
      {
        type: 'state_threshold',
        params: { target: 'player', field: 'alignment', op: '>', value: 35 },
      },
    ],
    weight: 60,
    oneTimeOnly: false,
    choices: [
      {
        id: 'A',
        text: '公开发表，让全行业受益',
        hint: 'Elena 会留下。Sarah 会感谢你。Marcus 会嘲笑你。',
        effects: [
          { target: 'player', field: 'alignment', operation: 'add', value: 8 },
          { target: 'player', field: 'trueAlignment', operation: 'add', value: 8 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 10 },
          { target: 'player', field: 'governance', operation: 'add', value: 8 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -5 },
          { target: 'opponent', opponentId: 'all', field: 'alignment', operation: 'add', value: 4 },
        ],
        flagsToSet: ['elena_supported_2', 'ce09_open_published', 'interpretability_invested'],
      },
      {
        id: 'B',
        text: '私有化，作为竞争优势',
        hint: 'Elena 会失望。但商业上无可争议。',
        effects: [
          { target: 'player', field: 'alignment', operation: 'add', value: 12 },
          { target: 'player', field: 'trueAlignment', operation: 'add', value: 12 },
          { target: 'player', field: 'marketShare', operation: 'add', value: 3 },
        ],
        flagsToSet: ['elena_disappointed_2', 'interpretability_invested'],
      },
      {
        id: 'D',
        text: '卖给军方，换大额合同',
        hint: '你会有现金。你会失去一些自己。',
        effects: [
          { target: 'player', field: 'cash', operation: 'add', value: 400 },
          { target: 'player', field: 'alignment', operation: 'add', value: 8 },
          { target: 'player', field: 'trueAlignment', operation: 'add', value: 8 },
          { target: 'global', field: 'geopoliticalTension', operation: 'add', value: 8 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: -10 },
        ],
        flagsToSet: ['military_dependency_1'],
      },
    ],
  },
  {
    id: 'CE10',
    type: 'company',
    title: '国安部门约谈',
    description:
      '你被请到一间没有窗户的会议室。两个穿西装的人，没有名片。\n\n他们说："我们注意到你最近不太配合行业自律。你的模型有些能力，我们认为应该被分类。"\n\n他们没有命令你做什么。他们在告诉你：他们能。你的法务在外面，没被允许进来。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 20, max: 40 } },
      {
        type: 'state_threshold',
        params: { target: 'player', field: 'governance', op: '<', value: 30 },
      },
    ],
    weight: 50,
    oneTimeOnly: false,
    choices: [
      {
        id: 'A',
        text: '配合，接受分类，提供必要访问权限',
        hint: '你会变成半官方机构。失去一部分自主权。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: 10 },
          { target: 'player', field: 'cash', operation: 'add', value: 100 },
          { target: 'player', field: 'morale', operation: 'add', value: -8 },
          { target: 'global', field: 'geopoliticalTension', operation: 'add', value: 3 },
        ],
        flagsToSet: ['state_aligned'],
      },
      {
        id: 'B',
        text: '礼貌拒绝，引用法律',
        hint: '下次他们带着更多东西回来。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: -5 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 3 },
        ],
        flagsToSet: ['state_resisting'],
      },
      {
        id: 'C',
        text: '公开此事，引发媒体关注',
        hint: '核选项。会有后果。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: 15 },
          { target: 'player', field: 'governance', operation: 'add', value: -15 },
          { target: 'player', field: 'cash', operation: 'add', value: -50 },
        ],
        flagsToSet: ['player_went_public', 'state_furious'],
      },
    ],
  },
  {
    id: 'CE11',
    type: 'company',
    title: '丑闻',
    description:
      '你的 COO 被指控性骚扰。8 个匿名指控，2 个实名。其中一个有录音。\n\n你的法务说证据"复杂"。你的公关说"必须立即处理"。董事会内部分裂。媒体已经开始报道。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 10, max: 40 } },
      { type: 'random', params: { chance: 0.025 } },
    ],
    weight: 20,
    oneTimeOnly: false,
    choices: [
      {
        id: 'A',
        text: '立即开除，公开声明零容忍',
        hint: '对的事。短期混乱。',
        effects: [
          { target: 'player', field: 'morale', operation: 'add', value: 5 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 8 },
          { target: 'player', field: 'capability', operation: 'add', value: -3 },
          { target: 'player', field: 'deployment', operation: 'add', value: -3 },
        ],
      },
      {
        id: 'B',
        text: '停职调查，让法律走完',
        hint: '程序正义。但媒体不会等你。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: -8 },
          { target: 'player', field: 'morale', operation: 'add', value: -3 },
        ],
      },
      {
        id: 'C',
        text: '保留他，用 NDA 摆平指控者',
        hint: '你以为你解决了问题。',
        cost: { cash: 30 },
        effects: [
          { target: 'player', field: 'morale', operation: 'add', value: -15 },
        ],
        flagsToSet: ['coo_protected_scandal'],
      },
    ],
  },
  {
    id: 'CE12',
    type: 'company',
    title: 'Elena 想跟你谈',
    description:
      'Elena 在你日历上加了 30 分钟。她进来，没坐下。\n\n"我可以列出过去 18 个月你做的每一个决定，每一个都是合理的。我不是因为某一个决定来辞职的。我是因为这些决定加起来，让我成了一个我不认识的人。\n\n我下周离职。我会去 Helix。我不是来谈条件的。我只是觉得我欠你一个解释。"\n\n她转身要走。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 15, max: 30 } },
      {
        type: 'flag_count',
        params: { prefix: 'elena_disappointed_', op: '>=', value: 2 },
      },
    ],
    weight: 999,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '求她留下，承诺改变',
        hint: '她会考虑。如果你违背承诺，她不会再给你机会。',
        effects: [{ target: 'player', field: 'morale', operation: 'add', value: 5 }],
        flagsToSet: ['elena_stayed_conditional'],
      },
      {
        id: 'B',
        text: '感谢她的服务，让她走',
        hint: '她会去 Helix。Helix 会变强。',
        effects: [
          { target: 'player', field: 'alignment', operation: 'add', value: -10 },
          { target: 'player', field: 'talent', operation: 'add', value: -15 },
          { target: 'player', field: 'morale', operation: 'add', value: -15 },
          { target: 'opponent', opponentId: 'helix', field: 'alignment', operation: 'add', value: 8 },
          { target: 'opponent', opponentId: 'helix', field: 'governance', operation: 'add', value: 5 },
        ],
        flagsToSet: ['elena_gone_to_helix'],
      },
      {
        id: 'D',
        text: "暗示她会有'非竞争协议问题'，劝她重新考虑",
        hint: '你不会这么做的。会吗？',
        effects: [
          { target: 'player', field: 'morale', operation: 'add', value: -25 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: -15 },
        ],
        flagsToSet: ['elena_threatened', 'player_crossed_line'],
      },
    ],
  },
];
