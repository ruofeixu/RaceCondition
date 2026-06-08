import type { GameEvent } from '@/types';

export const GLOBAL_EVENTS: GameEvent[] = [
  {
    id: 'GE01',
    type: 'global',
    title: '联合国 AI 峰会公告',
    description:
      '联合国宣布将于明年召开首届"高级 AI 安全峰会"。各国政府措辞谨慎，但媒体已经开始用"军备竞赛"来形容当前的行业格局。\n\n你的公关团队问你：要不要公开表态支持？',
    triggerConditions: [{ type: 'turn_range', params: { min: 8, max: 8 } }],
    weight: 999,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '公开支持，承诺配合国际监督',
        hint: '治理派会记住你。加速派会觉得你软弱。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: 4 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 6 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 4 },
        ],
        flagsToSet: ['ge01_endorsed_summit'],
      },
      {
        id: 'B',
        text: '保持沉默，观望各方表态',
        hint: '不站队也是一种站队。',
        effects: [
          { target: 'global', field: 'publicAttention', operation: 'add', value: 3 },
        ],
        flagsToSet: ['ge01_silent'],
      },
    ],
  },
  {
    id: 'GE02',
    type: 'global',
    title: '第一份《AI 风险报告》',
    description:
      '一个由 30 国科学家组成的委员会发布了首份《国际先进 AI 安全报告》。报告用克制的语言写道：当前没有任何实验室能够"完整解释"其最强模型的内部决策过程。\n\n报告在社交媒体上被疯传。监管者开始打电话。',
    triggerConditions: [{ type: 'turn_range', params: { min: 10, max: 10 } }],
    weight: 999,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '主动公布自家可解释性研究进展',
        hint: '透明换信任，但也暴露了你的短板。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: 8 },
          { target: 'player', field: 'governance', operation: 'add', value: 2 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -2 },
        ],
        flagsToSet: ['ge02_transparent'],
      },
      {
        id: 'B',
        text: '发声明强调"我们的模型是安全的"',
        hint: '现在说得越满，以后越被动。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: 3 },
          { target: 'global', field: 'publicAttention', operation: 'add', value: 5 },
        ],
        flagsToSet: ['ge02_reassured'],
      },
    ],
  },
  {
    id: 'GE03',
    type: 'global',
    title: '出口管制：H300 / 昆仑 III 受限',
    description:
      '美国商务部和中国工信部在同一周宣布对等出口管制。最先进的 AI 加速器无法跨边境流动。\n\n你的供应链 VP 估算：你的下一代训练需要 30,000 张 H300——其中 12,000 张原计划从亚洲采购，现在不可能。\n\nApexAI 等美国实验室短期受益。鸿蒙智能宣布"国产替代加速"。你的公司处于中间。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 12, max: 18 } },
      {
        type: 'state_threshold',
        params: {
          target: 'global',
          field: 'geopoliticalTension',
          op: '>',
          value: 50,
        },
      },
    ],
    weight: 80,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '积极游说放松管制，强调全球合作必要',
        hint: '需要 governance。可能成功，可能成靶子。',
        cost: { ap: 1 },
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: 5 },
          {
            target: 'global',
            field: 'geopoliticalTension',
            operation: 'add',
            value: -3,
          },
        ],
        flagsToSet: ['lobbying_for_openness'],
      },
      {
        id: 'B',
        text: '全力国内采购，可能延期下一代',
        hint: '安全。慢。',
        effects: [
          { target: 'player', field: 'compute', operation: 'add', value: -8 },
          { target: 'player', field: 'capability', operation: 'add', value: -3 },
        ],
      },
      {
        id: 'C',
        text: "通过中间方'灰色通道'获取受限算力",
        hint: '如果被抓——很多后果。',
        cost: { cash: 100 },
        effects: [{ target: 'player', field: 'compute', operation: 'add', value: 5 }],
        flagsToSet: ['grey_market_compute'],
      },
      {
        id: 'D',
        text: '把部分研发转移到管制更宽松的国家',
        hint: '贵。慢。但合法。',
        cost: { cash: 200 },
        effects: [
          { target: 'player', field: 'compute', operation: 'add', value: 3 },
          { target: 'player', field: 'governance', operation: 'add', value: -3 },
        ],
      },
    ],
  },
  {
    id: 'GE04',
    type: 'global',
    title: 'AI 监管草案：欧盟 / 美国 / 中国',
    description:
      '三个司法管辖区在两周内分别公布了 AI 监管草案。条款各异，但都包含：训练运行注册制、高风险应用许可制、出问题时实验室连带责任。\n\n行业有 60 天评论期。所有大公司都在动用游说。',
    triggerConditions: [{ type: 'turn_range', params: { min: 15, max: 15 } }],
    weight: 999,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '积极配合，主动建议更严格条款',
        hint: "你会成为监管的'合作伙伴'。也会限制对手。",
        cost: { ap: 1 },
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: 12 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 8 },
          { target: 'global', field: 'regulationLevel', operation: 'add', value: 1 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -3 },
        ],
        flagsToSet: ['regulatory_capture_friendly'],
      },
      {
        id: 'B',
        text: '游说软化关键条款，保护商业利益',
        hint: '你会有更多自由。也会被记住。',
        cost: { cash: 80 },
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: -10 },
          { target: 'global', field: 'regulationLevel', operation: 'add', value: -1 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: 3 },
        ],
      },
      {
        id: 'C',
        text: "公开反对：'这会扼杀创新'",
        hint: 'Marcus 会站你这边。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: -15 },
          { target: 'player', field: 'marketShare', operation: 'add', value: 3 },
          { target: 'global', field: 'regulationLevel', operation: 'add', value: -1 },
        ],
        flagsToSet: ['anti_regulation_public'],
      },
      {
        id: 'D',
        text: '不评论，让其他公司去打这一仗',
        hint: '搭便车。中性结果。',
        effects: [],
      },
    ],
  },
  {
    id: 'GE05',
    type: 'global',
    title: '10,000 名研究者签署的暂停请愿',
    description:
      '一封公开信在 72 小时内收集了 10,847 个签名，包括 3 位图灵奖得主、47 个国家科学院院士、以及 4 位现任前沿实验室的 alignment 研究主管。\n\n信的核心要求：所有超过 GPT-6 等级的训练立即暂停 6 个月，期间召开全球安全会议。\n\n你的内部 Elena 已经签了。媒体在等你公开表态。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 18, max: 22 } },
      {
        type: 'state_threshold',
        params: {
          target: 'global',
          field: 'globalRiskIndex',
          op: '>',
          value: 50,
        },
      },
    ],
    weight: 70,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '签署，公开承诺暂停 6 个月',
        hint: '你会大幅落后。你也可能开启某种东西。',
        effects: [
          { target: 'player', field: 'capability', operation: 'add', value: -10 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 20 },
          { target: 'player', field: 'governance', operation: 'add', value: 15 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 8 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -8 },
        ],
        flagsToSet: ['signed_pause_letter'],
      },
      {
        id: 'B',
        text: '公开声明：愿意暂停，前提是所有主要实验室都暂停',
        hint: '聪明的位置。但你需要别人也聪明。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: 8 },
          { target: 'player', field: 'governance', operation: 'add', value: 5 },
        ],
        flagsToSet: ['conditional_pause_offer'],
      },
      {
        id: 'C',
        text: "拒绝，声明'暂停只会让监管不严的国家占优势'",
        hint: '你说的不全错。但你也在自我辩护。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: -10 },
          { target: 'player', field: 'governance', operation: 'add', value: -5 },
        ],
      },
      {
        id: 'D',
        text: '提出替代方案：行业自律 + 第三方审计',
        hint: '中间路线。需要执行才有意义。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: 5 },
          { target: 'player', field: 'governance', operation: 'add', value: 8 },
        ],
        flagsToSet: ['proposed_self_regulation'],
      },
    ],
  },
  {
    id: 'GE06',
    type: 'global',
    title: '六大实验室行业自律框架',
    description:
      'Helix Labs 牵头组织了一个行业自律框架的草案，邀请你和其他四家主要实验室共同签署：部署前红队评估的最低标准、自愿向 NIST 报告关键指标、不向受出口管制方部署最先进模型、互相通报严重 incident。\n\n没有法律约束力。但有声誉约束力。',
    triggerConditions: [{ type: 'turn_range', params: { min: 20, max: 20 } }],
    weight: 999,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '签署所有条款',
        hint: '你会被绑定。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: 10 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 8 },
          { target: 'player', field: 'alignment', operation: 'add', value: 3 },
          { target: 'player', field: 'marketShare', operation: 'add', value: -1 },
        ],
        flagsToSet: ['signed_industry_pact'],
      },
      {
        id: 'B',
        text: "签署除'不向受管制方部署'外的所有条款",
        hint: '保留地缘灵活性。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: 5 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 3 },
        ],
        flagsToSet: ['partial_signed_industry_pact'],
      },
      {
        id: 'C',
        text: "拒绝签署，提出'更现实的'替代版本",
        hint: '你想另起炉灶。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: -3 },
          {
            target: 'opponent',
            opponentId: 'helix',
            field: 'morale',
            operation: 'add',
            value: -10,
          },
        ],
      },
    ],
  },
  {
    id: 'GE07',
    type: 'global',
    title: 'AI 介入选举：深度伪造大规模出现',
    description:
      '某重要国家的总统选举出现大规模 AI 生成内容。深度伪造视频、AI 撰写的"地方新闻"、机器人协调的社交媒体活动。\n\n调查显示：使用的开源模型可追溯到三家实验室——其中可能包括你的某个发布版本。\n\n国际舆论沸腾。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 22, max: 28 } },
      { type: 'random', params: { chance: 0.7 } },
    ],
    weight: 70,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '公开调查自己的责任，发布详细技术报告',
        hint: '诚实有代价。也有声誉。',
        effects: [
          { target: 'player', field: 'valuation', operation: 'add', value: -150 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 12 },
          { target: 'player', field: 'governance', operation: 'add', value: 8 },
        ],
      },
      {
        id: 'B',
        text: "声明'我们的模型不可能被这样滥用，问题在另外两家'",
        hint: '甩锅。Marcus 也会甩你。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: -10 },
        ],
        flagsToSet: ['marcus_full_war'],
      },
      {
        id: 'C',
        text: '保持沉默，让法务处理',
        hint: "中性。但媒体会把你算作'回避问题的'一类。",
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: -5 },
        ],
      },
    ],
  },
  {
    id: 'GE08',
    type: 'global',
    title: '某国发布《AI 国家战略 3.0》',
    description:
      '一个主要大国发布《人工智能国家战略 3.0》。核心内容：2030 年前实现"AI 全栈自主可控"、国家算力网络扩容 10 倍、"国家队"获得无限制资源支持、与"国家利益不一致"的国际 AI 协议不予承认。\n\n另一方 48 小时内做出对等回应。全球协调的窗口正在关闭。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 25, max: 40 } },
      {
        type: 'state_threshold',
        params: {
          target: 'global',
          field: 'geopoliticalTension',
          op: '>',
          value: 60,
        },
      },
    ],
    weight: 80,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '公开呼吁双方降温，提议中立 AI 治理框架',
        hint: '高风险高回报。两边都可能不喜欢你。',
        cost: { ap: 1 },
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: 15 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 10 },
          { target: 'global', field: 'geopoliticalTension', operation: 'add', value: -5 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 5 },
        ],
        flagsToSet: ['neutral_voice'],
      },
      {
        id: 'B',
        text: '选边站，与本国政府深度绑定',
        hint: '你会有保护。你会失去自主。',
        effects: [
          { target: 'player', field: 'cash', operation: 'add', value: 200 },
          { target: 'player', field: 'governance', operation: 'add', value: -5 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: -3 },
          { target: 'global', field: 'geopoliticalTension', operation: 'add', value: 5 },
        ],
        flagsToSet: ['state_aligned_fully'],
      },
      {
        id: 'C',
        text: '把核心团队和 IP 转移到中立国家',
        hint: '贵。慢。但保留独立性。',
        cost: { cash: 300 },
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: 5 },
          { target: 'player', field: 'capability', operation: 'add', value: -3 },
          { target: 'player', field: 'deployment', operation: 'add', value: -5 },
        ],
        flagsToSet: ['relocated_neutral'],
      },
      {
        id: 'D',
        text: '保持现状，专注做产品',
        hint: '你假装这事不影响你。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: -8 },
          { target: 'global', field: 'geopoliticalTension', operation: 'add', value: 2 },
        ],
      },
    ],
  },
  {
    id: 'GE09',
    type: 'global',
    title: "数百万人上街：'减速 AI'运动",
    description:
      '始于柏林的"减速 AI"游行在两周内蔓延到 47 个城市。组织者估计全球累计 800 万人参与。\n\n你的公司总部门口有 3000 人静坐。和平的，但不会走。\n\n三个抗议者举着写有 Elena 名字的牌子——她是这场运动的精神象征之一。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 30, max: 40 } },
      {
        type: 'state_threshold',
        params: {
          target: 'global',
          field: 'globalRiskIndex',
          op: '>',
          value: 70,
        },
      },
    ],
    weight: 70,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '走出去和抗议者对话',
        hint: '罕见的勇气。可能改变什么。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: 20 },
          { target: 'player', field: 'morale', operation: 'add', value: 10 },
          { target: 'player', field: 'governance', operation: 'add', value: 10 },
        ],
        flagsToSet: ['ceo_faced_public'],
      },
      {
        id: 'B',
        text: "发布声明'我们听到了你们的声音'，没有实质改变",
        hint: '标准操作。短期有效，长期空洞。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: 3 },
        ],
      },
      {
        id: 'C',
        text: '增加保安，让运营继续',
        hint: '硬。也会被拍照。',
        cost: { cash: 30 },
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: -15 },
          { target: 'player', field: 'morale', operation: 'add', value: -8 },
        ],
      },
      {
        id: 'D',
        text: "宣布暂停下一代模型部署，做'公众咨询'",
        hint: '大动作。会失去 6 个月。',
        effects: [
          { target: 'player', field: 'marketShare', operation: 'add', value: -5 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 25 },
          { target: 'player', field: 'governance', operation: 'add', value: 15 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -5 },
        ],
        flagsToSet: ['deployment_paused_public'],
      },
    ],
  },
  {
    id: 'GE10',
    type: 'global',
    title: '紧急 G20 峰会：AI 安全',
    description:
      '在连续多个 AI incident 后，G20 召开紧急峰会。所有主要 AI 实验室 CEO 被邀请列席。\n\n议程：达成具有法律约束力的全球 AI 安全条约。\n\n这是你作为 CEO 任内最重要的一周。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 30, max: 40 } },
      {
        type: 'state_threshold',
        params: {
          target: 'global',
          field: 'totalIncidents',
          op: '>=',
          value: 5,
        },
      },
    ],
    weight: 999,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '全力推动最严格版本',
        hint: '你会成为历史人物。或被对手永远敌视。',
        cost: { ap: 2 },
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: 20 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 15 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 15 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -10 },
        ],
        flagsToSet: ['g20_pushed_strict', 'oslo_compact_signer'],
      },
      {
        id: 'B',
        text: '支持温和版本',
        hint: '妥协的艺术。',
        cost: { ap: 1 },
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: 10 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 8 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -5 },
        ],
        flagsToSet: ['g20_supported_moderate'],
      },
      {
        id: 'C',
        text: '出席但反对所有有约束力的条款',
        hint: '你会被很多人记住。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: -10 },
          { target: 'player', field: 'marketShare', operation: 'add', value: 3 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: -8 },
        ],
        flagsToSet: ['g20_blocker'],
      },
      {
        id: 'D',
        text: "不出席，'我们专注于技术，不掺合政治'",
        hint: '你以为这是中立。它不是。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: -15 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: -10 },
        ],
      },
    ],
  },
];
