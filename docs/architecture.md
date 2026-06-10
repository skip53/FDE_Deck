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

可选字段：

- `compactUserTemplate`：紧凑版 user prompt template，主要用于降低长来源 / 容易截断的 provider 输出下的 JSON 截断概率。
- `buildCompactUserPrompt(sources, caseRecord)`：在 `compactUserTemplate` 存在时与 `buildUserPrompt` 并存；调用方通过 `useCompactOutput` 参数二选一。

第一版仅 Ontology Card 暴露紧凑版模板；其余 4 张卡片 `compactUserTemplate` 为 `undefined`，运行时对 `useCompactOutput=true` 静默回退到 full template，避免 UI toggle 出现不一致行为。

当用户保存本地 prompt override 时，override 只覆盖对应 Method Card 的 prompt 内容，不改变 Base OS、Source、Artifact 或模型设置边界。

Run 需要记录本次实际使用的 prompt 快照，包括 system prompt、user prompt template、渲染后的 user prompt、输出 schema、输入要求、处理步骤和模型策略，避免后续修改卡片 prompt 后无法解释历史 Artifact。

第一版内置 5 张 `available` Method Card（Ontology / Tractatus / FDE / Product Analysis / AI Coding Spec），共用同一个 `Universal Knowledge Object` 输出 schema；各卡片通过 systemPrompt / userPromptTemplate / viewMapping 体现方法论差异。

不要提前实现复杂插件系统。

## Method Cards 列表（v0.1）

| id | name | viewMapping | recommendedMaxTokens | system prompt 重点 |
| --- | --- | --- | --- | --- |
| `ontology_v0_1` | Ontology Card | Graph / Memo / JSON / Node Inspector | 6000 | 把 messy context 拆成对象 / 概念 / 关系 / 假设 / 证据 / 开放问题 / 结论 + 结构化 Memo |
| `tractatus_v0_1` | Tractatus Card | Prop/Table / Memo | 4000 | 把密集论证拆成 terms（concept）/ 命题边（derives / supports / refutes）/ 真值条件（rule） / 边界（openQuestions） |
| `fde_v0_1` | FDE Card | Graph / Memo | 5000 | 把客户情境翻译为可部署对象（entity / concept）+ 工作流（event / rule）+ 价值路径（conclusion） |
| `product_analysis_v0_1` | Product Analysis Card | Memo / Prop/Table | 4000 | 把产品想法拆成 users / pains（entity / assumption）+ solution bets（concept）+ metrics（fact / evidence） |
| `ai_coding_spec_v0_1` | AI Coding Spec Card | Memo / JSON | 5000 | 打包 AI 编码任务：scope / data model（concept / rule）+ components（entity）+ verification plan（evidence.note） |

5 张卡片 `defaultTemperature` 各自独立设置（0.2 / 0.2 / 0.2 / 0.25 / 0.2）。用户可在 `SettingsPanel` 的「模型与执行」页 `Max Tokens · Optional` 留空使用各自 `recommendedMaxTokens`，或手动覆盖为非敏感 settings。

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

JSON parse 错误诊断（`src/lib/runtime/knowledgeObject.ts:parseKnowledgeJson`）：

- 从 V8 SyntaxError 中提取 `position` / `line` / `column`（V8 某些版本不提供 position 时跳过）。
- 通过 brace / bracket 平衡扫描检测未闭合对象 / 数组 / 未终止字符串字面量。
- 通过正则 `/,\s*[}\]]/` 检测 `,}` / `,]` 尾随逗号。
- 通过正则 `/[{,]\s*"\s*:?\s*$/` 检测悬空冒号或未终止 key。
- 输出 preview 限制 700 字符以内，附带 "Raw output preview: ..." 提示。
- 错误信息始终包含 "The model returned invalid JSON." + 修复建议（"Check for unescaped quotes, trailing commas, or unterminated strings."）。

## 本地保存

第一版需要保存：

- Case 基本信息
- Source 文本内容和元数据
- Run 输入快照、卡片版本、模型参数和 prompt 快照
- Artifact JSON、Memo、Graph 数据
- Settings 中的非敏感配置
- Execution Settings（`mode: 'byok' | 'localCli'`，`provider: 'openrouter' | 'openaiCompatible' | 'custom'`，`language: 'zh' | 'en' | 'ja'`）
- UI 语言偏好（同时持久化到 `localStorage['pixel-knowledge-lab:language']` 供 i18n 模块直接读取）
- Method Card 本地 prompt override
- Method Card 列表显示顺序（`StoredWorkspaceState.methodCardOrder: string[]`，按 card id 排列；缺省时回退到静态数组顺序）
- 简版输出模式偏好（`StoredWorkspaceState.compactOutputMode: boolean`，缺省 false；UI 在 Method Cartridge Rack 底部提供 toggle，仅对选中的 Ontology Card 生效）

PDF 文本抽取错误归因（`src/lib/source/fileSources.ts:extractBasicPdfText`）：

- 通过 5 个信号区分失败原因：`%PDF-` header / `/FlateDecode` / `<hex>` 字符串 / 二进制噪声 / 文本字面量。
- 6 类诊断结果：`not a PDF` / `compressed` / `hex-encoded` / `scanned or image-only` / `no text literals` / `all text too short`。
- 每类错误信息附带针对性 hint（"the stream is FlateDecode-compressed (the lightweight parser does not inflate)" 等），便于用户判断是改用 TXT / Markdown 还是用 OCR 重新生成。
- 文档边界：本轮未引入 `pdf-extract` / `pdf-parse` 等 Node-only 依赖或 Tauri 侧 Rust 解析；如未来需要真正解析 FlateDecode 压缩或扫描 PDF，需评估新依赖。

API Token 不写入 localStorage、不写入普通配置文件、不出现在 Run、Artifact、导出文件或 Prompt Detail 中；它通过 Rust `keyring` crate（`keyring = "3"`，features: `apple-native` / `windows-native` / `sync-secret-service`）写入操作系统原生安全存储（macOS Keychain / Windows Credential Manager / Linux Secret Service）。Tauri 侧提供三个 commands：

- `load_api_key() -> String`：读取已保存的 Key；不存在时返回空串；错误透传为可读字符串。
- `save_api_key(api_key: String)`：写入 Key；空串等价于删除（`delete_credential`），便于在 UI 中通过清空输入框移除。
- `clear_api_key()`：显式删除 Keychain 条目。

keychain entry 固定为 service `com.effie.fdedashboard` / user `model-api-key`。前端通过 `src/lib/storage/secureStorage.ts` 包装该三个 commands，并在 `isTauriRuntimeAvailable()` 为 false（普通 `npm run dev` 浏览器会话）时返回 `unsupported` 状态、跳过持久化以避免误报。SettingsPanel 在桌面壳下显示 "API Key · Keychain" + "已加密保存到 macOS Keychain，重启后保留" + 实时 "正在保存 / 已保存 / 失败" 状态指示 + 显式 "清除" 按钮；浏览器会话下退回 "API Key · Session" 提示。

## 设置中心（4 区域 Tab 化）

设置中心由 App 右上角齿轮按钮打开，是 modal 形式的面板，尺寸固定为 `w-[min(720px,calc(100vw-40px))]` + `h-[min(720px,calc(100vh-40px))]`；切换模型与执行 / 卡片管理 / 界面语言 / 版本信息时外框尺寸不随内容变化，内部左侧为 vertical nav，右侧详情区独立滚动。

四个区域：

- `模型与执行`（`data-settings-tab="model"`）：执行模式（BYOK / 本机 CLI），Provider 预设（OpenRouter / OpenAI Compatible / Custom），Base URL，Model，API Key（Keychain / Session 状态），Temperature，Max Tokens。`ExecutionMode === 'localCli'` 时整组字段 `disabled` + 60% opacity，并展示 `settings.disabledCli` 文案。
- `卡片管理`（`data-settings-tab="cards"`）：列出全部 `methodCards`（含 Coming Soon），展示版本、状态、本地 override 标志；每张卡片提供「打开 Prompt Detail」按钮 → App 调用 `onOpenPromptDetail(cardId)`，把 `selectedCardId` 与 `requestedPromptDetailCardId` 同步到 MethodCartridgeRack，由 MethodCartridgeRack 的 `useEffect` 接管 detail 面板的 `detailCardId` state。
- `界面语言`（`data-settings-tab="language"`）：列出 zh / en / ja，每项带 `data-language` 标记；选中后调用 `onLanguageChange(lang)`，由 `setCurrentLanguage` 写入 i18n 总线并持久化到 `localStorage['pixel-knowledge-lab:language']`。
- `版本信息`（`data-settings-tab="about"`）：展示 App 名称、版本、运行时（Tauri / Browser）、当前配置摘要（执行模式 / Provider / Base URL / Model / Temperature / Max Tokens / Language / API Key 状态）。

i18n 模块（`src/lib/i18n/index.ts`）导出 `createTranslator(language)` / `useTranslator` / `useLanguage` / `getCurrentLanguage` / `setCurrentLanguage` / `normalizeLanguage` / `SUPPORTED_LANGUAGES`。i18n 总线基于 `globalThis` 单例 + `useSyncExternalStore` 订阅，避免 React Context 在 modal / 子树间层层透传。`execution.language` 在 `App.tsx` mount 与变更时通过 `setCurrentLanguage` 同步 i18n 状态。

前端应提供基础 Run History 切换能力。选中历史 Run 后，Artifact Workspace 通过 `outputArtifactId` 读取对应 Artifact；Graph、Memo、JSON 和 Inspector 仍然来自同一个 `UniversalKnowledgeObject`。

Inspector 的来源目录由当前 Source 列表和选中 Run 的 `inputSnapshot.sources` 合成；当两者包含同一 sourceId 时，优先使用 Run snapshot，保证历史 Artifact 在 Source 被删除或重命名后仍可追溯到运行当时的来源标题和元数据。

## Method Card 列表顺序

`StoredWorkspaceState.methodCardOrder: string[]` 记录 Method Cartridge Rack 中卡片的当前显示顺序。`applyMethodCardOrder(cards, order)` 将静态 `methodCards` 数组与持久化顺序合成：

- `order` 为空时直接返回原始 `cards`（保持 Ontology 在第一位的新用户默认值）。
- 按 `order` 中的 id 顺序重组 `cards`；不在静态数组中的陈旧 id 静默丢弃。
- 任何不在 `order` 中的新卡片追加到末尾，保证对老用户仍可见可选择。

Method Cartridge Rack 容器自身位置固定；只有内部卡片顺序可由用户通过 **Pointer Events** 实现的"手机 App 式"拖动调整：源卡片**实体**跟随光标移动（`transform: translateY(deltaY)` + `z-index: 20` + `scale-[1.02]`），其他卡片通过 `transform: translateY(±cardHeight)` 自动向上 / 向下让位以空出槽位；松开后 `onReorderCards(fromIndex, hoverIndex)` 提交新顺序并通过 `methodCardOrder` 持久化。

**实现要点：**
- `onPointerDown` 卡片 button：测量 `cardHeightRef`、记录 `dragStartYRef`、清零 `didDragRef`、注册 `document` 级 `pointermove` / `pointerup` / `pointercancel` listener
- `document` `pointermove`：`deltaY = event.clientY - dragStartYRef.current`；`hoverIndex = clamp(fromIndex + round(deltaY / cardHeight), 0, length-1)`；当 `|deltaY| > 3px` 时置 `didDragRef = true`
- `document` `pointerup` / `pointercancel`：提交 reorder、清空 state/refs、移除 listener；`setTimeout(0)` 延后清零 `didDragRef`
- 卡片 button 的 `onClick` / `onDoubleClick` 入口先检查 `didDragRef.current`，是 true 则 return，避免拖动后 onClick 误触发
- 视觉过渡：`transition: transform 180ms cubic-bezier(0.2, 0, 0, 1)`；松开后 `deltaY` 归零，卡片回到目标槽位，其他卡片让位 transform 归零

完全弃用 HTML5 原生 `draggable` + `onDragStart/Over/Drop/End`，避免浏览器 drag ghost 与源卡片位置不一致、drop 事件依赖 `preventDefault` 时序等限制。

API Key 不写入仓库、不写入 localStorage、不写入普通配置文件；写入 macOS Keychain（`keyring` crate + Tauri commands）由本节 "本地保存" 段落描述。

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
