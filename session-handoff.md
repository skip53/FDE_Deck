# session-handoff.md

## 当前状态

Pixel Knowledge Lab / Playground v0.1 的 Ontology Workbench 闭环已实现。

第一版仍保持单 Case、Mac 本地优先、Tauri v2 + React + TypeScript + Vite + Tailwind CSS + React Flow 技术边界，不引入登录、云同步、团队协作、卡片市场或复杂知识库。

## 未完成 / 待处理

- [ ] 使用真实 OpenRouter API Key 和目标模型完成一次端到端 Ontology Card 运行。
- [ ] 根据真实模型输出样本继续补充 JSON 归一化和错误提示边界。
- [ ] 若真实输出仍偏长，继续压缩 Ontology Card schema / prompt 或增加“简版输出”模式。
- [ ] 若后续需要保存 API Key，必须单独设计安全存储方案，不能写入 localStorage 或普通配置文件。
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
- [x] `src/components`：三栏 UI、Graph、Memo、JSON、Node Inspector。

### 核心闭环

- [x] 定义 Case、Source、Method Card、Run、Artifact、Settings、Universal Knowledge Object。
- [x] 支持大段文本输入、添加 Source、重命名 Source、删除 Source、Source 摘要预览。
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
- [x] 结构化输出支持直接 JSON 和 ```json code fence。
- [x] JSON 归一化会补齐缺失数组、节点/边 id 和 metadata。
- [x] Graph View 使用 React Flow 渲染节点和边。
- [x] Memo View 展示 summary、coreQuestion、memo.sections、claims、openQuestions。
- [x] JSON View 支持格式化查看和复制。
- [x] Node Inspector 展示节点类型、描述、来源引用、置信度和关联边。
- [x] Artifact 支持 Markdown / JSON 导出。
- [x] Case、Source、Run、Artifact、非敏感 Settings 可刷新恢复。
- [x] API Key 默认只保留在会话 state，不写入 localStorage 或普通配置文件。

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
- [x] 浏览器验证三栏首屏、Source 添加、本地恢复、Run 启用/禁用规则。
- [x] 修复 1280px 宽度下 Artifact Workspace 顶栏按钮挤压标题的问题。

## 未验证 / 剩余风险

- [ ] 未使用真实 OpenRouter API Key 跑完整模型调用。
- [ ] 未在真实 Tauri 桌面壳内用 OpenRouter API Key 跑完整模型调用。
- [ ] 未验证真实 OpenRouter 模型在 `response_format: json_object` 下能稳定返回完整 Ontology JSON。
- [ ] 未验证真实 provider 返回的所有非标准 JSON 变体。
- [ ] PDF 文本抽取是轻量本地实现，不支持扫描 PDF 或多数压缩文本流。
- [ ] 未实现 API Key 持久化；若后续需要，必须单独确认并优先使用安全存储方案。

## 下一步最佳动作

1. 用真实 OpenAI-compatible Base URL、Model、API Key 跑一次端到端：输入文本 -> Ontology Card -> JSON -> Graph / Memo / JSON -> 导出。
2. 根据真实模型输出样本补充归一化边界处理。
3. 若要增强 PDF，评估引入专门 PDF text extraction 依赖或 Tauri 侧解析。
