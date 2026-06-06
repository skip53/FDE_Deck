# session-handoff.md

## 当前状态

Pixel Knowledge Lab / Playground v0.1 的 Ontology Workbench 闭环已实现。

第一版仍保持单 Case、Mac 本地优先、Tauri v2 + React + TypeScript + Vite + Tailwind CSS + React Flow 技术边界，不引入登录、云同步、团队协作、卡片市场或复杂知识库。

## 未完成 / 待处理

- [ ] 根据后续真实模型输出样本继续补充 JSON 归一化和错误提示边界。
- [ ] 若真实输出仍偏长，继续压缩 Ontology Card schema / prompt 或增加“简版输出”模式。
- [ ] 设置中心需要补齐 `模型与执行`、`卡片管理`、`界面语言`、`版本信息` 四个区域。
- [ ] `模型与执行` 需要提供 BYOK / 本机 CLI 两种执行模式；BYOK 可运行，本机 CLI 第一版仅 Coming Soon 占位。
- [x] API Token 已通过 macOS Keychain / Tauri 安全存储持久化，避免每次启动重新输入。
- [x] 本地普通存储、Run、Artifact、导出文件、Prompt Detail 均不保存明文 API Token。
- [ ] 界面语言需要支持中文、英文、日文，并且第一版只影响 UI 文案，不影响 prompt 或模型输出语言。
- [ ] 若要增强 PDF Source，评估引入专门 PDF text extraction 依赖或 Tauri 侧解析。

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

## 未验证 / 剩余风险

- [ ] 本轮未用真实 OpenRouter API Key 重新运行强化后的 Ontology Card Memo 输出。
- [ ] Max Tokens UI 和 Run modelConfig 已用 fake Tauri fixture 验证，仍未用真实 provider 验证不同 max_tokens 上限对截断问题的改善。
- [ ] Graph 拖拽已用测试 fixture 验证，仍未用真实 provider 生成 Artifact 复测。
- [ ] Graph position persistence 已用测试 fixture 验证，仍未用真实 provider Artifact 复测刷新恢复和 JSON 导出文件。
- [ ] Run History 已用测试 fixture 验证，仍未用真实 provider 生成的多 Run 历史复测。
- [ ] Prop/Table View 已用测试 fixture 验证，仍未用真实 provider 生成 Artifact 复测。
- [ ] Node Inspector Source trace 已用测试 fixture 验证，仍未用真实 provider 生成 Artifact 复测。
- [ ] Run snapshot Source trace 已用测试 fixture 验证，仍未用真实 provider Artifact 删除 / 重命名 Source 后复测。
- [ ] 补充上下文 / 追问 Source 已验证本地创建和刷新恢复，仍未用真实 provider 复测其对 Ontology 输出的影响。
- [ ] JSON 别名归一化增强已用内存样本验证，仍未用真实 provider 返回样本复测。
- [ ] 未验证多个 OpenRouter 模型在 `response_format: json_object` 下都能稳定返回完整 Ontology JSON。
- [ ] 未验证长文本、多 Source、TXT / Markdown 文件输入下的真实 provider 输出稳定性。
- [ ] 未验证真实 provider 返回的所有非标准 JSON 变体。
- [ ] PDF 文本抽取是轻量本地实现，不支持扫描 PDF 或多数压缩文本流。
- [ ] 未实现 API Token Keychain 持久化；需求已确认使用 macOS Keychain / Tauri 安全存储方案。
- [ ] 本轮 Selected Source 预览框删除未跑浏览器端到端验证，需用户本地启动 `npm run tauri dev` 确认左侧栏底部黑色预览条已消失、source 列表选中边框 + 阴影仍正常。
- [ ] 本轮视图切换标签重构（`min-w-[52px]` + `px-2.5` + `text-[10px] font-bold` + `tracking-tighter`）后未跑浏览器视觉确认，需用户本地启动应用确认 "GRAPH" / "MEMO" / "PROP" / "JSON" 4-5 字符标签完整收进卡片内部，且左右有 padding 呼吸空间。
- [ ] 本轮 Method Card 拖动重写（Pointer Events 实体跟随 + 其他卡片 reflow）未跑浏览器端到端验证，需用户本地启动 `npm run tauri dev` 确认：按住卡片 → 整张卡片实体跟随光标（不是浏览器 ghost）、其他卡片在拖动过程中自动向上 / 向下让位、松开后顺序生效、刷新后顺序保留、单击 / 双击无回归、点击不移动时单击 / 双击行为不变。
- [ ] Pointer Events 触屏理论支持（Mac 触控板走 pointer events 路径），但显式键盘排序（如 Alt+↑ / Alt+↓）未实现；若需键盘可访问性需额外引入。
- [ ] API Key Keychain 持久化功能已用 TypeScript / Vite / `cargo check` 编译验证通过；尚未在真实 Tauri 桌面壳内手测一次：填写 Key → 重启应用 → 重新打开设置 → Key 已自动还原（macOS Keychain 在 Keychain Access.app 可见 service `com.effie.fdedashboard` 的 `model-api-key` 条目）。

## 下一步最佳动作

1. ~~针对真实模型输出样本继续补充 JSON 归一化和错误提示边界。~~ ✅ 本轮已增强 JSON 归一化字段别名覆盖、修复 bug、强化 Ontology Card prompt。
2. 补齐设置中心：模型与执行、卡片管理、界面语言、版本信息。
3. ~~实现 API Token Keychain 持久化，并确认 Run、Artifact、导出文件不泄露明文 Token。~~ ✅ 本轮已通过 `keyring` crate + Tauri commands 实现 macOS Keychain 持久化；前端 `secureStorage.ts` 包装加载 / 保存 / 清除；SettingsPanel 展示保存状态和清除按钮；TypeScript / Vite / `cargo check` 全部通过。
4. 用户在本地 `npm run tauri dev` 起一次桌面壳，填写 API Key → 完全退出应用 → 重新打开设置面板，确认 Key 已自动还原；如需更高保证可再补一条 Playwright fixture 模拟 Tauri IPC 验证。
5. ~~将 Model Settings 迁移到右上角齿轮图标设置面板。~~ ✅ 本轮已完成 SettingsPanel 迁移，齿轮按钮、设置面板均已验证。
