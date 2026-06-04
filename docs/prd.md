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

左侧用于输入文本、上传资料和查看 Source。

中间用于选择 Ontology、Tractatus、FDE、Product Analysis 等方法论卡片。

右侧用于展示 Graph、Memo、Prop/Table 和节点详情。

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
4. 用户配置 Base URL、Model 和 API Key。
5. 用户点击 Run。
6. 系统生成结构化 JSON。
7. 系统将结果展示为 Graph 和 Memo。
8. 用户保存 Run。
9. 用户导出 Markdown 或 JSON。

## Context Input Panel

左侧输入区需要支持：

- 输入大段文本。
- 粘贴会议记录、网页摘录、客户描述、产品想法。
- 添加 TXT / Markdown 文件。
- PDF 先支持基础文本提取。
- 显示 Source 列表。
- 删除 Source。
- 补充上下文或追问。

第一版不要求语音转文字和图片理解。

## Method Cartridge Rack

中间卡带区需要支持：

- 展示内置方法论卡片。
- Ontology Card 默认可运行。
- Tractatus、FDE、Product Analysis、AI Coding Spec 可先展示为 Coming Soon。
- 点击卡片查看用途、输入要求、输出形式。
- 点击 Run 执行当前卡片。
- 显示运行中、成功、失败状态。

第一版只允许一次运行一张卡片。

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

## Artifact Workspace

右侧输出区第一版支持：

- Graph View：展示节点和关系。
- Memo View：展示结构化分析文档。
- JSON View：查看原始结构化结果。
- Node Inspector：点击节点后查看类型、描述、来源和置信度。

Prop View 可以保留入口，但第一版不要求完整实现。

## 模型设置

系统需要提供模型设置：

- Base URL
- Model
- API Key
- Temperature

模型调用使用 OpenAI-compatible `/v1/chat/completions`。

如果模型调用失败，需要展示可理解的错误信息。

## 本地数据要求

第一版需要本地保存：

- Case
- Source
- Run
- Artifact
- Settings 中的非敏感配置

刷新或重启应用后，已保存的 Run 和 Artifact 应该继续存在。

API Key 默认不写入仓库，不提交到任何文档或环境文件。

## 导出功能

第一版需要支持：

- 导出 Memo 为 Markdown。
- 导出 Artifact 为 JSON。

导出内容必须来自同一次 Run 的结构化结果。

## 当前版本范围

第一版需要完成：

- Playground 三栏主界面
- 文本输入
- Source 列表
- Ontology Card
- Run 按钮和运行状态
- OpenAI-compatible 模型调用
- 结构化 JSON 解析
- Graph View
- Memo View
- JSON View
- Node Inspector 基础能力
- 本地保存 Run
- 导出 Markdown
- 导出 JSON
- 基础错误提示

## 暂不支持

第一版不做以下功能：

- 用户登录
- 云端同步
- 团队协作
- 卡片市场
- 自定义 Method Card Builder
- 多模型并行比较
- 语音输入
- 图片理解
- 高级 PDF 解析
- 长期向量知识库
- FDE 专用完整工作流
- AI Coding Spec 完整任务包生成
