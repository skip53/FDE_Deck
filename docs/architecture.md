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
2. 中间 Method Cartridge Rack，用于展示卡片、启用卡片、运行分析。
3. 右侧 Artifact Workspace，用于展示 Graph、Memo、Prop/Table 和 Inspector。

第一版以单 Case 页面为主，不做多工作区和复杂路由。

## 核心数据对象

- Case：一次具体分析对象，例如某个产品想法或客户情境。
- Source：输入资料，例如文本、PDF 提取文本、Markdown、TXT。
- Method Card：方法论卡片，例如 Ontology、Tractatus、FDE。
- Run：一次执行记录，包含输入快照、卡片、模型、参数、状态、耗时。
- Artifact：输出成果，例如 Graph、Memo、JSON、Markdown。
- Settings：模型提供商、Base URL、默认模型、本地保存偏好。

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

Memo View 使用 memo。

Prop 或 Table 未来使用 claims / evidence / openQuestions。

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

## 本地保存

第一版需要保存：

- Case 基本信息
- Source 文本内容和元数据
- Run 输入快照、卡片版本、模型参数
- Artifact JSON、Memo、Graph 数据
- Settings 中的非敏感配置

API Key 不应写入仓库。

是否持久化 API Key 需要单独确认，默认仅保存在会话状态或本机安全存储方案中。

## 文件处理

第一版文件上传只做轻量处理：

- TXT / Markdown：直接读取文本
- PDF：先支持基础文本提取
- PNG / 图片：可作为 P1/P2，不进入第一版核心闭环

所有 Source 应保留 sourceId。

后续节点、命题和结论需要能引用来源。

## 导出

第一版支持：

- Markdown Memo 导出
- JSON Artifact 导出

后续再考虑 PNG 图谱、PDF、CSV。

## 当前版本范围

第一版架构只需要支撑：

- 单页面 Playground
- 文本输入和轻量 Source 管理
- Ontology Card 运行
- OpenAI-compatible 模型调用
- Graph View 和 Memo View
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
