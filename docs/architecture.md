# architecture.md

## 项目名称

Pixel Knowledge Lab / Playground

## 架构定位

本项目是一个 Mac 本地优先的 AI 方法论运行台。

底座负责输入管理、卡片运行、模型调用、结构化输出、图谱渲染、本地保存和导出。

方法论能力通过 Method Card 扩展。第一版聚焦 Ontology Workbench。

## 技术栈

- 桌面壳：Tauri v2
- 前端：React + TypeScript + Vite
- 样式：Tailwind CSS
- 图谱：React Flow
- AI 调用：Tauri Rust command + OpenAI-compatible `/v1/chat/completions`
- 本地数据：第一版可用浏览器本地存储或 IndexedDB，后续升级 SQLite
- 结构校验：TypeScript 类型，后续引入 Zod 或 JSON Schema

## 架构目标

- 桌面本地优先，API Key 不进入仓库。
- Base OS 与 Method Card 解耦。
- 所有视图尽量来自同一份结构化结果。
- 先完成 MVP 闭环，不引入云端协作。
- AI 返回必须尽量结构化，可解析、可保存、可导出。

## 顶层结构

1. Input Layer：文本、上传资料、补充上下文
2. Source Processing Layer：文本抽取、摘要、来源引用
3. Method Card Runtime：卡片定义、Prompt Chain、输出 schema、运行状态
4. Model Provider Layer：OpenAI-compatible 统一适配
5. Artifact Layer：Graph、Memo、Prop/Table、JSON
6. Storage Layer：Case、Source、Run、Artifact、Settings
7. UI Layer：三栏 Playground 与设置面板

## 页面架构

页面采用三栏布局：

1. 左侧 Context Input Panel，用于输入文本、管理 Source、补充问题。
2. 中间 Method Cartridge Rack，用于展示卡片、启用卡片、运行分析和切换基础 Run History。
3. 右侧 Artifact Workspace，用于展示 Graph、Memo、Prop/Table 和 Inspector。

第一版以单 Case 页面为主，不做多工作区和复杂路由。

## 核心数据对象

- Case：一次具体分析对象，例如某个产品想法或客户情境。
- Source：输入资料，例如文本、补充上下文、追问、PDF 提取文本、Markdown、TXT。
- Method Card：方法论卡片，例如 Ontology、Tractatus、FDE。
- Run：一次执行记录，包含输入快照、卡片、模型、参数、prompt 快照、状态、耗时。
- Artifact：输出成果，例如 Graph、Memo、JSON、Markdown。
- Settings：模型提供商、Base URL、默认模型、本地保存偏好。
- Settings 可包含非敏感的 `maxTokens` 覆盖值；若为空，运行时使用 Method Card 的 `recommendedMaxTokens`。

## Method Card Contract

每张卡片至少包含：

- id
- name
- purpose
- inputContract
- processSteps
- outputSchema
- promptChain
- modelPolicy
- viewMapping
- version

`promptChain` 需要同时包含可展示和可编辑的 system prompt、user prompt template，以及运行时将 template 渲染成实际 user prompt 的能力。

当用户保存本地 prompt override 时，override 只覆盖对应 Method Card 的 prompt 内容，不改变 Base OS、Source、Artifact 或模型设置边界。

Run 需要记录本次实际使用的 prompt 快照，包括 system prompt、user prompt template、渲染后的 user prompt、输出 schema、输入要求、处理步骤和模型策略，避免后续修改卡片 prompt 后无法解释历史 Artifact。

第一版只实现内置 Ontology Card。

其他卡片可以展示为 Coming Soon，但不要提前实现复杂插件系统。

## Universal Knowledge Object

AI 输出应收敛到统一结构：

- summary：输入情境概括
- coreQuestion：核心问题
- nodes：图谱节点
- edges：图谱关系
- claims：事实、假设、结论
- evidence：来源和证据
- openQuestions：待澄清问题
- memo：结构化分析文档
- metadata：caseId、runId、cardId、model、createdAt

Graph View 使用 nodes / edges。

Graph 节点可带可选 `position` 布局元数据。Graph View 拖拽节点结束后，前端将新位置写回当前 Artifact 的 `knowledgeObject.nodes`，并更新 Artifact JSON 内容；该行为只保存布局，不引入第一版范围外的节点编辑器。

Memo View 使用 memo。

Prop/Table View 第一版轻量读取 claims / evidence / openQuestions，用于展示命题、证据和开放问题，不引入额外模型调用或独立 Artifact。

运行时归一化需要兼容模型按 PRD 返回的字段变体：`entities` / `concepts` 可归一为 `nodes`，`relationships` / `relations` / `graph.relationships` / `graph.relations` 可归一为 `edges`，`facts` / `propositions` / `assumptions` / `conclusions` 可归一为 typed `claims`。归一化也应兼容常见 snake_case 输出，例如 `core_question`、`open_questions`、`source_refs`、`source_id`、`related_node_ids` 和 `memo_sections`。如果模型未返回 `memo.sections`，可基于同一个 Knowledge Object 的 summary、coreQuestion、nodes、claims、evidence 和 openQuestions 生成保底结构化 Memo。

## 模型调用架构

前端通过 `src/lib/ai/openaiCompatible.ts` 调用 Tauri command。

前端在调用前需要检测 Tauri IPC 是否存在；普通 `npm run dev` 浏览器页面没有 `window.__TAURI_INTERNALS__.invoke`，不能执行模型调用，必须用 `npm run tauri dev` 进入桌面壳。

Tauri Rust 层负责：

- 校验 Base URL、API Key、Model、Messages。
- 拼接 `/v1/chat/completions`。
- 对 OpenRouter 额外兼容 `https://openrouter.ai`、`https://openrouter.ai/api`、`https://openrouter.ai/api/v1` 和完整 chat completions endpoint。
- OpenRouter 请求附带应用标识 headers：`HTTP-Referer`、`X-OpenRouter-Title`。
- 向 OpenAI-compatible provider 发起请求。
- 将 choices、model、usage 返回给前端。
- 容忍 OpenRouter 这类 provider 的 `message.content: null` 和 choice-level error。
- 将 HTTP 错误、provider error 和 choice error 转成可显示的字符串。

前端不直接调用远程模型接口。

前端运行前校验 `maxTokens` 为正整数或空值。`Run.modelConfig.maxTokens` 记录本次实际请求使用的输出上限：用户填写值优先，否则使用卡片推荐值。

如果模型返回内容但前端 JSON 解析或归一化失败，失败 Run 可保留 `rawOutput`。Artifact Workspace 的 Run Failed 状态只读取该 Run 上的 `error` 和截断 `rawOutput` 预览，用于调试输出截断、非 JSON 或 schema 漂移；它不创建新的 Artifact，也不持久化 API Key。

## 本地保存

第一版需要保存：

- Case 基本信息
- Source 文本内容和元数据
- Run 输入快照、卡片版本、模型参数和 prompt 快照
- Artifact JSON、Memo、Graph 数据
- Settings 中的非敏感配置
- Method Card 本地 prompt override

前端应提供基础 Run History 切换能力。选中历史 Run 后，Artifact Workspace 通过 `outputArtifactId` 读取对应 Artifact；Graph、Memo、JSON 和 Inspector 仍然来自同一个 `UniversalKnowledgeObject`。

Inspector 的来源目录由当前 Source 列表和选中 Run 的 `inputSnapshot.sources` 合成；当两者包含同一 sourceId 时，优先使用 Run snapshot，保证历史 Artifact 在 Source 被删除或重命名后仍可追溯到运行当时的来源标题和元数据。

API Key 不应写入仓库。

是否持久化 API Key 需要单独确认，默认仅保存在会话状态或本机安全存储方案中。

## 文件处理

第一版文件上传只做轻量处理：

- TXT / Markdown：直接读取文本
- PDF：先支持基础文本提取
- PNG / 图片：可作为 P1/P2，不进入第一版核心闭环

草稿文本可以保存为 `text`、`context` 或 `question` Source。`context` 用于补充背景和约束，`question` 用于表达用户追问或澄清点；两者仍作为同一次 Run 的 Sources 输入，不启动额外聊天、多轮状态机或独立模型调用。

所有 Source 应保留 sourceId。

后续节点、命题和结论需要能引用来源。

## 导出

第一版支持：

- Markdown Memo 导出
- JSON Artifact 导出

Markdown 导出读取同一次 Run 的 `knowledgeObject.memo`、summary、coreQuestion、claims 和 openQuestions，并在文首输出 Run Trace：Case、Run、Card、Model、Source IDs、Started、Finished 和 Duration。

JSON Artifact 导出应输出完整 Artifact envelope，至少包含 Artifact id、caseId、runId、sourceIds、type、createdAt、knowledgeObject、memoMarkdown 和 rawJson，以保证离线文件仍可追溯到 Run 与 Source。JSON View 的复制操作可以只复制当前可见的 `UniversalKnowledgeObject`。

后续再考虑 PNG 图谱、PDF、CSV。

## 当前版本范围

第一版架构只需要支撑：

- 单页面 Playground
- 文本输入和轻量 Source 管理
- Ontology Card 运行
- OpenAI-compatible 模型调用
- Graph View、Memo View 和轻量 Prop/Table View
- 本地保存 Run
- Markdown / JSON 导出
- 基础错误状态

## 暂不支持

第一版不做以下架构能力：

- 用户登录
- 云端同步
- 团队协作
- 卡片市场
- 多模型并行评测
- 自定义卡片 Builder
- 复杂文件解析流水线
- 长期向量知识库
- 后端数据库服务
