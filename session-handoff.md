# session-handoff.md

## 未完成 / 待处理

### 产品方向与主界面

- [ ] 将应用内展示名称调整为 `Pixel Knowledge Lab / Playground`。
- [ ] 清理 `src/App.tsx` 中的 `FDE Dashboard` starter 文案。
- [ ] 清理 `Pipeline Topology`、`Model Probe` 等 starter 语义。
- [ ] 移除当前固定 pipeline demo 节点数据。
- [ ] 将首页重构为三栏 Playground 工作台。
- [ ] 左侧实现 `Context Input Panel` 区域。
- [ ] 中间实现 `Method Cartridge Rack` 区域。
- [ ] 右侧实现 `Artifact Workspace` 区域。
- [ ] 增加当前 Case 标题展示。
- [ ] 增加全局运行状态展示。
- [ ] 增加未输入、未运行、无结果的空状态。
- [ ] 保证桌面窗口下三栏布局稳定，不做移动端优先。

### 文件与模块结构

- [ ] 新建或整理 `src/types`，集中放置核心业务类型。
- [ ] 新建或整理 `src/lib/cards`，放置 Method Card 定义。
- [ ] 新建或整理 `src/lib/runtime`，放置卡片运行逻辑。
- [ ] 新建或整理 `src/lib/storage`，放置本地保存逻辑。
- [ ] 新建或整理 `src/components`，拆分三栏 UI 组件。
- [ ] 从 `src/App.tsx` 中迁移可复用业务逻辑。

### 核心数据类型

- [ ] 定义 `Case` 类型。
- [ ] 定义 `Source` 类型。
- [ ] 定义 `SourceType`，至少包含 `text`、`markdown`、`txt`、`pdfText`。
- [ ] 定义 `MethodCard` 类型。
- [ ] 定义 `MethodCardContract` 类型。
- [ ] 定义 `Run` 类型。
- [ ] 定义 `RunStatus`，包含 `idle`、`running`、`success`、`error`。
- [ ] 定义 `Artifact` 类型。
- [ ] 定义 `ArtifactType`，至少包含 `knowledgeObject`、`memoMarkdown`、`json`。
- [ ] 定义 `Settings` 类型。
- [ ] 定义 `UniversalKnowledgeObject` 类型。
- [ ] 定义 `KnowledgeNode` 类型。
- [ ] 定义 `KnowledgeEdge` 类型。
- [ ] 定义 `KnowledgeClaim` 类型。
- [ ] 定义 `EvidenceRef` 类型。
- [ ] 定义 `MemoSection` 类型。

### Context Input Panel

- [ ] 实现大段文本输入框。
- [ ] 实现“添加为 Source”操作。
- [ ] 自动生成文本 Source 标题。
- [ ] 支持用户修改 Source 标题。
- [ ] 展示 Source 列表。
- [ ] 展示 Source 类型。
- [ ] 展示 Source 创建时间。
- [ ] 展示 Source 字数或字符数。
- [ ] 支持选中 Source 查看内容摘要。
- [ ] 支持删除 Source。
- [ ] 支持追加上下文为新的 Source。
- [ ] 支持清空当前输入框。
- [ ] 阻止空 Source 添加。
- [ ] 没有 Source 时禁用 Run。

### 文件 Source 处理

- [ ] 支持 TXT 文件选择和读取。
- [ ] 支持 Markdown 文件选择和读取。
- [ ] 为上传文件创建 Source。
- [ ] 在 Source metadata 中记录文件名。
- [ ] 在 Source metadata 中记录文件类型。
- [ ] 在 Source metadata 中记录文件大小。
- [ ] PDF 基础文本提取先保留入口或规划，不强行进入第一轮实现。
- [ ] 文件读取失败时显示错误提示。

### Method Cartridge Rack

- [ ] 展示内置 Method Card 列表。
- [ ] 展示 `Ontology Card` 为可运行卡片。
- [ ] 展示 `Tractatus Card` 为 Coming Soon。
- [ ] 展示 `FDE Card` 为 Coming Soon。
- [ ] 展示 `Product Analysis Card` 为 Coming Soon。
- [ ] 展示 `AI Coding Spec Card` 为 Coming Soon。
- [ ] 点击卡片后展示卡片用途。
- [ ] 点击卡片后展示输入要求。
- [ ] 点击卡片后展示输出形式。
- [ ] 第一版限制一次只运行一张卡片。
- [ ] Coming Soon 卡片不可运行。
- [ ] Run 按钮根据 Source 状态启用或禁用。
- [ ] Run 按钮根据模型配置状态启用或禁用。
- [ ] Run 按钮根据卡片状态启用或禁用。
- [ ] 运行中禁用重复 Run。
- [ ] 显示运行中、成功、失败状态。
- [ ] 显示基础运行耗时。

### Method Card Contract

- [ ] 定义卡片 `id`。
- [ ] 定义卡片 `name`。
- [ ] 定义卡片 `purpose`。
- [ ] 定义卡片 `version`。
- [ ] 定义卡片 `inputContract`。
- [ ] 定义卡片 `processSteps`。
- [ ] 定义卡片 `outputSchema`。
- [ ] 定义卡片 `promptChain`。
- [ ] 定义卡片 `modelPolicy`。
- [ ] 定义卡片 `viewMapping`。
- [ ] 确保 Method Card 定义不散落在 UI 组件中。

### Ontology Card v0.1

- [ ] 创建内置 `ontology_v0_1` 卡片。
- [ ] 写明 Ontology Card 用途。
- [ ] 定义 Ontology Card 输入要求：至少一个文本 Source。
- [ ] 定义处理步骤：总结上下文。
- [ ] 定义处理步骤：识别核心问题。
- [ ] 定义处理步骤：抽取节点。
- [ ] 定义处理步骤：抽取关系。
- [ ] 定义处理步骤：识别假设。
- [ ] 定义处理步骤：提取证据。
- [ ] 定义处理步骤：列出开放问题。
- [ ] 定义处理步骤：生成 Memo。
- [ ] 定义输出 schema 并映射到 `UniversalKnowledgeObject`。
- [ ] 编写 system prompt，要求模型只输出 JSON。
- [ ] 编写 user prompt，注入 Source 内容和 sourceId。
- [ ] 要求模型输出 `summary`。
- [ ] 要求模型输出 `coreQuestion`。
- [ ] 要求模型输出 `nodes`。
- [ ] 要求模型输出 `edges`。
- [ ] 要求模型输出 `claims`。
- [ ] 要求模型输出 `evidence`。
- [ ] 要求模型输出 `openQuestions`。
- [ ] 要求模型输出 `memo.sections`。
- [ ] 要求节点尽量带 `sourceRefs`。
- [ ] 要求节点尽量带 `confidence`。
- [ ] 要求结论标明事实、假设或推论类型。

### Model Settings

- [ ] 将 Base URL 设置迁移到 Playground 设置区。
- [ ] 将 Model 设置迁移到 Playground 设置区。
- [ ] 保留 API Key 密码输入。
- [ ] 增加 Temperature 输入。
- [ ] 校验 Base URL 非空。
- [ ] 校验 Model 非空。
- [ ] 校验 API Key 非空后才允许真实调用。
- [ ] 限制 Temperature 在合理范围。
- [ ] 保存非敏感模型设置到本地。
- [ ] 默认不把 API Key 写入普通持久化配置。
- [ ] provider 返回错误时展示错误摘要。
- [ ] 模型调用继续通过 Tauri command，不让前端直接访问 provider。

### Model Provider Layer

- [ ] 复用 `src/lib/ai/openaiCompatible.ts`。
- [ ] 确认 `createChatCompletion` 支持 `temperature`。
- [ ] 确认是否保留 `maxTokens` 可选支持。
- [ ] 确认 Base URL 自动拼接 `/v1/chat/completions` 的行为。
- [ ] 将模型响应转换为前端可消费结果。
- [ ] 空 choices 时返回明确错误。
- [ ] assistant message 为空时返回明确错误。
- [ ] 将 provider usage 信息记录到 Run metadata。

### Card Runtime

- [ ] 根据当前 Source 集合构造运行输入。
- [ ] 根据选中 Method Card 构造 prompt chain。
- [ ] 创建 Run 记录并标记为 `running`。
- [ ] 调用模型。
- [ ] 接收 assistant message。
- [ ] 清理 Markdown code fence。
- [ ] 解析 JSON。
- [ ] JSON 解析失败时保存 error 到 Run。
- [ ] 解析成功后归一化为 `UniversalKnowledgeObject`。
- [ ] 创建 Artifact。
- [ ] 成功时将 Run 标记为 `success`。
- [ ] 出错时将 Run 标记为 `error`。
- [ ] 记录 `startedAt`。
- [ ] 记录 `finishedAt`。
- [ ] 记录运行耗时。

### JSON 解析与归一化

- [ ] 支持直接 JSON 字符串解析。
- [ ] 支持从 ```json code fence 中提取 JSON。
- [ ] 校验必要字段。
- [ ] 缺失 `nodes` 时补空数组。
- [ ] 缺失 `edges` 时补空数组。
- [ ] 缺失 `claims` 时补空数组。
- [ ] 缺失 `evidence` 时补空数组。
- [ ] 缺失 `openQuestions` 时补空数组。
- [ ] 缺失 `memo.sections` 时补空数组。
- [ ] 为缺失 id 的节点补 id。
- [ ] 为缺失 id 的边补 id。
- [ ] 为缺失 metadata 的结果补 `caseId`、`runId`、`cardId`、`model`、`createdAt`。
- [ ] 无法归一化时显示错误，不静默失败。

### Artifact Workspace

- [ ] 右侧输出区支持 Graph、Memo、JSON 视图切换。
- [ ] Prop/Table 入口保留为 Coming Soon 或空状态。
- [ ] 未运行时显示空状态。
- [ ] 运行中显示 loading 状态。
- [ ] 失败时显示错误状态。
- [ ] 所有视图读取同一个当前 Run 的 Artifact。

### Graph View

- [ ] 使用 React Flow 渲染 `nodes`。
- [ ] 使用 React Flow 渲染 `edges`。
- [ ] 将 `KnowledgeNode` 映射为 React Flow Node。
- [ ] 将 `KnowledgeEdge` 映射为 React Flow Edge。
- [ ] 为节点类型设置基础视觉区分。
- [ ] 边 label 显示关系类型或 label。
- [ ] 初次渲染时执行 fitView。
- [ ] 没有节点时显示空状态。
- [ ] 点击节点时设置 selectedNode。
- [ ] selectedNode 驱动 Node Inspector。
- [ ] 第一版不实现复杂图布局算法。

### Memo View

- [ ] 展示 `summary`。
- [ ] 展示 `coreQuestion`。
- [ ] 展示 `memo.sections`。
- [ ] 展示 `openQuestions`。
- [ ] 展示 `claims` 或 conclusions。
- [ ] Memo 使用文档式布局，不使用聊天气泡。
- [ ] Memo 内容来自当前 Artifact，不单独调用模型。
- [ ] 空 Memo 时显示空状态。

### JSON View

- [ ] 格式化展示当前 `UniversalKnowledgeObject`。
- [ ] 支持复制 JSON。
- [ ] JSON 区域可滚动。
- [ ] 没有 Artifact 时显示空状态。
- [ ] JSON View 不修改数据。

### Node Inspector

- [ ] 未选中节点时显示空状态。
- [ ] 选中节点后展示 label。
- [ ] 展示 node type。
- [ ] 展示 description。
- [ ] 展示 sourceRefs。
- [ ] 展示 confidence。
- [ ] 展示与该节点相关的 edges。
- [ ] 第一版只查看，不做节点编辑。

### 本地保存

- [ ] 选择 localStorage 或 IndexedDB 作为第一版存储方案。
- [ ] 保存 Case 基本信息。
- [ ] 保存 Source 文本内容。
- [ ] 保存 Source metadata。
- [ ] 保存 Run 输入快照。
- [ ] 保存 Run cardId。
- [ ] 保存 Run cardVersion。
- [ ] 保存 Run modelConfig。
- [ ] 保存 Run status。
- [ ] 保存 Run error。
- [ ] 保存 Run startedAt 和 finishedAt。
- [ ] 保存 Artifact 原始 JSON。
- [ ] 保存当前选中 Case 或最近 Run。
- [ ] 应用刷新后恢复 Case。
- [ ] 应用刷新后恢复 Source。
- [ ] 应用刷新后恢复 Run。
- [ ] 应用刷新后恢复 Artifact。
- [ ] 不保存 API Key 到业务数据。

### 导出功能

- [ ] 将 Memo 转换为 Markdown。
- [ ] Markdown 包含标题。
- [ ] Markdown 包含 summary。
- [ ] Markdown 包含 coreQuestion。
- [ ] Markdown 包含 sections。
- [ ] Markdown 包含 openQuestions。
- [ ] 将 Artifact 转换为格式化 JSON。
- [ ] 导出 Markdown 文件。
- [ ] 导出 JSON 文件。
- [ ] 文件名包含 Case 标题或 Run 时间。
- [ ] 没有 Artifact 时禁用导出。
- [ ] 导出失败时显示错误。

### 错误与空状态

- [ ] Source 为空时提示需要输入上下文。
- [ ] 未配置 Base URL 时提示用户补充。
- [ ] 未配置 Model 时提示用户补充。
- [ ] 未输入 API Key 时提示用户补充。
- [ ] 模型请求失败时显示 provider 错误。
- [ ] 模型返回空内容时显示错误。
- [ ] JSON 解析失败时显示错误和原始返回摘要。
- [ ] Graph 无节点时显示空状态。
- [ ] Memo 无内容时显示空状态。
- [ ] 保存失败时显示错误。
- [ ] 导出失败时显示错误。

### 第一版显式不做

- [ ] 不实现登录。
- [ ] 不实现云同步。
- [ ] 不实现团队协作。
- [ ] 不实现卡片市场。
- [ ] 不实现自定义 Method Card Builder。
- [ ] 不实现多模型并行比较。
- [ ] 不实现语音输入。
- [ ] 不实现图片理解。
- [ ] 不实现高级 PDF 解析流水线。
- [ ] 不实现长期向量知识库。
- [ ] 不实现 FDE Card 完整流程。
- [ ] 不实现 Product Analysis Card 完整流程。
- [ ] 不实现 AI Coding Spec Card 完整任务包。

## 已完成

- [x] `docs/prd.md` 已替换为 `Pixel Knowledge Lab / Playground v0.1` 产品需求。
- [x] `docs/prd.md` 已明确第一版目标为 Ontology Card、Graph、Memo、JSON、本地保存、导出。
- [x] `docs/prd.md` 已明确第一版暂不支持范围。
- [x] `docs/architecture.md` 已替换为 Playground 技术架构。
- [x] `docs/architecture.md` 已明确 Input Layer、Source Processing Layer、Method Card Runtime、Model Provider Layer、Artifact Layer、Storage Layer、UI Layer。
- [x] `docs/architecture.md` 已明确 Method Card Contract。
- [x] `docs/architecture.md` 已明确 Universal Knowledge Object。
- [x] `AGENTS.md` 已补充项目上下文和约束。
- [x] `AGENTS.md` 已引用 `session-handoff.md`。
- [x] `AGENTS.md` 已按当前 PRD、架构和 handoff 结构重新替换。
- [x] `AGENTS.md` 已补充工作原则。
- [x] `AGENTS.md` 已补充完成标准。
- [x] `AGENTS.md` 已补充验证标准。
- [x] `AGENTS.md` 已补充 `session-handoff.md` checklist 维护规则。
- [x] 仓库已有 Tauri v2 技术底座。
- [x] 仓库已有 React + TypeScript + Vite 技术底座。
- [x] 仓库已有 Tailwind CSS。
- [x] 仓库已有 React Flow。
- [x] 仓库已有 `src/lib/ai/openaiCompatible.ts`。
- [x] 仓库已有 `src-tauri/src/lib.rs` 中的 OpenAI-compatible Tauri command。
- [x] `session-handoff.md` 已按 checklist 结构重写。

## 已验证

- [x] `session-handoff.md` 当前包含 `未完成 / 待处理`、`已完成`、`已验证`、`未验证`、`下一步最佳动作` 五个核心部分。
- [x] 未完成的产品实现任务当前均保留为 `- [ ]`。
- [x] 已完成部分只勾选文档工作和仓库已有技术底座，没有把未实现的 Playground 产品功能标为完成。
- [x] `AGENTS.md` 已检查不再使用旧项目看板作为当前产品方向。
- [x] `AGENTS.md` 已检查包含工作原则、完成标准、验证标准和 handoff 维护规则。

## 未验证

- [ ] 尚未运行 `npm run build`。
- [ ] 尚未启动开发服务检查三栏 UI。
- [ ] 尚未验证 Context Input Panel。
- [ ] 尚未验证 Method Cartridge Rack。
- [ ] 尚未验证 Ontology Card manifest。
- [ ] 尚未验证 Card Runtime。
- [ ] 尚未验证真实模型调用。
- [ ] 尚未验证 Ontology 输出 schema。
- [ ] 尚未验证 JSON 解析和归一化。
- [ ] 尚未验证 Graph View。
- [ ] 尚未验证 Memo View。
- [ ] 尚未验证 JSON View。
- [ ] 尚未验证 Node Inspector。
- [ ] 尚未验证本地保存和刷新恢复。
- [ ] 尚未验证 Markdown 导出。
- [ ] 尚未验证 JSON 导出。
- [ ] 尚未验证完整 MVP 闭环：输入文本 -> Ontology Card -> 结构化 JSON -> Graph / Memo / JSON -> 保存 -> 导出。

## 下一步最佳动作

1. 先实现 `src/types` 中的核心业务类型，避免后续 UI 和运行时继续使用临时 state。
2. 再重构 `src/App.tsx` 为三栏 Playground，但先只做静态结构和空状态。
3. 接着实现文本 Source 添加、Source 列表和 Run 按钮启用规则。
4. 然后实现 Ontology Card manifest 和 Method Card Contract。
5. 再实现 Card Runtime：prompt 组装、模型调用、JSON 解析、结果归一化。
6. 随后实现 Graph、Memo、JSON、Node Inspector 四个 Artifact 视图。
7. 最后补本地保存、导出，并运行构建与 MVP 闭环验证。
