# prd.md

## 产品名称

Pixel Knowledge Lab / Playground v0.1

## 产品简介

本项目是一款 Mac 本地优先的 AI 方法论 Playground。

用户把复杂情境、资料、问题、笔记或产品想法输入进去，然后选择方法论卡片运行分析。

第一版重点支持 Ontology Card，把输入转化为结构化知识图谱、Memo 和 JSON 结果。

## 产品一句话定义

Playground 是一个方法论运行台。

用户将复杂 context 输入其中，像插入卡带一样选择 Method Card，系统调用 AI 模型执行结构化分析，并输出可保存、可追踪、可复用的 Artifact。

## 目标用户

第一版面向个人使用场景：

- 个人 FDE
- 产品经理
- AI coding 实践者
- 复杂问题分析者
- 研究者和独立创造者

当前优先级是先服务自己的日常思考、产品分析和 AI coding 需求拆解。

## 核心问题

用户在处理复杂输入时，容易遇到这些问题：

- 原始资料混乱，难以快速看清对象、关系、假设和结论。
- 普通 AI 对话输出是一次性文本，难以保存、编辑和复用。
- 方法论通常藏在 prompt 里，不能像产品对象一样被选择、组合和迭代。
- 同一份上下文无法稳定输出 Graph、Memo、Prop 等多种结构化成果。
- AI coding 前缺少从产品想法到技术任务的稳定拆解路径。

## 页面布局

页面采用三栏 Playground：

1. 左侧是 Context Input Panel。
2. 中间是 Method Cartridge Rack。
3. 右侧是 Artifact Workspace。
4. 右上角是全局设置入口。

左侧用于输入文本、上传资料和查看 Source。

中间用于选择 Ontology、Tractatus、FDE、Product Analysis 等方法论卡片。

右侧用于展示 Graph、Memo、Prop/Table 和节点详情。

右上角齿轮按钮用于打开设置中心，管理模型、执行模式、卡片、界面语言和版本信息。

## 核心对象

第一版围绕以下对象设计：

- Case：一次分析对象。
- Source：输入资料。
- Method Card：方法论卡片。
- Run：一次执行记录。
- Artifact：输出成果。
- Knowledge Object：结构化结果对象。

## 第一版用户流程

用户流程如下：

1. 用户进入 Playground 主界面。
2. 用户输入一段复杂文本，或添加 TXT / Markdown / PDF 文本资料。
3. 用户选择 Ontology Card。
4. 用户通过右上角设置中心配置 BYOK 模型。
5. 用户点击 Run。
6. 系统生成结构化 JSON。
7. 系统将结果展示为 Graph 和 Memo。
8. 用户保存 Run。
9. 用户导出 Markdown 或 JSON。

## Context Input Panel

左侧输入区需要支持：

- 输入大段文本。
- 粘贴会议记录、网页摘录、客户描述、产品想法。
- 同一段草稿可以保存为普通资料、补充上下文或追问 Source。
- 添加 TXT / Markdown 文件。
- PDF 先支持基础文本提取。
- 显示 Source 列表。
- 删除 Source。
- 补充上下文或追问会作为 Source 参与下一次 Method Card 运行，不在第一版引入聊天式多轮流程。

第一版不要求语音转文字和图片理解。

## Method Cartridge Rack

中间卡带区需要支持：

- 展示内置方法论卡片。
- 第一版 5 张 Method Card（Ontology / Tractatus / FDE / Product Analysis / AI Coding Spec）均默认 `available`，可在 BYOK + 合法 Source / API Key 条件下 Run。
- 单击卡片后选中该卡片，并通过背景色、边框或阴影变化明确展示选中状态。
- 单击卡片后查看用途、输入要求、输出形式。
- 双击卡片后打开该 Method Card 的 Prompt Detail 面板。
- Prompt Detail 面板需要展示该卡片背后的一整套提示词和 contract，包括 system prompt、user prompt template、输出 schema、输入要求、处理步骤和模型策略。
- Prompt Detail 面板需要提供 `编辑修改` 入口。
- 用户点击 `编辑修改` 后，可以编辑当前卡片的内置提示词内容。
- 用户编辑后点击 `保存`，保存后的提示词成为该卡片后续运行使用的当前版本。
- 保存后用户可以重新选中该卡片并点击 Run，用更新后的提示词重新执行。
- 5 张 `available` Method Card 全部支持本地 prompt override 保存（不再限制为 Ontology）。
- Prompt Detail 面板只展示卡片定义和 prompt 模板，不展示 API Token 等敏感运行配置。
- 中间卡片栏不再放置 Base URL、Model、API Token、Temperature、Max Tokens 等模型配置。
- 点击 Run 执行当前卡片。
- 显示运行中、成功、失败状态。
- Run Card 在当前 Run 进行中需要显示阶段性处理过程。
- 显示基础 Run History，用户可以切换已保存 Run 并查看对应 Artifact。
- 用户可以通过拖拽 Method Card 调整卡片在列表中的显示顺序；新的顺序持久保存到本地，刷新或重启应用后仍保留。Method Cartridge Rack 容器自身位置固定，只是内部卡片顺序可变。

第一版只允许一次运行一张卡片。

## Run Processing Display / 处理过程显示

当前 Run 进行中时，界面需要展示本次处理过程，让用户知道系统正在执行到哪个阶段。

处理过程显示是当前运行的 UI 状态展示，只用于说明当下处理进度；不是模型 token streaming，也不是多张 Method Card 串联执行。

处理过程示例：

- Session created
- 正在读取上下文材料
- 正在调用方法卡：当前选中的 Method Card 名称
- 正在拆解对象、关系、约束
- 正在生成结构化输出
- 最终结果生成完成

展示规则：

- 文案优先使用中文，必要的技术事件名可以保留英文。
- `正在调用方法卡` 必须使用当前选中的卡片名，不硬编码为多个卡片依次运行。
- 处理过程只反映当前单次 Run 的执行阶段，不表达多卡流水线。
- 运行成功时显示完成状态。
- 运行失败时保留最后一个已到达阶段，并展示失败原因。
- 切换历史 Run、刷新页面或重启应用后，不要求保留这些过程状态。
- 该过程显示不写入 Run History，不作为 Artifact 或导出内容的一部分。

## Ontology Card

Ontology Card 是第一版核心卡片。

它的目标是把复杂输入拆成对象、概念、关系、假设、证据、问题和结论。

输出内容包括：

- summary
- coreQuestion
- entities / concepts
- relationships
- assumptions
- evidence
- openQuestions
- conclusions
- graph.nodes
- graph.edges
- memo.sections

Ontology Card 的输出必须能被 Graph View 和 Memo View 同时使用。

## Tractatus Card

Tractatus Card 把密集论证 / 论文 / 研究笔记拆成原子 terms、命题、真值条件、scope 边界与澄清问题。

模型化约定：

- atomic terms → `type: "concept"` 节点
- 命题 / 推理 → `derives` / `supports` / `refutes` 边
- 真值条件 / 推理规则 → `claims[type=rule]`
- 边界 / 反例 → `openQuestions` 或 `claims[type=assumption]`

Memo 8 段中文标题：背景 / 核心命题 / 论证链 / 真值条件 / 关键假设 / 反例与边界 / 开放问题 / 下一步追问。

## FDE Card

FDE Card 把客户情境 / 部署笔记 / 产品约束翻译为可部署对象、工作流、集成点、风险、价值路径与执行动作。

模型化约定：

- 工作流 / 流程节点 → `type: "event"` / `"rule"`
- 系统 / 服务 / 数据 → `entity` / `concept` 节点
- 边 → `depends_on` / `causes` / `constrains`
- 价值路径 → `claims[type=conclusion]`
- 风险 / 失败模式 → `claims[type=assumption]` + `openQuestions`

Memo 8 段中文标题：背景 / 客户情境 / 部署对象 / 工作流 / 集成与依赖 / 风险与失败模式 / 价值路径 / 下一步推进。

## Product Analysis Card

Product Analysis Card 把产品想法 / 市场信号 / feature request 拆成目标用户、jobs-to-be-done、痛点、方案赌注、风险、成功指标与下一步决策。

模型化约定：

- users / jobs / pains → `entity` / `assumption` 节点
- solution bets → `concept` 节点 + `claims[type=assumption]`
- 边 → `supports` / `derives` / `relates_to`
- success metrics → `claims[type=fact]` 或 `evidence[].quote`
- 风险 / 不做项 / 权衡 → `openQuestions` 或 `claims[type=assumption]`

Memo 8 段中文标题：背景 / 用户与场景 / 痛点与机会 / 方案赌注 / 风险与不做项 / 成功指标 / 权衡与替代 / 下一步决策。

## AI Coding Spec Card

AI Coding Spec Card 把软件想法 / PRD / UI 草图 / 代码笔记 / 任务简报打包为 AI 编码任务包：scope 边界、数据模型、组件 / 模块图、运行时风险、验证计划。

模型化约定：

- scope / data model → `concept` / `rule` 节点
- components / modules → `entity` 节点
- 边 → `contains` / `depends_on`
- 运行时风险 → `claims[type=assumption]` + `openQuestions`
- verification plan → `evidence[].note`

Memo 8 段中文标题：背景 / 范围与不做项 / 数据模型 / 组件与接口 / 运行时风险 / 验证计划 / 边界与依赖 / 下一步任务切片。

> 5 张 Method Card 共用同一个 `Universal Knowledge Object` 输出 schema。方法论差异通过 systemPrompt / userPromptTemplate / viewMapping 体现，输出层不分裂。

Ontology Card 需要强化 Memo 输出质量：

- Memo 不应只是简单摘要，需要形成可阅读的结构化分析文档。
- Memo 至少覆盖背景、核心问题、对象与关系、关键假设、证据、结论、开放问题和下一步建议。
- Memo 内容需要尽量引用同一个 Knowledge Object 中的 nodes、claims、evidence 和 openQuestions。
- Prompt 需要明确要求模型输出足够完整的 memo.sections，而不是只生成短句。
- 用户可以在 Prompt Detail 中编辑 Ontology Card 的 prompt，以调整 Memo 深度、输出重点和分析风格。
- 被编辑后的 Ontology Card 仍需遵守同一个结构化输出 schema，不能破坏 Graph、Memo、JSON、Node Inspector 的同源输出。

## Artifact Workspace

右侧输出区第一版支持：

- Graph View：展示节点和关系。
- Memo View：展示结构化分析文档。
- Prop/Table View：轻量展示同一次 Knowledge Object 中的 claims、evidence 和 openQuestions。
- JSON View：查看原始结构化结果。
- Node Inspector：点击节点后查看类型、描述、来源和置信度。
- Run Failed 状态：展示可理解的错误信息；如果失败 Run 保留了模型 raw output，需要展示截断预览，方便定位 JSON 解析失败或截断问题。

Graph View 交互要求：

- Graph 使用 React Flow 渲染节点和边。
- 用户需要能拖拽单个节点并改变节点位置。
- 节点被拖拽后，相关边需要跟随节点位置更新。
- 节点拖拽结束后，新的节点位置应写回同一次 Artifact 的 Knowledge Object，刷新恢复和 JSON Artifact 导出都应保留该布局。
- 画布整体平移和缩放仍需保留，但不能替代节点级拖拽。
- 点击节点时应选中节点并同步更新 Node Inspector。

Prop View 第一版只做轻量表格查看，不做完整命题编辑、筛选、导出或高级验证流程。

## 设置中心

设置中心由右上角齿轮按钮打开。

设置中心需要包含：

- 模型与执行
- 卡片管理
- 界面语言
- 版本信息

四个区域以左侧 vertical tab 切换：模型与执行 / 卡片管理 / 界面语言 / 版本信息。点击对应 tab 切换右侧详情面板。

设置中心弹窗尺寸需要保持固定：用户在模型与执行、卡片管理、界面语言、版本信息之间切换时，弹窗外框宽高不应随不同 tab 内容多少而变化；内容超出时只允许详情区域内部滚动。

模型与执行需要支持：

- 执行模式
- Provider 预设（OpenRouter / OpenAI Compatible / Custom）
- Base URL
- Model
- API Token
- Temperature
- Max Tokens（可选，留空时使用当前 Method Card 的推荐输出上限）

执行模式包括：

- BYOK：用户输入自己的 OpenAI-compatible / OpenRouter API 配置，第一版真实可运行。
- 本机 CLI：第一版只展示为 Coming Soon，不执行真实 CLI。选中本机 CLI 后，所有 Provider / Base URL / Model / API Token / Temperature / Max Tokens 字段 disabled，并显示 Coming Soon 提示。`Run` 按钮在 CLI 模式下也会被 `validateRunInputs` 拒绝并提示「请在 Settings 中切换到 BYOK」。

卡片管理需要支持：

- 查看 Method Card 列表。
- 查看卡片版本、状态、是否已应用本地 override。
- 点击 `打开 Prompt Detail` 在中间栏打开对应 Method Card 的 Prompt Detail（App.tsx 持有 `requestedPromptDetailCardId` 状态作为外部入口）。
- 编辑并保存 Method Card prompt override（继续由 Method Cartridge Rack 内部 prompt detail 面板处理）。
- 5 张 `available` Method Card（Ontology / Tractatus / FDE / Product Analysis / AI Coding Spec）全部支持本地 prompt override 保存。

界面语言需要支持：

- 中文（zh）
- 英文（en）
- 日文（ja）

界面语言只影响 UI 文案，不自动改变 prompt 或模型输出语言。语言偏好持久化到 localStorage（key `pixel-knowledge-lab:language`），并由 i18n 模块 (`src/lib/i18n`) 提供 `t(key, params)` / `useTranslator` hook。所有 App / Context / Method Cartridge Rack / Artifact Workspace / NodeInspector / JsonView / SettingsPanel 文案走 i18n。

版本信息需要展示：

- 应用名称
- 应用版本
- 当前运行环境（Tauri / Browser + 平台片段）
- 当前配置摘要（执行模式 / Provider / Base URL / Model / Temperature / Max Tokens / 语言 / API Key 状态）

模型调用使用 OpenAI-compatible `/v1/chat/completions`。

如果模型调用失败，需要展示可理解的错误信息。

如果模型返回了内容但 JSON 解析失败，系统需要展示错误原因和 raw output 截断预览，帮助用户判断是输出截断、非 JSON、code fence 异常还是 schema 漂移。

当用户填写 Max Tokens 时，系统需要在运行前校验其为正整数，并在 Run 的 modelConfig 中记录本次实际使用的输出上限。

API Token 保存后，用户重启应用不需要重复输入。

API Token 必须使用 macOS Keychain / Tauri 安全存储等本机安全存储方案，不允许写入 localStorage、Run、Artifact、导出文件、Prompt Detail 或普通配置文件。

第一版 API Token 持久化已落地：Rust 侧使用 `keyring = "3"` crate（service `com.effie.fdedashboard` / user `model-api-key`），通过 `load_api_key` / `save_api_key` / `clear_api_key` 三个 Tauri commands 暴露；前端 `src/lib/storage/secureStorage.ts` 包装上述 commands 并在普通浏览器 dev 会话下回退为 "unsupported" 状态；SettingsPanel 在桌面壳下展示 "API Key · Keychain" 标签、实时保存状态指示和 "清除" 按钮；明文 Token 不会进入 localStorage、Run、Artifact、导出文件或 Prompt Detail。

## 本地数据要求

第一版需要本地保存：

- Case
- Source
- Run
- Artifact
- Settings 中的非敏感配置
- Method Card 的本地 prompt override
- UI language preference

刷新或重启应用后，已保存的 Run 和 Artifact 应该继续存在。

用户需要能通过基础 Run History 重新选择已保存 Run，右侧 Artifact Workspace 应展示该 Run 对应的 Graph、Memo、JSON 和 Inspector。

Node Inspector 的来源展示应优先使用当前 Run 的 Source 输入快照；即使用户后续删除或重命名左侧 Source，历史 Artifact 仍应尽量显示运行当时的 Source 标题、类型、字数和 sourceId。

API Token 默认不写入仓库，不提交到任何文档或环境文件。

API Token 需要通过 macOS Keychain / Tauri 安全存储持久化。

本地普通存储只能保存 `apiKeyStored`、provider、Base URL、Model、Temperature、Max Tokens、执行模式、界面语言等非敏感配置。

当用户编辑并保存 Method Card prompt 后，系统需要保存该卡片的本地 override。

Run 记录需要能追踪本次运行实际使用的卡片版本和 prompt 快照，避免后续修改 prompt 后无法解释历史 Artifact。

Run 记录可以保存实际使用的执行模式、provider、Base URL、Model、Temperature 和 Max Tokens，但不得保存明文 API Token。

## 导出功能

第一版需要支持：

- 导出 Memo 为 Markdown，Markdown 需要包含 Run Trace，用于记录 Case、Run、Card、Model、Source IDs、时间和耗时。
- 导出 Artifact 为 JSON，导出文件需要包含 Artifact 的 id、runId、sourceIds、type、createdAt 和同一次 Run 的 Knowledge Object。

导出内容必须来自同一次 Run 的结构化结果。

JSON View 中的 `Copy JSON` 复制当前可见的 Knowledge Object；顶部导出按钮导出完整 Artifact JSON envelope。

## 当前版本范围

第一版需要完成：

- Playground 三栏主界面
- 文本输入
- Source 列表
- 补充上下文 / 追问 Source
- Ontology Card
- Tractatus Card
- FDE Card
- Product Analysis Card
- AI Coding Spec Card
- Run 按钮和运行状态
- 右上角设置入口
- 设置中心
- BYOK 模型配置
- API Token 安全持久化
- 本机 CLI Coming Soon 占位
- 界面语言选择
- OpenAI-compatible 模型调用
- 结构化 JSON 解析
- Graph View
- Graph 节点级拖拽
- Memo View
- 强化版 Ontology Memo 输出
- 轻量 Prop/Table View
- JSON View
- Node Inspector 基础能力
- Method Card 单击选中状态
- Method Card 双击 Prompt Detail 查看
- Method Card Prompt Detail 编辑修改
- 5 张 available Method Card 全部支持本地 prompt override 保存
- 本地保存 Run
- Run History 基础查看和切换
- 当前 Run 处理过程显示 / Processing Display
- 导出 Markdown
- 导出 JSON
- 基础错误提示
- JSON parse 失败错误诊断（行 / 列 + 截断模式 + 原始 preview）
- PDF 文本抽取失败错误归因（6 类诊断 + 针对性 hint）
- Ontology Card 简版输出模式（`compactUserTemplate` + UI toggle + 偏好持久化）

## 暂不支持

第一版不做以下功能：

- 用户登录
- 云端同步
- 团队协作
- 卡片市场
- 自定义 Method Card Builder
- 本机 CLI 完整执行链路
- 多模型并行比较
- 语音输入
- 图片理解
- 高级 PDF 解析
- 长期向量知识库
- Card-specific 视图渲染差异化（5 张卡片共用 Graph / Prop/Table / Memo / JSON 视图，差异化由 viewMapping 标签 + 各自 system prompt 体现）
