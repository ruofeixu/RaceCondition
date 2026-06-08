# Race Condition

> 一款关于 AI 军备竞赛的策略 / 叙事游戏。你扮演 2027 年的 AI 实验室 CEO，在**能力 / 对齐 / 商业化 / 治理**四个维度做出取舍。游戏的目标不是"赢"，而是让你**亲身体验**为什么理性的个体决策会导向集体性的灾难。

完整设计见 [`docs/race_condition_design.md`](docs/race_condition_design.md)、[事件库](docs/race_condition_events.md)、[结局库](docs/race_condition_endings.md)。

## 技术栈

- React 18 + TypeScript
- 状态管理：Zustand
- 样式：Tailwind CSS（崩坏效果用原生 CSS）
- 构建：Vite
- i18n：i18next / react-i18next
- 图标：lucide-react
- 测试：Vitest

## 快速开始

```bash
npm install      # 安装依赖
npm run dev      # 本地开发（默认 http://localhost:5173）
npm run build    # 生产构建
npm run preview  # 预览构建产物
npm test         # 运行测试
npm run typecheck# 类型检查
npm run lint     # 代码检查
npm run build:pages  # GitHub Pages 构建（base=/RaceCondition/）
```

## Web 部署

### GitHub Pages（默认，零额外配置）

推送到 `main` 分支后，GitHub Actions 自动构建并部署。

- **线上地址**：https://ruofeixu.github.io/RaceCondition/
- **Workflow**：`.github/workflows/deploy.yml`
- **首次启用**：仓库 Settings → Pages → Build and deployment → Source 选 **GitHub Actions**

本地预览 Pages 构建产物：

```bash
npm run build:pages && npm run preview:pages
```

### Cloudflare Pages（可选）

1. 在 [Cloudflare Dashboard](https://dash.cloudflare.com/) 创建 Pages 项目，连接本仓库；或
2. 配置 GitHub Secrets `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`，手动触发 `.github/workflows/deploy-cloudflare.yml`

Cloudflare 部署使用根路径 `/`（无需 `VITE_BASE`）。

## 项目结构

```
src/
├── main.tsx              入口
├── App.tsx               屏幕路由（菜单 / 游戏 / 设置 / 结局）
├── components/
│   ├── screens/          MainMenu / Game / Ending / Settings
│   ├── panels/           Company / Global / Competitor / News / Allocation
│   ├── cards/            EventCard / ChoiceButton
│   ├── ui/               Button / ProgressBar / ResourceBar / Modal / Tooltip / Slider
│   └── effects/          GlitchOverlay / TextScramble / ScreenShake（界面崩坏 §9）
├── stores/               gameStore / settingsStore / metaStore（Zustand）
├── engine/               纯 TS 游戏逻辑（无 React 依赖）
│   ├── GameEngine.ts        顶层：建局 / 开始回合 / 推进回合
│   ├── TurnResolver.ts      单回合结算编排
│   ├── EconomyCalculator.ts 所有数值公式（§5.2）
│   ├── OpponentAI.ts        对手决策（规则 + 评估，§6.3）
│   ├── EventManager.ts      事件触发与选择
│   ├── EndingResolver.ts    结局判定（§10）
│   ├── GlitchController.ts  界面崩坏状态机（§9）
│   └── quarter.ts           回合 ↔ 季度标签
├── data/                 静态内容（可调参）
│   ├── config.ts            初始状态 + 公式系数 + 阈值（集中调参）
│   ├── opponents.ts         AI 对手定义
│   ├── characters.ts        关键角色
│   ├── endings.ts           结局库
│   └── events/              分类事件库
├── types/                TypeScript 数据模型（§15）
├── utils/                rng（可种子随机）/ persist（存档）/ i18n
└── styles/               globals.css / glitch.css
```

## 架构分层

```
UI (React) → 状态层 (Zustand) → 游戏逻辑 (纯 TS engine) → 数据层 (静态 TS) → 持久层 (localStorage)
```

引擎层是纯函数式的、无 UI 依赖，便于单元测试与数值平衡。

## 不可逆性（设计核心，§2.1 / §13.5）

- 单存档，每回合自动覆盖——没有手动存档 / 读档键。
- 关键决策一旦确认即生效，没有 undo。

## 当前进度

- [x] 阶段 0：工程初始化（Vite + React + TS + Tailwind + Vitest + i18n + 持久化）
- [x] 阶段 1 框架：数据模型、引擎核心循环、对手 AI、完整 8 个结局、完整 UI 骨架、界面崩坏状态机
- [x] 阶段 2 事件库完成：共 40 个事件（公司 12 / 全球 10 / incident 10 / 谈判 5 / 元 3），覆盖文档全量事件索引；欺骗性对齐暴露链（ME03 + IE02 + IE08）、协议谈判链（NE01-NE05）已接入
- [x] 触发引擎增强：支持派生字段阈值（`capabilityAlignmentGap`、`trueAlignmentGap`）与 flag 前缀计数（`flag_count`），IE03/IE04/CE12 已采用精确触发条件
- [x] 情报系统（§6.4）：挖角（揭示能力 ±10%）/ 商业间谍（揭示 AP 分配，有败露风险）/ 政府情报（需治理 60+，精确），含成本、冷却、噪声、败露惩罚；UI 集成在行业仪表盘
- [x] 时序链路：延迟效果队列（`effect.delay` 排期到未来回合结算）+ 跟进事件队列（`followupEventIds` 下一回合出现，NE→ME01 已激活），含旧存档兼容
- [x] 阶段 3 · 结局分享卡片（§10.5）：Canvas 渲染（画布即预览），含结局标题/稀有度/关键指标/seed，一键导出 PNG + 复制文案
- [x] 阶段 3 · 界面崩坏交互化（§9.3）：确定性「崩坏计划」由 (seed, turn, stage) 推导，UI 与引擎各自重算保持一致。阶段 2 错别字（部署→部薯）；阶段 3 选项锁定（ERR_PERMISSION_DENIED）+ AP 失效 + 无功能"?"图标；阶段 4 选项随机消失 + 选择被"篡改"（执行 B 却显示已执行 A）。永远保底每个事件首选项可选，且全程受 `glitchIntensity`（off/low/full）控制
- [x] 数值平衡（§6 balance 对齐）：全局初始状态（geopoliticalTension 45 / publicAttention 30）；五大公式重写（能力 capGrowthRate=3.0 / 对齐 alignGrowthRate=2.5 / 欺骗四段区间 / 治理 govGrowthRate=2.5 / 估值 globalRisk 折算）；Incident 权重随机严重度 minor:major:critical=60:30:10 + 具体惩罚（publicTrust/valuation/regulation）；AP 特殊调整（估值奖励/士气惩罚/大 incident 连续惩罚）；对手参数精确对齐（ApexAI cash 1200 cap 35 / 鸿蒙 cash 2000 cap 30 等）
- [x] 阶段 4 · 回合结算弹窗（TurnReportModal）：每回合结算后自动弹出，展示资源变化（能力/对齐/现金/估值/公众信任 deltas）、全球风险/AGI 进度变化、incident 事故列表（按严重度着色）、欺骗性对齐暗示（"测量噪声"）
- [x] 阶段 4 · Elena Vasquez 状态机（角色档案 §5.5）：`elena_trust`(0-100, 初始 70) + `disappointment_count` 存于 flags；每回合按 AP 对齐投入比例自动调整信任值（<10% 扣 8，>35% 加 5）；事件选择后同步检测新增 elena_disappointed_* / elena_supported_* flags；player_crossed_line 触发立即离职；elena_gone_to_helix 标记离职后 Helix 增益；四阶段（engaged/worried/distant/at_threshold）可查询
- [x] 阶段 4 · 欺骗性对齐视觉提示：对齐栏颜色随 capability-alignment gap 动态偏移（gap<15 teal / 15-25 浅绿 / 25-40 amber / ≥40 red+数字闪烁），设计意图模糊——玩家无法区分正常波动与欺骗信号
- [x] 阶段 4 · UI 壳层中英双语：面板/结算/新闻/情报/设置/引导文案全部接入 i18n（事件与结局正文仍为中文，待后续补全）
- [x] 阶段 4 · 首回合新手引导（BriefingModal）：第 1 回合无历史时弹出，介绍 AP 分配 / 事件回应 / 不可逆性 / Elena 背景
- [ ] 阶段 4 剩余：事件/结局正文双语、音效、性能优化
- [x] 阶段 5 · Web 部署：GitHub Actions CI + GitHub Pages 自动部署；Cloudflare Pages workflow 备选
- [ ] 阶段 5 剩余：Tauri 桌面版

## 数值调参

所有可调常量集中在 [`src/data/config.ts`](src/data/config.ts)：初始状态、经济公式系数、关键阈值、欺骗性对齐参数。

## 无障碍

- 界面崩坏效果可在设置中调为"低强度"或关闭（照顾光敏感人群，§9.4）。
- 高对比度模式。
- 所有弹窗可 ESC 关闭。
