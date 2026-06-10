import { useMemo, useState } from "react";
import type {
  ExecutionSettings,
  MethodCard,
  ModelSettings,
  ProviderPreset,
} from "../types";
import { PROVIDER_PRESETS } from "../lib/runtime/executionMode";
import { useTranslator, type Language } from "../lib/i18n";

export type ApiKeySaveState = "idle" | "saving" | "saved" | "error";

export type SettingsTab = "model" | "cards" | "language" | "about";

interface SettingsPanelProps {
  settings: ModelSettings;
  execution: ExecutionSettings;
  apiKey: string;
  secureStorageAvailable: boolean;
  apiKeySaveState: ApiKeySaveState;
  apiKeySaveError?: string;
  cards: MethodCard[];
  selectedCard: MethodCard;
  appVersion: string;
  runtimeLabel: string;
  isTauri: boolean;
  onSettingsChange: (settings: ModelSettings) => void;
  onExecutionChange: (execution: ExecutionSettings) => void;
  onApiKeyChange: (value: string) => void;
  onClearApiKey: () => void;
  onLanguageChange: (language: Language) => void;
  onOpenPromptDetail: (cardId: string) => void;
  onClose: () => void;
}

function parseMaxTokens(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? Math.floor(parsed) : undefined;
}

function apiKeyStatusLabelKey(
  state: ApiKeySaveState,
  secureStorageAvailable: boolean,
): string {
  if (!secureStorageAvailable) return "settings.apiKeyStatus.sessionOnly";
  if (state === "saving") return "settings.apiKeyStatus.saving";
  if (state === "saved") return "settings.apiKeyStatus.saved";
  if (state === "error") return "settings.apiKeyStatus.error";
  return "settings.apiKeyStatus.idle";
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

const TABS: Array<{ id: SettingsTab; i18nKey: string }> = [
  { id: "model", i18nKey: "settings.tab.model" },
  { id: "cards", i18nKey: "settings.tab.cards" },
  { id: "language", i18nKey: "settings.tab.language" },
  { id: "about", i18nKey: "settings.tab.about" },
];

const LANGUAGE_OPTIONS: Array<{ value: Language; i18nKey: string }> = [
  { value: "zh", i18nKey: "settings.language.zh" },
  { value: "en", i18nKey: "settings.language.en" },
  { value: "ja", i18nKey: "settings.language.ja" },
];

export function SettingsPanel({
  settings,
  execution,
  apiKey,
  secureStorageAvailable,
  apiKeySaveState,
  apiKeySaveError,
  cards,
  selectedCard,
  appVersion,
  runtimeLabel,
  isTauri,
  onSettingsChange,
  onExecutionChange,
  onApiKeyChange,
  onClearApiKey,
  onLanguageChange,
  onOpenPromptDetail,
  onClose,
}: SettingsPanelProps) {
  const t = useTranslator();
  const [activeTab, setActiveTab] = useState<SettingsTab>("model");
  const statusKey = apiKeyStatusLabelKey(apiKeySaveState, secureStorageAvailable);
  const statusLabel = t(statusKey, {
    message: apiKeySaveError ?? "",
  });
  const statusTone = apiKeyStatusTone(apiKeySaveState, secureStorageAvailable);
  const helperLine = secureStorageAvailable
    ? t("settings.apiKeyHelperKeychain")
    : t("settings.apiKeyHelperSession");
  const isCli = execution.mode === "localCli";
  const fieldsDisabled = isCli;

  function handleExecutionModeChange(mode: ExecutionSettings["mode"]) {
    if (mode === "localCli") {
      onExecutionChange({ ...execution, mode });
      return;
    }
    onExecutionChange({ ...execution, mode });
  }

  function handleProviderChange(preset: ProviderPreset) {
    if (preset === "custom") {
      onExecutionChange({ ...execution, provider: preset });
      return;
    }
    const profile = PROVIDER_PRESETS[preset];
    onExecutionChange({
      ...execution,
      provider: preset,
    });
    if (profile.baseUrl) {
      onSettingsChange({ ...settings, baseUrl: profile.baseUrl });
    }
  }

  const providerOptions = useMemo<Array<{ value: ProviderPreset; label: string }>>(
    () => [
      { value: "openrouter", label: PROVIDER_PRESETS.openrouter.label },
      { value: "openaiCompatible", label: PROVIDER_PRESETS.openaiCompatible.label },
      { value: "custom", label: PROVIDER_PRESETS.custom.label },
    ],
    [],
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[rgba(32,37,31,0.58)] p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className="flex h-[min(720px,calc(100vh-40px))] w-[min(720px,calc(100vw-40px))] flex-col overflow-hidden border border-[#232821] bg-[#fffaf0] shadow-[8px_8px_0_#232821]"
        data-settings-panel="root"
      >
        <header className="flex h-[58px] shrink-0 items-center justify-between border-b border-[#232821] bg-[#20251f] px-5">
          <p className="text-[11px] font-black uppercase text-[#b2c8b7]">
            {t("settings.title")}
          </p>
          <button
            className="border border-[#596258] bg-[#2b312b] px-3 py-1 text-xs font-black uppercase text-[#fffaf0] transition hover:border-[#fffaf0]"
            onClick={onClose}
            data-settings-close
            type="button"
          >
            {t("settings.close")}
          </button>
        </header>

        <div className="flex min-h-0 flex-1">
          <nav className="flex shrink-0 flex-col gap-1 border-r border-[#232821] bg-[#20251f] p-3 text-[#fffaf0]">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-settings-tab={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-w-[140px] border px-3 py-2 text-left text-[11px] font-black uppercase leading-tight tracking-tight ${
                    isActive
                      ? "border-[#fffaf0] bg-[#fffaf0] text-[#20251f] shadow-[3px_3px_0_#c49a32]"
                      : "border-[#596258] bg-[#2b312b] text-[#fffaf0] hover:border-[#fffaf0]"
                  }`}
                >
                  {t(tab.i18nKey)}
                </button>
              );
            })}
          </nav>

          <div className="min-h-0 flex-1 overflow-auto p-5">
            {activeTab === "model" && (
              <ModelTab
                settings={settings}
                execution={execution}
                apiKey={apiKey}
                secureStorageAvailable={secureStorageAvailable}
                apiKeySaveState={apiKeySaveState}
                statusLabel={statusLabel}
                statusTone={statusTone}
                helperLine={helperLine}
                apiKeySaveError={apiKeySaveError}
                fieldsDisabled={fieldsDisabled}
                providerOptions={providerOptions}
                onSettingsChange={onSettingsChange}
                onApiKeyChange={onApiKeyChange}
                onClearApiKey={onClearApiKey}
                onExecutionModeChange={handleExecutionModeChange}
                onProviderChange={handleProviderChange}
                selectedCard={selectedCard}
              />
            )}

            {activeTab === "cards" && (
              <CardsTab
                cards={cards}
                onOpenPromptDetail={(cardId) => {
                  onOpenPromptDetail(cardId);
                  onClose();
                }}
              />
            )}

            {activeTab === "language" && (
              <LanguageTab
                value={execution.language}
                onChange={onLanguageChange}
              />
            )}

            {activeTab === "about" && (
              <AboutTab
                settings={settings}
                execution={execution}
                secureStorageAvailable={secureStorageAvailable}
                apiKey={apiKey}
                appVersion={appVersion}
                runtimeLabel={runtimeLabel}
                isTauri={isTauri}
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

interface ModelTabProps {
  settings: ModelSettings;
  execution: ExecutionSettings;
  apiKey: string;
  secureStorageAvailable: boolean;
  apiKeySaveState: ApiKeySaveState;
  statusLabel: string;
  statusTone: string;
  helperLine: string;
  apiKeySaveError?: string;
  fieldsDisabled: boolean;
  providerOptions: Array<{ value: ProviderPreset; label: string }>;
  selectedCard: MethodCard;
  onSettingsChange: (settings: ModelSettings) => void;
  onApiKeyChange: (value: string) => void;
  onClearApiKey: () => void;
  onExecutionModeChange: (mode: ExecutionSettings["mode"]) => void;
  onProviderChange: (preset: ProviderPreset) => void;
}

function ModelTab({
  settings,
  execution,
  apiKey,
  secureStorageAvailable,
  statusLabel,
  statusTone,
  helperLine,
  fieldsDisabled,
  providerOptions,
  selectedCard,
  onSettingsChange,
  onApiKeyChange,
  onClearApiKey,
  onExecutionModeChange,
  onProviderChange,
}: ModelTabProps) {
  const t = useTranslator();

  return (
    <div className="space-y-4">
      <section>
        <p className="text-[11px] font-black uppercase text-[#6f5f35]">
          {t("settings.executionMode")}
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            data-exec-mode="byok"
            onClick={() => onExecutionModeChange("byok")}
            className={`border p-3 text-left ${
              execution.mode === "byok"
                ? "border-[#c49a32] bg-[#fffaf0] shadow-[3px_3px_0_#c49a32]"
                : "border-[#b8b0a0] bg-[#f5efe2]"
            }`}
          >
            <p className="text-[11px] font-black uppercase text-[#6f5f35]">
              {t("settings.executionMode.byok")}
            </p>
            <p className="mt-1 text-xs leading-5 text-[#626a5b]">
              {t("settings.executionMode.byokHint")}
            </p>
          </button>
          <button
            type="button"
            data-exec-mode="localCli"
            onClick={() => onExecutionModeChange("localCli")}
            className={`border p-3 text-left ${
              execution.mode === "localCli"
                ? "border-[#c49a32] bg-[#fffaf0] shadow-[3px_3px_0_#c49a32]"
                : "border-[#b8b0a0] bg-[#f5efe2]"
            }`}
          >
            <p className="text-[11px] font-black uppercase text-[#6f5f35]">
              {t("settings.executionMode.cli")} · Coming Soon
            </p>
            <p className="mt-1 text-xs leading-5 text-[#626a5b]">
              {t("settings.executionMode.cliHint")}
            </p>
          </button>
        </div>
        {fieldsDisabled ? (
          <p className="mt-2 border border-[#c49a32] bg-[#fff5e0] px-2 py-1 text-[11px] font-bold text-[#8a5a22]">
            {t("settings.disabledCli")}
          </p>
        ) : null}
      </section>

      <fieldset
        disabled={fieldsDisabled}
        className={fieldsDisabled ? "space-y-4 opacity-60" : "space-y-4"}
      >
        <label className="block">
          <span className="text-[11px] font-black uppercase text-[#6f5f35]">
            {t("settings.provider")}
          </span>
          <select
            className="mt-1 w-full border border-[#232821] bg-[#fffdf7] px-3 py-2 text-sm outline-none focus:shadow-[3px_3px_0_#c49a32]"
            value={execution.provider}
            onChange={(event) =>
              onProviderChange(event.currentTarget.value as ProviderPreset)
            }
          >
            {providerOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-[11px] font-black uppercase text-[#6f5f35]">
            {t("settings.baseUrl")}
          </span>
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

        <label className="block">
          <span className="text-[11px] font-black uppercase text-[#6f5f35]">
            {t("settings.model")}
          </span>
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

        <div className="block">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase text-[#6f5f35]">
              {secureStorageAvailable
                ? t("settings.apiKeyKeychain")
                : t("settings.apiKeySession")}
            </span>
            {secureStorageAvailable && apiKey ? (
              <button
                type="button"
                onClick={onClearApiKey}
                className="border border-[#232821] bg-[#fffdf7] px-2 py-[2px] text-[10px] font-black uppercase text-[#6f5f35] transition hover:bg-[#c49a32] hover:text-[#20251f]"
              >
                {t("settings.apiKeyClear")}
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

        <label className="block">
          <span className="text-[11px] font-black uppercase text-[#6f5f35]">
            {t("settings.temperature", { value: settings.temperature.toFixed(1) })}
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

        <label className="block">
          <span className="text-[11px] font-black uppercase text-[#6f5f35]">
            {t("settings.maxTokens")}
          </span>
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
            {t("settings.maxTokensHelper")}
            {selectedCard.modelPolicy.recommendedMaxTokens
              ? ` (${selectedCard.modelPolicy.recommendedMaxTokens})`
              : ""}
          </span>
        </label>
      </fieldset>
    </div>
  );
}

interface CardsTabProps {
  cards: MethodCard[];
  onOpenPromptDetail: (cardId: string) => void;
}

function CardsTab({ cards, onOpenPromptDetail }: CardsTabProps) {
  const t = useTranslator();

  return (
    <div className="space-y-4">
      <header>
        <p className="text-[11px] font-black uppercase text-[#6f5f35]">
          {t("settings.cardsTitle")}
        </p>
        <p className="mt-2 text-sm leading-6 text-[#626a5b]">
          {t("settings.cardsDescription")}
        </p>
      </header>

      <div className="space-y-3">
        {cards.map((card) => {
          const isAvailable = card.status === "available";
          return (
            <article
              key={card.id}
              className="border border-[#b8b0a0] bg-[#f5efe2] p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-black">{card.name}</p>
                  <p className="mt-1 text-[10px] font-black uppercase text-[#6f5f35]">
                    {isAvailable
                      ? t("settings.cardStatusAvailable")
                      : t("settings.cardStatusComingSoon")}
                    {" · "}
                    {t("settings.cardVersion")} {card.version}
                  </p>
                </div>
                {card.promptOverride ? (
                  <span className="border border-[#c49a32] bg-[#fff5e0] px-2 py-[2px] text-[10px] font-black uppercase text-[#8a5a22]">
                    {t("settings.cardHasOverride")}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-xs leading-5 text-[#626a5b]">{card.purpose}</p>
              <div className="mt-3 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => onOpenPromptDetail(card.id)}
                  className="border border-[#232821] bg-[#fffaf0] px-3 py-1 text-[11px] font-black uppercase shadow-[2px_2px_0_#c49a32] hover:bg-[#c49a32] hover:text-[#20251f]"
                >
                  {t("settings.openPromptDetail")}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

interface LanguageTabProps {
  value: Language;
  onChange: (language: Language) => void;
}

function LanguageTab({ value, onChange }: LanguageTabProps) {
  const t = useTranslator();
  return (
    <div className="space-y-4">
      <header>
        <p className="text-[11px] font-black uppercase text-[#6f5f35]">
          {t("settings.languageTitle")}
        </p>
        <p className="mt-2 text-sm leading-6 text-[#626a5b]">
          {t("settings.languageDescription")}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-2">
        {LANGUAGE_OPTIONS.map((option) => {
          const isActive = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              data-language={option.value}
              onClick={() => onChange(option.value)}
              className={`flex items-center justify-between border px-3 py-2 text-left text-sm font-bold ${
                isActive
                  ? "border-[#c49a32] bg-[#fffaf0] shadow-[3px_3px_0_#c49a32]"
                  : "border-[#b8b0a0] bg-[#f5efe2]"
              }`}
            >
              <span>{t(option.i18nKey)}</span>
              {isActive ? (
                <span className="text-[10px] font-black uppercase text-[#c49a32]">
                  ✓
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface AboutTabProps {
  settings: ModelSettings;
  execution: ExecutionSettings;
  secureStorageAvailable: boolean;
  apiKey: string;
  appVersion: string;
  runtimeLabel: string;
  isTauri: boolean;
}

function AboutTab({
  settings,
  execution,
  secureStorageAvailable,
  apiKey,
  appVersion,
  runtimeLabel,
  isTauri,
}: AboutTabProps) {
  const t = useTranslator();
  const apiKeyStatus = secureStorageAvailable
    ? apiKey
      ? t("settings.apiKeyStatus.saved")
      : t("settings.apiKeyStatus.idle")
    : t("settings.apiKeyStatus.sessionOnly");

  return (
    <div className="space-y-4">
      <header>
        <p className="text-[11px] font-black uppercase text-[#6f5f35]">
          {t("settings.aboutTitle")}
        </p>
      </header>

      <dl className="grid grid-cols-1 gap-2">
        <ConfigRow label={t("settings.aboutApp")} value="Pixel Knowledge Lab" />
        <ConfigRow label={t("settings.aboutVersion")} value={appVersion} />
        <ConfigRow
          label={t("settings.aboutRuntime")}
          value={isTauri ? `Tauri · ${runtimeLabel}` : `Browser · ${runtimeLabel}`}
        />
      </dl>

      <section>
        <p className="text-[11px] font-black uppercase text-[#6f5f35]">
          {t("settings.aboutConfig")}
        </p>
        <dl className="mt-2 grid grid-cols-1 gap-2">
          <ConfigRow
            label={t("settings.aboutConfigExecutionMode")}
            value={execution.mode === "byok" ? "BYOK" : "Local CLI"}
          />
          <ConfigRow
            label={t("settings.aboutConfigProvider")}
            value={PROVIDER_PRESETS[execution.provider].label}
          />
          <ConfigRow label={t("settings.aboutConfigBaseUrl")} value={settings.baseUrl || "—"} />
          <ConfigRow label={t("settings.aboutConfigModel")} value={settings.model || "—"} />
          <ConfigRow
            label={t("settings.aboutConfigTemperature")}
            value={settings.temperature.toFixed(1)}
          />
          <ConfigRow
            label={t("settings.aboutConfigMaxTokens")}
            value={
              settings.maxTokens !== undefined ? String(settings.maxTokens) : "—"
            }
          />
          <ConfigRow
            label={t("settings.aboutConfigLanguage")}
            value={t(`settings.language.${execution.language}`)}
          />
          <ConfigRow
            label={t("settings.aboutConfigApiKeyStatus")}
            value={apiKeyStatus}
          />
        </dl>
      </section>
    </div>
  );
}

function ConfigRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border border-[#b8b0a0] bg-[#f5efe2] px-3 py-2">
      <dt className="text-[10px] font-black uppercase text-[#6f5f35]">{label}</dt>
      <dd className="max-w-[60%] truncate text-xs font-bold text-[#20251f]" title={value}>
        {value}
      </dd>
    </div>
  );
}
