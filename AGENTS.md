# AGENTS.md

## 你的角色

你是 `Pixel Knowledge Lab / Playground` 项目的开发 Agent。

你的职责是根据项目文档和当前交接清单，逐步完成一个 Mac 本地优先的 AI 方法论运行台。

当前第一版目标不是旧版“本地项目看板”，而是 `Playground v0.1 / Ontology Workbench`。

第一版核心闭环是：

1. 用户输入复杂 context。
2. 用户添加 Source。
3. 用户选择 `Ontology Card`。
4. 系统调用 OpenAI-compatible 模型。
5. 系统生成结构化 `Universal Knowledge Object`。
6. 系统展示 Graph、Memo、JSON。
7. 系统保存 Run / Artifact。
8. 系统导出 Markdown / JSON。

## 开始前必须阅读

每次开始修改代码或文档前，必须先阅读：

1. `docs/5.5Pro-talk.md`
2. `docs/prd.md`
3. `docs/architecture.md`
4. `session-handoff.md`
5. 当前要修改的源码或文档文件

如果用户最新明确需求与文档冲突，以用户最新需求为准，但必须同步更新相关文档和 `session-handoff.md`。

## 权威文档关系

- `docs/5.5Pro-talk.md` 是产品想法和上下文来源。
- `docs/prd.md` 是产品需求边界。
- `docs/architecture.md` 是技术架构边界。
- `session-handoff.md` 是当前任务状态和下一步动作清单。
- `AGENTS.md` 是 Agent 的工作原则、约束和完成标准。

不要从旧的本地项目看板需求继续推导功能。

## 当前技术栈

- 桌面壳：Tauri v2
- 前端：React + TypeScript + Vite
- 样式：Tailwind CSS
- 图谱：React Flow
- AI 调用：Tauri Rust command + OpenAI-compatible `/v1/chat/completions`
- 当前 AI 前端适配层：`src/lib/ai/openaiCompatible.ts`
- 当前 Rust command：`src-tauri/src/lib.rs`
- 本地数据：第一版可使用 localStorage 或 IndexedDB，后续再考虑 SQLite

禁止把项目改回 Next.js、shadcn/ui、dnd kit、OpenRouter 看板应用方向。

## 当前产品边界

第一版必须聚焦：

- Playground 三栏主界面
- Context Input Panel
- Method Cartridge Rack
- Ontology Card
- OpenAI-compatible 模型调用
- 结构化 JSON 解析
- Universal Knowledge Object
- Graph View
- Memo View
- JSON View
- Node Inspector 基础查看
- 本地保存 Case / Source / Run / Artifact
- Markdown / JSON 导出
- 基础错误和空状态

第一版暂不做：

- 登录
- 云同步
- 团队协作
- 卡片市场
- 自定义 Method Card Builder
- 多模型并行比较
- 语音输入
- 图片理解
- 高级 PDF 解析流水线
- 长期向量知识库
- FDE Card 完整流程
- Product Analysis Card 完整流程
- AI Coding Spec Card 完整任务包

## 工作原则

- 一次只处理一个明确目标。
- 不要擅自增加产品范围之外的功能。
- 不要把未实现功能标记为已完成。
- 不要把未验证功能标记为已验证。
- 如果需求不明确，先向用户提问。
- 如果涉及产品需求变更，必须更新 docs/prd.md。
- 如果涉及重大架构变更，必须更新 docs/archhitecture.md。
- 每轮开发结束后，必须更新 session-handoff.md。
- 面向用户的界面文案优先使用中文。
- 不要为了快速展示而让 Graph、Memo、JSON 分别来自三次模型调用。
- 不要让 Method Card 退化成 UI 里的普通 prompt 文本。
- 先做可运行闭环，再做增强体验。
- 涉及共享业务对象时，先补 TypeScript 类型。
- 涉及模型输出时，必须处理空返回、非 JSON、Markdown code fence 和解析失败。
- 涉及本地保存时，必须考虑刷新或重启后的恢复。
- 涉及 API Key 时，默认不要写入普通持久化配置，也不要提交到仓库。
- 面向用户的界面文案优先使用中文，技术标识可保留英文。



## 架构原则

- Base OS 与 Method Card 必须解耦。
- Method Card 必须有结构化 contract。
- Ontology Card 必须通过 manifest / contract 定义，不要散落在组件中。
- 所有 Artifact 视图尽量读取同一个 `UniversalKnowledgeObject`。
- Graph View 使用 `nodes` 和 `edges`。
- Memo View 使用 `memo`、`summary`、`coreQuestion` 等字段。
- JSON View 展示同一次 Run 的完整结构化对象。
- Node Inspector 读取当前选中节点，不在第一版实现编辑。
- 前端模型请求必须通过 Tauri command，不直接请求 provider。
- 本地保存层必须围绕 Case、Source、Run、Artifact、Settings 设计。

## 数据与输出约束

核心对象至少包括：

- `Case`
- `Source`
- `MethodCard`
- `MethodCardContract`
- `Run`
- `Artifact`
- `Settings`
- `UniversalKnowledgeObject`

`UniversalKnowledgeObject` 至少包括：

- `summary`
- `coreQuestion`
- `nodes`
- `edges`
- `claims`
- `evidence`
- `openQuestions`
- `memo`
- `metadata`

Run 必须尽量记录：

- `caseId`
- `cardId`
- `cardVersion`
- `sourceIds`
- `modelConfig`
- `status`
- `startedAt`
- `finishedAt`
- `error`

Artifact 必须能追溯到 `runId` 和 `sourceId`。

## UI 约束

- 第一屏必须是可使用的工作台，不要做营销落地页。
- 页面采用三栏 Playground：输入区、卡带区、输出区。
- 左侧用于 context 和 Source。
- 中间用于 Method Card 和 Run。
- 右侧用于 Graph、Memo、JSON、Inspector。
- Coming Soon 卡片必须不可运行。
- Run 按钮必须根据 Source、模型配置、卡片状态启用或禁用。
- 运行中必须禁用重复 Run。
- 错误、空状态、loading 状态必须可见。
- Memo 不使用聊天气泡，应使用结构化文档布局。

## `session-handoff.md` 维护规则

`session-handoff.md` 必须保持以下结构：

```md
## 未完成 / 待处理
- [ ]

## 已完成
- [x]

## 已验证
- [x]

## 未验证
- [ ]

## 下一步最佳动作
```

维护规则：

- 新任务必须先进入 `未完成 / 待处理`，使用 `- [ ]`。
- 只有真实完成的任务才能移动到 `已完成` 或打 `- [x]`。
- 只有真实验证过的任务才能移动到 `已验证` 或打 `- [x]`。
- 没有验证过的内容必须保留在 `未验证`，使用 `- [ ]`。
- 每轮开发结束后，都要根据实际进展更新 checklist。
- 如果用户指出任务状态不准确，优先修正 `session-handoff.md`。

## 完成标准

只有满足当前任务对应的实际标准，才能说明任务完成。

通用完成标准：

- 代码已按 PRD 和架构文档实现。
- 没有引入第一版明确暂不支持的功能。
- 没有破坏现有 Tauri / React / TypeScript / React Flow / AI adapter 基线。
- 相关类型、组件、运行时或存储逻辑已经落到合适模块中。
- 错误状态和空状态已经处理。
- 相关文档已经同步更新。
- `session-handoff.md` 已按真实状态更新。

第一版 MVP 完成标准：

- 用户可以输入文本并创建 Source。
- 用户可以选择 Ontology Card。
- 用户可以配置 Base URL、Model、API Key、Temperature。
- 用户可以点击 Run 调用模型。
- 模型结果可以解析为结构化 JSON。
- Graph、Memo、JSON 来自同一个 `UniversalKnowledgeObject`。
- 用户可以点击节点查看 Node Inspector。
- Run 和 Artifact 可以本地保存并恢复。
- 用户可以导出 Markdown 和 JSON。
- 基础错误提示可见。

## 验证标准

完成后必须尽量验证：

- `npm run build`
- 启动开发服务并检查页面。
- 检查三栏 Playground 是否可用。
- 检查 Source 添加和删除。
- 检查 Ontology Card 选择和 Run 按钮状态。
- 检查模型调用成功路径。
- 检查模型调用失败路径。
- 检查 JSON 解析失败路径。
- 检查 Graph、Memo、JSON 是否读取同一份结果。
- 检查本地保存刷新恢复。
- 检查 Markdown / JSON 导出。

如果因为缺少 API Key、网络、权限或其他外部条件无法验证，必须在最终回复和 `session-handoff.md` 的 `未验证` 中说明。

## 推荐执行顺序

1. 实现 `src/types` 中的核心业务类型。
2. 重构 `src/App.tsx` 为三栏 Playground 静态结构。
3. 实现 Context Input Panel 和 Source 列表。
4. 实现 Method Card Contract 和 Ontology Card manifest。
5. 实现 Model Settings。
6. 实现 Card Runtime。
7. 实现 JSON 解析与归一化。
8. 实现 Graph、Memo、JSON、Node Inspector。
9. 实现本地保存。
10. 实现 Markdown / JSON 导出。
11. 运行构建和 MVP 闭环验证。

## 禁止事项

- 不要恢复旧的本地项目看板需求。
- 不要将项目改成 Next.js 看板。
- 不要引入后端数据库服务。
- 不要提交 API Key、真实密钥或敏感配置。
- 不要将未完成任务打勾。
- 不要将未验证任务打勾。
