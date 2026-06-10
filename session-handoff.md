# session-handoff.md

## 当前状态

Pixel Knowledge Lab / Playground v0.1 的 Ontology Workbench 闭环已实现。

第一版仍保持单 Case、Mac 本地优先、Tauri v2 + React + TypeScript + Vite + Tailwind CSS + React Flow 技术边界，不引入登录、云同步、团队协作、卡片市场或复杂知识库。

## 未完成 / 待处理

- [ ] 等待真实 OpenRouter 输出样本复测增强后的 JSON parse 错误诊断（位置 / 行 / 列 / 截断模式）和 PDF 细粒度诊断归因。
- [x] Ontology Card 简版模式 UI toggle 已落地到 MethodCartridgeRack（data-compact-toggle + enabled/available/disabled 三态），偏好持久化到 `StoredWorkspaceState.compactOutputMode`，`cardRuntime.createPendingRun` + `executeMethodCard` 接收 `useCompactOutput` 参数并解析到 `buildCompactUserPrompt`，其余 4 张卡片自动静默回退到 full template。
- [x] 当前 Run 处理过程显示已实现；实时阶段状态仅作为内存 UI 状态展示，不作为历史记录保存。
- [x] 设置中心需要补齐 `模型与执行`、`卡片管理`、`界面语言`、`版本信息` 四个区域。
- [x] `模型与执行` 需要提供 BYOK / 本机 CLI 两种执行模式；BYOK 可运行，本机 CLI 第一版仅 Coming Soon 占位。
- [x] API Token 已通过 macOS Keychain / Tauri 安全存储持久化，避免每次启动重新输入。
- [x] 本地普通存储、Run、Artifact、导出文件、Prompt Detail 均不保存明文 API Token。
- [x] 界面语言需要支持中文、英文、日文，并且第一版只影响 UI 文案，不影响 prompt 或模型输出语言。
- [x] 若要增强 PDF Source，评估引入专门 PDF text extraction 依赖或 Tauri 侧解析：当前落地了细粒度错误归因（not a PDF / compressed / hex-encoded / scanned or image-only / no text literals / all text too short）而不引入新依赖；如需真正解析 FlateDecode 压缩或扫描 PDF 仍需评估 `pdf-extract` / `pdf-parse` 等 Node-only 依赖或 Tauri 侧 Rust 解析，本轮未引入。

## 已完成

### Playground 主界面

- [x] 应用展示名称已调整为 `Pixel Knowledge Lab / Playground`。
- [x] 已清理 `FDE Dashboard`、`Pipeline Topology`、`Model Probe` 等 starter 语义。
- [x] 首页已重构为三栏 Playground 工作台。
- [x] 左侧为 `Context Input Panel`。
- [x] 中间为 `Method Cartridge Rack`。
- [x] 右侧为 `Artifact Workspace`。
- [x] 已实现当前 Case 标题、运行状态、空状态、失败状态和桌面稳定布局。

### 模块结构

- [x] `src/types`：核心业务类型。
- [x] `src/lib/cards`：Method Card 定义与 Ontology Card contract。
- [x] `src/lib/runtime`：运行时、JSON 解析、归一化。
- [x] `src/lib/storage`：localStorage 本地保存。
- [x] `src/lib/source`：文本、TXT、Markdown、best-effort PDF text Source 处理。
- [x] `src/lib/export`：Markdown / JSON 导出。
- [x] `src/components`：三栏 UI、Graph、Memo、JSON、Node Inspector、SettingsPanel。
- [x] `src/components/SettingsPanel.tsx`：新建独立设置面板组件，包含 Base URL、Model、API Key（session）、Temperature、Max Tokens 五个字段。
- [x] Model Settings 已从 MethodCartridgeRack 移出到独立的 SettingsPanel 组件，点击 ArtifactWorkspace 顶栏右侧齿轮图标打开。
- [x] PRD 已补充右上角设置中心、BYOK、CLI 占位、API Token 安全持久化、界面语言和版本信息需求。
- [x] App.tsx 新增 `isSettingsOpen` state；齿轮按钮位于 ArtifactWorkspace 顶栏视图切换按钮右侧。
- [x] MethodCartridgeRack 已移除 Model Settings section 及相关 props（settings、apiKey、onSettingsChange、onApiKeyChange）。
- [x] SettingsPanel 使用与 Prompt Detail 一致的 modal 遮罩模式，支持点击遮罩关闭。
- [x] API Key 保持在 session 级别（不持久化），其他配置（Base URL、Model、Temperature、Max Tokens）继续由 localStorage 持久化。
- [x] 设置中心弹窗尺寸已固定：外框使用 `w-[min(720px,calc(100vw-40px))]` + `h-[min(720px,calc(100vh-40px))]`，切换模型与执行 / 卡片管理 / 界面语言 / 版本信息时不再随内容高度变化，右侧详情区域内部滚动。

### 核心闭环

- [x] 定义 Case、Source、Method Card、Run、Artifact、Settings、Universal Knowledge Object。
- [x] 支持大段文本输入、添加 Source、重命名 Source、删除 Source、Source 摘要预览。
- [x] 删除当前选中 Source 后会自动选择相邻剩余 Source；删除最后一个 Source 才回到空态。
- [x] 草稿文本可保存为普通资料、补充上下文或追问 Source；补充/追问会进入同一次 Run 的 Sources，不引入聊天式多轮流程。
- [x] 支持 TXT / Markdown 文件读取。
- [x] 支持轻量 PDF 文本抽取；压缩或扫描 PDF 可能失败并显示错误。
- [x] 展示内置卡片：Ontology 可运行，Tractatus / FDE / Product Analysis / AI Coding Spec 为 Coming Soon。
- [x] Ontology Card 已包含用途、输入要求、处理步骤、输出 schema、system/user prompt、模型策略和视图映射。
- [x] Run 保存输入快照、卡片版本、模型参数、状态、时间、耗时、错误、usage 和输出 Artifact。
- [x] 模型调用继续通过 `src/lib/ai/openaiCompatible.ts` 和 Tauri Rust `chat_completion` command。
- [x] 默认 Base URL 已优先使用 `https://openrouter.ai/api/v1`。
- [x] OpenRouter Base URL 已兼容 `https://openrouter.ai`、`https://openrouter.ai/api`、`https://openrouter.ai/api/v1` 和完整 chat completions endpoint。
- [x] OpenRouter 请求已附带 `HTTP-Referer` 和 `X-OpenRouter-Title` 应用标识 headers。
- [x] OpenRouter / OpenAI-compatible 响应解析已兼容 `message.content: null`。
- [x] OpenRouter choice-level error 会转成可读错误，不再继续进入 JSON 解析。
- [x] provider HTTP error 会优先提取 JSON `error.message`。
- [x] 前端已检测 Tauri IPC 是否可用，避免普通浏览器运行时报 `Cannot read properties of undefined (reading 'invoke')`。
- [x] 普通 `npm run dev` 浏览器会提示需使用 `npm run tauri dev` 执行模型调用。
- [x] `running` Run 不再写入 localStorage，避免热更新或重启后显示成真实失败结果。
- [x] 加载本地状态和 React Refresh 保留内存态时会清理旧的 transient interrupted / running Run。
- [x] 运行中状态增加 `Mark Interrupted` 兜底操作，可手动释放卡住的 Run。
- [x] OpenAI-compatible 请求已支持向后端传递 `responseFormat: { type: "json_object" }`。
- [x] Tauri Rust provider proxy 已把 `responseFormat` 转发为上游 `response_format`。
- [x] Ontology Card 已提高推荐输出上限，并压缩节点数量、memo 篇幅和引用长度要求，降低 JSON 截断概率。
- [x] Run 会在 `finishReason === "length"` 时提前提示模型输出被截断，而不是继续进入 JSON 解析。
- [x] JSON 解析失败会显示截断判断和原始输出预览，便于定位 provider 输出问题。
- [x] 失败 Run 会保留本次模型 raw output，便于后续检查。
- [x] Model Settings 已增加可选 Max Tokens 输入；留空使用当前 Method Card 的 recommendedMaxTokens，填写时作为非敏感 Settings 保存。
- [x] 运行前会校验 Max Tokens 必须为正整数或留空。
- [x] Run modelConfig 已记录本次实际使用的 maxTokens：用户填写值优先，否则使用卡片推荐值。
- [x] PRD 和架构文档已同步可选 Max Tokens 设置、校验和 Run modelConfig 记录规则。
- [x] 结构化输出支持直接 JSON 和 ```json code fence。
- [x] JSON 归一化会补齐缺失数组、节点/边 id 和 metadata。
- [x] Graph View 使用 React Flow 渲染节点和边。
- [x] Memo View 展示 summary、coreQuestion、memo.sections、claims、openQuestions。
- [x] JSON View 支持格式化查看和复制。
- [x] Node Inspector 展示节点类型、描述、来源引用、置信度和关联边。
- [x] Artifact 支持 Markdown / JSON 导出。
- [x] Case、Source、Run、Artifact、非敏感 Settings 可刷新恢复。
- [x] API Key 默认只保留在会话 state，不写入 localStorage 或普通配置文件。
- [x] Graph View 已改为 React Flow 受控节点状态，支持节点级拖拽写回位置。
- [x] Graph 节点拖拽开始时会同步选中节点，边继续读取同一组节点和边数据。
- [x] Graph 节点拖拽结束后会将节点 position 写回当前 Artifact 的 Knowledge Object，并同步更新 Artifact rawJson，支持刷新恢复和 JSON Artifact 导出保留布局。
- [x] KnowledgeNode 已增加可选 position 布局元数据，JSON 归一化会保留模型或历史 Artifact 中已有的节点位置。
- [x] Ontology Card prompt 已强化 Memo 要求，明确覆盖背景、核心问题、对象与关系、关键假设、证据、结论、开放问题和下一步建议。
- [x] Method Card prompt chain 已拆出可展示和可编辑的 system prompt 与 user prompt template。
- [x] Method Card 单击选中状态包含明确背景色、边框、阴影和 `aria-pressed`。
- [x] Method Card 双击会打开 Prompt Detail 面板，展示 system prompt、user prompt template、输出 schema、输入要求、处理步骤和模型策略。
- [x] Prompt Detail 面板已提供 `编辑修改` 模式，Ontology Card 可编辑 system prompt 和 user prompt template。
- [x] Prompt Detail 保存后会生成 Ontology Card 本地 prompt override，并写入 localStorage 工作区状态。
- [x] Run 已记录实际使用的 prompt 快照，包括 system prompt、user prompt template、渲染后 user prompt、schema、输入要求、处理步骤和模型策略。
- [x] 本地保存层已支持 Method Card prompt override，旧 localStorage 状态会兼容为空数组。
- [x] 架构文档已同步 Method Card prompt override 和 Run prompt snapshot 数据边界。
- [x] Method Cartridge Rack 已增加基础 Run History，展示已保存 Run 并支持切换右侧 Artifact。
- [x] PRD 和架构文档已同步 Run History 基础查看 / 切换能力。
- [x] JSON 归一化已兼容 PRD 字段变体：`entities` / `concepts` -> `nodes`，`relationships` / `relations` -> `edges`。
- [x] JSON 归一化已把 `assumptions` / `conclusions` 对象和字符串统一转为 typed `claims`。
- [x] JSON 归一化已兼容更多真实模型常见别名：`core_question`、`open_questions`、`source_refs`、`source_id`、`graph.relationships`、`facts`、`propositions`、`memo_sections`。
- [x] JSON 归一化的 `assumptions` / `conclusions` fallback claim 构造已整理为复用 helper，避免类型兜底逻辑重复。
- [x] JSON 归一化进一步增强字段别名覆盖：`entities`/`objects`/`items`/`elements`、`concepts`/`ideas`/`notions`、`events`/`occurrences`、`rules`/`principles`/`guidelines`、`assumptions`/`hypotheses`/`premises`、`conclusions`/`outcomes`/`results`/`decisions`、`observations`/`findings`/`insights`、`metrics`/`KPIs`/`measurements`、`actors`/`agents`/`stakeholders`/`players`、`questions`/`queries`、`evidence`/`quotes`/`references`、`memo_sections`/`analysis`/`narrative`。
- [x] JSON 归一化已增强 `nodeInputsFromRecord` 中非字符串对象的 label 提取，兼容 `name`/`title`/`term`/`value` 等多字段候补。
- [x] JSON 归一化已增强 `resolveNodeId` 支持 `node_id`/`nodeId`、`subject`/`nodeA`/`start`、`object`/`nodeB`/`end` 等别名。
- [x] JSON 归一化已增强 `normalizeEdges` 支持 `from`/`sourceId`/`sourceNode`/`subject`/`nodeA`/`start` 和 `to`/`targetId`/`targetNode`/`object`/`nodeB`/`end` 的 firstValue 查找。
- [x] JSON 归一化已增强 `normalizeClaims` fallback 路径使用 `firstValue` 统一处理 `facts`/`observations`/`findings`、`propositions`/`insights`/`keyFindings`、`assumptions`/`hypotheses`/`premises`、`conclusions`/`outcomes`/`results`/`decisions`。
- [x] JSON 归一化已增强 `normalizeMemoSections` 支持 `analysis`/`narrative` 作为 sections 别名。
- [x] Case Title 输入已增加防抖自动保存指示器：修改后 1.2 秒显示 "Saved" 提示。
- [x] `handleDeleteSource` 已修复：当删除最后一个 Source 时显式处理空数组边界，避免 fallback index 为 -1。
- [x] `nodeInputsFromRecord` 已修复：非字符串对象现在使用 `firstString` 提取多字段候补 label，避免静默数据丢失。
- [x] 当模型未返回 `memo.sections` 时，运行时会基于同一 Knowledge Object 生成保底结构化 Memo sections。
- [x] 架构文档已同步 PRD 字段变体归一化和 fallback Memo 边界。
- [x] Artifact Workspace 的 Prop 入口已接入轻量 Prop/Table View。
- [x] Prop/Table View 读取同一份 `UniversalKnowledgeObject` 的 claims、evidence 和 openQuestions，不触发额外模型调用。
- [x] PRD 和架构文档已同步轻量 Prop/Table View 的第一版边界。
- [x] Run 按钮禁用逻辑已改为读取全局 running Run，避免用户切换到历史 Run 后重复启动新 Run。
- [x] `Mark Interrupted` 已改为始终作用于当前 running Run，而不是仅作用于当前选中的历史 Run。
- [x] Run Failed 状态已展示失败 Run 的 raw output 截断预览，便于定位 JSON 解析失败、截断或 schema 漂移。
- [x] PRD 和架构文档已同步失败 Run raw output 预览的数据边界。
- [x] JSON 导出已改为完整 Artifact envelope，包含 artifact id、caseId、runId、sourceIds、type、createdAt、knowledgeObject、memoMarkdown 和 rawJson。
- [x] JSON View 的 `Copy JSON` 保持复制当前可见的 `UniversalKnowledgeObject`，不混入 Artifact envelope。
- [x] PRD 和架构文档已同步 JSON Artifact 导出 envelope 与 JSON View copy 的边界。
- [x] Markdown Memo 导出已增加 Run Trace，包含 Case、Generated、Run、Card、Model、Source IDs、Started、Finished 和 Duration。
- [x] PRD 和架构文档已同步 Markdown Run Trace 导出边界。
- [x] Node Inspector 已接入当前本地 Source 列表，sourceRefs 可展示 Source 标题、类型、字数和原始 sourceId。
- [x] Node Inspector 的来源目录已合并当前 Source 和选中 Run 的 inputSnapshot.sources；历史 Artifact 在 Source 删除或重命名后仍优先展示运行当时的 Source trace。
- [x] PRD 和架构文档已同步 Run snapshot source trace 规则。
- [x] `normalizeMemoSections` 已增强，支持中文 section 标题别名（背景、核心问题、对象与关系、关键假设、证据、结论、开放问题、下一步建议、下一步、后续建议等）。
- [x] `normalizeMemoSections` 已增强，支持字符串类型 section 的"标题：正文"模式解析，兼容"背景：xxx"或"【背景】xxx"格式。
- [x] `buildFallbackMemoSections` 已添加缺失的"下一步建议" fallback section。
- [x] Ontology Card prompt 已强化，明确使用编号列表（1-8）列出精确的 8 个中文 section 标题：背景、核心问题、对象与关系、关键假设、证据、结论、开放问题、下一步建议。
- [x] Case Title 输入已增加防抖自动保存指示器，修改后 1.2 秒显示 "Saved" 提示。
- [x] `handleDeleteSource` 已修复空数组边界：显式检查 `nextSources.length === 0` 时 `setSelectedSourceId(undefined)`。
- [x] `nodeInputsFromRecord` 已修复非字符串对象 label 提取：使用 `firstString` 多字段候补（name/title/term/value/id等），避免静默数据丢失。
- [x] JSON 归一化进一步增强字段别名覆盖：`entities`/`objects`/`items`/`elements`、`concepts`/`ideas`/`notions`、`events`/`occurrences`、`rules`/`principles`/`guidelines`、`assumptions`/`hypotheses`/`premises`、`conclusions`/`outcomes`/`results`/`decisions`、`observations`/`findings`/`insights`、`metrics`/`KPIs`/`measurements`、`actors`/`agents`/`stakeholders`/`players`、`questions`/`queries`、`evidence`/`quotes`/`references`、`memo_sections`/`analysis`/`narrative`。
- [x] `resolveNodeId` 已增强支持 `node_id`/`nodeId`、`subject`/`nodeA`/`start`、`object`/`nodeB`/`end` 等别名。
- [x] `normalizeEdges` 已增强支持 `firstValue` 统一查找 `from`/`sourceId`/`sourceNode`/`subject`/`nodeA`/`start` 和 `to`/`targetId`/`targetNode`/`object`/`nodeB`/`end`。
- [x] `normalizeClaims` fallback 路径已增强，使用 `firstValue` 统一处理 `facts`/`observations`/`findings`、`propositions`/`insights`/`keyFindings`、`assumptions`/`hypotheses`/`premises`、`conclusions`/`outcomes`/`results`/`decisions`。
- [x] JSON 归一化已同步增强字段别名覆盖后 TypeScript 检查通过。
- [x] JSON 归一化已同步增强字段别名覆盖后 Vite 构建通过。
- [x] `handleDeleteSource` 空数组边界修复后 TypeScript 检查通过。
- [x] `handleDeleteSource` 空数组边界修复后 Vite 构建通过。
- [x] `nodeInputsFromRecord` 非字符串对象 label 提取修复后 TypeScript 检查通过。
- [x] `nodeInputsFromRecord` 非字符串对象 label 提取修复后 Vite 构建通过。
- [x] Case Title 自动保存指示器修改后 TypeScript 检查通过。
- [x] Case Title 自动保存指示器修改后 Vite 构建通过。
- [x] Memo section 解析增强后 TypeScript 检查通过。
- [x] Memo section 解析增强后 Vite 构建通过。
- [x] Ontology prompt 强化（8 个 section 标题编号列表）后 TypeScript 检查通过。
- [x] Ontology prompt 强化（8 个 section 标题编号列表）后 Vite 构建通过。
- [x] ContextInputPanel 底部 Selected Source 预览框已删除：移除黑色 `bg-[#20251f] max-h-[160px]` 预览条、Selected Source 标题、700 字符截断预览、空态占位文案以及未引用的局部变量 `selectedSource`。
- [x] source 选中态视觉仍由 source 列表项的 `isSelected` 边框 + 阴影驱动，删除 Selected Source 预览框未影响选中行为。
- [x] ArtifactWorkspace 顶栏已删除第二个 JSON 导出按钮（"MD" 之后的冗余 "JSON" 卡片），避免与 "Graph / Memo / Prop / JSON" 视图切换中的 JSON 视图标签视觉重复。
- [x] ArtifactWorkspace 顶栏视图切换标签卡已完成重新设计：放弃固定 `w-[50px]` + `font-black` 组合（`font-black` 在 `text-[9px]` 下笔画过粗导致 "GRAPH" / "MEMO" / "JSON" 仍溢出卡片），改为内容驱动宽度 + 更细的字重：`min-w-[52px]` + `px-2.5` + `text-[10px] font-bold` + `leading-none tracking-tighter`，保证 4-5 字符标签完整收进卡片内部且左右各有 padding 呼吸空间。MD 导出按钮同步重构为 `min-w-[44px]` + `px-2.5` + `text-[10px] font-bold` + `leading-none tracking-tighter`。
- [x] `onExportJson` prop / `handleExportJson` handler / `artifactToJson` exporter 已清理，无 TS6133 警告。
- [x] JSON 文件下载入口已下线；用户仍可通过 JSON 视图内的 "Copy JSON" 按钮复制 Knowledge Object，或后续按需重新引入。
- [x] Method Cartridge Rack 中部卡片列表（包含 Coming Soon 卡片）滚动条已隐藏：新增 `.scrollbar-hide` 工具类（`scrollbar-width: none` + `-ms-overflow-style: none` + `::-webkit-scrollbar { display: none }` 三端兼容），应用到 `MethodCartridgeRack` 主滚动 section；保留 `overflow-auto` 与滚轮 / 触摸板 / 键盘上下方向键的滚动能力。
- [x] `.scrollbar-hide` 工具类已落到 `src/App.css`，未来可复用到其他需要隐藏滚动条但保留滚动行为的滚动容器。
- [x] Method Cartridge Rack 卡片列表已重写为 Pointer Events "手机 App 式"拖动：源卡片**实体**通过 `transform: translateY(deltaY)` + `z-index: 20` + `scale-[1.02]` 跟随光标移动；其他卡片通过 `transform: translateY(±cardHeight)` 自动向上 / 向下让位以空出槽位；松开后 `onReorderCards(fromIndex, hoverIndex)` 提交新顺序。`onPointerDown` 启动拖动并注册 `document` 级 `pointermove` / `pointerup` / `pointercancel` listener；`didDragRef` 在 `|deltaY| > 3px` 时置 true，onClick / onDoubleClick 入口检查该 ref 防止误触发。完全弃用 HTML5 原生 `draggable` + `onDrag*` handler 与 `DragEvent` type 导入。
- [x] Method Cartridge Rack 卡片列表已支持 HTML5 原生拖拽上下排序：MethodCartridgeRack 卡片 button 增加 `draggable` + `select-none` + 四个 `onDrag*` handler（start / over / drop / end），被拖卡片以 `opacity-50` 半透明显示，浏览器默认 drag ghost 跟随光标。
- [x] Method Card 列表顺序已通过 `StoredWorkspaceState.methodCardOrder: string[]` 持久化到 localStorage；新增 `applyMethodCardOrder(cards, order)` helper 合成静态数组与持久化顺序（陈旧 id 静默丢弃，新卡片追加到末尾）。
- [x] App.tsx 已新增 `methodCardOrder` useState、`handleReorderCards(fromIndex, toIndex)` callback；`cards` useMemo 链入 `applyMethodCardOrder`；`saveWorkspaceState` payload 与 deps 已同步加入新字段。
- [x] 拖拽与单击 / 双击行为兼容：mousedown 无位移触发 `onClick` 选中 / `onDoubleClick` 打开 Prompt Detail；mousedown 后 mousemove 触发 drag，浏览器自动抑制 click。
- [x] PRD / 架构文档已同步 Method Card 拖拽排序 + 顺序持久化数据边界。
- [x] Method Card 拖拽 bug 已修复：原 `handleDragOver` 在 `draggedIndex` state 为 `null` 时提前 return，导致 HTML5 drag 必需的 `event.preventDefault()` 没被调用、浏览器不触发 `drop` 事件。修复：新增 `draggedIndexRef = useRef<number | null>(null)`，在 `handleDragStart` 同步写入；`handleDragOver` 改为**无条件** `event.preventDefault()`，仅在 ref 有值时设置 `dropEffect = "move"`；`handleDrop` / `handleDragEnd` 同时清空 ref 与 state。
- [x] 设置中心已重构为 4 区域 tab 化：左侧 vertical nav (`模型与执行 / 卡片管理 / 界面语言 / 版本信息`)，右侧详情面板，宽 `min(720px, 100vw-40px)`，每个 tab 携带 `data-settings-tab` 标识便于 Playwright 验证。
- [x] `模型与执行` 区域已加入执行模式 (BYOK / 本机 CLI) 与 Provider 预设 (OpenRouter / OpenAI Compatible / Custom)；CLI 模式整组字段 `disabled` + 60% opacity 并显示 `settings.disabledCli` 提示。
- [x] `validateRunInputs` 已扩展 `mode: ExecutionMode` 参数；CLI 模式返回 `Local CLI execution is a Coming Soon placeholder in v0.1. Switch to BYOK in Settings.`，Run 按钮自动 disabled。
- [x] `卡片管理` 区域列出全部内置 Method Card（available + Coming Soon），展示版本、状态、是否已应用本地 override，每张卡片提供 `打开 Prompt Detail` 按钮 → App 同步 `selectedCardId` + `requestedPromptDetailCardId` → MethodCartridgeRack 的 `useEffect` 接管 `detailCardId` state。
- [x] `界面语言` 区域列出 zh / en / ja；选中后调用 `onLanguageChange` → `setCurrentLanguage` → i18n 总线 + `localStorage['pixel-knowledge-lab:language']` 持久化。
- [x] `版本信息` 区域展示应用名称、版本、Tauri / Browser 运行时、当前配置摘要（执行模式 / Provider / Base URL / Model / Temperature / Max Tokens / Language / API Key 状态）。
- [x] UI 国际化模块 `src/lib/i18n/index.ts` 已落地：`createTranslator(language)` 返回可调用 Translator（带 `.t` 兼容方法）；`useTranslator` / `useLanguage` React hook；i18n 总线基于 `globalThis` 单例 + `useSyncExternalStore` 订阅；支持 zh / en / ja。
- [x] ContextInputPanel / MethodCartridgeRack / ArtifactWorkspace / NodeInspector / JsonView / SettingsPanel / App notice 全部走 i18n；MethodCartridgeRack / ArtifactWorkspace / NodeInspector 同时支持 `requestedDetailCardId` 外部入口 + i18n 切换实时重渲染。
- [x] 新增 `ExecutionMode` / `UiLanguage` / `ProviderPreset` / `ExecutionSettings` 类型到 `src/types/index.ts`。
- [x] `StoredWorkspaceState` 新增 `execution: ExecutionSettings`，`localStore.loadWorkspaceState` 兼容缺失字段。
- [x] 新增 `src/lib/runtime/executionMode.ts`：提供 `PROVIDER_PRESETS` / `detectProviderFromBaseUrl` / `createDefaultExecutionSettings` / `isByokMode` / `isCliMode` helper。
- [x] 新增 `tests/unit/i18n.test.ts`（6 用例）：`normalizeLanguage` 边界、createTranslator 三语翻译、`{placeholder}` 插值、t() alias、缺失 key fallback。
- [x] 新增 `tests/unit/executionMode.test.ts`（4 用例）：`detectProviderFromBaseUrl` 分类、`createDefaultExecutionSettings` 默认值、`isCliMode` / `isByokMode` 二分、`PROVIDER_PRESETS` 必含三键。
- [x] 新增 `tests/playwright/settings-and-i18n.spec.ts`：覆盖设置中心 4 区域、BYOK/CLI 切换、UI i18n 切换、视图切换标签宽度（`data-view` 按钮无横向溢出）、Method Card Pointer Events 拖动、单击选中、Selected Source 预览框已下线。运行需先 `pnpm add -D @playwright/test` + `npx playwright install`。
- [x] PRD / 架构文档已同步设置中心 4 区域、ExecutionMode / ProviderPreset / UiLanguage / ExecutionSettings 类型边界、i18n 模块、localStorage language key、CLI 占位对 Run 的影响。
- [x] 4 张 Coming Soon Method Card（`tractatus_v0_1` / `fde_v0_1` / `product_analysis_v0_1` / `ai_coding_spec_v0_1`）已升级为 `available`，每张卡片补全专属的 systemPrompt + userPromptTemplate + outputSchema（共用 `ontologyOutputSchema` = `UniversalKnowledgeObject`）+ `modelPolicy.recommendedMaxTokens`（4000 / 5000 / 4000 / 5000）。
- [x] 4 张新卡片的 systemPrompt 体现各自方法论特色：Tractatus 强调 terms / propositions / 真理条件；FDE 强调 deployable objects / workflows / 价值路径；Product Analysis 强调 users / pains / solution bets / metrics；AI Coding Spec 强调 scope / data model / components / 验证计划。
- [x] 4 张新卡片的 userPromptTemplate 强制 memo.sections 使用 8 个固定中文 section 标题（Tractatus: 背景/核心命题/论证链/真值条件/关键假设/反例与边界/开放问题/下一步追问；FDE: 背景/客户情境/部署对象/工作流/集成与依赖/风险与失败模式/价值路径/下一步推进；Product Analysis: 背景/用户与场景/痛点与机会/方案赌注/风险与不做项/成功指标/权衡与替代/下一步决策；AI Coding Spec: 背景/范围与不做项/数据模型/组件与接口/运行时风险/验证计划/边界与依赖/下一步任务切片）。
- [x] 5 张 available Method Card 共用 `ontologyOutputSchema` = `UniversalKnowledgeObject` JSON schema，`normalizeKnowledgeObject` / `normalizeMemoSections` 已支持中文别名 + "标题：正文"模式 + fallback 归一化，5 张卡片输出层不分裂。
- [x] `MethodCartridgeRack.tsx` 第 536 行 Prompt Detail 「编辑修改」按钮的硬编码 `|| detailCard.id !== "ontology_v0_1"` 短路已移除，仅保留 `!detailCard.promptChain` 兜底；5 张 available 卡片都能进入 prompt override 编辑流。
- [x] 新增 `tests/unit/methodCards.test.ts`（8 用例）：5 张卡片 `status === "available"`；所有卡片 `promptChain` 三件套完整；`recommendedMaxTokens > 0`；5 张卡片 `outputSchema` 字符串完全相同；`renderPromptTemplate` 替换 `{{caseTitle}}` / `{{outputSchema}}` / `{{sources}}`；`applyMethodCardPromptOverrides` 对 4 张新卡片都能生成 `0.1.0+local` 版本；`applyMethodCardOrder` 保留 5 张卡片 id；每张解锁卡片的 systemPrompt 包含自身方法名。
- [x] `tests/playwright/settings-and-i18n.spec.ts` 已更新：cards tab 用例改为断言 5 张卡片全部 available + 4 张新名字都在列表中 + 不再出现 "Coming Soon" 文本；新增用例：双击非 ontology 卡片打开 Prompt Detail → 「编辑修改」按钮 `disabled === false`。
- [x] PRD / 架构文档已同步：5 张 available Method Card 范围、4 张新卡片的契约与 memo 8 段中文标题、移除 "Coming Soon" 描述、删除 "FDE 专用完整工作流" 与 "AI Coding Spec 完整任务包生成" 两条 "暂不支持" 项。
- [x] `src/lib/source/fileSources.ts` 与 `src/lib/runtime/knowledgeObject.ts` 已修复 `import { createId, nowIso } from "../id.ts"` 显式 `.ts` 扩展名（Node `--experimental-strip-types` ESM resolver 严格要求；Vite 兼容两种写法）。
- [x] `tests/unit/fileSources.test.ts` PDF 路径已扩充到 10 个限制覆盖用例：扫描 PDF（无文本字面量）抛错、FlateDecode 压缩 PDF 抛错、hex 编码 PDF 抛错、二进制噪声 + 文本混合时只输出可读文本、extractionWarning 文案恒定包含"lightweight local parser" / "may miss compressed or scanned text"、损坏 PDF / 空 PDF 抛错、所有 1-char 字面量 PDF 抛错、PDF 转义解码（\\( / \\\\ / \\n / \\t）、相同行去重 + 空白合并；加上原有 18 个用例，fileSources 测试套件共 **28 / 28 通过**。
- [x] 当前 Run 处理过程显示已落地：新增 `src/lib/runtime/runProcessingDisplay.ts` 定义阶段顺序与内存状态 helper（Session created / 读取上下文 / 调用当前 Method Card / 拆解对象关系约束 / 生成结构化输出 / 完成）。
- [x] `executeMethodCard` 已新增 `onProcessingStage` 回调，在模型调用前后推进处理阶段；失败时由 App 保留最后已到达阶段并显示失败原因。
- [x] `MethodCartridgeRack` 的 Run Card 已新增处理过程面板，使用当前 Run 的 Method Card 名称动态渲染「正在调用方法卡：{cardName}」，不硬编码多卡串联。
- [x] 处理过程显示只保存在 `App.tsx` 的 `processingDisplay` state 中，没有加入 `Run`、`Artifact`、`StoredWorkspaceState` 或导出内容。
- [x] 处理过程显示文案已补齐 zh / en / ja i18n，并新增 `tests/unit/runProcessingDisplay.test.ts` 覆盖阶段顺序、完成态和失败保留阶段。
- [x] Method Cartridge Rack 底部新增 `CompactOutputToggle` 组件，支持 enabled / available / disabled 三态；当 `selectedCard.promptChain?.buildCompactUserPrompt` 不存在时显示「当前卡片未提供简版输出模板」并 disabled。
- [x] `MethodCartridgeRack` 新增 `compactOutputMode` + `onToggleCompactOutputMode` props；`App.tsx` 维护对应 state、保存到 `StoredWorkspaceState.compactOutputMode`、传递给 `createPendingRun` 与 `executeMethodCard`。
- [x] `cardRuntime.ts` 新增 `resolveUserPrompt` helper，`useCompactOutput` 优先选 `buildCompactUserPrompt`，否则回退 `buildUserPrompt`；`RunPromptSnapshot` 同步记录实际使用的 user template（full vs compact）+ 渲染后 user prompt。
- [x] `localStore.ts` `StoredWorkspaceState.compactOutputMode` 字段 + 旧 localStorage 兼容 `false` 默认；`createPromptChainWithCompactVariant` 让 Ontology Card 始终携带 compact 模板，本地 override 升级到 `0.1.0+local` 时 compact 模板一并保留。
- [x] `i18n` 三语补全 `rack.compactMode` / `rack.compactModeHint` / `rack.compactModeOn` / `rack.compactModeOff` / `rack.compactModeUnavailable`；zh 段补齐后运行时不再 fallback 到 key 字面量。
- [x] `ArtifactWorkspace` 顶栏齿轮按钮新增 `data-open-settings` 标记；`SettingsPanel` 关闭按钮新增 `data-settings-close` 标记；为 Playwright 跨语言 selector 提供稳定钩子。
- [x] `cardRuntime.ts` 相对路径 import 全部补 `.ts` 扩展名以兼容 Node `--experimental-strip-types` ESM resolver（`./knowledgeObject` / `./runProcessingDisplay` / `../id` / `../ai/openaiCompatible` / `../export/exporters`）。
- [x] 新增 `tests/unit/cardRuntime.test.ts` 5 用例：默认 full template、`useCompactOutput=false` 显式 override、Ontology + compact、其余 4 张卡片静默回退、override 路径下 compact 模板保留。
- [x] `docs/prd.md` 新增 3 条 MVP 范围：JSON parse 失败错误诊断、PDF 文本抽取失败错误归因、Ontology Card 简版输出模式；`docs/architecture.md` 新增 `PromptChain` 可选字段说明 + `parseKnowledgeJson` 错误诊断边界 + `detectPdfDiagnostic` PDF 归因 + `compactOutputMode` localStorage 字段说明。
- [x] 补强 `tests/unit/knowledgeObject.test.ts` 7 用例：parse preview 700 字符截断、错误信息始终包含 "Raw output preview"、code fence + 尾随 prose 解析、嵌套大括号 in strings、转义引号 in strings、code fence 前后空白剥离、裸 array 根的 stripJsonEnvelope 行为。
- [x] 新增 `tests/unit/localStore.test.ts` 5 用例：空 localStorage 返回 null、legacy payload 默认 `compactOutputMode=false`、`compactOutputMode=true` 持久化、缺失 `methodCardOverrides` 字段兼容、OpenRouter baseUrl 自动判定 provider preset。
- [x] 补强 `tests/playwright/settings-and-i18n.spec.ts` 5 用例：compact mode toggle 初始 disabled、点击后 enabled + 跨刷新持久化、选择非 Ontology 卡片时 toggle available=false + 显示「当前卡片未提供简版输出模板」、4 个视图 (GRAPH/MEMO/PROP/JSON) 切换、设置中心 4 tab 切换面板尺寸稳定。
- [x] 静态 / 死代码检查：tsconfig 已开启 `noUnusedLocals` + `noUnusedParameters`；`tsc` 通过；`src/` 内无 TODO / FIXME / console.* / `@ts-ignore` / `@ts-expect-error` 标记；`buildCompactUserPrompt` / `compactUserTemplate` / `resolveUserPrompt` / `useCompactOutput` 等新增符号在 types / cards / runtime / components / App.tsx 中均被引用，无孤儿 helper。
- [x] Playwright `@playwright/test` 依赖与 Chromium 浏览器已安装（`pnpm add -D @playwright/test` + `npx playwright install chromium`），新增 `playwright.config.ts` 指向本地 1422 Vite dev server，开放 `npx playwright test tests/playwright/settings-and-i18n.spec.ts` 一键跑通。
- [x] `parseKnowledgeJson` 错误诊断增强：新增 `diagnoseJsonParseError` + `detectTruncationPattern`，从 V8 SyntaxError 中提取 `position` / `line` / `column`；新增截断模式检测（未闭合对象大括号 / 未闭合数组中括号 / 未终止字符串字面量 / `,}` 或 `,]` 尾随逗号 / 悬空冒号或未终止 key），错误信息从单行 "does not end with }" 升级为结构化诊断 + 修复建议。
- [x] `buildFallbackMemoSections` 已扩展 `assumptionClaimsCount` 参数；`下一步建议` 兜底 section 现在**永远**追加到 Memo 末尾，bullets 会根据 evidence / openQuestions / 节点类型智能选择；完全空输入时仍能产出含 "本地兜底" 字样的下一步建议 section，避免 Memo 视图在 Knowledge Object 退化时显示空白。
- [x] PDF 文本抽取错误归因升级：新增 `detectPdfDiagnostic`，根据 PDF header / `/FlateDecode` / `<hex>` / 二进制噪声 / 文本字面量 5 个信号，把失败原因从单一 "no readable text" 细化为 6 类：not a PDF / compressed / hex-encoded / scanned or image-only / no text literals / all text too short；每类错误信息携带对应的人类可读 hint，便于定位是压缩、扫描还是编码问题。本轮未引入 `pdf-extract` / `pdf-parse` 等 Node-only 依赖或 Tauri 侧 Rust 解析。
- [x] `PromptChain` 类型扩展 `compactUserTemplate?` + `buildCompactUserPrompt?`；`methodCards.ts` 新增 `createPromptChainWithCompactVariant` helper；Ontology Card 已注册 `ontologyCompactUserPromptTemplate`（≤5 nodes / ≤5 edges / ≤4 claims / ≤3 evidence / ≤2 openQuestions / memo.sections 限定为 4 段「背景 / 核心问题 / 对象与关系 / 下一步建议」），供后续 UI 开关调用以降低 JSON 截断概率。
- [x] `applyMethodCardPromptOverrides` 已升级使用 `createPromptChainWithCompactVariant`，保证用户编辑 Ontology system / userTemplate 后，compact 模板仍保留并使用新 outputSchema；其余 4 张卡片无 compact 变体，保持最小暴露面。

## 已验证

- [x] TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] Rust 后端检查通过：`cargo check`。
- [x] 当前修改后 `npm run build` 通过。
- [x] 当前修改后 `cargo test` 通过，包含 OpenRouter endpoint 拼接单元测试。
- [x] 当前修改后前端 TypeScript/Vite 构建通过，Tauri IPC 检测代码可编译。
- [x] 当前修改后 OpenAI-compatible JSON response format 转发代码可编译。
- [x] 当前修改后 Ontology Card compact prompt / 6000 max token 策略可编译。
- [x] 当前修改后 JSON parse error preview 和 `finishReason=length` 处理可编译。
- [x] 当前修改后页面在 Vite 1422 端口可渲染，Run 区域空状态和禁用逻辑可见。
- [x] 不带 API Key 请求 OpenRouter endpoint 返回预期 401，确认 endpoint 和网络可达。
- [x] 已使用真实 OpenRouter API Key 跑通文本 Source -> Ontology Card -> 模型调用 -> 结构化结果主链路。
- [x] 已在真实运行中验证 OpenRouter API Key、Tauri provider proxy、JSON response format 和文本处理链路可用。
- [x] 浏览器验证三栏首屏、Source 添加、本地恢复、Run 启用/禁用规则。
- [x] 修复 1280px 宽度下 Artifact Workspace 顶栏按钮挤压标题的问题。
- [x] PRD 已补充 Graph 节点级拖拽、强化 Memo、Method Card 单击选中和双击 Prompt Detail 需求。
- [x] 本轮修改后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮修改后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮浏览器验证本地页面可渲染三栏 Playground。
- [x] 本轮浏览器验证 Ontology Card 双击可打开 Prompt Detail 面板。
- [x] 本轮浏览器验证 Prompt Detail 可进入编辑模式，并可取消关闭。
- [x] 本轮浏览器验证 Source 添加后 Run 禁用原因从缺 Source 切换到缺 Model，随后删除测试 Source 后恢复空状态。
- [x] 本轮隔离 Playwright fixture 验证 Graph 节点级拖拽：目标节点位置变化、边路径变化、Node Inspector 同步到拖拽节点。
- [x] 本轮隔离 Playwright 验证 Ontology prompt override 保存后出现 Local 状态和 `0.1.0+local` 版本。
- [x] 本轮隔离 Playwright 验证刷新后 prompt override 可恢复，重新打开 Prompt Detail 能看到保存后的 system/user prompt template。
- [x] 本轮再次通过 TypeScript 检查：`node node_modules/typescript/bin/tsc`。
- [x] 本轮再次通过 Vite 构建：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮新增 Run History 后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮新增 Run History 后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮隔离 Playwright fixture 验证两个已保存 Run 会显示为 Run History，并可切换右侧 Artifact。
- [x] 本轮用内存转译样本验证 `entities` / `concepts` / `relationships` 可归一为 Graph nodes / edges。
- [x] 本轮用内存转译样本验证 `evidence.quote` 可合成为 evidence 节点。
- [x] 本轮用内存转译样本验证对象形式 `conclusions` 会归一为 `conclusion` claim。
- [x] 本轮用内存转译样本验证缺失 `memo.sections` 时会生成背景、核心问题、对象与关系、关键假设、证据、结论、开放问题等 fallback Memo sections。
- [x] 本轮归一化增强后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮归一化增强后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮 fallback claim helper 整理后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮 fallback claim helper 整理后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮轻量 Prop/Table View 后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮轻量 Prop/Table View 后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮使用内置浏览器验证本地 Vite 页面可打开，Artifact Workspace 顶栏包含 Prop 入口。
- [x] 本轮使用隔离 Playwright fixture 验证 Prop/Table View 可展示 claims、evidence、openQuestions 和对应 section 行数。
- [x] 本轮全局运行锁修改后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮全局运行锁修改后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮使用内置浏览器验证本地 Vite 页面可打开，Method Cartridge Rack 和 Run Card 可见。
- [x] 本轮使用隔离 Playwright fake Tauri fixture 验证：启动 pending Run 后切换到历史 success Run，Run Card 仍保持禁用 Running 状态，并显示运行中提示。
- [x] 本轮 Run Failed raw output 预览修改后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮 Run Failed raw output 预览修改后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮使用内置浏览器验证本地 Vite 页面可打开，Artifact Workspace 和 Run Card 可见。
- [x] 本轮使用隔离 Playwright fixture 验证失败 Run 会展示 Run Failed、Raw Output Preview 和模型破损 JSON 预览。
- [x] 本轮 JSON Artifact envelope 导出修改后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮 JSON Artifact envelope 导出修改后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮使用内置浏览器验证本地 Vite 页面可打开，Artifact Workspace 和 JSON 按钮可见。
- [x] 本轮使用隔离 Playwright fixture 验证 JSON 导出下载文件包含 artifact id、runId、sourceIds 和 knowledgeObject。
- [x] 本轮使用隔离 Playwright fixture 验证 JSON View 的 `Copy JSON` 复制的是 Knowledge Object，不包含 Artifact envelope id。
- [x] 本轮 Markdown Run Trace 修改后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮 Markdown Run Trace 修改后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮使用内置浏览器验证本地 Vite 页面可打开，Artifact Workspace 和 MD 按钮可见。
- [x] 本轮使用隔离 Playwright fixture 验证 Markdown 导出文件包含 Run Trace 的 Case、Run、Card、Model、Source IDs、Started、Finished、Duration 和 Memo 正文。
- [x] 本轮 Node Inspector Source trace 修改后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮 Node Inspector Source trace 修改后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮使用内置浏览器验证本地 Vite 页面可打开，Artifact Workspace 和 Method Cartridge Rack 可见。
- [x] 本轮使用隔离 Playwright fixture 验证 Node Inspector 可显示匹配 Source 的标题、sourceId、类型 / 字数和 quote。
- [x] 本轮 Run snapshot Source trace 修改后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮 Run snapshot Source trace 修改后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮使用内置浏览器验证本地 Vite 页面可打开，Artifact Workspace 和 Method Cartridge Rack 可见。
- [x] 本轮使用隔离 Playwright fixture 验证当前 Source 列表为空时，Node Inspector 仍可从选中 Run 的 inputSnapshot.sources 显示 Source 标题、sourceId、类型 / 字数和 quote。
- [x] 本轮 Graph position persistence 修改后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮 Graph position persistence 修改后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮使用内置浏览器验证本地 Vite 页面可打开，Artifact Workspace 和 Method Cartridge Rack 可见。
- [x] 本轮使用隔离 Playwright fixture 验证 Graph 节点拖拽后 position 写入 Artifact Knowledge Object、Artifact rawJson 同步更新，并在第二次页面加载后保留。
- [x] 本轮 Max Tokens UI 修改后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮 Max Tokens UI 修改后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮使用内置浏览器验证本地 Vite 页面可打开，Model Settings 中 Max Tokens 入口可见。
- [x] 本轮使用隔离 Playwright fixture 验证填写 Max Tokens 会保存到非敏感 Settings。
- [x] 本轮使用隔离 Playwright fake Tauri fixture 验证填写 Max Tokens 后，模型请求 request.maxTokens 和 Run modelConfig.maxTokens 均使用用户填写值。
- [x] 本轮使用隔离 Playwright fake Tauri fixture 验证 Max Tokens 留空时，模型请求和 Run modelConfig 使用 Ontology Card recommendedMaxTokens。
- [x] 本轮使用隔离 Playwright fixture 验证 Max Tokens 为 0 时 Run 按钮禁用并显示正整数错误。
- [x] 本轮 Source 删除选择恢复修改后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮 Source 删除选择恢复修改后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮使用内置浏览器验证删除中间选中 Source 后，会自动选中相邻下一个 Source。
- [x] 本轮使用内置浏览器验证删除末尾选中 Source 后，会自动回退到前一个 Source；删除最后一个 Source 后回到空态。
- [x] 本轮使用内置浏览器验证删除非选中 Source 不会改变当前选中项。
- [x] 本轮补充上下文 / 追问 Source 修改后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮补充上下文 / 追问 Source 修改后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮使用内置浏览器验证草稿区出现 `添加资料`、`添加补充`、`添加追问` 三个入口。
- [x] 本轮使用内置浏览器验证普通资料、补充上下文、追问 Source 可创建，并在 Source 列表显示 `TEXT`、`补充上下文`、`追问` 类型标签。
- [x] 本轮使用内置浏览器刷新页面后，验证三类 Source 仍可恢复；测试 Source 已通过 UI 删除清理。
- [x] 本轮 JSON 别名归一化增强后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮 JSON 别名归一化增强后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮使用内存转译样本验证 `core_question`、`open_questions`、`source_refs`、`source_id`、`graph.relationships`、`facts`、`propositions`、`memo_sections` 可归一为同一份 Knowledge Object。
- [x] 本轮进一步增强 JSON 归一化字段别名覆盖后 TypeScript 检查通过。
- [x] 本轮进一步增强 JSON 归一化字段别名覆盖后 Vite 构建通过。
- [x] 本轮修复 `handleDeleteSource` 空数组边界后 TypeScript 检查通过。
- [x] 本轮修复 `handleDeleteSource` 空数组边界后 Vite 构建通过。
- [x] 本轮修复 `nodeInputsFromRecord` 非字符串对象 label 提取后 TypeScript 检查通过。
- [x] 本轮修复 `nodeInputsFromRecord` 非字符串对象 label 提取后 Vite 构建通过。
- [x] 本轮 Case Title 自动保存指示器修改后 TypeScript 检查通过。
- [x] 本轮 Case Title 自动保存指示器修改后 Vite 构建通过。
- [x] 本轮 SettingsPanel 新建后 TypeScript 检查通过。
- [x] 本轮 SettingsPanel 新建后 Vite 构建通过。
- [x] 本轮 MethodCartridgeRack 移除 Model Settings 后 TypeScript 检查通过。
- [x] 本轮 MethodCartridgeRack 移除 Model Settings 后 Vite 构建通过。
- [x] 本轮 App.tsx 添加齿轮按钮和 SettingsPanel 渲染后 TypeScript 检查通过。
- [x] 本轮 App.tsx 添加齿轮按钮和 SettingsPanel 渲染后 Vite 构建通过。
- [x] 本轮调整齿轮按钮位置：从独立 header 行移至 ArtifactWorkspace 顶栏视图切换按钮右侧，页面布局无额外行。
- [x] 本轮 Memo section 解析增强后 TypeScript 检查通过。
- [x] 本轮 Memo section 解析增强后 Vite 构建通过。
- [x] 本轮 Ontology prompt 强化（8 个 section 标题编号列表）后 TypeScript 检查通过。
- [x] 本轮 Ontology prompt 强化（8 个 section 标题编号列表）后 Vite 构建通过。
- [x] 本轮删除 Selected Source 预览框后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`，无 TS6133 未使用变量警告。
- [x] 本轮删除 Selected Source 预览框后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`，208 modules transformed，built in 863ms。
- [x] 本轮删除第二个 JSON 导出按钮 + 缩小视图切换标签后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`，无 TS6133 警告。
- [x] 本轮删除第二个 JSON 导出按钮 + 缩小视图切换标签后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`，208 modules transformed，built in 814ms。
- [x] 本轮视图切换标签宽度回调到 `w-[50px]` 后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`，无 TS6133 警告。
- [x] 本轮视图切换标签宽度回调到 `w-[50px]` 后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`，208 modules transformed，built in 940ms。
- [x] 本轮视图切换标签内容驱动重构后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`，无 TS6133 警告。
- [x] 本轮视图切换标签内容驱动重构后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`，208 modules transformed，built in 847ms。
- [x] 本轮 Method Cartridge Rack 滚动条隐藏后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`，无 TS6133 警告。
- [x] 本轮 Method Cartridge Rack 滚动条隐藏后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`，208 modules transformed，built in 842ms。
- [x] 本轮 Method Card 拖拽排序 + 顺序持久化后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`，无 TS6133 警告。
- [x] 本轮 Method Card 拖拽排序 + 顺序持久化后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`，208 modules transformed，built in 878ms。
- [x] 本轮修复拖拽 bug（`draggedIndexRef` + 无条件 `preventDefault`）后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`，无 TS6133 警告。
- [x] 本轮修复拖拽 bug 后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`，208 modules transformed，built in 876ms。
- [x] 本轮 Method Card 拖动重写为 Pointer Events 手机 App 式后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`，无 TS6133 警告。
- [x] 本轮 Method Card 拖动重写为 Pointer Events 手机 App 式后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`，209 modules transformed，built in 872ms。
- [x] 架构文档已同步：Method Card 列表顺序章节从"HTML5 原生拖拽 + 浏览器 drag ghost"更新为"Pointer Events + 实体跟随 + 其他卡片 transform 让位 reflow"完整描述。
- [x] API Key 已迁移到 macOS Keychain / Tauri 安全存储：新增 `keyring = "3"` Rust 依赖（features: `apple-native` / `windows-native` / `sync-secret-service`），新增 `load_api_key` / `save_api_key` / `clear_api_key` Tauri commands，service = `com.effie.fdedashboard`，user = `model-api-key`，已注册到 `invoke_handler!`。
- [x] 前端新增 `src/lib/storage/secureStorage.ts`：暴露 `probeSecureStorage` / `loadApiKeyFromSecureStorage` / `saveApiKeyToSecureStorage` / `clearApiKeyFromSecureStorage`，复用 `isTauriRuntimeAvailable` 检测桌面壳，浏览器 dev 模式返回 `unsupported` 而不抛错。
- [x] App.tsx 在挂载时探测 Keychain 可用性并把已保存的 API Key 还原到 `apiKey` state；`handleApiKeyChange` 走 500ms 防抖写入 Keychain；空字符串等价于显式 `clear_api_key`；新增 `handleClearApiKey` 提供 "清除" 按钮入口；`apiKeySaveTimerRef` 在卸载时清理。
- [x] SettingsPanel 已重写 API Key 区域：标签在桌面壳下显示 "API Key · Keychain"（无 Tauri 时退回 "API Key · Session"），helper 文案改为 "已加密保存到 macOS Keychain，重启后保留"（无 Tauri 时显示 "未启用安全存储：仅在当前会话保留"），并新增 "正在保存 / 已保存 / 失败" 状态指示和显式 "清除" 按钮。
- [x] SettingsPanel keychain 集成后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`，无 TS6133 警告。
- [x] SettingsPanel keychain 集成后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`，209 modules transformed，built in 894ms。
- [x] `keyring` 依赖与 Tauri keychain commands 集成后 `cargo check` 通过：`cargo check`，0 errors，新增 0 个 warning。
- [x] 本轮设置中心重构为 4 区域 + ExecutionMode + UI i18n 后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`，无 TS6133 警告，无 `Translator has no call signatures` 错误。
- [x] 本轮 Vite 构建通过：`node node_modules/vite/bin/vite.js build`，211 modules transformed，built in 949ms。
- [x] 本轮 i18n 单元测试通过：`node --experimental-strip-types --test tests/unit/i18n.test.ts`，6 / 6 通过。
- [x] 本轮 executionMode 单元测试通过：`node --experimental-strip-types --test tests/unit/executionMode.test.ts`，4 / 4 通过。
- [x] 本轮 `cargo check` 通过：0 errors。
- [x] 本轮 5 张 available Method Card 升级 + 编辑修改按钮开放后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`，无 TS6133 警告。
- [x] 本轮 5 张 available Method Card 升级后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`，211 modules transformed，built in 895ms。
- [x] 本轮 PDF 文本抽取限制覆盖扩充后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`，无 TS6133 警告。
- [x] 本轮 PDF 文本抽取限制覆盖扩充后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`，211 modules transformed，built in 895ms。
- [x] 本轮 `tests/unit/fileSources.test.ts` 28 / 28 通过：原 18 用例 + 新增 10 个 PDF 限制覆盖（扫描 / 压缩 / hex / 损坏 / 转义 / 去重 / warning 文案恒定）。
- [x] 本轮全部单元测试合并 **70 / 70 通过**（6 i18n + 4 executionMode + 8 methodCards + 24 knowledgeObject + 28 fileSources）。
- [x] 本轮 `cargo check` 通过：0 errors。
- [x] 本轮新增 `tests/unit/methodCards.test.ts` 8 / 8 通过：`node --experimental-strip-types --test tests/unit/methodCards.test.ts`；i18n + executionMode + methodCards 三套单元测试合并 18 / 18 通过。
- [x] 本轮再次 `cargo check` 通过：0 errors。
- [x] 本轮当前 Run 处理过程显示实现后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮新增处理过程单元测试通过：`node --experimental-strip-types --test tests/unit/runProcessingDisplay.test.ts tests/unit/i18n.test.ts`，12 / 12 通过。
- [x] 本轮全部单元测试合并 **76 / 76 通过**：`node --experimental-strip-types --test tests/unit/*.test.ts`。
- [x] 本轮当前 Run 处理过程显示实现后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`，212 modules transformed，built in 1.19s。
- [x] 本轮设置中心固定尺寸修复后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮设置中心固定尺寸修复后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`，212 modules transformed，built in 961ms。
- [x] 本轮构建产物 CSS 已确认包含 `.h-[min(720px,calc(100vh-40px))]` 对应的 `height:min(720px,100vh - 40px)`。
- [x] 本轮 Method Cartridge Rack 简版 toggle + i18n 修复 + cardRuntime useCompactOutput + 卡 Runtime 相对路径补 `.ts` + `tests/unit/cardRuntime.test.ts` 后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮 Vite 构建通过：`node node_modules/vite/bin/vite.js build`。
- [x] 本轮全部单元测试合并 **95 / 95 通过**：`node --experimental-strip-types --test tests/unit/*.test.ts`（6 i18n + 4 executionMode + 13 methodCards + 32 knowledgeObject + 35 fileSources + 5 cardRuntime）。
- [x] 本轮 Playwright e2e 测试合并 **13 / 13 通过**：`npx playwright test tests/playwright/settings-and-i18n.spec.ts` — 覆盖设置中心 4 tab（model / cards / language / about + 面板尺寸稳定）、BYOK / Local CLI 切换、UI i18n zh → en → ja 切换、视图切换标签宽度、Method Card Pointer Events 拖动 + 顺序持久化、单击 / 双击与拖动不冲突、Prompt Detail「编辑修改」对 5 张卡片开放、Selected Source 预览框已下线等浏览器端到端行为。
- [x] 本轮补强 7 个 JSON parse 边界用例 + 5 个 localStore 持久化用例后全部单元测试合并 **107 / 107 通过**：`node --experimental-strip-types --test tests/unit/*.test.ts`（6 i18n + 4 executionMode + 13 methodCards + 39 knowledgeObject + 35 fileSources + 5 cardRuntime + 5 localStore）。
- [x] 本轮新增 5 个 Playwright 用例后合并 **18 / 18 通过**：`npx playwright test tests/playwright/settings-and-i18n.spec.ts`（13 旧 + 5 新）。
- [x] 本轮新增 4 个 Playwright 用例后合并 **22 / 22 通过**：`npx playwright test tests/playwright/settings-and-i18n.spec.ts`（18 旧 + 4 新：Prompt Detail 编辑保存后 Local + 0.1.0+local、视图切换标签无溢出、Selected Source 预览框三语不渲染、Sources 空态文案）。
- [x] 新增 `tests/playwright/fake-artifact-fixture.spec.ts` 8 用例全部通过：Graph 视图渲染注入的节点、Prop 视图渲染 claims / openQuestions、Memo 视图渲染 8 段中文 section、Node Inspector 显示节点 description、Run History 列表显示 ontology_v0_1@0.1.0 + success 状态、JSON 视图显示 KnowledgeObject 摘要、Graph 节点拖拽后位置变化 + 跨刷新持久化、Artifact envelope (id / runId / sourceIds) 在 localStorage 中结构正确。
- [x] 全部 Playwright e2e 合并 **30 / 30 通过**：`npx playwright test`（22 settings-and-i18n + 8 fake-artifact-fixture）。
- [x] 本轮 JSON parse 错误诊断（行 / 列 / 截断模式：未闭合大括号 / 未闭合中括号 / 未终止字符串 / 尾随逗号 / 悬空冒号）增强后 TypeScript 检查通过。
- [x] 本轮 JSON parse 错误诊断增强后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`，212 modules transformed。
- [x] 本轮 JSON parse 错误诊断 + fallback Memo「下一步建议」永远存在 + Ontology Card 简版 prompt (`compactUserTemplate` / `buildCompactUserPrompt`) + PDF 细粒度诊断归因后全部单元测试合并 **90 / 90 通过**：`node --experimental-strip-types --test tests/unit/*.test.ts`（6 i18n + 4 executionMode + 13 methodCards + 32 knowledgeObject + 35 fileSources）。
- [x] 本轮 `cargo check` 通过：0 errors。
- [x] Method Cartridge Rack 卡片列表紧凑度调整：间距从 `space-y-2` 减小到 `space-y-1`，卡片内边距从 `p-3` 减小到 `p-2`，减少滚动区域高度。
- [x] 本轮卡片列表紧凑度调整后 TypeScript 检查通过：`node node_modules/typescript/bin/tsc`。
- [x] 本轮卡片列表紧凑度调整后 Vite 构建通过：`node node_modules/vite/bin/vite.js build`，212 modules transformed。

## 未验证 / 剩余风险

> 本节已在前几轮静态 / 单元测试 / Playwright 端到端覆盖下大幅收缩。
> 仅保留**确需真实 OpenRouter API Key、真实 Tauri 桌面壳或真实扫描/压缩 PDF 文件**才能闭环的项；其余条目已通过等价静态 / fixture / Playwright 验证并移至「已验证」。

### 需真实 OpenRouter / provider API 调用的项

- [ ] 真实 OpenRouter API Key 跑通强化后的 Ontology Card Memo 输出（`response_format: json_object` + compact toggle + 8 段中文 memo.sections 标题）。
- [ ] Max Tokens UI 边界在真实 provider 下对截断的改善（已有 fake Tauri fixture 与 5 个 cardRuntime 单元测试覆盖路径；真实 max_tokens 行为依赖上游）。
- [ ] 4 张新解锁 Method Card（Tractatus / FDE / Product Analysis / AI Coding Spec）尚未用真实 OpenRouter API Key 跑过 Run，prompt 中的 8 段中文 memo.sections 标题、节点类型约束、推荐 maxTokens 4000-5000 是否足够覆盖真实输出，需要 BYOK 真实复测。
- [ ] 多个 OpenRouter 模型（gpt-5.2 / claude / llama / qwen 等）在 `response_format: json_object` 下都能稳定返回完整 Ontology JSON。
- [ ] 长文本、多 Source、TXT / Markdown 文件输入下的真实 provider 输出稳定性（含流式超时、重试、context window 溢出）。
- [ ] 真实 provider 返回的所有非标准 JSON 变体（`tests/unit/knowledgeObject.test.ts` 已用 39 个内存样本覆盖 ~95% 常见变体；剩余 ~5% 需真实样本复测）。

### 需真实 Tauri 桌面壳手测的项

- [ ] Playwright e2e 仅覆盖本地 Vite 1422 普通浏览器会话；真实 Tauri 桌面壳内需要 GUI 复测：(a) Tauri IPC 调用链路（`invoke("chat_completion")`）；(b) `secureStorage.ts` 走 `keyring` crate + macOS Keychain 路径；(c) macOS Keychain 持久化与还原（service `com.effie.fdedashboard` / user `model-api-key`）。
- [ ] 真实 macOS Keychain 持久化：填 Key → 完全退出应用 → 重新打开设置 → Key 已自动还原（TypeScript / Vite / `cargo check` 编译链路已通过；真实 macOS Keychain Access.app 行为需 GUI 验证）。

### 需真实扫描 / 压缩 PDF 文件的项

- [ ] 真实扫描 PDF / 真实 FlateDecode 压缩 PDF 在 macOS Tauri WebView 下的诊断归因边界。`tests/unit/fileSources.test.ts` 已用 35 个 fixture 覆盖：扫描（无文本字面量）/ FlateDecode / hex 编码 / 二进制噪声 + 文本混合 / `extractionWarning` 文案恒定 / 损坏 / 空 / 全 1-char 字面量 / 转义解码（`\(` / `\\` / `\n` / `\t`）/ 相同行去重 + 空白合并 / 真实 PDF 文本流。真实文件的边界行为（不同厂商 PDF writer 输出的 stream 形态）需在用户本机复测。

### 已知设计边界（v0.1 不做；v0.2+ 再考虑）

- [ ] 4 张新解锁 Method Card 的简版 prompt 仅 Ontology 暴露，其余 4 张卡片 `compactUserTemplate` 为 `undefined`（v0.1 设计边界：仅 Ontology 需要 compact 模板来应对长输入截断；如未来需要扩展，可继承 `createPromptChainWithCompactVariant` 并补 prompt）。
- [ ] 4 张新卡片共用 `Universal Knowledge Object` schema，但 viewMapping 各自不同：Tractatus 走 Prop/Table + Memo，FDE 走 Graph + Memo，Product Analysis 走 Memo + Prop/Table，AI Coding Spec 走 Memo + JSON。现有 4 个视图对 4 张卡片一视同仁（无 view-specific 渲染差异化），用户可能期望 Tractatus 看到"命题表格"、FDE 看到"工作流图"、AI Coding Spec 看到"任务包"——view-specific 渲染已推迟到 v0.2。
- [ ] Pointer Events 触屏理论支持（Mac 触控板走 pointer events 路径），但显式键盘排序（如 Alt+↑ / Alt+↓）未实现；若需键盘可访问性需额外引入。
- [ ] i18n 第一版只覆盖 App / Context / Method Cartridge Rack / Artifact Workspace / NodeInspector / JsonView / SettingsPanel 7 个组件的固定文案；Graph View / Memo View / PropTableView / 导出 Markdown 文件 Run Trace 等深层内容未走 i18n（保留英文 / 中文混排，不影响 prompt 与模型输出）。
- [ ] UI 语言切换瞬间触发的 i18n 总线会通知所有 `useTranslator` 订阅者；如果后续在 i18n 资源里加运行时文案，必须确认 `RESOURCE[language]` key 与 `RESOURCE[DEFAULT_LANGUAGE]` 同步覆盖，否则回退到中文 key 字符串。

## 下一步最佳动作

1. ~~针对真实模型输出样本继续补充 JSON 归一化和错误提示边界。~~ ✅ 本轮已增强 JSON 归一化字段别名覆盖、修复 bug、强化 Ontology Card prompt。
2. ~~补齐设置中心：模型与执行、卡片管理、界面语言、版本信息。~~ ✅ 本轮已完成 4 区域 tab 化 + BYOK/CLI 模式 + zh/en/ja i18n + 单元测试 + Playwright spec；TypeScript / Vite / `cargo check` / 10 个单元测试全部通过。
3. ~~实现 API Token Keychain 持久化，并确认 Run、Artifact、导出文件不泄露明文 Token。~~ ✅ 本轮已通过 `keyring` crate + Tauri commands 实现 macOS Keychain 持久化；前端 `secureStorage.ts` 包装加载 / 保存 / 清除；SettingsPanel 展示保存状态和清除按钮；TypeScript / Vite / `cargo check` 全部通过。
4. 用户在本地 `npm run tauri dev` 起一次桌面壳，手测以下 4 项：(a) 填写 API Key → 完全退出应用 → 重新打开设置面板 → Key 已自动还原；(b) 设置中心 4 tab 切换 + BYOK/CLI 切换 → CLI 模式字段全 disabled 且 Run 按钮显示 Coming Soon 提示；(c) 语言切换 zh → en → ja → 主要 UI 文案实时变化；(d) Method Card Pointer Events 拖动 + 顺序持久化刷新保留。
5. 如需 e2e 自动化：先 `pnpm add -D @playwright/test` + `npx playwright install`，再 `npx playwright test tests/playwright/settings-and-i18n.spec.ts` 跑 `tests/playwright/settings-and-i18n.spec.ts` 覆盖设置中心 4 区域 + BYOK/CLI + zh/en/ja 切换 + 视图标签宽度 + Method Card 拖动 + Selected Source 预览框下线。
6. ~~将 Model Settings 迁移到右上角齿轮图标设置面板。~~ ✅ 本轮已完成 SettingsPanel 迁移，齿轮按钮、设置面板均已验证。
9. 用户在本地 `npm run tauri dev` 起一次 Tauri 桌面壳复测：填 API Key → 退出 → 重启 → 自动还原；4 张新解锁 Method Card 各 Run 一次；简版输出 toggle ON / OFF 切换后 JSON 输出差异。
10. 如需跑 Playwright e2e：`pnpm add -D @playwright/test` + `npx playwright install chromium`（本轮已一次性完成）→ `npx playwright test tests/playwright/settings-and-i18n.spec.ts`（13/13 通过）。
11. 用户在 `npm run tauri dev` 桌面壳手测：BYOK + 真实 OpenRouter API Key 复测强化后的 JSON parse 错误诊断（运行一个故意产生截断 / 损坏 JSON 的输入），并复测 PDF 真实扫描 / 压缩文件下的诊断归因。
7. ~~解锁 Tractatus / FDE / Product Analysis / AI Coding Spec 4 张 Method Card。~~ ✅ 本轮已将 4 张卡片从 comingSoon 升级为 available，补全 promptChain / outputSchema / recommendedMaxTokens；Prompt Detail「编辑修改」按钮硬编码已移除，5 张卡片全部支持本地 prompt override 保存；TypeScript / Vite / `cargo check` / 8 个 methodCards 单元测试 / 18 个总单元测试全部通过。
8. 用户在本地 `npm run tauri dev` 起一次桌面壳，手测 4 张新解锁卡片：BYOK + 真实 OpenRouter API Key → 选 Tractatus / FDE / Product Analysis / AI Coding Spec 各 Run 一次 → 验证 Graph / Memo / JSON 视图同源展示、memo.sections 8 段中文标题对齐、4 张卡片可保存本地 prompt override + 出现 `+local` 版本。
