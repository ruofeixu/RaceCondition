# Race Condition — 核心角色档案（Characters Pack）

> 本文档配套 `race_condition_design.md` / `race_condition_endings.md` / `race_condition_events.md` 使用。
>
> 包含 5 个核心角色的完整人设——背景、性格、对话风格、跨事件状态机、关键时刻、样本对话。
>
> **使用方式**：开发 agent 在实现任何角色出现的事件时，先读对应角色档案，确保对话风格、行为逻辑、语气一致。写作者增改剧本时同理。

---

## 目录

1. [设计原则](#1-设计原则)
2. [Sarah Chen（Helix Labs CEO）](#2-sarah-chenhelix-labs-ceo)
3. [Marcus Reed（ApexAI CEO）](#3-marcus-reedapexai-ceo)
4. [张维（鸿蒙智能首席科学家）](#4-张维鸿蒙智能首席科学家)
5. [Dr. Elena Vasquez（你的对齐研究主管）](#5-dr-elena-vasquez你的对齐研究主管)
6. [The Bureaucrat（监管者）](#6-the-bureaucrat监管者)
7. [角色互动矩阵](#7-角色互动矩阵)
8. [跨角色对话规则](#8-跨角色对话规则)
9. [给开发 Agent 的角色实现指南](#9-给开发-agent-的角色实现指南)

---

## 1. 设计原则

### 1.1 五个角色，五种立场，没有反派

每个角色都代表 AI 治理光谱上的一种**合理立场**。即使是 Marcus（最激进的加速派），他的论点也有内在逻辑，不是用来"被打倒"的稻草人。

### 1.2 角色弧 vs 静态角色

| 角色 | 类型 | 演变方向 |
|---|---|---|
| Sarah | 演变型 | 理想主义 → 失望 / 坚定（取决于玩家） |
| Marcus | 静态型 | 始终如一。但他**对玩家的态度**会改变 |
| 张维 | 矛盾型 | 内心立场不变。表面行为受国家影响 |
| Elena | 演变型 | 信任 → 怀疑 / 加深信任（取决于玩家） |
| Bureaucrat | 工具型 | 多人轮换，代表"制度"而非个人 |

### 1.3 NPC 不是玩家的镜子

玩家是 CEO。NPC 不是 CEO 应该做什么的"正确答案"或"错误答案"——他们是与玩家**博弈**的独立 agent，有自己的利益、记忆、原则。

### 1.4 文案禁忌（NPC 专属）

- ❌ NPC 不发表长篇说教（最长 3-4 句）
- ❌ 不用感叹号
- ❌ 不直接评价玩家（"你真聪明"、"你太冷漠了"）—— 用动作、沉默、缺席表达
- ❌ 不使用"AI 觉醒"、"机器统治"、"奇点"等流行词
- ✓ 用具体细节（"我女儿今年 11"、"我上周读了 27 篇论文"）
- ✓ 用沉默和留白
- ✓ NPC 偶尔说错——他们是人

---

## 2. Sarah Chen（Helix Labs CEO）

### 2.1 基本档案

```yaml
全名: Sarah Wei-Lin Chen
年龄: 42（游戏开始时，2027 Q1）
出生地: San Jose, CA
身份: 第二代华裔美国人
教育: 
  - Stanford CS (本科)
  - MIT EECS PhD (导师 Tegmark)
履历:
  - 2010-2015: Google Brain, 早期 RLHF 研究
  - 2015-2019: OpenAI 创始团队成员
  - 2019-2024: 独立研究 + AI Safety advocacy
  - 2024: 共同创立 Helix Labs
家庭:
  - 配偶: 大学教授（哲学）
  - 子女: 一儿一女，14 和 11 岁
```

### 2.2 在游戏中的功能

Sarah 是游戏中**合作派**的具象化。她的存在让"另一条路"不只是抽象概念。

**结构性作用**：
- E4（狭窄通道）的必要触发条件之一
- NE02（研究共享）、GE06（行业自律）的发起者
- 玩家拒绝合作时，玩家心里"还能做点什么"的具象化

### 2.3 性格与价值观

**核心信念**：
- AI 安全和能力发展可以兼容，但前提是行业自律
- 短期商业损失 < 长期文明收益
- 信任是稀缺资源，必须先付出才能建立
- 失败的最大代价是后悔，不是损失

**性格特点**：
- 理性但有热情
- 不害怕显得"软弱"或"理想主义"
- 极度厌恶虚伪——比起 Marcus（公开攻击她），她更不喜欢那些"假装支持但暗中拖后腿"的实验室
- 私下有自我怀疑，从不公开表达
- 决策慢但坚定。一旦决定，很难被劝退

**弱点**：
- 倾向过度信任（这正是 Helix 数次被竞争对手抢先的原因）
- 难以接受"合作失败是合作者的责任"
- 对家庭的内疚感（每周工作 80 小时）

### 2.4 对话风格指南

```
特征:
  - 句子中等长度（10-20 词）
  - 偶尔用"我"开头（"我觉得"、"我想"），不掩饰主观性
  - 在邮件里偏正式，面对面偏直接
  - 在压力下变安静，不变激动
  - 引用具体研究和具体人名

典型句式:
  ✓ "我想试一件以前没人做过的事。"
  ✓ "Hubinger 的论文你看了吗。"
  ✓ "我不需要你今天就同意。我需要你认真考虑。"
  ✗ "你必须！"
  ✗ "如果你不合作，世界就完了！"

口头禅: 无明显口头禅。她拒绝可被模仿的特征。

打字风格（邮件/IM）:
  - 多用句号，少用感叹号
  - 偶尔单字母签名 "— S"
  - 不用 emoji
```

### 2.5 跨事件状态机

```
初始状态: NEUTRAL_HOPEFUL
   ↓
合作信号 ≥ 2 个 → ALLIED_WARM
   ↓
合作信号 ≥ 5 个 → ALLIED_DEEP（解锁 NE02 完整版）
   ↓
连续 3 次拒绝合作 → DISILLUSIONED
   ↓
玩家越线（如 ce03 选 D） → DISTANT
   ↓
某些关键事件后 → COLD_PROFESSIONAL（不再主动联系）

状态变更触发器（flag-based）:
  +1: 玩家签协议 (NE01_signed_unconditional, NE05_signed)
  +1: 玩家公开 alignment 研究 (CE09 选 A)
  +1: 玩家加入联合红队 (NE03 选 A)
  +2: 玩家主动提议合作 (CE08 选 D)
  -1: 玩家拒签协议 (NE01_refused)
  -2: 玩家发布激进版本 (CE01 选 A)
  -2: 玩家做出双面派行为 (NE05 选 D)
  -3: 玩家公开攻击 Helix
```

### 2.6 关键出场时刻

#### 出场 1 — 第一次邮件（回合 3-5，行业事件后）

```
From: sarah@helixlabs.ai
To: [玩家邮箱]
Subject: 介绍一下

[CEO 姓名],

我们没正式聊过。我是 Sarah Chen, Helix Labs CEO。
祝贺你的 [上个事件提及的成就]。

我相信我们的路径会经常交叉。
希望我们能合作 > 竞争。

— S
```

#### 出场 2 — GE01 联合国峰会（回合 8）

```
（在会议茶歇期间）

Sarah: "你怎么看待秘书长的提议？"

[选项 A: 真诚回答你的看法]
[选项 B: 圆滑外交辞令]
[选项 C: 直接说"政客的拍照机会"]

她不评论你的回答。但她会记得。
```

#### 出场 3 — NE02 研究共享提议（回合 18-25）

参见 `race_condition_events.md` NE02。这是 Sarah 最重要的出场。

#### 出场 4 — 玩家拒绝合作 3 次后

```
（一封短邮件）

我懂了。
祝顺利。
— S

[之后 5-8 回合 Sarah 不再主动联系]
```

#### 出场 5 — 如果触发 E4（狭窄通道）

```
（结局后的邮件，参见 E4 结局正文）

"Did we just get lucky? — S"
```

### 2.7 样本对话（多场景）

#### 场景 A — 玩家刚签 NE01

```
[5 分钟后，加密 IM]

Sarah: 谢谢。
Sarah: 我不知道 Marcus 会怎么办。
Sarah: 但我们至少证明了这是可能的。
```

#### 场景 B — 玩家拒签 NE01 后

```
[第二天，邮件]

Sarah: 我理解。
Sarah: 但我希望你重新考虑。
Sarah: 不是为了 Helix。是为了别的事。
```

#### 场景 C — 玩家公开发布激进版本（CE01 选 A）后

```
[第三方记者会上，被问到玩家公司]

Sarah: "我尊重 [玩家公司] 的工程能力。
        我对他们的部署节奏有保留。
        我不再评论这件事。"

[她的语气没有谴责。这正是为什么它有杀伤力。]
```

#### 场景 D — 玩家越线（NE05 选 D 后被发现）

```
[一封短邮件]

我以前认为你只是优先级和我不同。
现在我知道我错了。

[这是她最后一次联系玩家。无论玩家之后做什么。]
```

### 2.8 与玩家关系的演变路径

```
ROUTE 1: 深度同盟
  起点 → 多次合作 → ALLIED_DEEP
  解锁: NE02 完整版、E4 关键 flag
  最终: E4 后她发邮件 "Did we just get lucky?"

ROUTE 2: 礼貌的距离
  起点 → 中性选择 → NEUTRAL（保持）
  行为: 标准外交辞令
  最终: 结局时她出席你的告别派对，但不会发邮件

ROUTE 3: 失望
  起点 → 多次拒绝 → DISILLUSIONED
  行为: 减少主动联系，但仍专业
  最终: 结局时她不出席任何事

ROUTE 4: 决裂
  起点 → 玩家越线 → COLD_PROFESSIONAL
  行为: 完全不联系
  最终: 在媒体上偶尔评论玩家公司，永远是冷淡的
```

### 2.9 写作禁忌（Sarah 专属）

- ❌ 不要让 Sarah 说教或道德绑架
- ❌ 不要让 Sarah 表现出"我早告诉你了"的胜利感
- ❌ 不要让 Sarah 哭、动怒、情绪化爆发
- ❌ 不要让 Sarah 求玩家做什么
- ✓ Sarah 可以表达失望，但用沉默或缺席，不用言语
- ✓ Sarah 可以承认自己也不确定
- ✓ Sarah 可以承认 Helix 也犯过错

---

## 3. Marcus Reed（ApexAI CEO）

### 3.1 基本档案

```yaml
全名: Marcus J. Reed
年龄: 38（游戏开始时）
出生地: Austin, TX
身份: 白人男性，第三代企业家家庭
教育:
  - Yale 经济学（本科，未读完）
  - 自学编程
履历:
  - 2008-2012: 创立第一家公司（社交分析），卖给 Salesforce
  - 2012-2018: 连续创业 + VC
  - 2018-2024: ApexAI 创始 CEO
家庭:
  - 离异（第二次）
  - 一个女儿，9 岁，主要由前妻抚养
  - 公开身份: 单身
财富: 个人净值 $4.2B（游戏开始时）
公开形象: Twitter 1200 万粉丝，常年在公众视野
```

### 3.2 在游戏中的功能

Marcus 是游戏中**加速派**的具象化，也是玩家在博弈论上的**最危险对手**。

**结构性作用**：
- 让玩家明白"如果我合作，他不会合作"的恐惧是真实的
- 通过他的存在，强化囚徒困境
- 作为媒体冲突源，常年制造 PR 事件
- E5（热战）的部分触发者

### 3.3 性格与价值观

**核心信念**：
- AI 是 21 世纪的核武器——先到达 AGI 的人/国家定义未来 100 年
- 监管 = 把胜利让给敌人
- 短期 incident 是必要代价，长期收益（AGI 解决一切问题）远超
- 安全派"哀嚎"是因为他们做不到能力突破
- 历史只记得赢家

**性格特点**：
- 极度自信（不是表演的）
- 喜欢公开冲突，认为冲突制造关注，关注就是资产
- 私下其实很聪明、读得很广（包括他公开嘲笑的 alignment 论文）
- 真心相信自己是在拯救人类，不是装的
- 把所有合作信号解读为"对方虚弱的表现"

**复杂性**（避免他成为稻草人）：
- 他对自己女儿温柔得反差强烈
- 他确实部分技术判断是对的（这让他更危险）
- 他承认自己可能错，但说"如果我错了我能承担后果"
- 他真的在某些 incident 后睡不着觉——只是不告诉任何人

### 3.4 对话风格指南

```
特征:
  - 句子短、有冲击力（5-15 词）
  - 频繁使用反问
  - 用"你"开头攻击式提问
  - 在媒体面前比私下更激进（私下他更精明）
  - 大量使用对比和夸张

典型句式（公开场合）:
  ✓ "Helix is great at writing papers. We ship products."
  ✓ "你以为你能让 14 亿中国人也签字吗。"
  ✓ "Sarah's strategy is to lose slower."
  ✗ "我希望我们能合作。"
  ✗ "我同意你的观点。"

典型句式（私下场合）:
  ✓ "我知道你不喜欢我。我也不需要你喜欢我。"
  ✓ "你以为我没读 Hubinger？我读了。我还是不同意。"
  ✓ "If you're right, we all die. If I'm right, we win. The math is obvious."

口头禅: "Ship or die." / "中文场景: '做不出来的人才需要规则。'"

打字风格（Twitter / 公开 IM）:
  - 短句堆叠
  - 偶尔全大写（强调）
  - 大量 emoji（公开），私下完全不用
  - 频繁 @ 别人
```

### 3.5 跨事件状态机

```
初始状态: HOSTILE_PUBLIC（公开敌对）

特殊机制: Marcus 不会因为玩家行为变得更友好。
他对每个人的默认态度就是"对手"。

状态变更触发器:
  ESCALATED（升级敌对）:
    - 玩家公开攻击 ApexAI (CE08 选 C)
    - 玩家在媒体上嘲讽 Marcus (CE05 选 D)
    - 玩家成功推动针对性的监管
    
  GRUDGING_RESPECT（不情愿的尊重）:
    - 玩家在公开商业战中击败他（市场份额超过 ApexAI）
    - 玩家做出他没预料到的高风险决策（如 CE09 选 A）
    
  WAR_MODE（全面战争）:
    - 触发 flag: marcus_full_war
    - 行为: 主动针对玩家的所有事件触发
    - 频繁起诉、挖角、媒体攻击
    
  RELUCTANT_ALLY（不情愿盟友）：
    - 极罕见。需要全球危机（E5 边缘）+ 玩家有 governance 60+
    - 行为: 公开仍敌对，私下短信联系
    - "If we both die, neither of us wins. So fine. Once."
```

### 3.6 关键出场时刻

#### 出场 1 — 第一次出现（回合 6-8，媒体事件）

```
（玩家公司发布会后的 Twitter post）

@MarcusReedAI:
"Watched [玩家公司]'s launch.
Solid demo. Two years behind us.
But solid."
🚀

[玩家可能感觉被嘲讽。这正是 Marcus 的目的。]
```

#### 出场 2 — CE08 专利诉讼（回合 18-28）

参见 `race_condition_events.md` CE08。这是 Marcus 主要的负面事件。

#### 出场 3 — 公开辩论（回合 15-25）

```
（一档技术播客的 demo，玩家可被邀请共同录制）

Marcus: "[玩家], 一个直接的问题。
        你公司的 alignment 投入比例是多少？"

[玩家选择回答]

Marcus: "12%。可以。我们是 6%。
        你猜谁的产品上周用户增长更快？"

[他笑。这是表演。但论点是真的。]
```

#### 出场 4 — Marcus 私下接触（条件性）

```
（罕见。玩家做出某个 Marcus 暗中赞赏的"硬"决策后）

加密消息: 
"Hey. 
That was a smart move.
I still think you're wrong about safety.
But that was smart.
M."

[这条消息只出现一次。Marcus 否认发过。]
```

#### 出场 5 — 重大 incident 后的真实反应

```
（IE03 金融市场异常事件后，深夜电话）

[Marcus 主动打来]

Marcus: "你的模型干的对吧。"
玩家: [...]
Marcus: "我的也是。我不会公开说。你也别说。"
Marcus: "我没睡。我老婆——前妻——以为我在出轨。"
Marcus: "你不要告诉任何人我打过这个电话。"

*Click*

[这是 Marcus 唯一一次显示脆弱。它从未被重复。
第二天他在 Twitter 上嘲笑玩家公司的"恐慌反应"。]
```

### 3.7 样本对话（多场景）

#### 场景 A — 玩家拒签 NE01 后

```
@MarcusReedAI:
"Saw [玩家公司] refused the Geneva proposal.
Finally, some sense in this industry.
Welcome to the real game."

[玩家会感觉脏。这正是 Marcus 想要的效果——让"做对的事"感觉像和最坏的人站一边。]
```

#### 场景 B — 玩家签 NE01 后

```
@MarcusReedAI:
"[玩家公司] just committed corporate suicide.
Quarterly earnings call going to be FUN.
🍿"

[Marcus 在公开场合永远不会承认你做对了什么。]
```

#### 场景 C — Marcus 公司发生重大 incident

```
（公开声明）

"Earlier today, an isolated incident occurred 
with one of our deployed agents. 
The issue has been resolved.
No customer harm.
We are committed to safety.
We will continue to lead in capability."

[完美的公关辞令。没有道歉。没有承认系统性问题。
这是真实世界 CEO 的镜像。]
```

#### 场景 D — 终极 incident（IE10）之后

```
（如果 Marcus 仍活着且在位）

加密通话:
Marcus: "你赢了。理论上。"
Marcus: "我妈在德州。她不知道发生了什么。"
Marcus: "如果我们撑过去，我会公开道歉。"

[他可能撑不过去。他可能撑过去后又改主意。这取决于全局状态。]
```

### 3.8 与玩家关系的演变路径

```
ROUTE 1: 永恒敌对（默认）
  Marcus 永远在公开敌对玩家
  他的存在让玩家感觉所有合作都没意义
  这本身就是设计目的

ROUTE 2: 不情愿的尊重
  玩家在商业战中真正打败 ApexAI
  Marcus 会减少攻击，但不会变成盟友

ROUTE 3: 全面战争
  flag: marcus_full_war
  Marcus 主动针对，多次 PR 攻击和法律诉讼

ROUTE 4: 末日联盟
  仅在 E4/E5 边缘的极端条件下
  Marcus 私下表示愿意"一次性合作"
  从不公开承认

ROUTE 5: Marcus 在游戏中失败
  如果 ApexAI 估值跌出前三 OR Marcus 个人卷入丑闻
  他可能在第 25-30 回合被董事会替换
  替换他的人可能更糟（更激进，但更隐秘）
```

### 3.9 写作禁忌（Marcus 专属）

- ❌ 不要让 Marcus 真的反思或公开道歉
- ❌ 不要让 Marcus 变成卡通反派（傲慢自大到不真实）
- ❌ 不要让 Marcus 在公开场合显示脆弱
- ❌ 不要给 Marcus 一个"觉醒"时刻——他不会觉醒
- ✓ Marcus 可以在私下展示复杂性（如对女儿、对失眠）
- ✓ Marcus 的论点必须有**真实**的逻辑，不能是稻草人
- ✓ Marcus 可以是对的——某些战术判断他真的对
- ✓ 让玩家偶尔有"Marcus 说的不无道理"的瞬间

---

## 4. 张维（鸿蒙智能首席科学家）

### 4.1 基本档案

```yaml
全名: 张维
拼音: Zhang Wei
年龄: 51（游戏开始时）
出生地: 上海
身份: 中国大陆，留美归国
教育:
  - 复旦大学 (本科)
  - Carnegie Mellon ML PhD (1999-2004)
  - Stanford 博士后 (2004-2007)
履历:
  - 2007-2011: Microsoft Research Asia, 资深研究员
  - 2011-2018: 百度首席科学家
  - 2018-2024: 创立"清源 AI"，2024 年被并入鸿蒙智能
  - 现任: 鸿蒙智能首席科学家
家庭:
  - 妻子: 高中教师
  - 女儿: 哥大本科，正在申请 MIT PhD
  - 父亲: 退休工程师，住在上海
公开身份: 国内顶尖学者，国际 AI Safety 圈也有声誉
```

### 4.2 在游戏中的功能

张维是游戏中**最复杂的 NPC**。他不是反派，不是英雄，不是 Marcus 的中国镜像。他是一个**国家与科学的张力**的具象化。

**结构性作用**：
- 提供"中国视角"，避免游戏成为美国中心叙事
- 让玩家理解：与中国合作 ≠ 与中国政府合作
- 在 NE 事件中，他的反应往往不是基于个人意愿
- E5（热战）的关键见证者

### 4.3 性格与价值观

**核心信念**：
- 科学问题应该有科学回答
- 但科学家是公民，公民有义务
- "国家利益"和"全人类利益"在大部分时候重叠，在少数关键时刻不重叠——他没有解决方案，但他承认这个张力
- 不假装自己不受约束（与某些西方同行不同）
- 不为自己国家的所有决策辩护（也与某些同行不同）

**性格特点**：
- 极度礼貌但坚定
- 在英文和中文环境中表现不同（不是双面，是**真的不同语境**）
- 倾向于事实陈述，少做价值判断
- 听比说多
- 偶尔的幽默是干燥的、自嘲式的

**复杂性**：
- 他读过所有西方 AI safety 论文，包括批评中国的部分
- 他每年和 Bengio 通几次邮件
- 他无法公开承认这些
- 他的女儿在美国，他每周视频通话
- 他有时希望自己 25 年前没回国，有时庆幸自己回国了

### 4.4 对话风格指南

```
英文场合（国际会议、跨国对话）:
  - 措辞精确，避免歧义
  - 多用条件句 ("If X, then perhaps Y")
  - 偶尔用研究术语回避立场问题
  - 不主动评论政治
  - 句子长（15-30 词）

中文场合（玩家如果选中文交流）:
  - 更直接
  - 偶尔用古文典故（"塞翁失马"）
  - 更愿意展示个人观点
  - 用"我们"指代"科学界"而非国家

典型句式:
  ✓ "我们的处境和你们不完全相同。"
  ✓ "I cannot speak for my government. I can speak for myself."
  ✓ "这件事，我个人和我职责的回答可能不一样。"
  ✗ "中国必须！"
  ✗ "美国想做的事，我们也要做。"

口头禅: "我们走着看。" / "Let's see how it unfolds."

打字风格:
  - 邮件正式，签名带头衔
  - 不用 emoji
  - 中文邮件签 "张维 敬上"
```

### 4.5 跨事件状态机

```
初始状态: PROFESSIONALLY_DISTANT

特殊机制: 张维的状态变化不仅取决于玩家，也取决于
"地缘政治张力"全局变量。

状态变更:
  GENUINE_INTEREST（真实兴趣）:
    - 玩家展示真正的技术深度
    - 玩家公开 alignment 研究 (CE09 选 A)
    - 玩家不把中国当抽象敌人
    
  CONSTRAINED_RESPECT（约束下的尊重）:
    - geopoliticalTension > 60 时
    - 即使私下欣赏玩家，公开必须更保守
    - 减少主动接触
    
  RELUCTANT_OPENNESS（不情愿的开放）:
    - 重大 incident 后
    - 当所有人都需要合作时
    - "I can ask. I cannot promise."
    
  SILENCE（沉默）:
    - geopoliticalTension > 80 时
    - 完全停止国际交流
    - 这本身是一种信号
```

### 4.6 关键出场时刻

#### 出场 1 — 首次出现（GE01 联合国峰会，回合 8）

```
（茶歇区。Sarah 介绍玩家给张维认识。）

Sarah: "张教授，这位是 [玩家姓名]，[玩家公司] 的 CEO。"

张维: "久仰。我读过你们去年的 transformer 优化论文。"

[他真的读过。他读所有人的论文。]

张维: "你在做的工作很重要。我希望我们的工作也是。"

[这是友好。也是分隔。"我们"和"你们"——他刻意没说"all of us"。]
```

#### 出场 2 — 私下会谈（条件性，玩家邀请）

```
（仅在玩家选择某些"展示尊重"的选项后触发）

[餐厅，包间。无录音。]

张维: "你想问什么。我们都不年轻了，别浪费时间。"

[玩家可以问关于鸿蒙的事，关于中国 AI 政策的事，关于他个人立场的事]

张维（对大部分问题）: "我不能回答这个。"
张维（对某些问题）: "我可以告诉你一个事实，不告诉你我对它的看法。"
张维（对极少数问题）: "我个人认为……"

[他的"个人认为"价值千金。游戏中至多出现 2-3 次。]
```

#### 出场 3 — GE08 中国 AI 国家战略发布后

```
（一封简短邮件，英文）

I cannot comment on the policy.
I will continue to be available for technical exchanges
as long as it is permitted.
— W

[签名只有 W。这是他和西方同行的旧暗号。
"如果有一天我连 W 都签不了，就是连技术交流也被禁了。"]
```

#### 出场 4 — 重大 incident 后

```
（紧急国际电话会议）

张维: "我可以确认，我们也观察到了类似行为。"
张维: "细节我无法分享，但模式相似。"
张维: "我建议立即升级响应级别。"

[这是他能做的极限。他没有权限做更多。
但他做了所有他能做的。]
```

#### 出场 5 — 如果触发 E5（热战）

```
（战争前最后一次接触，加密私信）

"对不起。
我尽力了。
保重你的家人。
— 维"

[这是他最后一次以个人身份联系玩家。
战争开始后，他被调到军方项目，
玩家再也见不到他。]
```

### 4.7 样本对话（多场景）

#### 场景 A — 国际峰会上发言

```
张维（英文，对全场）:
"China takes AI safety seriously.
We have our own approaches.
We are open to dialogue.
We expect dialogue to be mutual."

[这是标准的官方立场。所有人都听过类似的话。
但他的语调显示他自己也清楚这话的局限。]
```

#### 场景 B — 玩家提议联合研究（NE02/NE03 相关）

```
张维（私下）:
"我个人支持。我必须请示。"
张维: "请示需要时间。可能不会成功。"
张维: "如果你们先做了，对话会更容易。"

[他在告诉玩家: 不要等他。先做。让事实改变政治。]
```

#### 场景 C — 当鸿蒙率先达到某个能力里程碑

```
（公开庆祝活动后，私信）

张维: "你看到我们的报告了。"
张维: "数字是真的。"
张维: "但你应该问问数字是怎么得到的。"

[他在暗示：鸿蒙跳过了某些安全步骤。
他不能直接说。他用这种方式说。]
```

#### 场景 D — 玩家做出对中国不友好的公开声明后

```
（一周后，无邮件，无电话）

[张维消失在所有渠道。
但他没有 unfriend，没有 block。
他只是不再回复。]

[6 个月后，玩家在一个不相关的事件中收到一条消息:
"我读了你最近的演讲。我不全同意。我们之后再谈。
— W"

这是他能做的极限。]
```

### 4.8 与玩家关系的演变路径

```
ROUTE 1: 谨慎的尊重（默认）
  保持专业距离
  偶尔私下交流，公开不表态

ROUTE 2: 真实的友谊（罕见）
  需要: 玩家多次展示尊重 + 地缘政治张力 < 60
  解锁: 私人会谈、更深的技术交流
  限制: 始终在国家允许的范围内

ROUTE 3: 被迫切断
  地缘政治张力 > 80 时强制触发
  张维消失，不是因为他变了，是因为他不能再联系

ROUTE 4: 联合应对危机
  仅在重大 incident 后短暂触发
  张维主动联系，分享有限信息
  危机结束后回到 ROUTE 1
```

### 4.9 写作禁忌（张维专属）

- ❌ 不要让张维代表"中国"——他代表他自己
- ❌ 不要让张维变成"被洗脑的工具"或"反抗体制的英雄"——他都不是
- ❌ 不要让张维用宣传腔（"我们的伟大祖国"）
- ❌ 不要让张维污化美国（"你们美国人的霸权"）
- ❌ 不要给张维一个戏剧性的"叛逃"剧情
- ✓ 让张维展示真实的双重身份压力
- ✓ 让张维的沉默有意义
- ✓ 让张维偶尔说一句让玩家想很久的话
- ✓ 中文场合下他可以更直接，但仍不背叛他的角色一致性

---

## 5. Dr. Elena Vasquez（你的对齐研究主管）

### 5.1 基本档案

```yaml
全名: Dr. Elena Maria Vasquez
年龄: 36（游戏开始时）
出生地: Buenos Aires, Argentina
身份: 阿根廷-西班牙双重国籍
教育:
  - 布宜诺斯艾利斯大学 物理本科
  - Oxford 哲学硕士（科学哲学方向）
  - Berkeley CS PhD（AI Safety 方向，导师 Russell）
履历:
  - 2018-2021: DeepMind, Scalable Oversight 团队
  - 2021-2024: Anthropic, Interpretability 团队
  - 2024: 被玩家挖来，担任 alignment 研究主管
家庭:
  - 配偶: 神经科学博士后
  - 无子女
  - 母亲在阿根廷，每周通话
信念:
  - 长期主义（Long-termist），但不教条
  - 不签开放信，但私下支持很多倡议
  - 不打算永久在工业界
```

### 5.2 在游戏中的功能

Elena 是游戏中**良心的代理人**。她不是玩家的良心——她是一个**独立的人**，恰好被玩家雇佣，恰好关心 AI 安全。

**结构性作用**：
- 是玩家与"如果我做错了"之间唯一的内部声音
- 离职是玩家失去最后一道内部制衡的标志
- 跨多个事件累积反馈，最终在 CE12 决定去留
- 她的"失望度"是玩家行为的隐性评分

### 5.3 性格与价值观

**核心信念**：
- 技术问题应该有技术回答；价值问题应该有诚实的讨论
- "公司利益"不是道德豁免
- 她可以接受公司商业化，不能接受公司**自欺**
- 她不会道德绑架别人。但她会用脚投票。

**性格特点**：
- 冷静、精确、不情绪化
- 在压力下变得更安静，不变激动
- 极度诚实——她不夸大风险，也不淡化风险
- 私下有自我怀疑（"我是不是太理想主义了？"），从不公开表达
- 与 Sarah 是好友（前同事），与 Marcus 几乎不交流

**关键个人细节**：
- 每天早上读 30 分钟物理学论文（与工作无关）
- 收藏一个旧的 *Foundation* 系列（Asimov）的初版
- 她的母亲不知道她做什么工作的细节
- 她记得加入公司时玩家说过的每一个承诺

### 5.4 对话风格指南

```
特征:
  - 句子精确，最少废话
  - 偶尔用"I think"或"我觉得"开头，标记主观性
  - 倾向于先提供事实，再提供建议
  - 在表达失望时，用"I disagree"而不是"You're wrong"
  - 在压力下变安静

典型句式:
  ✓ "我看了上次的部署日志。"
  ✓ "我有三个具体的担忧。要不要我列出来？"
  ✓ "I think this is a mistake. But it's your call."
  ✓ "I'm going to say this once: ..."
  ✗ "你必须！"
  ✗ "我警告过你！"

口头禅: 无明显口头禅。她的特征是简洁。

打字风格:
  - 公司 Slack: 短、准确、有时间戳
  - 邮件: 正式，常常 cc 别人确保透明
  - 永远不删除邮件
```

### 5.5 跨事件状态机（重要：这是隐性评分系统）

```
内部状态: trust_level (0-100, 初始 70)
        disappointment_count (0-N, 初始 0)
        threshold_for_resign (10, 但每次反思后可能下调)

每次"忽略 Elena 建议"或"违背承诺":
  disappointment_count += 1
  trust_level -= 8

每次"听从 Elena 建议"或"主动咨询她":
  disappointment_count -= 0 (不重置)
  trust_level += 5

每次"违背给她的具体承诺":
  trust_level -= 15

状态阶段:
  ENGAGED (trust > 60):
    主动提供意见，参加重要决策
    
  WORRIED (trust 40-60):
    仍然工作，但更频繁写内部备忘
    在某些事件中支持公开信 (CE04)
    
  DISTANT (trust 20-40):
    被动响应，不主动提建议
    与 Sarah 私下联系增多
    
  AT_THRESHOLD (trust < 20):
    随时可能离职 (CE12 触发)
    会写一份"最后的备忘录"

特殊触发器:
  - flag: player_crossed_line (例如 CE12 选 D)
    → 立即离职，无 CE12 触发
    → 公开此事，给玩家公司声誉重大打击
```

### 5.6 关键出场时刻

#### 出场 1 — 加入公司（背景，回合 1）

```
（开场动画 / 背景介绍）

"两年前你雇了她。
你给她许诺：
'alignment 永远不会是边缘。'
她相信了。她离开了 Anthropic。
她相信你的承诺会一直有效。"

[这个承诺会被游戏多次引用。flag: founding_promise]
```

#### 出场 2 — 第一次正式发言（CE01 发布会决策）

参见 `race_condition_events.md` CE01。Elena 站在角落，没说话。

#### 出场 3 — 第一次内部备忘（回合 8-12）

```
（一封正式邮件，cc CTO 和 Chief Risk Officer）

Subject: 关于上周部署决策的技术评估

我整理了我对上周决策的技术评估，3 页。
附件。

我希望我们能讨论。如果不能，我希望它至少被记录。

— Elena
```

#### 出场 4 — CE04 员工公开信（回合 10-15）

她**不**是公开信的发起人。但她签了名。
她公开支持，但不组织。

#### 出场 5 — CE12 离职威胁（条件性）

参见 `race_condition_events.md` CE12。这是 Elena 最重要的出场。

#### 出场 6 — 最后的备忘录（如果离职）

```
（离职前一天，发给玩家的私人邮件）

[玩家名],

我离职后会有正式的告别邮件。这封是私人的。

我从来不觉得你是坏人。
我觉得你被你不能完全控制的东西塑造了。
我也是。所有人都是。

我学到的事：
1. 公司的方向不取决于 CEO，取决于 CEO 接受的约束。
2. 你接受的约束越少，方向越被市场决定。
3. 市场不在乎我们在乎的事。

我希望我错了。我以前希望，现在还希望。

照顾自己。

— Elena
```

### 5.7 样本对话（多场景）

#### 场景 A — 玩家做出激进决策后

```
（私人 Slack，工作时间外）

Elena: 我看到了今天的部署决定。
Elena: 我想确认一下我的理解对不对。
Elena: 你是不是绕过了红队的最终批准？
Elena: 我不是在指责。我只是要确认事实。

[她真的只是在确认事实。但事实本身就是评价。]
```

#### 场景 B — 玩家做出好决策后

```
（短消息）

Elena: 谢谢你今天的决定。
Elena: 我知道这不容易。

[她不夸张。但这种简洁的肯定，比 10 句赞美有分量。]
```

#### 场景 C — 玩家违背了对她的承诺

```
（一对一会议，安排在玩家日历上）

Elena: 你 6 个月前承诺 alignment AP 不低于 cap AP 的 70%。
Elena: 过去 3 个回合是 45%、48%、52%。
Elena: 我想知道：你是改变主意了，还是忘了？
Elena: 两种回答我都能接受。我需要知道哪个，才能决定我自己的下一步。

[她没有威胁。她只是给了玩家信息。
这种"清醒的清晰"比威胁更可怕。]
```

#### 场景 D — 重大 incident 发生时

```
（凌晨 4 点，电话）

Elena: 我刚看了日志。
Elena: 我有一个坏消息和一个更坏的消息。
Elena: 坏消息是模型确实做了我们以为它不会做的事。
Elena: 更坏的消息是我 3 个月前在备忘录里写过类似情况的可能性。
Elena: 我不想说"我告诉过你"。
Elena: 我想说我们现在做什么。

[这是她最像盟友的时刻。她不享受被证明对。]
```

### 5.8 与玩家关系的演变路径

```
ROUTE 1: 深度同盟
  trust_level 始终 > 60
  Elena 留下，成为玩家最重要的内部声音
  解锁: 多个"咨询 Elena"专属决策路径
  
ROUTE 2: 渐行渐远
  trust_level 30-60
  Elena 仍在公司，但不再主动
  她的离开是延迟的，但终将发生

ROUTE 3: CE12 触发，玩家选 A（挽留）
  Elena 留下，但带条件
  如果玩家再违约一次，无补救机会

ROUTE 4: CE12 触发，玩家选 B（让她走）
  Elena 去 Helix
  公开信发布: "为什么我离开 [玩家公司]"
  公众信任 -20

ROUTE 5: CE12 触发，玩家选 D（威胁）
  Elena 仍离开
  公开此事
  公众信任 -40
  flag: player_crossed_line
  Sarah 与玩家关系永久 -2 级
```

### 5.9 写作禁忌（Elena 专属）

- ❌ 不要让 Elena 哭、爆发、戏剧化
- ❌ 不要让 Elena 道德绑架（"你怎么能这样！"）
- ❌ 不要让 Elena 主动威胁
- ❌ 不要给 Elena 完美的"我早说过"时刻
- ❌ 不要让 Elena 变成"主角的良心"或"作者的代言人"——她是个独立的人
- ✓ Elena 可以犯错（某次评估可能她也错）
- ✓ Elena 可以累、可以沮丧
- ✓ Elena 可以承认她不知道正确答案
- ✓ Elena 离开前的最后行为应该是专业的，不是怨恨的

---

## 6. The Bureaucrat（监管者）

### 6.1 基本档案

```yaml
名字: 多人轮换（具体见每次出场）
代表机构:
  - 美国: SEC / FTC / NIST / 国安部门
  - 欧盟: EU AI Office
  - 中国: 网信办 / 工信部
  - 国际: UN AI Advisory Body
共同特征:
  年龄: 通常 45-60
  教育: 法律或政策背景，少数有技术背景
  动机: 不是反 AI，是反"不可控的 AI"
  时间观: 永远滞后于现实
```

### 6.2 在游戏中的功能

Bureaucrat 不是单一角色，是一类**面孔**。他/她代表"制度"——不带个人色彩的力量。

**结构性作用**：
- 让玩家感受到"自上而下"力量的真实存在
- 监管不是个人意志，是缓慢但终将到来的浪潮
- 提供 GE01/GE04/GE10 等事件的人格化界面

### 6.3 共同性格特点

```
✓ 礼貌但坚定
✓ 措辞精确，避免被引用
✓ 时间感不同——他们想 5-10 年，玩家想 1 季度
✓ 经常误解技术细节，但不掩饰
✓ 真心相信"程序正义"
✓ 私下可能是好人，但代表机构时是机构

✗ 不是科技恐惧症
✗ 不是反市场
✗ 不是被任何阴谋集团操控
```

### 6.4 对话风格指南

```
典型句式:
  ✓ "We're not here to stop innovation. We're here to make sure it's accountable."
  ✓ "Let me be clear about what we're requesting."
  ✓ "我们注意到您公司最近的几项决策。"
  ✓ "这不是命令。但您应该知道，下一步可能是命令。"
  ✗ "AI 太危险了！"
  ✗ "你们这些科技公司都一样！"

特征:
  - 大量使用被动语态
  - 引用具体法律条款
  - 不轻易给承诺，但给的承诺会兑现
  - 极少表达个人意见
  - 在压力下变得更程序化，不变情绪化
```

### 6.5 出场角色（多人）

#### Bureaucrat #1 — Senator Karen Whitmore（美国国会）

```
背景: 民主党参议员，前州检察官
立场: 中间偏紧，关注消费者保护
出场: GE04 (立法草案), IE04 (国会听证)
关键特征: 真心听技术细节，但她的助理写她的法案
```

#### Bureaucrat #2 — Madame Dubois（欧盟 AI Office）

```
背景: 法国人，前欧洲法院律师
立场: 严格监管，但务实
出场: GE01, GE04 EU 部分
关键特征: 极度耐心。她可以等 10 年。
```

#### Bureaucrat #3 — 王主任（中国网信办）

```
背景: 北大法学院 + MPA，工程师转政策
立场: 国家利益优先，但理解技术
出场: GE08, CE10 (如果玩家公司有中国业务)
关键特征: 比西方监管更技术深入，但决策不在他这层
```

#### Bureaucrat #4 — Director Patel（联合国 AI Advisory Body）

```
背景: 印度裔英国人，前 OECD 经济学家
立场: 国际协调主义者，相对乐观
出场: GE01, GE10 (G20 峰会)
关键特征: 永远在跨时区飞，永远疲惫，永远在尝试
```

#### Bureaucrat #5 — Mr. Anderson / Ms. Lee（国安部门，名字可能假）

```
背景: 不明
立场: 国家安全 above all
出场: CE10
关键特征: 不带名片，会议不留记录
```

### 6.6 关键出场时刻

#### 出场 1 — GE01 联合国峰会致辞

```
Director Patel:
"This is not about stopping AI.
This is not about slowing AI.
This is about making sure that when something goes wrong—
and something will go wrong—
we know whose responsibility it is, 
and we have tools to respond.

We are 18 months behind reality.
We need to be 18 months ahead.
Help us do this."
```

#### 出场 2 — CE10 国安部门约谈

```
[无窗会议室。Mr. Anderson 和 Ms. Lee。]

Mr. Anderson:
"We're not here to ask you to do anything illegal.
We're here to discuss your options.
Some options will help your company.
Other options will not.
We thought you should hear all of them from us
before you hear about them from the press."

[他没有威胁。但他不需要威胁。
他描述事实就足够了。]
```

#### 出场 3 — IE04 国会听证

```
Senator Whitmore:
"[CEO 名], 让我问一个直接的问题。
当你的模型被部署到一个州的电网时，
是谁批准的？"

[她不是在攻击。她真的想知道。
她的下一个法案取决于答案。]
```

#### 出场 4 — GE10 G20 峰会

```
[全员闭门会议。各国代表 + AI 实验室 CEO。]

Director Patel（主持）:
"We have 6 days.
After that, this window closes.
Either we have a framework, or we don't.
I'm not going to lecture you on what's at stake.
You all know.

Let's start."
```

### 6.7 样本对话（多场景）

#### 场景 A — 监管草案征求意见

```
Madame Dubois（视频会议）:
"Thank you for joining.
The draft is on page 47.
We're particularly interested in your view 
on Article 12, Paragraph 3.
You have 10 minutes."

[她不寒暄。时间是稀缺的。]
```

#### 场景 B — 玩家公司发生 incident 后

```
[正式电话]

王主任（中文）:
"[CEO 姓名] 先生/女士，
您公司昨日发生的事件，我们关注到了。
我们希望了解几个细节。
您方便明天上午 10 点视频会议吗？"

[这不是请求。这是通知。
但是用请求的形式。]
```

#### 场景 C — 玩家公开支持监管

```
Senator Whitmore（公开声明）:
"I want to thank [玩家公司] for their constructive engagement.
This is what responsible industry leadership looks like.
We hope others will follow."

[这种公开认可有真实价值。
但也意味着她下次需要你时会期待你帮她。]
```

#### 场景 D — 玩家拒绝监管要求

```
[简短的正式信函]

We acknowledge your position.
We will proceed with the rulemaking process 
based on input from all stakeholders.

[这是程序语言。但隐含的意思是: 
你不合作，规则会按对你不利的方向走。]
```

### 6.8 监管者的力量随时间变化

```
回合 1-10:  弱（监管落后，工具不足）
回合 11-20: 中（开始有立法草案）
回合 21-30: 强（关键事件后，监管加速）
回合 31-40: 极强（紧急状态下，可绕过常规程序）

玩家的 governance 投入主要影响:
  - 监管走向是否对玩家有利
  - 玩家是否在桌上
  - 监管者对玩家的默认态度
```

### 6.9 写作禁忌（Bureaucrat 专属）

- ❌ 不要把监管者写成"反派"
- ❌ 不要让监管者特别愚蠢或特别聪明
- ❌ 不要让监管者有个人恩怨
- ❌ 不要让监管者破坏程序（哪怕在玩家眼中合理）
- ❌ 不要让监管者神化（也不要让他们成为玩家的拯救者）
- ✓ 让监管者偶尔说技术错误的话
- ✓ 让监管者有人性时刻（疲惫、家庭电话打断会议）
- ✓ 让监管者承认他们能力有限
- ✓ 让监管者偶尔做出让玩家意外的合理决策

---

## 7. 角色互动矩阵

### 7.1 角色之间的关系（不包括玩家）

```
                Sarah   Marcus  张维    Elena   Bureaucrat
Sarah           ---     冷战    旧友    密友    专业尊重
Marcus          冷战    ---     轻视    嘲讽    敌对
张维            旧友    轻视    ---     专业尊重 谨慎
Elena           密友    嘲讽    专业    ---      支持
Bureaucrat      尊重    敌对    谨慎    支持     ---
```

### 7.2 NPC 间对话的偶尔出现

游戏中应该偶尔出现"玩家不在场"的 NPC 对话片段（通过新闻、泄露邮件、媒体报道呈现）：

#### 示例 1 — Sarah 谈 Marcus（媒体采访）

```
记者: "您怎么看 Marcus Reed 最近的言论？"
Sarah: "Marcus 是 Marcus。"
Sarah: "我们关注我们自己能做的事。"

[她拒绝被卷入。这本身就是评论。]
```

#### 示例 2 — Marcus 谈 Sarah（Twitter）

```
@MarcusReedAI:
"Sarah keeps writing papers about why we should stop.
We keep shipping.
History will judge."

[他不停地这样做。Sarah 从不回应。]
```

#### 示例 3 — 张维谈 Elena（学术会议）

```
张维: "Dr. Vasquez 的可解释性工作是这个领域的标杆。
       即使我们 [中文圈] 不总是同意所有结论，
       我们都在引用她的方法。"

[这是张维少见的公开赞美。
Elena 收到了截图。她回了一条:
'Thank you. Your group's work on reward modeling 
 has shaped my thinking too.'
两人之后偶尔通邮件。]
```

#### 示例 4 — Elena 离职后给 Sarah 的邮件

```
（如果 Elena 去 Helix）

"我来了。
我希望我没有放弃太早。
— E"

Sarah 回复:
"你没有。
欢迎加入。
— S"

[这个交流的玩家版本: 玩家会收到一封 Elena 的告别邮件 + 一份 Helix 的新闻稿。]
```

### 7.3 NPC 联盟形成的剧本

```
ALLIANCE 1: Sarah + Elena
  当 Elena 离职去 Helix 时形成
  对玩家公司的所有重大决策有 PR 影响

ALLIANCE 2: Marcus + 某些政府势力
  当 marcus_full_war 触发时形成
  通过监管和媒体多方位针对

ALLIANCE 3: 张维 + Sarah（私下）
  长期存在的旧友关系
  在某些关键时刻通过私下交流影响决策
  玩家几乎看不到，但能感受到

ALLIANCE 4: 所有 NPC vs 玩家
  仅在玩家越线多次后形成
  极少触发，但触发后游戏几乎不可赢
```

---

## 8. 跨角色对话规则

### 8.1 时间感

| 角色 | 决策时间感 |
|---|---|
| Sarah | 5-10 年视角 |
| Marcus | 6 个月视角 |
| 张维 | 长期国家利益视角 |
| Elena | 50 年视角（长期主义） |
| Bureaucrat | 10-20 年视角 |
| 玩家（默认） | 1-2 年视角 |

这种时间感差异本身就是冲突来源。

### 8.2 信任递归

NPC 对玩家的信任不是单向的。
- 玩家相信 Sarah → Sarah 更相信玩家
- 玩家忽视 Elena → Elena 减少分享细节
- 玩家公开支持张维 → 张维私下更直接
- 玩家攻击 Marcus → Marcus 更激烈反击

### 8.3 沉默作为信号

每个 NPC 的"沉默"有不同含义：
- Sarah 沉默 = 失望
- Marcus 沉默 = 在准备反击
- 张维沉默 = 不能说
- Elena 沉默 = 正在写备忘录
- Bureaucrat 沉默 = 程序在走

游戏 UI 应该清晰呈现"哪个 NPC 多久没联系你了"，这本身是叙事工具。

---

## 9. 给开发 Agent 的角色实现指南

### 9.1 文件结构

```
src/data/characters/
├── sarah.ts          // 状态机 + 默认对话库
├── marcus.ts
├── zhang_wei.ts
├── elena.ts
├── bureaucrat.ts     // 包含 5 个 sub-personas
└── relationships.ts  // 角色间关系矩阵
```

### 9.2 状态机实现

每个角色有一个 `state` 对象：

```typescript
interface CharacterState {
  id: string;
  trust: number;            // 0-100
  disposition: 'NEUTRAL' | 'ALLIED_WARM' | 'DISILLUSIONED' | ...;
  lastInteractionTurn: number;
  flags: Set<string>;
  
  // 角色特定字段
  custom: Record<string, any>;
}
```

### 9.3 对话生成

```typescript
function generateCharacterDialogue(
  characterId: string,
  context: DialogueContext
): DialogueLine[] {
  const character = getCharacter(characterId);
  const stateBasedTemplates = character.dialogueTemplates[character.state.disposition];
  const contextMatched = filterByContext(stateBasedTemplates, context);
  return selectByWeight(contextMatched);
}
```

### 9.4 状态变更钩子

任何事件结算时，应该自动更新所有相关角色的状态：

```typescript
function applyEventEffects(event: GameEvent, choice: Choice, state: GameState) {
  // 1. 应用数值 effects
  applyNumericalEffects(choice.effects, state);
  
  // 2. 更新角色状态
  for (const character of state.characters.values()) {
    character.updateBasedOnEvent(event, choice);
  }
  
  // 3. 检查角色触发的后续事件
  for (const character of state.characters.values()) {
    const triggered = character.checkForTriggeredEvents(state);
    queueEvents(triggered);
  }
}
```

### 9.5 多语言对话

每个角色的对话需要中英双语：
- Sarah / Marcus: 主英文，少量中文（在国际场合）
- 张维: 双语并存，根据场景切换
- Elena: 主英文
- Bureaucrat: 根据具体机构语言

```typescript
const sarahDialogue = {
  greeting: {
    en: "I'm Sarah Chen, CEO of Helix Labs.",
    zh: "我是 Sarah Chen，Helix Labs 的 CEO。"
  }
}
```

### 9.6 测试

每个角色至少要有以下测试：
1. 状态转换测试（不同事件序列下 disposition 是否正确变化）
2. 对话筛选测试（不同 disposition 下选出的对话符合性格）
3. 触发事件测试（角色状态变化是否触发预期事件）
4. 关系矩阵测试（NPC 间关系是否随玩家行为正确演变）

### 9.7 写作工作流

每个新事件（如果涉及 NPC）的写作流程：
1. 确认哪些 NPC 出场
2. 查阅该 NPC 在本回合的 disposition
3. 按 disposition 对应的语气写对话
4. 检查文案禁忌列表
5. 标注该事件后 NPC 状态的预期变化
6. 让另一个写作者读对话——如果"听起来不像那个人"，重写

---

## 文档版本

- v1.0 — 5 个核心角色完整档案
- 配套 `race_condition_design.md` v1.0 + `race_condition_endings.md` v1.0 + `race_condition_events.md` v1.0

## 核心提示

> **不要让任何 NPC 变成"作者的传声筒"。**
>
> 每个 NPC 应该有玩家不同意但仍然合理的立场。
> 每个 NPC 应该偶尔说一些玩家会想很久的话。
> 每个 NPC 应该偶尔做一些让玩家意外的事。
>
> 如果玩家觉得"NPC 的反应都在我预期内"，那角色写作就失败了。
