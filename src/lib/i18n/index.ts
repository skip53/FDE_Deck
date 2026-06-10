import { useCallback, useMemo, useSyncExternalStore } from "react";

export type Language = "zh" | "en" | "ja";

export const SUPPORTED_LANGUAGES: Language[] = ["zh", "en", "ja"];

export const DEFAULT_LANGUAGE: Language = "zh";

const RESOURCE: Record<Language, Record<string, string>> = {
  zh: {
    "settings.title": "设置中心",
    "settings.close": "关闭",
    "settings.tab.model": "模型与执行",
    "settings.tab.cards": "卡片管理",
    "settings.tab.language": "界面语言",
    "settings.tab.about": "版本信息",

    "settings.executionMode": "执行模式",
    "settings.executionMode.byok": "BYOK（OpenAI 兼容）",
    "settings.executionMode.byokHint": "使用你输入的 OpenAI 兼容 / OpenRouter API 配置。",
    "settings.executionMode.cli": "本机 CLI",
    "settings.executionMode.cliHint": "第一版 Coming Soon：模型字段已禁用。",

    "settings.provider": "Provider",
    "settings.baseUrl": "Base URL",
    "settings.model": "Model",
    "settings.apiKey": "API Key",
    "settings.apiKeyKeychain": "API Key · Keychain",
    "settings.apiKeySession": "API Key · Session",
    "settings.apiKeyHelperKeychain": "已加密保存到 macOS Keychain，重启后保留",
    "settings.apiKeyHelperSession":
      "未启用安全存储：仅在当前会话保留（请使用 Tauri 桌面壳以启用 macOS Keychain 持久化）",
    "settings.apiKeyStatus.idle": "等待保存",
    "settings.apiKeyStatus.saving": "正在保存到 macOS Keychain…",
    "settings.apiKeyStatus.saved": "已加密保存到 macOS Keychain",
    "settings.apiKeyStatus.error": "Keychain 保存失败：{message}",
    "settings.apiKeyStatus.sessionOnly": "未启用安全存储（仅当前会话）",
    "settings.apiKeyClear": "清除",
    "settings.temperature": "Temperature · {value}",
    "settings.maxTokens": "Max Tokens · Optional",
    "settings.maxTokensHelper": "空值使用卡片默认值",
    "settings.disabledCli": "本机 CLI 模式已禁用 — 字段在第一版不可编辑。",

    "settings.cardsTitle": "Method Cards",
    "settings.cardsDescription":
      "查看内置 Method Card，点击 Prompt Detail 查看与编辑 prompt override。",
    "settings.cardVersion": "Version",
    "settings.cardStatusAvailable": "可运行",
    "settings.cardStatusComingSoon": "Coming Soon",
    "settings.cardHasOverride": "已应用本地 override",
    "settings.openPromptDetail": "打开 Prompt Detail",

    "settings.languageTitle": "界面语言",
    "settings.languageDescription": "仅影响 UI 文案，不改变 prompt 或模型输出语言。",
    "settings.language.zh": "中文（简体）",
    "settings.language.en": "English",
    "settings.language.ja": "日本語",

    "settings.aboutTitle": "版本信息",
    "settings.aboutApp": "应用名称",
    "settings.aboutVersion": "应用版本",
    "settings.aboutRuntime": "运行环境",
    "settings.aboutConfig": "当前配置摘要",
    "settings.aboutConfigExecutionMode": "执行模式",
    "settings.aboutConfigProvider": "Provider",
    "settings.aboutConfigBaseUrl": "Base URL",
    "settings.aboutConfigModel": "Model",
    "settings.aboutConfigTemperature": "Temperature",
    "settings.aboutConfigMaxTokens": "Max Tokens",
    "settings.aboutConfigLanguage": "界面语言",
    "settings.aboutConfigApiKeyStatus": "API Key 状态",

    "app.notice.methodCardRunInProgress": "已有 Method Card Run 进行中。",
    "app.notice.runCompleted": "Run 完成。",
    "app.notice.runFailed": "Run 失败。",
    "app.notice.markInterrupted": "Run 已标记为中断，可以重新开始新的 Run。",
    "app.notice.markInterruptedAction": "Mark Interrupted",
    "app.notice.apiKeyLoaded": "API Key 已从 macOS Keychain 还原。",
    "app.notice.apiKeyLoadFailed": "加载 API Key 失败：{message}",
    "app.notice.localSaveFailed": "本地保存失败：{message}",
    "app.notice.promptOverrideSaved": "Method Card prompt override 已保存。",
    "app.notice.promptOverrideRequired": "System prompt 与 user prompt template 都不能为空。",
    "app.notice.sourceEmpty": "Source 不能为空。",
    "app.notice.sourceAdded": "Source 已添加。",
    "app.notice.contextAdded": "补充上下文已添加。",
    "app.notice.questionAdded": "追问已添加。",
    "app.notice.sourceDeleted": "Source 已删除。",
    "app.notice.markdownExported": "Markdown 已导出。",
    "app.notice.markdownExportFailed": "Markdown 导出失败：{message}",
    "app.notice.jsonCopied": "JSON 已复制。",
    "app.notice.copyFailed": "复制失败：{message}",
    "app.notice.fileSourcesAdded": "{count} 个文件 Source 已添加。",
    "app.notice.fileSourceFailed": "{message}",
    "app.notice.tauriRequired":
      "当前为普通浏览器会话，模型调用需要使用 `npm run tauri dev` 启动桌面壳。",

    "context.case": "Case",
    "context.saved": "已保存",
    "context.contextInput": "Context Input",
    "context.chars": "{count} 字符",
    "context.placeholder":
      "粘贴资料、产品想法、客户情境、会议摘录；也可以输入补充上下文或追问。",
    "context.addText": "添加资料",
    "context.addContext": "添加补充",
    "context.addQuestion": "添加追问",
    "context.clear": "清空",
    "context.addFile": "添加 TXT / MD / PDF 文本",
    "context.sources": "Sources",
    "context.emptySources": "暂无 Source。",
    "context.delete": "删除",

    "rack.title": "Method Cartridge Rack",
    "rack.appName": "Pixel Knowledge Lab",
    "rack.cards": "Cards",
    "rack.sourcesCount": "{count} sources",
    "rack.runHistory": "Run History",
    "rack.runHistorySaved": "{count} saved",
    "rack.runHistoryEmpty": "暂无已保存 Run。",
    "rack.inputContract": "Input Contract",
    "rack.outputViews": "Output Views",
    "rack.runButton": "Run Card",
    "rack.runningButton": "Running",
    "rack.compactMode": "简版输出",
    "rack.compactModeHint": "强制 ontology 卡片使用紧凑 prompt：≤5 节点 / ≤5 关系 / ≤4 claims / ≤3 evidence / ≤2 开放问题 / 4 段 memo，降低 JSON 截断概率。仅对当前选中的 ontology 卡片生效。",
    "rack.compactModeOn": "已开启",
    "rack.compactModeOff": "已关闭",
    "rack.compactModeUnavailable": "当前卡片未提供简版输出模板。",
    "rack.status.idle": "Idle",
    "rack.status.running": "Running",
    "rack.status.success": "Success · {seconds}s",
    "rack.status.error": "Failed",
    "rack.processing.title": "处理过程",
    "rack.processing.status.running": "进行中",
    "rack.processing.status.success": "完成",
    "rack.processing.status.error": "失败",
    "rack.processing.failureReason": "失败原因",
    "rack.processing.sessionCreated": "Session created",
    "rack.processing.readingContext": "正在读取上下文材料",
    "rack.processing.callingMethodCard": "正在调用方法卡：{cardName}",
    "rack.processing.decomposingStructure": "正在拆解对象、关系、约束",
    "rack.processing.generatingStructuredOutput": "正在生成结构化输出",
    "rack.processing.completed": "最终结果生成完成",
    "rack.promptDetailTitle": "Prompt Detail",
    "rack.promptDetailVersion": "Version",
    "rack.promptDetailModelPolicy": "Model Policy",
    "rack.promptDetailInputContract": "Input Contract",
    "rack.promptDetailProcessSteps": "Process Steps",
    "rack.promptDetailLocalOverride": "Local Override",
    "rack.promptDetailContract": "Contract / Prompt",
    "rack.promptDetailSystem": "System Prompt",
    "rack.promptDetailUser": "User Prompt Template",
    "rack.promptDetailSchema": "Output Schema",
    "rack.promptDetailEdit": "编辑修改",
    "rack.promptDetailCancel": "取消",
    "rack.promptDetailSave": "保存",
    "rack.promptDetailNoSystem": "此卡片没有 system prompt。",
    "rack.promptDetailNoUser": "此卡片没有 user prompt template。",

    "artifact.title": "Artifact Workspace",
    "artifact.awaiting": "等待 Run",
    "artifact.view.graph": "Graph",
    "artifact.view.memo": "Memo",
    "artifact.view.prop": "Prop",
    "artifact.view.json": "JSON",
    "artifact.exportMd": "MD",
    "artifact.settings": "Settings",
    "artifact.empty": "暂无 Artifact。",
    "artifact.running": "Ontology Card 运行中…",
    "artifact.runFailed": "Run Failed",
    "artifact.rawOutput": "Raw Output Preview",
    "artifact.inspectorTitle": "Node Inspector",
    "artifact.inspectorEmpty": "点击 Graph 中的节点，查看类型、来源和关系。",
    "artifact.inspectorType": "Type",
    "artifact.inspectorConfidence": "Confidence",
    "artifact.inspectorDescription": "Description",
    "artifact.inspectorSourceRefs": "Source Refs",
    "artifact.inspectorNoSourceRefs": "暂无来源引用。",
    "artifact.inspectorRelatedEdges": "Related Edges",
    "artifact.inspectorNoEdges": "暂无关联边。",
  },
  en: {
    "settings.title": "Settings",
    "settings.close": "Close",
    "settings.tab.model": "Model & Execution",
    "settings.tab.cards": "Method Cards",
    "settings.tab.language": "Language",
    "settings.tab.about": "About",

    "settings.executionMode": "Execution Mode",
    "settings.executionMode.byok": "BYOK (OpenAI compatible)",
    "settings.executionMode.byokHint":
      "Use your own OpenAI-compatible / OpenRouter API configuration.",
    "settings.executionMode.cli": "Local CLI",
    "settings.executionMode.cliHint":
      "Coming Soon in v0.1 — fields are disabled in this mode.",

    "settings.provider": "Provider",
    "settings.baseUrl": "Base URL",
    "settings.model": "Model",
    "settings.apiKey": "API Key",
    "settings.apiKeyKeychain": "API Key · Keychain",
    "settings.apiKeySession": "API Key · Session",
    "settings.apiKeyHelperKeychain": "Encrypted and saved to macOS Keychain, persisted across restarts.",
    "settings.apiKeyHelperSession":
      "Secure storage is unavailable: only the current session is used (please launch the Tauri desktop shell).",
    "settings.apiKeyStatus.idle": "Waiting to save",
    "settings.apiKeyStatus.saving": "Saving to macOS Keychain…",
    "settings.apiKeyStatus.saved": "Encrypted and saved to macOS Keychain",
    "settings.apiKeyStatus.error": "Keychain save failed: {message}",
    "settings.apiKeyStatus.sessionOnly": "Secure storage disabled (session only)",
    "settings.apiKeyClear": "Clear",
    "settings.temperature": "Temperature · {value}",
    "settings.maxTokens": "Max Tokens · Optional",
    "settings.maxTokensHelper": "Empty value falls back to the card default",
    "settings.disabledCli": "Local CLI mode is disabled — fields are not editable in v0.1.",

    "settings.cardsTitle": "Method Cards",
    "settings.cardsDescription":
      "Browse the bundled Method Cards and open Prompt Detail to inspect or edit prompt overrides.",
    "settings.cardVersion": "Version",
    "settings.cardStatusAvailable": "Runnable",
    "settings.cardStatusComingSoon": "Coming Soon",
    "settings.cardHasOverride": "Local override applied",
    "settings.openPromptDetail": "Open Prompt Detail",

    "settings.languageTitle": "Interface Language",
    "settings.languageDescription":
      "Affects UI copy only — does not change prompt or model output language.",
    "settings.language.zh": "中文（简体）",
    "settings.language.en": "English",
    "settings.language.ja": "日本語",

    "settings.aboutTitle": "About",
    "settings.aboutApp": "App Name",
    "settings.aboutVersion": "App Version",
    "settings.aboutRuntime": "Runtime",
    "settings.aboutConfig": "Current Configuration",
    "settings.aboutConfigExecutionMode": "Execution Mode",
    "settings.aboutConfigProvider": "Provider",
    "settings.aboutConfigBaseUrl": "Base URL",
    "settings.aboutConfigModel": "Model",
    "settings.aboutConfigTemperature": "Temperature",
    "settings.aboutConfigMaxTokens": "Max Tokens",
    "settings.aboutConfigLanguage": "Language",
    "settings.aboutConfigApiKeyStatus": "API Key Status",

    "app.notice.methodCardRunInProgress": "A Method Card run is already in progress.",
    "app.notice.runCompleted": "Run completed.",
    "app.notice.runFailed": "Run failed.",
    "app.notice.markInterrupted": "Run marked as interrupted. You can start a new card run.",
    "app.notice.markInterruptedAction": "Mark Interrupted",
    "app.notice.apiKeyLoaded": "API key restored from macOS Keychain.",
    "app.notice.apiKeyLoadFailed": "Failed to load API key: {message}",
    "app.notice.localSaveFailed": "Local save failed: {message}",
    "app.notice.promptOverrideSaved": "Method Card prompt override saved.",
    "app.notice.promptOverrideRequired":
      "System prompt and user prompt template are both required.",
    "app.notice.sourceEmpty": "Source content cannot be empty.",
    "app.notice.sourceAdded": "Source added.",
    "app.notice.contextAdded": "Supplementary context added.",
    "app.notice.questionAdded": "Follow-up question added.",
    "app.notice.sourceDeleted": "Source deleted.",
    "app.notice.markdownExported": "Markdown exported.",
    "app.notice.markdownExportFailed": "Markdown export failed: {message}",
    "app.notice.jsonCopied": "JSON copied.",
    "app.notice.copyFailed": "Copy failed: {message}",
    "app.notice.fileSourcesAdded": "{count} file source(s) added.",
    "app.notice.fileSourceFailed": "{message}",
    "app.notice.tauriRequired":
      "Plain browser session detected. Model calls require `npm run tauri dev`.",

    "context.case": "Case",
    "context.saved": "Saved",
    "context.contextInput": "Context Input",
    "context.chars": "{count} chars",
    "context.placeholder":
      "Paste context, product ideas, customer situations, meeting notes; add as data, supplementary context, or a follow-up question.",
    "context.addText": "Add Data",
    "context.addContext": "Add Context",
    "context.addQuestion": "Add Question",
    "context.clear": "Clear",
    "context.addFile": "Add TXT / MD / PDF text",
    "context.sources": "Sources",
    "context.emptySources": "No sources yet.",
    "context.delete": "Delete",

    "rack.title": "Method Cartridge Rack",
    "rack.appName": "Pixel Knowledge Lab",
    "rack.cards": "Cards",
    "rack.sourcesCount": "{count} sources",
    "rack.runHistory": "Run History",
    "rack.runHistorySaved": "{count} saved",
    "rack.runHistoryEmpty": "No saved runs yet.",
    "rack.inputContract": "Input Contract",
    "rack.outputViews": "Output Views",
    "rack.runButton": "Run Card",
    "rack.runningButton": "Running",
    "rack.compactMode": "Compact output",
    "rack.compactModeHint": "Force the ontology card to use a compact prompt: ≤5 nodes / ≤5 edges / ≤4 claims / ≤3 evidence / ≤2 open questions / 4 memo sections. Lowers the chance of JSON truncation. Only takes effect for the selected ontology card.",
    "rack.compactModeOn": "On",
    "rack.compactModeOff": "Off",
    "rack.compactModeUnavailable": "The current card does not provide a compact output template.",
    "rack.status.idle": "Idle",
    "rack.status.running": "Running",
    "rack.status.success": "Success · {seconds}s",
    "rack.status.error": "Failed",
    "rack.processing.title": "Processing",
    "rack.processing.status.running": "Running",
    "rack.processing.status.success": "Complete",
    "rack.processing.status.error": "Failed",
    "rack.processing.failureReason": "Failure reason",
    "rack.processing.sessionCreated": "Session created",
    "rack.processing.readingContext": "Reading context materials",
    "rack.processing.callingMethodCard": "Calling method card: {cardName}",
    "rack.processing.decomposingStructure": "Decomposing objects, relationships, constraints",
    "rack.processing.generatingStructuredOutput": "Generating structured output",
    "rack.processing.completed": "Final result generated",
    "rack.promptDetailTitle": "Prompt Detail",
    "rack.promptDetailVersion": "Version",
    "rack.promptDetailModelPolicy": "Model Policy",
    "rack.promptDetailInputContract": "Input Contract",
    "rack.promptDetailProcessSteps": "Process Steps",
    "rack.promptDetailLocalOverride": "Local Override",
    "rack.promptDetailContract": "Contract / Prompt",
    "rack.promptDetailSystem": "System Prompt",
    "rack.promptDetailUser": "User Prompt Template",
    "rack.promptDetailSchema": "Output Schema",
    "rack.promptDetailEdit": "Edit",
    "rack.promptDetailCancel": "Cancel",
    "rack.promptDetailSave": "Save",
    "rack.promptDetailNoSystem": "No system prompt for this card.",
    "rack.promptDetailNoUser": "No user prompt template for this card.",

    "artifact.title": "Artifact Workspace",
    "artifact.awaiting": "Awaiting Run",
    "artifact.view.graph": "Graph",
    "artifact.view.memo": "Memo",
    "artifact.view.prop": "Prop",
    "artifact.view.json": "JSON",
    "artifact.exportMd": "MD",
    "artifact.settings": "Settings",
    "artifact.empty": "No artifact yet.",
    "artifact.running": "Running Ontology Card…",
    "artifact.runFailed": "Run Failed",
    "artifact.rawOutput": "Raw Output Preview",
    "artifact.inspectorTitle": "Node Inspector",
    "artifact.inspectorEmpty":
      "Select a graph node to inspect its type, references, and relations.",
    "artifact.inspectorType": "Type",
    "artifact.inspectorConfidence": "Confidence",
    "artifact.inspectorDescription": "Description",
    "artifact.inspectorSourceRefs": "Source Refs",
    "artifact.inspectorNoSourceRefs": "No source refs.",
    "artifact.inspectorRelatedEdges": "Related Edges",
    "artifact.inspectorNoEdges": "No related edges.",
  },
  ja: {
    "settings.title": "設定",
    "settings.close": "閉じる",
    "settings.tab.model": "モデルと実行",
    "settings.tab.cards": "カード管理",
    "settings.tab.language": "表示言語",
    "settings.tab.about": "バージョン情報",

    "settings.executionMode": "実行モード",
    "settings.executionMode.byok": "BYOK（OpenAI 互換）",
    "settings.executionMode.byokHint":
      "入力された OpenAI 互換 / OpenRouter API 設定を使用します。",
    "settings.executionMode.cli": "ローカル CLI",
    "settings.executionMode.cliHint":
      "v0.1 では Coming Soon：このモードでは入力欄が無効化されます。",

    "settings.provider": "Provider",
    "settings.baseUrl": "Base URL",
    "settings.model": "Model",
    "settings.apiKey": "API Key",
    "settings.apiKeyKeychain": "API Key · Keychain",
    "settings.apiKeySession": "API Key · Session",
    "settings.apiKeyHelperKeychain": "macOS Keychain に暗号化保存され、再起動後も保持されます。",
    "settings.apiKeyHelperSession":
      "セキュアストレージ無効：現在のセッションのみ保持されます（Tauri デスクトップアプリを起動してください）。",
    "settings.apiKeyStatus.idle": "保存待機中",
    "settings.apiKeyStatus.saving": "macOS Keychain に保存中…",
    "settings.apiKeyStatus.saved": "macOS Keychain に暗号化保存済み",
    "settings.apiKeyStatus.error": "Keychain 保存失敗：{message}",
    "settings.apiKeyStatus.sessionOnly": "セキュアストレージ無効（セッションのみ）",
    "settings.apiKeyClear": "クリア",
    "settings.temperature": "Temperature · {value}",
    "settings.maxTokens": "Max Tokens · 任意",
    "settings.maxTokensHelper": "空欄の場合はカードのデフォルトを使用",
    "settings.disabledCli": "ローカル CLI モードは無効化されています — v0.1 では編集不可。",

    "settings.cardsTitle": "Method Cards",
    "settings.cardsDescription":
      "内蔵の Method Card を一覧し、Prompt Detail から prompt override を表示・編集できます。",
    "settings.cardVersion": "Version",
    "settings.cardStatusAvailable": "実行可能",
    "settings.cardStatusComingSoon": "Coming Soon",
    "settings.cardHasOverride": "ローカル override 適用中",
    "settings.openPromptDetail": "Prompt Detail を開く",

    "settings.languageTitle": "表示言語",
    "settings.languageDescription": "UI テキストのみ影響し、prompt やモデル出力言語は変更しません。",
    "settings.language.zh": "中文（简体）",
    "settings.language.en": "English",
    "settings.language.ja": "日本語",

    "settings.aboutTitle": "バージョン情報",
    "settings.aboutApp": "アプリ名",
    "settings.aboutVersion": "アプリバージョン",
    "settings.aboutRuntime": "実行環境",
    "settings.aboutConfig": "現在の設定",
    "settings.aboutConfigExecutionMode": "実行モード",
    "settings.aboutConfigProvider": "Provider",
    "settings.aboutConfigBaseUrl": "Base URL",
    "settings.aboutConfigModel": "Model",
    "settings.aboutConfigTemperature": "Temperature",
    "settings.aboutConfigMaxTokens": "Max Tokens",
    "settings.aboutConfigLanguage": "表示言語",
    "settings.aboutConfigApiKeyStatus": "API Key ステータス",

    "app.notice.methodCardRunInProgress": "Method Card の Run は既に進行中です。",
    "app.notice.runCompleted": "Run 完了。",
    "app.notice.runFailed": "Run 失敗。",
    "app.notice.markInterrupted": "Run を中断として記録しました。新しい Run を開始できます。",
    "app.notice.markInterruptedAction": "Mark Interrupted",
    "app.notice.apiKeyLoaded": "macOS Keychain から API Key を復元しました。",
    "app.notice.apiKeyLoadFailed": "API Key の読み込みに失敗：{message}",
    "app.notice.localSaveFailed": "ローカル保存失敗：{message}",
    "app.notice.promptOverrideSaved": "Method Card の prompt override を保存しました。",
    "app.notice.promptOverrideRequired": "system prompt と user prompt template は必須です。",
    "app.notice.sourceEmpty": "Source を空にできません。",
    "app.notice.sourceAdded": "Source を追加しました。",
    "app.notice.contextAdded": "補足コンテキストを追加しました。",
    "app.notice.questionAdded": "追问を追加しました。",
    "app.notice.sourceDeleted": "Source を削除しました。",
    "app.notice.markdownExported": "Markdown をエクスポートしました。",
    "app.notice.markdownExportFailed": "Markdown エクスポート失敗：{message}",
    "app.notice.jsonCopied": "JSON をコピーしました。",
    "app.notice.copyFailed": "コピー失敗：{message}",
    "app.notice.fileSourcesAdded": "{count} 個のファイル Source を追加しました。",
    "app.notice.fileSourceFailed": "{message}",
    "app.notice.tauriRequired":
      "通常のブラウザセッションです。モデル呼び出しは `npm run tauri dev` を使用してください。",

    "context.case": "Case",
    "context.saved": "保存済み",
    "context.contextInput": "Context Input",
    "context.chars": "{count} 文字",
    "context.placeholder":
      "資料・プロダクトアイデア・顧客ヒアリング・議事録などを貼り付け、資料 / 補足 / 追问 として追加できます。",
    "context.addText": "資料を追加",
    "context.addContext": "補足を追加",
    "context.addQuestion": "追问を追加",
    "context.clear": "クリア",
    "context.addFile": "TXT / MD / PDF テキストを追加",
    "context.sources": "Sources",
    "context.emptySources": "Source はありません。",
    "context.delete": "削除",

    "rack.title": "メソッドカートリッジ ラック",
    "rack.appName": "Pixel Knowledge Lab",
    "rack.cards": "Cards",
    "rack.sourcesCount": "{count} sources",
    "rack.runHistory": "Run History",
    "rack.runHistorySaved": "{count} saved",
    "rack.runHistoryEmpty": "保存された Run はありません。",
    "rack.inputContract": "Input Contract",
    "rack.outputViews": "Output Views",
    "rack.runButton": "Run Card",
    "rack.runningButton": "Running",
    "rack.compactMode": "コンパクト出力",
    "rack.compactModeHint": "選択中の ontology カードにコンパクト用プロンプトを使用させます：ノード ≤5 / エッジ ≤5 / claims ≤4 / evidence ≤3 / 開放問題 ≤2 / メモ 4 セクション。JSON 切り詰めのリスクを下げます。ontology カード以外では無効です。",
    "rack.compactModeOn": "オン",
    "rack.compactModeOff": "オフ",
    "rack.compactModeUnavailable": "現在のカードにはコンパクト出力テンプレートがありません。",
    "rack.status.idle": "Idle",
    "rack.status.running": "Running",
    "rack.status.success": "Success · {seconds}s",
    "rack.status.error": "Failed",
    "rack.processing.title": "処理状況",
    "rack.processing.status.running": "実行中",
    "rack.processing.status.success": "完了",
    "rack.processing.status.error": "失敗",
    "rack.processing.failureReason": "失敗理由",
    "rack.processing.sessionCreated": "Session created",
    "rack.processing.readingContext": "コンテキスト資料を読み取り中",
    "rack.processing.callingMethodCard": "Method Card を呼び出し中：{cardName}",
    "rack.processing.decomposingStructure": "オブジェクト・関係・制約を分解中",
    "rack.processing.generatingStructuredOutput": "構造化出力を生成中",
    "rack.processing.completed": "最終結果の生成が完了",
    "rack.promptDetailTitle": "Prompt Detail",
    "rack.promptDetailVersion": "Version",
    "rack.promptDetailModelPolicy": "Model Policy",
    "rack.promptDetailInputContract": "Input Contract",
    "rack.promptDetailProcessSteps": "Process Steps",
    "rack.promptDetailLocalOverride": "Local Override",
    "rack.promptDetailContract": "Contract / Prompt",
    "rack.promptDetailSystem": "System Prompt",
    "rack.promptDetailUser": "User Prompt Template",
    "rack.promptDetailSchema": "Output Schema",
    "rack.promptDetailEdit": "編集",
    "rack.promptDetailCancel": "キャンセル",
    "rack.promptDetailSave": "保存",
    "rack.promptDetailNoSystem": "このカードには system prompt がありません。",
    "rack.promptDetailNoUser": "このカードには user prompt template がありません。",

    "artifact.title": "Artifact Workspace",
    "artifact.awaiting": "Run 待ち",
    "artifact.view.graph": "Graph",
    "artifact.view.memo": "Memo",
    "artifact.view.prop": "Prop",
    "artifact.view.json": "JSON",
    "artifact.exportMd": "MD",
    "artifact.settings": "Settings",
    "artifact.empty": "Artifact はまだありません。",
    "artifact.running": "Ontology Card 実行中…",
    "artifact.runFailed": "Run Failed",
    "artifact.rawOutput": "Raw Output Preview",
    "artifact.inspectorTitle": "Node Inspector",
    "artifact.inspectorEmpty":
      "Graph ノードを選択すると、種別・参照・関係を表示します。",
    "artifact.inspectorType": "Type",
    "artifact.inspectorConfidence": "Confidence",
    "artifact.inspectorDescription": "Description",
    "artifact.inspectorSourceRefs": "Source Refs",
    "artifact.inspectorNoSourceRefs": "Source 参照はありません。",
    "artifact.inspectorRelatedEdges": "Related Edges",
    "artifact.inspectorNoEdges": "関連するエッジはありません。",
  },
};

function isSupportedLanguage(value: string | undefined | null): value is Language {
  return value === "zh" || value === "en" || value === "ja";
}

export function normalizeLanguage(value: string | undefined | null): Language {
  return isSupportedLanguage(value) ? value : DEFAULT_LANGUAGE;
}

function format(template: string, params?: Record<string, string | number>) {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = params[key];
    return value === undefined || value === null ? match : String(value);
  });
}

export interface Translator {
  (key: string, params?: Record<string, string | number>): string;
  t: (key: string, params?: Record<string, string | number>) => string;
  language: Language;
}

export function createTranslator(language: Language): Translator {
  const table = RESOURCE[language] ?? RESOURCE[DEFAULT_LANGUAGE];
  const translate = (key: string, params?: Record<string, string | number>) => {
    const value = table[key];
    if (value === undefined) {
      return RESOURCE[DEFAULT_LANGUAGE][key] ?? key;
    }
    return format(value, params);
  };
  const translator = translate as Translator;
  translator.t = translate;
  translator.language = language;
  return translator;
}

const LANGUAGE_LISTENER_KEY = "__pixelKnowledgeLabLanguageListeners__";

type Listener = (language: Language) => void;

interface LanguageBus {
  language: Language;
  subscribe(listener: Listener): () => void;
  setLanguage(next: Language): void;
}

function ensureLanguageBus(): LanguageBus {
  const globalRef = globalThis as unknown as { [LANGUAGE_LISTENER_KEY]?: LanguageBus };
  if (globalRef[LANGUAGE_LISTENER_KEY]) {
    return globalRef[LANGUAGE_LISTENER_KEY]!;
  }

  const listeners = new Set<Listener>();
  const initial = normalizeLanguage(readInitialLanguage());
  const bus: LanguageBus = {
    language: initial,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setLanguage(next) {
      const normalized = normalizeLanguage(next);
      if (bus.language === normalized) return;
      bus.language = normalized;
      writeInitialLanguage(normalized);
      listeners.forEach((listener) => listener(normalized));
    },
  };
  globalRef[LANGUAGE_LISTENER_KEY] = bus;
  return bus;
}

const LANGUAGE_STORAGE_KEY = "pixel-knowledge-lab:language";

function readInitialLanguage(): string | undefined {
  try {
    return globalThis.localStorage?.getItem(LANGUAGE_STORAGE_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

function writeInitialLanguage(language: Language) {
  try {
    globalThis.localStorage?.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // ignore quota / privacy mode failures — language remains in memory
  }
}

export function getCurrentLanguage(): Language {
  return ensureLanguageBus().language;
}

export function setCurrentLanguage(next: Language) {
  ensureLanguageBus().setLanguage(next);
}

export function useTranslator(): Translator {
  const bus = useMemo(() => ensureLanguageBus(), []);
  const language = useSyncExternalStore(
    bus.subscribe,
    () => bus.language,
    () => bus.language,
  );
  return useMemo(() => createTranslator(language), [language]);
}

export function useLanguage(): [Language, (next: Language) => void] {
  const bus = useMemo(() => ensureLanguageBus(), []);
  const language = useSyncExternalStore(
    bus.subscribe,
    () => bus.language,
    () => bus.language,
  );
  const setLanguage = useCallback((next: Language) => {
    bus.setLanguage(next);
  }, [bus]);
  return [language, setLanguage];
}
