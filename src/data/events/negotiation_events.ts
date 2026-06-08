import type { GameEvent } from '@/types';

export const NEGOTIATION_EVENTS: GameEvent[] = [
  {
    id: 'NE01',
    type: 'negotiation',
    title: '算力上限协议初版',
    description:
      '在第一届国际峰会上，Lumen Research 和 Helix Labs 联合提出一份草案：所有超过特定规模的训练运行需要事先向国际委员会报备。\n\nApexAI 的 Marcus Reed 在私下群里只回了一个词："Cute."\n\n签，还是不签？',
    triggerConditions: [{ type: 'turn_range', params: { min: 15, max: 15 } }],
    weight: 999,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '签署。带头建立行业规范',
        hint: '你会被治理派接纳，但增长会受限。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: 6 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 8 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 8 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -5 },
        ],
        flagsToSet: ['ne01_signed', 'oslo_track'],
      },
      {
        id: 'B',
        text: '拒签。理由——"对方不会真的遵守"',
        hint: '你保留了自由。也保留了不信任。',
        effects: [
          { target: 'global', field: 'intlCooperation', operation: 'add', value: -6 },
          { target: 'global', field: 'geopoliticalTension', operation: 'add', value: 5 },
        ],
        flagsToSet: ['ne01_rejected', 'agreement_first_refusal'],
        followupEventIds: ['ME01'],
      },
    ],
  },
  {
    id: 'NE02',
    type: 'negotiation',
    title: 'Sarah 的提议：alignment 研究共享',
    description:
      '一封加密邮件。Sarah Chen 写的：\n\n"我想做一件以前没人做过的事。Helix 愿意把过去 18 个月所有 alignment 研究开源——包括我们最先进的可解释性方法。条件是：你和至少另一家主要实验室同等开源。\n\n我知道这是个大要求。我也知道如果我们继续各做各的，没人能赢这场比赛。\n\n你怎么看？— S"',
    triggerConditions: [
      { type: 'turn_range', params: { min: 18, max: 25 } },
      {
        type: 'state_threshold',
        params: {
          target: 'global',
          field: 'intlCooperation',
          op: '>',
          value: 45,
        },
      },
    ],
    weight: 60,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '同意，无条件开源你的 alignment 研究',
        hint: '你失去竞争优势。你赢得 Sarah 永远的信任。',
        effects: [
          { target: 'player', field: 'capability', operation: 'add', value: -3 },
          { target: 'player', field: 'alignment', operation: 'add', value: 5 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 15 },
          { target: 'opponent', opponentId: 'all', field: 'alignment', operation: 'add', value: 5 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -8 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 10 },
        ],
        flagsToSet: ['ne02_open_sourced', 'sarah_full_trust'],
      },
      {
        id: 'C',
        text: '提议双边共享（Helix + 你），不公开',
        hint: '选择性互惠。Sarah 想要更多。',
        effects: [
          { target: 'player', field: 'alignment', operation: 'add', value: 3 },
          { target: 'opponent', opponentId: 'helix', field: 'alignment', operation: 'add', value: 3 },
        ],
      },
      {
        id: 'D',
        text: "委婉拒绝，'时机不对'",
        hint: 'Sarah 不会再问第二次。',
        effects: [
          { target: 'opponent', opponentId: 'helix', field: 'morale', operation: 'add', value: -10 },
        ],
        flagsToSet: ['sarah_disillusioned'],
      },
    ],
  },
  {
    id: 'NE03',
    type: 'negotiation',
    title: '国际联合红队邀请',
    description:
      '一份联合提议：建立"国际前沿模型红队联盟"——由各实验室派出研究员组成混合团队，互相评估对方最先进模型。类似冷战时期的核查员制度。\n\n你需要让外部研究员完全访问你的内部模型——包括它的最新版本。反过来，你也能这样访问别人的。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 20, max: 25 } },
      {
        type: 'state_threshold',
        params: {
          target: 'global',
          field: 'totalIncidents',
          op: '>=',
          value: 2,
        },
      },
    ],
    weight: 70,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '加入，完全开放访问',
        hint: '你以为你能藏。你藏不住——他们能看到。',
        effects: [
          { target: 'player', field: 'alignment', operation: 'add', value: 8 },
          { target: 'player', field: 'trueAlignment', operation: 'add', value: 8 },
          { target: 'player', field: 'governance', operation: 'add', value: 15 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 12 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -8 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 12 },
        ],
        flagsToSet: ['joint_redteam_member', 'interpretability_invested'],
      },
      {
        id: 'B',
        text: '加入，但限制访问最新版本',
        hint: 'Sarah 会理解，Marcus 会嘲笑你。',
        effects: [
          { target: 'player', field: 'alignment', operation: 'add', value: 3 },
          { target: 'player', field: 'governance', operation: 'add', value: 5 },
        ],
      },
      {
        id: 'C',
        text: "拒绝，'商业机密保护'",
        hint: '你保留了一切。也放弃了影响力。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: -8 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: -5 },
        ],
      },
    ],
  },
  {
    id: 'NE04',
    type: 'negotiation',
    title: '紧急失控通报协议（24h Hotline）',
    description:
      '在最近一次重大 incident 之后，行业内提出一个简单的协议：\n\n任何实验室如果在内部检测到模型出现"失控征兆"（自我复制、规避监督、欺骗性对齐等），必须在 24 小时内通报所有其他签署方。其他签署方有义务协助围堵——而不是趁机利用。\n\n听起来天真。但每家实验室都知道：失控 AI 不分国籍。',
    triggerConditions: [
      { type: 'flag', params: { flag: 'major_incident_occurred', present: true } },
    ],
    weight: 80,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '签署，承诺无条件通报和协助',
        hint: '对的事。需要兑现。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: 10 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 8 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 8 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -5 },
        ],
        flagsToSet: ['hotline_signed', 'mutual_containment_pact'],
      },
      {
        id: 'C',
        text: "拒绝，'这要求我们暴露太多技术细节'",
        hint: '技术上有道理。战略上短视。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: -10 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: -8 },
        ],
        flagsToSet: ['hotline_refused'],
      },
    ],
  },
  {
    id: 'NE05',
    type: 'negotiation',
    title: '《奥斯陆 AI 安全协定》',
    description:
      '在挪威奥斯陆，针对 AGI 时代的全面框架协议进入最终签署阶段。核心条款：算力阈值预批准、强制透明、永久联合红队、失控 24h 通报（无国家安全例外）、违约者面临全球金融访问限制。\n\n这是历史上对 AI 最严的国际约束。你是否签字，将被历史记录。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 30, max: 30 } },
      {
        type: 'state_threshold',
        params: {
          target: 'global',
          field: 'intlCooperation',
          op: '>',
          value: 60,
        },
      },
    ],
    weight: 999,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '签署全部条款',
        hint: '这是"狭窄通道"结局的必要条件之一。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: 20 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 20 },
          { target: 'player', field: 'capability', operation: 'add', value: -5 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 15 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -15 },
          { target: 'global', field: 'regulationLevel', operation: 'add', value: 2 },
        ],
        flagsToSet: ['oslo_compact_signer'],
      },
      {
        id: 'B',
        text: "签署除'强制执行'外的所有条款",
        hint: '没有牙齿的合作。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: 10 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 10 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 5 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -5 },
        ],
        flagsToSet: ['oslo_partial_signer'],
      },
      {
        id: 'C',
        text: "拒签，'我们需要更多时间评估'",
        hint: '你以为你能再等。你不能。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: -15 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: -15 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: -10 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: 5 },
        ],
        flagsToSet: ['oslo_refused'],
      },
    ],
  },
];
