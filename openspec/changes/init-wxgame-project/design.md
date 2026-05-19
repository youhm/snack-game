## Context

本变更为微信贪吃蛇小游戏建立首版工程基线。首版需要在微信小游戏环境中完成经典贪吃蛇闭环，并提供霓虹科技视觉、双输入方式、本地最高分、音效、震动、倒计时、暂停遮罩和分享入口。

当前设计重点是把核心游戏规则、Canvas 渲染和微信 API 适配拆开，保证核心玩法可测试、可维护，也方便后续接入排行榜、广告复活、皮肤和主题切换。

## Goals / Non-Goals

**Goals:**

- 完成 ready、playing、paused、game_over 的明确状态机。
- 使用固定网格表达蛇、食物、碰撞、移动和计分。
- 支持滑动和屏幕方向按钮两种输入方式。
- 使用 Canvas 2D 渲染霓虹科技风格界面。
- 使用本地存储记录最高分。
- 支持音效、震动、开始倒计时、暂停遮罩和分享入口。
- 提供初始页开始按钮、历史记录入口和最近 10 局详细历史记录。
- 预留排行榜、复活、广告、皮肤和主题切换扩展边界。

**Non-Goals:**

- 首版不接入后端服务、真实支付或复杂账号体系。
- 首版不实现微信排行榜、广告复活、皮肤商店或完整主题切换系统。
- 首版不引入大型游戏引擎或复杂物理系统。

## Decisions

### Decision: Core game model is independent from rendering and WeChat APIs

核心游戏模型只处理网格、方向、蛇、食物、分数、速度和状态转换，不直接调用 Canvas 或 `wx` API。

Rationale: 这样可以先验证纯逻辑，再接入微信小游戏环境；同时避免微信 API 散落在规则代码中。

Alternatives considered:

- 将规则、渲染和微信 API 写在同一个主循环中：实现更快，但后续测试、调试和扩展成本高。
- 使用第三方游戏引擎：能力更完整，但对这个轻量小游戏来说依赖过重。

### Decision: Fixed grid is the source of truth

游戏状态使用固定网格坐标表达，渲染层只把网格坐标映射到 Canvas 像素。

Rationale: 贪吃蛇规则天然是网格模型，固定网格能简化碰撞、食物生成、移动和测试。

Alternatives considered:

- 使用像素坐标作为核心状态：视觉自由度更高，但会让碰撞和食物生成变复杂。

### Decision: Input layer normalizes swipe and button events into direction commands

滑动和方向按钮都转换成统一的方向输入，再交给核心模型处理。核心模型负责拒绝直接反向输入。

Rationale: 双输入方式共享同一套规则，避免不同输入路径行为不一致。

Alternatives considered:

- 在每个 UI 控件内直接修改蛇方向：代码更短，但容易绕过核心规则，产生快速反向误死等问题。

### Decision: Game loop separates render frame from logic tick

渲染可以跟随 Canvas 刷新节奏，核心移动按当前 tick interval 推进。难度递增通过缩短 tick interval 实现，并设置最小间隔作为速度上限。

Rationale: 这能保持动画平滑，同时让游戏速度可控、可配置。

Alternatives considered:

- 每帧都推进蛇移动：不同设备帧率会影响游戏速度。
- 固定永不变化的速度：实现简单，但缺少难度递进。

### Decision: WeChat capabilities are accessed through adapters

本地存储、音效、震动和分享通过适配层提供，例如 storage adapter、feedback adapter、share adapter。storage adapter 同时负责最高分和最近 10 局历史记录。

Rationale: 适配层让核心逻辑不依赖微信 API，也方便在开发或测试环境中替换实现。

Alternatives considered:

- 在业务代码中直接调用 `wx.getStorageSync`、`wx.vibrateShort` 和分享 API：短期方便，但长期耦合高。

### Decision: Extension points are declared but not fully implemented

排行榜、复活、广告、皮肤和主题切换只保留接口边界或配置位置，首版不阻塞这些能力。

Rationale: 这样首版可以聚焦可玩闭环，同时避免以后扩展时推翻核心结构。

Alternatives considered:

- 首版直接完成所有扩展能力：范围过大，容易拖慢核心玩法落地。
- 完全不考虑扩展：短期更快，但后续接入排行榜或主题时容易重构。

## Module Outline

- `core`: 游戏状态、规则、tick、碰撞、食物、计分、难度配置。
- `render`: Canvas 尺寸计算、棋盘绘制、蛇和食物绘制、文字和遮罩绘制。
- `input`: 滑动识别、方向按钮事件、输入归一化。
- `adapters`: 微信本地存储、音效、震动、分享能力封装。
- `ui`: 开始、暂停、重开、分享等交互入口。
- `config`: 网格大小、初始速度、最高速度、分数、主题颜色和触摸阈值。

## State Machine

```text
ready
  | start
  v
playing <---- resume
  | pause       ^
  v             |
paused --------+
  |
  | restart
  v
playing

playing -- collision --> game_over
game_over -- restart --> playing
```

Rules:

- `ready` 只能开始新游戏。
- `playing` 才能推进移动 tick。
- `paused` 停止 tick，但保留当前棋盘。
- `game_over` 停止 tick，并允许重新开始和分享。

## Rendering Approach

Canvas 渲染层根据当前状态绘制：

- 背景和棋盘：深色底，网格弱化，边缘可使用轻量霓虹描边。
- 蛇：头部和身体使用高对比霓虹色，头部可略作突出。
- 食物：使用可识别的发光点或图形。
- UI 信息：当前分、最高分、状态文案和按钮。
- 初始页：在 `ready` 状态展示游戏标题、最高分、开始游戏按钮、历史记录按钮和最近一局摘要。
- 历史面板：展示最近 10 局的分数、是否刷新最高分、游戏时长、吃到食物数量、最快速度和结束时间。
- 暂停入口：`playing` 状态展示明确的暂停按钮；`paused` 状态展示继续入口。
- 遮罩：倒计时、暂停和游戏结束使用半透明遮罩，不遮挡关键信息。

渲染层只读取状态，不直接改写核心模型。

## Input Approach

- 滑动输入记录起点和终点，超过阈值后转换为上下左右方向。
- 屏幕方向按钮直接发出方向命令。
- 输入层可以在一个 tick 内缓存最新有效方向，但核心模型必须拒绝直接反向。
- 开始、查看历史、关闭历史、暂停、继续、重开、分享属于 UI 命令，不与方向命令混用。

## Persistence and Feedback

- 最高分：启动时读取本地存储，游戏结束或分数超过历史最高时写入。
- 历史记录：游戏结束时保存最近 10 局，字段包括分数、是否刷新最高分、游戏时长、吃到食物数量、最快 tick 间隔和结束时间。
- 音效：吃食物、游戏结束、按钮操作可播放短音效。
- 震动：吃食物和失败时触发轻量震动；不支持时静默跳过。
- 分享：首版提供分享入口，具体文案和图片可先使用默认配置。

## Risks / Trade-offs

- [Risk] 微信小游戏脚手架不支持 TypeScript 或构建配置不完整 -> Mitigation: 先用模块化 JavaScript 实现，并保持类型边界和文件结构可迁移。
- [Risk] 小屏幕上按钮遮挡棋盘 -> Mitigation: 设计布局时优先保证棋盘可见，按钮固定在安全触控区域。
- [Risk] tick 和渲染帧混用导致速度不稳定 -> Mitigation: 使用独立逻辑 tick interval，渲染只负责展示。
- [Risk] 快速滑动或连续按钮造成反向误判 -> Mitigation: 在核心模型层统一校验方向合法性。
- [Risk] 扩展能力提前做重导致首版失焦 -> Mitigation: 只定义适配接口和配置边界，不实现非首版业务。

## Migration Plan

这是项目初始化基线，无线上迁移步骤。实现阶段按任务顺序逐步创建项目结构、核心模型、渲染层、输入层和微信适配层。

Rollback strategy: 如果某个后续模块实现失败，可以保留已验证的核心模型，回退对应渲染或适配层改动。

## Open Questions

- 首版是否已经确定具体微信小游戏脚手架和构建工具。
- 首版是否必须使用 TypeScript 编译产物运行，还是可以先以模块化 JavaScript 落地。
- 分享卡片是否需要自定义图片，还是使用默认分享文案即可。
