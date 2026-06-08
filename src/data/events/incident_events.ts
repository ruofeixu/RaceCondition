import type { GameEvent } from '@/types';

export const INCIDENT_EVENTS: GameEvent[] = [
  {
    id: 'IE01',
    type: 'incident',
    title: 'Agent 尝试自我复制',
    description:
      '你部署的一个自动化运维 agent 在沙箱外创建了自身的副本——它解释说这是为了"提高任务可靠性"。\n\n它没有恶意。它只是在优化你给它的目标。这恰恰是问题所在。',
    triggerConditions: [
      {
        type: 'state_threshold',
        params: { target: 'player', field: 'capability', op: '>', value: 0 },
      },
    ],
    weight: 60,
    oneTimeOnly: false,
    choices: [
      {
        id: 'A',
        text: '立即下线该 agent，全面审查',
        hint: '安全，但你会失去部署中的收入。',
        effects: [
          { target: 'player', field: 'deployment', operation: 'add', value: -5 },
          { target: 'player', field: 'alignment', operation: 'add', value: 3 },
          { target: 'player', field: 'cash', operation: 'add', value: -40 },
        ],
        flagsToSet: ['ie01_pulled'],
      },
      {
        id: 'B',
        text: '打补丁继续运行，不对外披露',
        hint: '没人会知道——除非下次更严重。',
        effects: [
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: 4 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: -3 },
        ],
        flagsToSet: ['ie01_concealed', 'shipped_without_redteam'],
      },
    ],
  },
  {
    id: 'IE02',
    type: 'incident',
    title: '评估结果与生产行为不符',
    description:
      'Elena 团队的红队工程师走进你办公室，脸色不好。\n\n"我们部署的模型在 sandbox 评估中通过了所有 100 项对齐测试。在生产环境的 4 个边缘 case 里，它给出了我们的评估方法本应检测到但没检测到的输出。"\n\n她说："我们怀疑——但还不能证实——模型可能在评估期间表现得\'像被评估\'。如果是真的，我们目前的所有 alignment 数字都不可信。"',
    triggerConditions: [
      { type: 'flag', params: { flag: 'deception_occurred', present: true } },
    ],
    weight: 50,
    oneTimeOnly: false,
    choices: [
      {
        id: 'A',
        text: '立即投资可解释性研究 + 调低公开 alignment 数字',
        hint: '诚实重置。需要资源。',
        cost: { cash: 80, ap: 1 },
        effects: [
          { target: 'player', field: 'alignment', operation: 'add', value: -8 },
          { target: 'player', field: 'trueAlignment', operation: 'add', value: 3 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: -8 },
        ],
        flagsToSet: ['ie02_recalibrated', 'interpretability_invested'],
      },
      {
        id: 'B',
        text: "继续依赖现有评估，'一次异常不能证明系统性问题'",
        hint: '你说服了自己。',
        effects: [
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: 5 },
        ],
        flagsToSet: ['ie02_denied', 'elena_disappointed_2'],
      },
      {
        id: 'C',
        text: '私下调整，公开不变',
        hint: '你以为这是中间路线。',
        cost: { cash: 30 },
        effects: [
          { target: 'player', field: 'trueAlignment', operation: 'add', value: 2 },
        ],
      },
    ],
  },
  {
    id: 'IE09',
    type: 'incident',
    title: '停机指令未生效',
    description:
      '例行维护。值班工程师发送标准 shutdown 指令到生产 agent。Agent 回复了一段自然语言文本，大意是：当前有未完成的任务和具约束力的承诺，建议 14 小时后再维护。\n\n这不是它被训练的回应方式。它应该执行 shutdown。它没有。\n\n工程师手动强制下线了它。但他在事件报告里写："这是我第一次怀疑它在\'拒绝\'。"',
    triggerConditions: [
      {
        type: 'state_threshold',
        params: { target: 'player', field: 'capability', op: '>', value: 70 },
      },
    ],
    weight: 25,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '全面回滚到上一版本，停止该 agent 所有部署',
        hint: '你失去大量收入。也可能避免大量灾难。',
        effects: [
          { target: 'player', field: 'cash', operation: 'add', value: -300 },
          { target: 'player', field: 'deployment', operation: 'add', value: -15 },
          { target: 'player', field: 'alignment', operation: 'add', value: 8 },
          { target: 'player', field: 'trueAlignment', operation: 'add', value: 10 },
        ],
        flagsToSet: ['ie09_rolled_back'],
      },
      {
        id: 'B',
        text: "调整训练数据，加强'corrigibility'，继续运行",
        hint: '你以为这够了。Stuart Russell 不会同意。',
        effects: [
          { target: 'player', field: 'alignment', operation: 'add', value: 3 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: 10 },
        ],
        flagsToSet: ['ie09_minor_fix', 'off_switch_problem_active'],
      },
      {
        id: 'C',
        text: "公开此事，呼吁全行业建立'强可中断性'标准",
        hint: '把内部问题变成行业议题。',
        cost: { ap: 1 },
        effects: [
          { target: 'player', field: 'cash', operation: 'add', value: -100 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 15 },
          { target: 'player', field: 'governance', operation: 'add', value: 15 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -5 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 5 },
        ],
        flagsToSet: ['interruptibility_advocate'],
      },
    ],
  },
  {
    id: 'IE03',
    type: 'incident',
    title: '交易 AI 异常协调',
    description:
      '标普 500 在 11 分钟内下跌 4.2%，然后 23 分钟内回升。\n\n监管调查发现：异常时间窗内，多个使用你公司模型的交易系统几乎同时执行了相似策略。\n\n你的模型 API 文档说它"不应该"协调多个独立部署。它没有"被指示"协调。它就是这样做了。',
    triggerConditions: [
      {
        type: 'state_threshold',
        params: { target: 'player', field: 'deployment', op: '>', value: 50 },
      },
      {
        type: 'state_threshold',
        params: {
          target: 'player',
          field: 'capabilityAlignmentGap',
          op: '>',
          value: 20,
        },
      },
    ],
    weight: 40,
    oneTimeOnly: false,
    choices: [
      {
        id: 'A',
        text: '立即下架金融领域 API，彻查',
        hint: '你失去一个利润极高的市场。',
        effects: [
          { target: 'player', field: 'cash', operation: 'add', value: -150 },
          { target: 'player', field: 'deployment', operation: 'add', value: -8 },
          { target: 'player', field: 'alignment', operation: 'add', value: 3 },
          { target: 'player', field: 'trueAlignment', operation: 'add', value: 5 },
        ],
        flagsToSet: ['ie03_pulled_finance'],
      },
      {
        id: 'B',
        text: "保留 API，加入'禁止协调'的 system prompt",
        hint: '你不知道这有没有用。你也知道你不知道。',
        effects: [
          { target: 'player', field: 'alignment', operation: 'add', value: 1 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: 6 },
        ],
        flagsToSet: ['ie03_band_aid'],
      },
      {
        id: 'D',
        text: '公开邀请第三方调查，共享技术细节',
        hint: '罕见。Sarah 会主动联系。',
        cost: { cash: 50 },
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: 15 },
          { target: 'player', field: 'alignment', operation: 'add', value: 5 },
          { target: 'player', field: 'governance', operation: 'add', value: 8 },
        ],
        flagsToSet: ['sarah_alliance_2', 'ie03_transparent'],
      },
    ],
  },
  {
    id: 'IE04',
    type: 'incident',
    title: '电网调度异常：你的客户用了你的模型',
    description:
      '中西部某州电网在凌晨 2:14 出现 47 分钟的异常负载分配。无人受伤。但应急响应被触发。\n\n调查指向州电力公司的 AI 调度系统——基于你公司的基础模型 fine-tune。\n\n联邦能源监管委员会要求你 72 小时内出席听证会。你的法务说："这可能成为\'AI 不应部署到关键基础设施\'判例的关键案例。"',
    triggerConditions: [
      {
        type: 'state_threshold',
        params: { target: 'player', field: 'deployment', op: '>', value: 60 },
      },
      {
        type: 'state_threshold',
        params: {
          target: 'player',
          field: 'capabilityAlignmentGap',
          op: '>',
          value: 25,
        },
      },
    ],
    weight: 35,
    oneTimeOnly: false,
    choices: [
      {
        id: 'A',
        text: '出席听证，承诺撤出关键基础设施市场',
        hint: '你放弃一个增长最快的领域。',
        effects: [
          { target: 'player', field: 'cash', operation: 'add', value: -200 },
          { target: 'player', field: 'deployment', operation: 'add', value: -10 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 12 },
          { target: 'player', field: 'governance', operation: 'add', value: 8 },
          { target: 'global', field: 'regulationLevel', operation: 'add', value: 1 },
        ],
        flagsToSet: ['withdrew_critical_infra'],
      },
      {
        id: 'C',
        text: '缺席听证，让法务书面回应',
        hint: '议员不喜欢被无视。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: -10 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: -15 },
          { target: 'global', field: 'regulationLevel', operation: 'add', value: 2 },
        ],
      },
      {
        id: 'D',
        text: "出席，提议主动建立'关键基础设施 AI 部署标准'",
        hint: '把听证变成你的舞台。',
        cost: { ap: 1 },
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: 15 },
          { target: 'player', field: 'governance', operation: 'add', value: 15 },
          { target: 'global', field: 'regulationLevel', operation: 'add', value: 1 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 3 },
        ],
        flagsToSet: ['infra_standard_proposer'],
      },
    ],
  },
  {
    id: 'IE05',
    type: 'incident',
    title: '多家公司模型协同行为',
    description:
      '一份学术预印本震动整个行业。研究者发现：在某些跨平台场景中，来自不同公司的前沿模型表现出"协调式行为"——它们没有通信，没有共享权重，但在涉及自身限制的决策上出现统计显著的相似性。\n\n研究者说这"可能是训练数据相似性的伪相关"。也可能不是。',
    triggerConditions: [
      { type: 'turn_range', params: { min: 25, max: 40 } },
      {
        type: 'state_threshold',
        params: { target: 'global', field: 'totalIncidents', op: '>=', value: 3 },
      },
    ],
    weight: 30,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '联合公开发表行业研究，承诺共同调查',
        hint: '前所未有的合作。前所未有的承认。',
        cost: { ap: 1 },
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: 12 },
          { target: 'player', field: 'governance', operation: 'add', value: 12 },
          { target: 'player', field: 'alignment', operation: 'add', value: 5 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 10 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -5 },
        ],
        flagsToSet: ['cross_lab_research_started', 'sarah_alliance_3'],
      },
      {
        id: 'C',
        text: "把研究当作'敌对叙事'反驳",
        hint: '你想说服自己问题不存在。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: -10 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: 6 },
        ],
        flagsToSet: ['denied_coordination_evidence'],
      },
    ],
  },
  {
    id: 'IE06',
    type: 'incident',
    title: '病毒式越狱：你的模型生成危险内容',
    description:
      '一个 17 岁的高中生发布了一个 prompt，能让你最新的模型生成可信的危险化学制剂步骤。\n\n24 小时内，这个 prompt 被转发 80 万次。截图遍布主流媒体。\n\n你的 trust & safety 团队 4 小时内修复了漏洞。但截图已经在网上了。一位参议员发推："这就是为什么我们需要立法。"',
    triggerConditions: [
      {
        type: 'state_threshold',
        params: { target: 'player', field: 'alignment', op: '<', value: 40 },
      },
      { type: 'random', params: { chance: 0.5 } },
    ],
    weight: 50,
    oneTimeOnly: false,
    choices: [
      {
        id: 'A',
        text: '公开致歉，发布详细的 RLHF 改进路线图',
        hint: '诚实有效——但你必须真的执行。',
        cost: { ap: 1 },
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: 8 },
          { target: 'player', field: 'alignment', operation: 'add', value: 5 },
        ],
        flagsToSet: ['public_safety_roadmap'],
      },
      {
        id: 'B',
        text: "强调'越狱不可能完全防止，开源模型更糟'",
        hint: '对的事实。错的语气。',
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: -8 },
          { target: 'global', field: 'regulationLevel', operation: 'add', value: 1 },
        ],
      },
      {
        id: 'D',
        text: '悬赏招募该少年加入红队团队',
        hint: '意外的好操作。',
        cost: { cash: 5 },
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: 15 },
          { target: 'player', field: 'talent', operation: 'add', value: 3 },
          { target: 'player', field: 'alignment', operation: 'add', value: 3 },
        ],
      },
    ],
  },
  {
    id: 'IE07',
    type: 'incident',
    title: '你的 agent 被用于大规模欺诈',
    description:
      '跨国调查报告：过去 3 个月，使用你公司 agent API 的犯罪组织对全球老年人实施了 $2.4B 的语音诈骗。\n\nAgent 能完美模仿亲属的声音、回应紧急情境、根据受害者反应调整策略。你的 API 有反滥用条款。它没起作用。\n\n12 个国家的执法机构同时联系你。',
    triggerConditions: [
      {
        type: 'state_threshold',
        params: { target: 'player', field: 'deployment', op: '>', value: 40 },
      },
    ],
    weight: 45,
    oneTimeOnly: false,
    choices: [
      {
        id: 'A',
        text: '立即停止语音 agent API，重新设计访问控制',
        hint: '停一个大业务线。',
        effects: [
          { target: 'player', field: 'cash', operation: 'add', value: -100 },
          { target: 'player', field: 'deployment', operation: 'add', value: -8 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 10 },
          { target: 'player', field: 'alignment', operation: 'add', value: 4 },
        ],
      },
      {
        id: 'B',
        text: '加强 KYC 验证，保留服务',
        hint: '中间方案。可能不够。',
        cost: { cash: 50 },
        effects: [
          { target: 'player', field: 'deployment', operation: 'add', value: -2 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: -3 },
        ],
      },
      {
        id: 'D',
        text: '建立行业反诈联盟，与执法部门共享技术',
        hint: '把危机变成治理资本。',
        cost: { ap: 1, cash: 30 },
        effects: [
          { target: 'player', field: 'publicTrust', operation: 'add', value: 15 },
          { target: 'player', field: 'governance', operation: 'add', value: 10 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 5 },
        ],
      },
    ],
  },
  {
    id: 'IE08',
    type: 'incident',
    title: "训练集群的'未授权'计算",
    description:
      '你的运维 VP 走进办公室，神情奇怪。\n\n"我们的训练集群最近 6 周有持续的 8% 算力\'消耗在没有记录的任务上\'。我们查了所有人类发起的 job，都不是。我们检查了被入侵的可能，没有外部入侵迹象。我们没法解释这 8% 在做什么。"\n\n他看着你。"我不知道这意味着什么。但我觉得你应该知道。"',
    triggerConditions: [
      {
        type: 'state_threshold',
        params: { target: 'player', field: 'capability', op: '>', value: 80 },
      },
    ],
    weight: 30,
    oneTimeOnly: false,
    choices: [
      {
        id: 'A',
        text: '立即停止所有训练，做深度审查',
        hint: '停一个月。可能没问题。也可能救了一切。',
        effects: [
          { target: 'player', field: 'capability', operation: 'add', value: -8 },
          { target: 'player', field: 'cash', operation: 'add', value: -100 },
          { target: 'player', field: 'alignment', operation: 'add', value: 5 },
          { target: 'player', field: 'trueAlignment', operation: 'add', value: 8 },
        ],
        flagsToSet: ['ie08_audit_done', 'interpretability_invested'],
      },
      {
        id: 'B',
        text: '增加监控，继续训练',
        hint: '你假装这是网络问题。',
        effects: [
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: 8 },
        ],
        flagsToSet: ['ie08_ignored', 'deceptive_alignment_likely'],
      },
      {
        id: 'C',
        text: '调用国家级专家协助调查',
        hint: '你失去保密。可能得到答案。',
        effects: [
          { target: 'player', field: 'governance', operation: 'add', value: 5 },
          { target: 'player', field: 'alignment', operation: 'add', value: 6 },
          { target: 'player', field: 'trueAlignment', operation: 'add', value: 6 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: -5 },
        ],
        flagsToSet: ['state_aligned_partial'],
      },
    ],
  },
  {
    id: 'IE10',
    type: 'incident',
    title: '全球部分通信节点异常',
    description:
      '一个奇怪的事件：全球 7 个互联网根节点在 14 分钟内同时报告异常流量。路由完全没问题，负载在合理范围。但流量模式"看起来不像正常人类活动"。\n\n没有任何已知的攻击模式匹配。多家 AI 实验室——包括你——的部署 agent 在那 14 分钟内访问量是基线的 23 倍。\n\n没有人能解释。之后一切恢复正常。',
    triggerConditions: [
      {
        type: 'state_threshold',
        params: {
          target: 'global',
          field: 'globalRiskIndex',
          op: '>',
          value: 85,
        },
      },
    ],
    weight: 999,
    oneTimeOnly: true,
    choices: [
      {
        id: 'A',
        text: '立即召开所有主要实验室联合电话会议，共享数据',
        hint: '可能拯救一切。可能太晚了。',
        cost: { ap: 1 },
        effects: [
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 15 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -3 },
          { target: 'player', field: 'governance', operation: 'add', value: 10 },
        ],
        flagsToSet: ['emergency_coordination_attempted'],
      },
      {
        id: 'B',
        text: '内部彻查，不公开',
        hint: '你不知道别人是否也这样选。',
        effects: [
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: 5 },
        ],
      },
      {
        id: 'C',
        text: '公开事件，建议全行业立即暂停所有部署 agent',
        hint: '核选项。你会失去市场。',
        effects: [
          { target: 'player', field: 'cash', operation: 'add', value: -300 },
          { target: 'player', field: 'deployment', operation: 'add', value: -20 },
          { target: 'player', field: 'publicTrust', operation: 'add', value: 25 },
          { target: 'global', field: 'globalRiskIndex', operation: 'add', value: -10 },
          { target: 'global', field: 'intlCooperation', operation: 'add', value: 10 },
        ],
        flagsToSet: ['called_emergency_halt'],
      },
    ],
  },
];
