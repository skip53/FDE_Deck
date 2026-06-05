import type { MethodCard, ModelSettings } from "../types";

interface SettingsPanelProps {
  settings: ModelSettings;
  apiKey: string;
  selectedCard: MethodCard;
  onSettingsChange: (settings: ModelSettings) => void;
  onApiKeyChange: (value: string) => void;
  onClose: () => void;
}

function parseMaxTokens(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? Math.floor(parsed) : undefined;
}

export function SettingsPanel({
  settings,
  apiKey,
  selectedCard,
  onSettingsChange,
  onApiKeyChange,
  onClose,
}: SettingsPanelProps) {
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
            <label className="block">
              <span className="text-[11px] font-black uppercase text-[#6f5f35]">API Key · Session</span>
              <input
                className="mt-1 w-full border border-[#232821] bg-[#fffdf7] px-3 py-2 text-sm outline-none focus:shadow-[3px_3px_0_#c49a32]"
                value={apiKey}
                onChange={(event) => onApiKeyChange(event.currentTarget.value)}
                type="password"
                spellCheck={false}
              />
              <span className="mt-1 block text-[10px] text-[#626a5b]">
                仅保存在当前会话，刷新后清除
              </span>
            </label>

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
