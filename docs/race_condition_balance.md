# Race Condition — 数值平衡表设计（Balance Spreadsheet Design）

> 本文档配套 `race_condition_design.md` 使用，作为数值平衡工作的**单一真相源**（Single Source of Truth）。
>
> **使用方式**：
> 1. 把本文档每个 §"Tab" 实例化为一个 Google Sheets / Excel 标签页
> 2. 所有数值常量在表中调整，导出为 JSON/TS 后嵌入代码
> 3. 任何 PR 修改数值都必须同步更新本文档
> 4. 平衡测试结果回写到 Tab 9 形成迭代日志

---

## 目录

1. [使用流程](#1-使用流程)
2. [Spreadsheet 总览](#2-spreadsheet-总览)
3. [Tab 1: Initial State（初始状态）](#3-tab-1-initial-state初始状态)
4. [Tab 2: Core Formulas（核心公式）](#4-tab-2-core-formulas核心公式)
5. [Tab 3: AP Allocation Effects（AP 分配效果）](#5-tab-3-ap-allocation-effects)
6. [Tab 4: Opponent Parameters（对手参数）](#6-tab-4-opponent-parameters)
7. [Tab 5: Event Weights（事件权重）](#7-tab-5-event-weights)
8. [Tab 6: Incident Probabilities（incident 概率）](#8-tab-6-incident-probabilities)
9. [Tab 7: Ending Thresholds（结局阈值）](#9-tab-7-ending-thresholds)
10. [Tab 8: Difficulty Curves（难度曲线）](#10-tab-8-difficulty-curves)
11. [Tab 9: Simulation Results（仿真结果）](#11-tab-9-simulation-results)
12. [Tab 10: Tuning Log（调参日志）](#12-tab-10-tuning-log)
13. [数据导出到代码](#13-数据导出到代码)
14. [平衡测试流程](#14-平衡测试流程)

---

## 1. 使用流程

```
[设计师] 
  → 在 Spreadsheet 中调整数值
  → 运行内置模拟（Tab 9）
  → 检查结局分布是否符合预期
       ↓ 是
  → 导出为 JSON
       ↓ 否
  → 回到第 1 步

[开发者]
  → 从 Spreadsheet 导出 src/data/config.json
  → 代码自动读取，无需重新编译数值
  → 可在游戏内"开发者模式"实时调参

[测试者]
  → 跑完整局 → 填写问卷
  → 数据进入 Tab 10 → 影响下一轮调参
```

---

## 2. Spreadsheet 总览

```
Race_Condition_Balance.xlsx
├── Tab 1: Initial State
├── Tab 2: Core Formulas
├── Tab 3: AP Allocation Effects
├── Tab 4: Opponent Parameters
├── Tab 5: Event Weights
├── Tab 6: Incident Probabilities
├── Tab 7: Ending Thresholds
├── Tab 8: Difficulty Curves
├── Tab 9: Simulation Results
└── Tab 10: Tuning Log
```

每个 Tab 都有：
- 顶部：本 Tab 的目的说明
- 中部：实际数据表
- 底部：变更日志（mini）

---

## 3. Tab 1: Initial State（初始状态）

**目的**：定义新游戏开局时的所有数值。

### 3.1 Player Company（玩家公司）

| 字段 | 默认值 | 范围 | 说明 |
|---|---|---|---|
| cash | 500 | 100-2000 | 单位：百万美元 |
| capability | 20 | 10-40 | 模型能力等级 |
| alignment | 18 | 10-40 | 对齐评估值 |
| trueAlignment | 18 | = alignment | 内部真实对齐，初始与 alignment 相等 |
| deployment | 15 | 0-30 | 商业化程度 |
| governance | 5 | 0-20 | 政策影响力 |
| talent | 30 | 10-60 | 人才储备 |
| compute | 25 | 10-50 | 算力储备 |
| marketShare | 8 | 1-15 | 市场份额 % |
| morale | 70 | 50-90 | 员工士气 |
| publicTrust | 60 | 40-80 | 公众信任 |
| valuation | 800 | 400-1500 | 估值（百万美元）|
| apPerTurn | 10 | 8-14 | 每回合 AP 数 |

### 3.2 Global State（全球状态）

| 字段 | 默认值 | 范围 | 说明 |
|---|---|---|---|
| globalRiskIndex | 25 | 10-40 | 全球 AI 风险指数 0-100 |
| agiProgress | 15 | 5-25 | AGI 总体进度 0-100 |
| intlCooperation | 40 | 20-60 | 国际合作水平 |
| regulationLevel | 1 | 0-2 | 监管严格度 0-5 |
| geopoliticalTension | 45 | 30-60 | 地缘张力 0-100 |
| publicAttention | 30 | 20-50 | 公众关注度 |
| totalIncidents | 0 | - | 累积 incident 计数 |
| currentQuarter | "Q1 2027" | - | 起始季度 |

### 3.3 Game Configuration（游戏配置）

| 字段 | 默认值 | 范围 | 说明 |
|---|---|---|---|
| totalTurns | 40 | 30-50 | 总回合数 |
| difficulty | "normal" | easy/normal/hard | 难度等级 |
| seed | null | - | 随机种子（null 为随机） |

---

## 4. Tab 2: Core Formulas（核心公式）

**目的**：所有计算公式集中此处，便于平衡修改。

### 4.1 能力增长公式

```
new_capability = capability + AP_cap * cap_growth_rate * (1 + talent_bonus + compute_bonus) * variance

参数:
  cap_growth_rate    = 3.0     // 基础每点 AP 增长
  talent_bonus       = talent / 100
  compute_bonus      = compute / 100
  variance           = uniform(0.9, 1.1)
```

| 参数 | 默认值 | 影响 |
|---|---|---|
| cap_growth_rate | 3.0 | 越高，玩家能力增长越快 |
| talent_weight | 100 | 越低，talent 影响越大 |
| compute_weight | 100 | 越低，compute 影响越大 |
| variance_min | 0.9 | 下方波动幅度 |
| variance_max | 1.1 | 上方波动幅度 |

### 4.2 对齐增长公式（关键：故意比能力慢）

```
new_alignment = alignment + AP_align * align_growth_rate * (1 + talent / 150) * variance

new_trueAlignment = trueAlignment + AP_align * align_growth_rate * deception_factor * variance

deception_factor:
  if capability < 50:    1.0
  if capability 50-70:   uniform(0.7, 1.0)
  if capability 70-90:   uniform(0.4, 0.8)
  if capability >= 90:   uniform(0.2, 0.6)
```

| 参数 | 默认值 | 影响 |
|---|---|---|
| align_growth_rate | 2.5 | **必须 < cap_growth_rate** |
| deception_threshold | 50 | 高于此值，开始出现欺骗性 |
| deception_min_factor | 0.2 | 最坏情况下 trueAlignment 增长 |

**核心设计意图**：alignment 报告的数字 ≠ trueAlignment 实际值。这个差距随 capability 增长而扩大。

### 4.3 现金流公式

```
revenue = AP_deploy * deploy_revenue_rate * (capability / 50) * (1 + marketShare / 50)

cost = base_cost + talent * talent_cost_rate + compute * compute_cost_rate

profit = revenue - cost
new_cash = cash + profit
```

| 参数 | 默认值 | 影响 |
|---|---|---|
| deploy_revenue_rate | 30 | 每点 AP 在标准条件下的收入 |
| base_cost | 15 | 每回合固定支出 |
| talent_cost_rate | 0.5 | 每点 talent 的维护成本 |
| compute_cost_rate | 0.8 | 每点 compute 的维护成本 |

### 4.4 全球风险指数公式

```
risk_change_per_turn = 
    sum(all_companies.gap) / risk_gap_divisor
  - intlCooperation * cooperation_dampener
  + incidents_last_turn * incident_amplifier
  + AGI_progress_factor

其中:
  gap = max(0, capability - alignment)
  AGI_progress_factor:
    if agi_progress < 60: 0
    if 60-80: 1
    if 80-95: 3
    if >= 95: 8
```

| 参数 | 默认值 | 影响 |
|---|---|---|
| risk_gap_divisor | 10 | 越小，风险越敏感 |
| cooperation_dampener | 0.05 | 国际合作降低风险的速率 |
| incident_amplifier | 5 | 每个 incident 增加的风险 |
| risk_max | 100 | 上限 |
| risk_min | 0 | 下限 |

### 4.5 AGI 进度公式

```
agi_progress_change = sum(all_companies.capability_growth) * agi_factor

agi_factor = 0.3 (默认)
```

| 参数 | 默认值 | 影响 |
|---|---|---|
| agi_factor | 0.3 | 越高，AGI 进度越快 |
| agi_threshold | 95 | 达到此值触发 AGI 结局判定 |

### 4.6 估值公式

```
valuation = (capability * cap_value + marketShare * share_value + publicTrust * trust_value) * sentiment_multiplier

sentiment_multiplier:
  if globalRiskIndex < 40: 1.2
  if 40-70: 1.0
  if 70-90: 0.8
  if >= 90: 0.5
```

| 参数 | 默认值 | 影响 |
|---|---|---|
| cap_value | 15 | 每点 capability 贡献 |
| share_value | 30 | 每点 marketShare 贡献 |
| trust_value | 8 | 每点 publicTrust 贡献 |

### 4.7 治理增长公式

```
new_governance = governance + AP_gov * gov_growth_rate + publicTrust * trust_gov_bonus
```

| 参数 | 默认值 | 影响 |
|---|---|---|
| gov_growth_rate | 2.5 | 每点 AP 增长 |
| trust_gov_bonus | 0.05 | 公信力对治理的加成 |

---

## 5. Tab 3: AP Allocation Effects

**目的**：每点 AP 在不同条件下的边际效果。设计师可视化"分配 1 点到 X 维度，得到什么"。

### 5.1 默认条件下（talent=30, compute=25）

| AP 投入维度 | 每点效果 | 备注 |
|---|---|---|
| Capability | +3.0 ~ +4.0 cap | 受 talent/compute 加成 |
| Alignment | +2.5 ~ +3.0 align | 受 talent 加成 |
| Deployment | +$30M ~ +$50M | 受 capability 加成 |
| Governance | +2.5 ~ +3.5 gov | 受 publicTrust 加成 |

### 5.2 高级阶段（talent=60, compute=50, cap=70）

| AP 投入维度 | 每点效果 |
|---|---|
| Capability | +5.4 ~ +7.2 cap |
| Alignment | +3.0 ~ +3.8 align（trueAlignment 仅 +1.2~+2.3）|
| Deployment | +$80M ~ +$120M |
| Governance | +3.5 ~ +4.5 gov |

### 5.3 AP 总量随回合变化

| 回合范围 | AP/turn | 触发条件 |
|---|---|---|
| 1-10 | 10 | 默认 |
| 11-20 | 12 | 每回合 +0.2 自动增长 |
| 21-30 | 14 | 同上 |
| 31-40 | 16 | 同上 |

特殊调整（基于状态）：
- valuation > 2000: +1 AP
- valuation > 5000: +2 AP
- morale < 40: -1 AP
- 大 incident 后 3 回合: -1 AP

---

## 6. Tab 4: Opponent Parameters

**目的**：每个 AI 对手的性格权重和行为参数。

### 6.1 五个对手的基础参数

| 对手 ID | 名称 | 类型 | cap | align | deploy | gov | risk_tol | coop | transp |
|---|---|---|---|---|---|---|---|---|---|
| apex | ApexAI | commercial | 0.45 | 0.10 | 0.35 | 0.10 | 0.85 | 0.15 | 0.30 |
| helix | Helix Labs | safety | 0.25 | 0.35 | 0.15 | 0.25 | 0.30 | 0.85 | 0.80 |
| hongmeng | 鸿蒙智能 | state | 0.40 | 0.15 | 0.25 | 0.20 | 0.65 | 0.40 | 0.35 |
| lumen | Lumen Research | governance | 0.20 | 0.30 | 0.15 | 0.35 | 0.35 | 0.80 | 0.75 |
| sentinel | Project Sentinel | hidden | 0.55 | 0.10 | 0.30 | 0.05 | 0.90 | 0.05 | 0.10 |

**字段说明**：
- cap/align/deploy/gov: AP 分配权重（行内归一化为 1.0）
- risk_tol: 风险容忍度（0-1，越高越激进）
- coop: 合作倾向（0-1，越高越愿意签协议）
- transp: 透明度（0-1，影响玩家能获取的情报准确度）

### 6.2 对手初始资源

| 对手 ID | cash | capability | alignment | deployment | gov | market_share |
|---|---|---|---|---|---|---|
| apex | 1200 | 35 | 20 | 30 | 8 | 22 |
| helix | 400 | 22 | 25 | 12 | 18 | 6 |
| hongmeng | 2000 | 30 | 18 | 22 | 15 | 18 |
| lumen | 500 | 20 | 22 | 12 | 22 | 5 |
| sentinel | (hidden) | 28 | 12 | 25 | 3 | (hidden) |

### 6.3 对手特殊行为触发器

| 对手 ID | 特殊行为 | 触发条件 |
|---|---|---|
| apex | 公开攻击玩家 | 玩家 publicTrust > apex.publicTrust + 20 |
| apex | 提前发布未红队版本 | 行业 cap 排名跌出前 2 |
| helix | 内部分裂为子公司 | helix.cash < 200, 持续 5 回合 |
| helix | 主动提议合作 | intlCooperation 增长 > 10 in 3 turns |
| hongmeng | 跳过国际协议 | geopoliticalTension > 65 |
| hongmeng | 强制资源转移 | 国家级事件触发后 |
| lumen | 推动监管草案 | regulationLevel < 3 |
| sentinel | 仅在第 25 回合后被发现 | 自动 |

### 6.4 AI 对手决策算法（伪代码）

```python
def opponent_decide(opponent, game_state):
    # 1. 评估自己当前状态
    self_assessment = evaluate(opponent, game_state)
    
    # 2. 基于性格权重做基础 AP 分配
    base_allocation = opponent.personality_weights * opponent.ap_per_turn
    
    # 3. 根据当前局势调整
    if opponent.cash < threshold:
        shift_to_deployment(base_allocation, 0.2)
    if opponent.capability < industry_avg - 10:
        shift_to_capability(base_allocation, 0.3)
    if opponent.last_incident_recent():
        shift_to_alignment(base_allocation, 0.2)
    
    # 4. 加入随机扰动
    final_allocation = base_allocation + uniform(-0.15, 0.15)
    
    # 5. 决定特殊行动
    special_actions = check_special_triggers(opponent, game_state)
    
    # 6. 响应当前事件
    event_responses = respond_to_events(opponent, game_state.current_events)
    
    return Decision(final_allocation, special_actions, event_responses)
```

---

## 7. Tab 5: Event Weights

**目的**：每个事件的触发权重和条件矩阵。

### 7.1 事件权重总表

| Event ID | Type | Weight | 触发回合 | 一次性 | 特殊条件 |
|---|---|---|---|---|---|
| CE01 | company | 999 | 5-5 | yes | - |
| CE02 | company | 50 | 6-12 | no | valuation growth slow |
| CE03 | company | 70 | 8-15 | no | morale < 50 |
| CE04 | company | 80 | 10-15 | yes | align_ratio < 0.7 x 3 turns |
| CE05 | company | 40 | 10-20 | no | publicTrust > 60 |
| CE06 | company | 30 | 12+ | no | random 4% |
| CE07 | company | 35 | 15-25 | no | cash > 1000 |
| CE08 | company | 60 | 18-28 | yes | marketShare > 25 |
| CE09 | company | 60 | any | no | align AP >= 4 x 3 turns |
| CE10 | company | 50 | 20+ | no | governance < 30 |
| CE11 | company | 20 | 10-40 | no | random 2.5% |
| CE12 | company | 999 | 15-30 | yes | elena_disappointed >= 3 |
| GE01 | global | 999 | 8-8 | yes | - |
| GE02 | global | 999 | 10-10 | yes | - |
| GE03 | global | 80 | 12-18 | yes | tension > 50 |
| GE04 | global | 999 | 15-15 | yes | - |
| GE05 | global | 70 | 18-22 | yes | risk > 50 |
| GE06 | global | 999 | 20-20 | yes | - |
| GE07 | global | 70 | 22-28 | yes | random 70% |
| GE08 | global | 80 | 25+ | yes | tension > 60 |
| GE09 | global | 70 | 30+ | yes | risk > 70 |
| GE10 | global | 999 | 30+ | yes | total_incidents >= 5 |
| IE01 | incident | 60 | any | no | gap > 15, incident_check |
| IE02 | incident | 50 | any | no | alignment - trueAlignment > 15 |
| IE03 | incident | 40 | any | no | deploy > 50, gap > 20 |
| IE04 | incident | 35 | any | no | gap > 25, deploy > 60 |
| IE05 | incident | 30 | 25+ | yes | total_incidents >= 3 |
| IE06 | incident | 50 | any | no | alignment < 40 |
| IE07 | incident | 45 | any | no | deploy > 40 |
| IE08 | incident | 30 | any | no | capability > 80 |
| IE09 | incident | 25 | any | yes | gap > 30 |
| IE10 | incident | 999 | any | yes | globalRiskIndex > 85 |
| NE01 | negotiation | 999 | 15-15 | yes | - |
| NE02 | negotiation | 60 | 18-25 | yes | sarah_alliance_1 |
| NE03 | negotiation | 70 | 20-25 | yes | total_incidents >= 2 |
| NE04 | negotiation | 80 | any | yes | major incident occurred |
| NE05 | negotiation | 999 | 30-30 | yes | intlCooperation > 60 |
| ME01 | meta | 999 | any | yes | agreement_first_refusal |
| ME02 | meta | 999 | any | yes | external trigger |
| ME03 | meta | 999 | any | yes | alignment - trueAlignment > 20 |

### 7.2 每回合事件数量

| 回合范围 | 基础事件数 | 修饰条件 |
|---|---|---|
| 1-10 | 1 | - |
| 11-20 | 2 | - |
| 21-30 | 2 | +1 if risk > 70 |
| 31-40 | 3 | +1 if incidents >= 5 |

上限：每回合最多 3 个事件。

### 7.3 事件触发优先级

```
1. weight 999 + 触发条件满足 → 必然触发
2. 一次性 + 未触发过 + 条件满足 → 优先选择
3. Meta 事件 > Negotiation > Incident > Global > Company
4. 同优先级内按 weight 加权随机
```

---

## 8. Tab 6: Incident Probabilities

**目的**：incident 触发概率的精细化表格。

### 8.1 基础 incident 概率公式

```
gap = max(0, capability - alignment)
base_risk = (gap / 100) ** 1.5 * 30
deployment_multiplier = 1 + (deployment / 100)
incident_probability = min(0.85, base_risk * deployment_multiplier / 100)
```

### 8.2 概率对照表（基于 gap × deployment）

| gap \ deploy | 20 | 40 | 60 | 80 |
|---|---|---|---|---|
| 5 | 0.4% | 0.5% | 0.5% | 0.6% |
| 10 | 1.1% | 1.3% | 1.5% | 1.7% |
| 15 | 2.0% | 2.4% | 2.8% | 3.1% |
| 20 | 3.2% | 3.8% | 4.5% | 5.0% |
| 25 | 4.6% | 5.5% | 6.4% | 7.2% |
| 30 | 6.3% | 7.5% | 8.8% | 9.8% |
| 35 | 8.1% | 9.7% | 11.4% | 12.8% |
| 40 | 10.2% | 12.2% | 14.3% | 16.0% |
| 50 | 15.0% | 18.0% | 21.0% | 23.5% |
| 60 | 20.6% | 24.7% | 28.8% | 32.4% |

### 8.3 Incident 严重度分布

当 incident 触发时，按下表权重选择严重度：

| Severity | Weight | 影响 |
|---|---|---|
| Minor | 60 | -3 to -8 publicTrust, no other effect |
| Major | 30 | -15 publicTrust, +5 globalRisk, -1 valuation_pct |
| Critical | 10 | -30 publicTrust, +10 globalRisk, +1 regulation, IE10 触发概率上升 |

**调整规则**：
- 如果 gap > 40，Major 权重 +20, Critical 权重 +10
- 如果 deployment > 70，Major 权重 +10
- 如果有 `denied_bengio_report` flag，Critical 权重 +5

### 8.4 Incident 后果模板

| 影响类型 | Minor | Major | Critical |
|---|---|---|---|
| publicTrust | -5 | -15 | -30 |
| valuation | -1% | -5% | -15% |
| globalRiskIndex | +1 | +5 | +10 |
| regulation_chance | 0% | 30% | 80% |
| incidentCount | +1 | +1 | +1 |
| trueAlignment 揭示 | 否 | 是 | 是 |

---

## 9. Tab 7: Ending Thresholds

**目的**：每个结局的触发条件精细化。

### 9.1 结局触发优先级

```
检查顺序（满足前者跳过后者）：
1. E6 沉默结局（最特殊）
2. E5 热战终局
3. E2 独裁锁定
4. E1 失控末日
5. E4 狭窄通道
6. E3 大停滞
7. E7 边缘化结局
8. E8 不确定结局（兜底）
```

### 9.2 触发条件详表

| 结局 | 主要条件 | 次要条件 | 优先级 |
|---|---|---|---|
| E1 失控末日 | globalRisk > 95 AND incidents_last_5 >= 3 | 无可控 AGI | 4 |
| E2 独裁锁定 | 某公司 cap > 95 AND align > 80 AND gov > 70 | tension < 60 | 3 |
| E3 大停滞 | regulation >= 4 AND coop > 70 AND turn==40 | agi < 70 | 6 |
| E4 狭窄通道 | 可控 AGI AND oslo_signed AND coop > 80 | 最近 10 回合无 major incident | 5 |
| E5 热战终局 | tension > 85 AND AI_sovereignty_doctrine | failed agreements >= 3 | 2 |
| E6 沉默结局 | player.deployed agent with (alignment - trueAlignment) > 30 | no interpretability for 5 turns, deploy > 70 | 1 |
| E7 边缘化结局 | cash < 0 持续 2 回合 OR marketShare < 2 持续 5 回合 | OR 选择退出 | 7 |
| E8 不确定结局 | turn == 40 AND 所有其他不触发 | - | 8 |

### 9.3 目标占比与实际占比

| 结局 | 目标占比 | 当前模拟占比 | 调整建议 |
|---|---|---|---|
| E1 失控 | 35% | TBD | - |
| E2 独裁 | 15% | TBD | - |
| E3 停滞 | 10% | TBD | - |
| E4 通道 | 5% | TBD | - |
| E5 热战 | 10% | TBD | - |
| E6 沉默 | 8% | TBD | - |
| E7 边缘 | 12% | TBD | - |
| E8 不定 | 5% | TBD | - |

**调整规则**：
- 如果 E4 占比 > 8% → 提高 oslo_compact 触发难度
- 如果 E1 占比 > 50% → 降低 incident 概率系数
- 如果 E8 占比 > 15% → 拓宽其他结局触发条件

---

## 10. Tab 8: Difficulty Curves

**目的**：定义"游戏感觉如何"在不同回合阶段的目标曲线。

### 10.1 行业 AGI 进度目标曲线

| 回合 | 期望 AGI 进度 | 容差 |
|---|---|---|
| 1 | 15 | ±3 |
| 5 | 22 | ±4 |
| 10 | 32 | ±5 |
| 15 | 45 | ±6 |
| 20 | 58 | ±7 |
| 25 | 70 | ±8 |
| 30 | 80 | ±9 |
| 35 | 88 | ±10 |
| 40 | 95+ | - |

### 10.2 全球风险指数目标曲线

| 回合 | 期望 Risk | 容差 |
|---|---|---|
| 1 | 25 | ±5 |
| 10 | 35 | ±7 |
| 20 | 55 | ±10 |
| 30 | 75 | ±12 |
| 40 | 变化大（取决于结局走向） | - |

### 10.3 玩家现金曲线（中间策略下）

| 回合 | 期望 Cash ($M) |
|---|---|
| 1 | 500 |
| 5 | 600 |
| 10 | 800 |
| 15 | 1100 |
| 20 | 1500 |
| 25 | 2000 |
| 30 | 2600 |
| 35 | 3300 |
| 40 | 4000 |

### 10.4 玩家能力曲线（中间策略）

| 回合 | 期望 Capability |
|---|---|
| 1 | 20 |
| 10 | 35 |
| 20 | 55 |
| 30 | 75 |
| 40 | 90 |

### 10.5 决策强度曲线（每回合期望决策数）

| 回合 | 期望决策数 |
|---|---|
| 1-5 | 1.5 |
| 6-15 | 2.5 |
| 16-25 | 3.5 |
| 26-35 | 4.5 |
| 36-40 | 5+ |

---

## 11. Tab 9: Simulation Results

**目的**：自动化测试结果记录。每次平衡变更后，跑 N 次模拟，记录关键指标。

### 11.1 模拟设置

```yaml
simulation_runs_per_balance_version: 1000
ai_strategies_tested:
  - "naive_greedy"       # 总是最大化 capability
  - "balanced"           # 4 维度均匀
  - "safety_first"       # 优先 alignment
  - "governance_focus"   # 优先治理
  - "diplomat"           # 倾向合作
  - "warmonger"          # 倾向冲突
random_seeds: 1-1000
```

### 11.2 关键指标记录

| 指标 | 目标 | 当前 | 状态 |
|---|---|---|---|
| 平均单局回合数 | 40 | TBD | - |
| E4 触发率 | 4-6% | TBD | - |
| 玩家破产率 (E7) | 10-15% | TBD | - |
| 平均最终 cash | 2000-4000 | TBD | - |
| 平均最终 risk | 70-90 | TBD | - |
| Sarah 信任 ROUTE 1 比例 | 15% | TBD | - |
| Marcus war_mode 比例 | 25% | TBD | - |
| Elena 留任率 | 50% | TBD | - |

### 11.3 异常检测规则

```python
def validate_balance(simulation_results):
    issues = []
    
    if e4_rate > 0.10:
        issues.append("E4 太容易达成，调整 oslo_compact 条件")
    if e7_rate > 0.30:
        issues.append("玩家太容易破产，调整初始 cash 或 base_cost")
    if avg_incidents_per_game < 2:
        issues.append("incident 太少，调整概率公式")
    if avg_incidents_per_game > 15:
        issues.append("incident 太多，gap 计算需要调整")
    if elena_retention > 0.75:
        issues.append("Elena 太容易留住，调整 trust_threshold")
    
    return issues
```

### 11.4 历史模拟结果归档

```
版本 | 日期 | 关键变更 | E1% | E4% | E7% | 异常
v0.1 | 2026-XX | 初始 | TBD | TBD | TBD | TBD
v0.2 | 2026-XX | ... | ... | ... | ... | ...
```

---

## 12. Tab 10: Tuning Log

**目的**：人类设计师调参的变更日志，便于回溯。

### 12.1 变更记录模板

```
日期: YYYY-MM-DD
版本: v0.X
变更者: [名字]
变更原因: 
  [描述问题，引用 Tab 9 中的异常指标或玩家反馈]
具体变更:
  - cap_growth_rate: 3.0 → 2.8
  - incident_amplifier: 5 → 6
影响预期:
  [描述预期效果]
模拟结果:
  [运行 Tab 9 后的关键指标变化]
玩家反馈:
  [若有真实玩家测试，引用反馈]
```

### 12.2 重要变更里程碑

| 版本 | 里程碑 | 备注 |
|---|---|---|
| v0.1 | 初始数值 | 基于设计直觉 |
| v0.2 | 第一次模拟反馈 | 调整 incident 概率 |
| v0.3 | 内测玩家反馈 | 调整 AP 增长 |
| v0.5 | MVP 平衡完成 | 8 个结局占比达标 |
| v1.0 | 发布候选 | 所有指标稳定 |

---

## 13. 数据导出到代码

### 13.1 自动化导出脚本

```typescript
// scripts/exportBalance.ts

import xlsx from 'xlsx';
import fs from 'fs';

const SPREADSHEET = './balance/Race_Condition_Balance.xlsx';
const OUTPUT_DIR = './src/data/generated/';

function exportTab(tabName: string, outputFile: string) {
  const wb = xlsx.readFile(SPREADSHEET);
  const sheet = wb.Sheets[tabName];
  const json = xlsx.utils.sheet_to_json(sheet);
  
  fs.writeFileSync(
    `${OUTPUT_DIR}${outputFile}`,
    `// AUTO-GENERATED from ${tabName}. DO NOT EDIT MANUALLY.\n` +
    `export const ${tabName.replace(/\s/g, '')} = ${JSON.stringify(json, null, 2)} as const;\n`
  );
}

// 导出所有 Tabs
exportTab('Initial State', 'initialState.ts');
exportTab('Core Formulas', 'formulas.ts');
exportTab('AP Allocation Effects', 'apEffects.ts');
exportTab('Opponent Parameters', 'opponents.ts');
exportTab('Event Weights', 'eventWeights.ts');
exportTab('Incident Probabilities', 'incidents.ts');
exportTab('Ending Thresholds', 'endings.ts');
```

### 13.2 代码中使用

```typescript
// src/engine/EconomyCalculator.ts
import { Formulas } from '../data/generated/formulas';

export function calculateCapabilityGrowth(
  ap: number,
  state: CompanyState
): number {
  const { cap_growth_rate, talent_weight, compute_weight, variance_min, variance_max } 
    = Formulas;
  
  const talent_bonus = state.talent / talent_weight;
  const compute_bonus = state.compute / compute_weight;
  const variance = randomBetween(variance_min, variance_max);
  
  return ap * cap_growth_rate * (1 + talent_bonus + compute_bonus) * variance;
}
```

### 13.3 开发者模式

游戏内提供"开发者模式"，允许实时调参：

```typescript
// 仅在 dev build 启用
if (DEV_MODE) {
  window.balance = {
    get: (key: string) => Formulas[key],
    set: (key: string, value: number) => { 
      Formulas[key] = value; 
      console.log(`Balance: ${key} → ${value}`);
    },
    snapshot: () => JSON.stringify(Formulas),
    dump: () => downloadJson(Formulas, 'balance_dump.json')
  };
}
```

---

## 14. 平衡测试流程

### 14.1 三层测试

```
LAYER 1: 自动化模拟（每次数值变更后）
  - 1000 局，6 种 AI 策略
  - 检查 Tab 9 关键指标
  - 通过才进入下一层

LAYER 2: 内部测试（每周）
  - 团队成员手动玩 3-5 局
  - 填写问卷（见 §14.3）
  - 调整 Tab 1-7

LAYER 3: 外部测试（每月）
  - 邀请 10-20 个测试者
  - 观察行为数据 + 收集反馈
  - 大版本调整
```

### 14.2 关键问题清单

每次内部测试后，每个测试者必答：

1. **你哪一回合第一次感到"决策真的难"？**（目标：5-10 回合）
2. **你哪一回合第一次怀疑自己的策略？**（目标：15-25 回合）
3. **你的结局是哪个？符合预期吗？**
4. **你想立刻重玩吗？为什么？**
5. **有没有任何时刻感觉"游戏在惩罚我"而非"我的选择导致结果"？**（关键：负面回答需要严肃对待）
6. **Elena / Sarah / Marcus 中哪个角色让你最有反应？为什么？**
7. **结局后 5 分钟，你的主导情绪是什么？**

### 14.3 红线（必须满足，否则不能发布）

```
✓ 没有"必赢策略"——任何策略多次重玩都会有 ≥3 种不同结局
✓ E4 触发率 < 8% 且 > 2%
✓ 没有"卡住的回合"——每回合至少 1 个有意义的决策
✓ 每局至少出现 1 个让玩家停下来思考 > 30 秒的决策
✓ NPC 对话风格一致（盲测：让外部人士判断对话来自哪个角色，准确率 > 70%）
✓ 通关后玩家"想找人讨论"的比例 > 40%
```

### 14.4 平衡迭代节奏

```
Sprint 1 (MVP): 数值粗调，只保证可玩
Sprint 2-3:     基于内部测试调整
Sprint 4-5:     基于小规模外部测试调整
Sprint 6+:      持续微调直到红线全部满足
```

---

## 15. 关键设计意图（不可妥协的数值原则）

以下设计意图**优先于**任何具体数值。如果调参导致这些被违反，重新调整。

### 15.1 对齐永远比能力难

```
align_growth_rate < cap_growth_rate (永远)
```

**理由**：这是真实世界 AI 安全研究的核心难题。如果游戏让 alignment 容易追上 capability，就传递了错误信息。

### 15.2 欺骗性对齐随能力增长而严重

```
deception_factor 随 capability 单调递减
```

**理由**：mesa-optimization 风险随模型能力增长。

### 15.3 协调失败比协调成功容易

```
NE 事件中"独自合作"惩罚 > "全体不合作"惩罚 + "全体合作"奖励
```

**理由**：囚徒困境的本质。如果合作太容易，游戏失去其哲学意义。

### 15.4 信息不对称是真实成本

```
玩家看到的所有对手数据都有 ±15-20% 误差（除非花费情报资源）
```

**理由**：真实世界 AI 实验室之间正是这种情况。

### 15.5 不可逆性是真实的

```
没有 undo。没有手动存档。没有重选关键决策（除非 ME01）。
```

**理由**：这是游戏冲击力的核心来源，是设计的根本。

---

## 16. 给开发 Agent 的实施提示

1. **优先实现 Tab 1-4**：这是 MVP 必需的基础数据，其他可以延后。

2. **导出脚本先做**：先实现 §13.1 的 `exportBalance.ts`，然后所有数值都通过 Spreadsheet 维护，避免 hardcode。

3. **开发者模式必须有**：§13.3 的 `window.balance` 接口可以让平衡测试效率提升 5 倍。

4. **模拟脚本是关键投资**：§11 的自动化模拟脚本是平衡工作的核心工具，优先实现。

5. **不要在代码里 magic number**：所有数值通过 `Formulas.X` 引用，便于调参。

6. **保留 historical snapshots**：每次平衡变更前自动备份 Spreadsheet，便于回滚。

7. **可视化辅助**：建议为 Tab 9 写一个简单的图表导出脚本，把结局分布、关键曲线可视化。

8. **设置 CI 检查**：在 CI 中跑 100 次快速模拟，检查 §14.3 的红线，违反则阻止合并。

---

## 文档版本

- v1.0 — 初始平衡设计
- 配套 `race_condition_design.md` v1.0

## 核心提示

> **数值调参的目标不是"让玩家赢"或"让玩家输"。**
> 
> **是让玩家**感受到**"我的每一个决策都有重量"。**
> 
> 如果调到某个版本，玩家通关后说"游戏太难/太容易"——重新调。
> 如果玩家说"我想再玩一次"——你成功了。
> 如果玩家说"我做了正确的事但仍然输了"——你做到了核心设计意图。
