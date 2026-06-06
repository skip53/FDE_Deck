import type { MethodCard, ModelSettings } from "../types";

export type ApiKeySaveState = "idle" | "saving" | "saved" | "error";

interface SettingsPanelProps {
  settings: ModelSettings;
  apiKey: string;
  selectedCard: MethodCard;
  secureStorageAvailable: boolean;
  apiKeySaveState: ApiKeySaveState;
  apiKeySaveError?: string;
  onSettingsChange: (settings: ModelSettings) => void;
  onApiKeyChange: (value: string) => void;
  onClearApiKey: () => void;
  onClose: () => void;
}

function parseMaxTokens(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? Math.floor(parsed) : undefined;
}

function apiKeyStatusLabel(
  state: ApiKeySaveState,
  secureStorageAvailable: boolean,
  errorMessage: string | undefined,
) {
  if (!secureStorageAvailable) {
    return "未启用安全存储（仅当前会话）";
  }
  if (state === "saving") return "正在保存到 macOS Keychain…";
  if (state === "saved") return "已加密保存到 macOS Keychain";
  if (state === "error") {
    return `Keychain 保存失败：${errorMessage ?? "未知错误"}`;
  }
  return "等待保存";
}

function apiKeyStatusTone(
  state: ApiKeySaveState,
  secureStorageAvailable: boolean,
): string {
  if (!secureStorageAvailable) return "text-[#a05c2a]";
  if (state === "error") return "text-[#a23a2a]";
  if (state === "saved") return "text-[#3a6b3a]";
  if (state === "saving") return "text-[#6f5f35]";
  return "text-[#626a5b]";
}

export function SettingsPanel({
  settings,
  apiKey,
  selectedCard,
  secureStorageAvailable,
  apiKeySaveState,
  apiKeySaveError,
  onSettingsChange,
  onApiKeyChange,
  onClearApiKey,
  onClose,
}: SettingsPanelProps) {
  const statusLabel = apiKeyStatusLabel(
    apiKeySaveState,
    secureStorageAvailable,
    apiKeySaveError,
  );
  const statusTone = apiKeyStatusTone(apiKeySaveState, secureStorageAvailable);
  const helperLine = secureStorageAvailable
    ? "已加密保存到 macOS Keychain，重启后保留"
    : "未启用安全存储：仅在当前会话保留（请使用 Tauri 桌面壳以启用 macOS Keychain 持久化）";

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[rgba(32,37,31,0.58)] p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="max-h-[88vh] w-[min(480px,calc(100vw-40px))] overflow-hidden border border-[#232821] bg-[#fffaf0] shadow-[8px_8px_0_#232821]">
        {/* Header */}
        <header className="flex h-[58px] items-center justify-between border-b border-[#232821] bg-[#20251f] px-5">
          <p className="text-[11px] font-black uppercase text-[#b2c8b7]">Model Settings</p>
          <button
            className="border border-[#596258] bg-[#2b312b] px-3 py-1 text-xs font-black uppercase text-[#fffaf0] transition hover:border-[#fffaf0]"
            onClick={onClose}
            type="button"
          >
            关闭
          </button>
        </header>

        {/* Body */}
        <div className="overflow-auto p-5">
          <section className="space-y-4">
            {/* Base URL */}
            <label className="block">
              <span className="text-[11px] font-black uppercase text-[#6f5f35]">Base URL</span>
              <input
                className="mt-1 w-full border border-[#232821] bg-[#fffdf7] px-3 py-2 text-sm outline-none focus:shadow-[3px_3px_0_#c49a32]"
                value={settings.baseUrl}
                onChange={(event) =>
                  onSettingsChange({ ...settings, baseUrl: event.currentTarget.value })
                }
                placeholder="https://openrouter.ai/api/v1"
                spellCheck={false}
              />
              <span className="mt-1 block text-[10px] text-[#626a5b]">
                OpenRouter: https://openrouter.ai/api/v1
              </span>
            </label>

            {/* Model */}
            <label className="block">
              <span className="text-[11px] font-black uppercase text-[#6f5f35]">Model</span>
              <input
                className="mt-1 w-full border border-[#232821] bg-[#fffdf7] px-3 py-2 text-sm outline-none focus:shadow-[3px_3px_0_#c49a32]"
                value={settings.model}
                onChange={(event) =>
                  onSettingsChange({ ...settings, model: event.currentTarget.value })
                }
                placeholder="openai/gpt-5.2"
                spellCheck={false}
              />
              <span className="mt-1 block text-[10px] text-[#626a5b]">
                OpenRouter models usually include a provider prefix, e.g. openai/...
              </span>
            </label>

            {/* API Key */}
            <div className="block">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black uppercase text-[#6f5f35]">
                  API Key · {secureStorageAvailable ? "Keychain" : "Session"}
                </span>
                {secureStorageAvailable && apiKey ? (
                  <button
                    type="button"
                    onClick={onClearApiKey}
                    className="border border-[#232821] bg-[#fffdf7] px-2 py-[2px] text-[10px] font-black uppercase text-[#6f5f35] transition hover:bg-[#c49a32] hover:text-[#20251f]"
                  >
                    清除
                  </button>
                ) : null}
              </div>
              <input
                className="mt-1 w-full border border-[#232821] bg-[#fffdf7] px-3 py-2 text-sm outline-none focus:shadow-[3px_3px_0_#c49a32]"
                value={apiKey}
                onChange={(event) => onApiKeyChange(event.currentTarget.value)}
                type="password"
                spellCheck={false}
                autoComplete="off"
              />
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="text-[10px] text-[#626a5b]">{helperLine}</span>
                <span className={`shrink-0 text-[10px] font-bold ${statusTone}`}>
                  {statusLabel}
                </span>
              </div>
            </div>

            {/* Temperature */}
            <label className="block">
              <span className="text-[11px] font-black uppercase text-[#6f5f35]">
                Temperature · {settings.temperature.toFixed(1)}
              </span>
              <input
                className="mt-2 w-full accent-[#c49a32]"
                min={0}
                max={2}
                step={0.1}
                type="range"
                value={settings.temperature}
                onChange={(event) =>
                  onSettingsChange({
                    ...settings,
                    temperature: Number(event.currentTarget.value),
                  })
                }
              />
            </label>

            {/* Max Tokens */}
            <label className="block">
              <span className="text-[11px] font-black uppercase text-[#6f5f35]">Max Tokens · Optional</span>
              <input
                className="mt-1 w-full border border-[#232821] bg-[#fffdf7] px-3 py-2 text-sm outline-none focus:shadow-[3px_3px_0_#c49a32]"
                min={1}
                step={500}
                type="number"
                value={settings.maxTokens ?? ""}
                onChange={(event) =>
                  onSettingsChange({
                    ...settings,
                    maxTokens: parseMaxTokens(event.currentTarget.value),
                  })
                }
                placeholder={
                  selectedCard.modelPolicy.recommendedMaxTokens
                    ? String(selectedCard.modelPolicy.recommendedMaxTokens)
                    : ""
                }
              />
              <span className="mt-1 block text-[10px] text-[#626a5b]">
                空值使用卡片默认值
                {selectedCard.modelPolicy.recommendedMaxTokens
                  ? ` (${selectedCard.modelPolicy.recommendedMaxTokens})`
                  : ""}
              </span>
            </label>
          </section>
        </div>
      </section>
    </div>
  );
}
