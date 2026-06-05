import type { MethodCard, ModelSettings, RunStatus } from "../types";

interface MethodCartridgeRackProps {
  cards: MethodCard[];
  selectedCard: MethodCard;
  selectedCardId: string;
  settings: ModelSettings;
  apiKey: string;
  sourcesCount: number;
  runStatus: RunStatus;
  durationMs?: number;
  validationMessage: string;
  onSelectCard: (cardId: string) => void;
  onSettingsChange: (settings: ModelSettings) => void;
  onApiKeyChange: (value: string) => void;
  onRun: () => void;
  onMarkRunInterrupted: () => void;
}

function statusLabel(status: RunStatus, durationMs?: number) {
  if (status === "running") return "Running";
  if (status === "success") return durationMs ? `Success · ${Math.round(durationMs / 1000)}s` : "Success";
  if (status === "error") return "Failed";
  return "Idle";
}

export function MethodCartridgeRack({
  cards,
  selectedCard,
  selectedCardId,
  settings,
  apiKey,
  sourcesCount,
  runStatus,
  durationMs,
  validationMessage,
  onSelectCard,
  onSettingsChange,
  onApiKeyChange,
  onRun,
  onMarkRunInterrupted,
}: MethodCartridgeRackProps) {
  const canRun = !validationMessage && runStatus !== "running";

  return (
    <aside className="flex min-h-0 flex-col border-r border-[#232821] bg-[#20251f] text-[#fffaf0]">
      <div className="border-b border-[#41483f] p-4">
        <p className="text-[11px] font-black uppercase text-[#b2c8b7]">Method Cartridge Rack</p>
        <h2 className="mt-2 text-2xl font-black leading-none">Pixel Knowledge Lab</h2>
      </div>

      <section className="border-b border-[#41483f] p-4">
        <p className="text-[11px] font-black uppercase text-[#b2c8b7]">Model Settings</p>
        <label className="mt-3 block">
          <span className="text-[11px] font-bold uppercase text-[#b2c8b7]">Base URL</span>
          <input
            className="mt-1 w-full border border-[#687064] bg-[#141814] px-2 py-2 text-sm text-[#fffaf0] outline-none focus:border-[#c49a32]"
            value={settings.baseUrl}
            onChange={(event) =>
              onSettingsChange({ ...settings, baseUrl: event.currentTarget.value })
            }
            placeholder="https://openrouter.ai/api/v1"
            spellCheck={false}
          />
          <span className="mt-1 block text-[10px] font-bold text-[#aeb5aa]">
            OpenRouter: https://openrouter.ai/api/v1
          </span>
        </label>
        <label className="mt-3 block">
          <span className="text-[11px] font-bold uppercase text-[#b2c8b7]">Model</span>
          <input
            className="mt-1 w-full border border-[#687064] bg-[#141814] px-2 py-2 text-sm text-[#fffaf0] outline-none focus:border-[#c49a32]"
            value={settings.model}
            onChange={(event) =>
              onSettingsChange({ ...settings, model: event.currentTarget.value })
            }
            placeholder="openai/gpt-5.2"
            spellCheck={false}
          />
          <span className="mt-1 block text-[10px] font-bold text-[#aeb5aa]">
            OpenRouter models usually include a provider prefix, e.g. openai/...
          </span>
        </label>
        <label className="mt-3 block">
          <span className="text-[11px] font-bold uppercase text-[#b2c8b7]">API Key · Session</span>
          <input
            className="mt-1 w-full border border-[#687064] bg-[#141814] px-2 py-2 text-sm text-[#fffaf0] outline-none focus:border-[#c49a32]"
            value={apiKey}
            onChange={(event) => onApiKeyChange(event.currentTarget.value)}
            type="password"
            spellCheck={false}
          />
        </label>
        <label className="mt-3 block">
          <span className="text-[11px] font-bold uppercase text-[#b2c8b7]">
            Temperature · {settings.temperature.toFixed(1)}
          </span>
          <input
            className="mt-1 w-full accent-[#c49a32]"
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
      </section>

      <section className="min-h-0 flex-1 overflow-auto p-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[11px] font-black uppercase text-[#b2c8b7]">Cards</p>
          <span className="text-[11px] font-bold uppercase text-[#aeb5aa]">{sourcesCount} sources</span>
        </div>
        <div className="space-y-2">
          {cards.map((card) => {
            const selected = card.id === selectedCardId;
            return (
              <button
                key={card.id}
                className={`w-full border p-3 text-left ${
                  selected
                    ? "border-[#fffaf0] bg-[#fffaf0] text-[#20251f] shadow-[4px_4px_0_#c49a32]"
                    : "border-[#596258] bg-[#2b312b] text-[#fffaf0]"
                }`}
                onClick={() => onSelectCard(card.id)}
                type="button"
              >
                <span className="text-[10px] font-black uppercase">
                  {card.status === "available" ? "Runnable" : "Coming Soon"}
                </span>
                <span className="mt-1 block text-base font-black">{card.shortName}</span>
                <span className="mt-1 block text-xs leading-5 opacity-80">{card.purpose}</span>
              </button>
            );
          })}
        </div>

        <article className="mt-4 border border-[#596258] bg-[#141814] p-3">
          <p className="text-[11px] font-black uppercase text-[#b2c8b7]">{selectedCard.name}</p>
          <p className="mt-2 text-xs leading-5 text-[#e4ddcf]">{selectedCard.purpose}</p>
          <div className="mt-3">
            <p className="text-[10px] font-black uppercase text-[#b2c8b7]">Input Contract</p>
            <ul className="mt-1 space-y-1 text-xs leading-5 text-[#e4ddcf]">
              {selectedCard.inputContract.map((item) => (
                <li key={item}>- {item}</li>
              ))}
            </ul>
          </div>
          <div className="mt-3">
            <p className="text-[10px] font-black uppercase text-[#b2c8b7]">Output Views</p>
            <p className="mt-1 text-xs text-[#e4ddcf]">{selectedCard.viewMapping.join(" / ")}</p>
          </div>
        </article>
      </section>

      <div className="border-t border-[#41483f] p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[11px] font-black uppercase text-[#b2c8b7]">
            {statusLabel(runStatus, durationMs)}
          </span>
          <span className="text-[11px] font-bold text-[#aeb5aa]">{selectedCard.version}</span>
        </div>
        <button
          className="w-full border border-[#fffaf0] bg-[#c49a32] px-4 py-3 text-sm font-black uppercase text-[#20251f] shadow-[4px_4px_0_#fffaf0] disabled:cursor-not-allowed disabled:bg-[#6d736b] disabled:text-[#b9bdb5] disabled:shadow-none"
          disabled={!canRun}
          onClick={onRun}
          type="button"
        >
          {runStatus === "running" ? "Running" : "Run Card"}
        </button>
        {validationMessage ? (
          <p className="mt-3 text-xs leading-5 text-[#ffd29c]">{validationMessage}</p>
        ) : null}
        {runStatus === "running" ? (
          <button
            className="mt-3 w-full border border-[#7d8779] px-3 py-2 text-xs font-black uppercase text-[#e4ddcf] transition hover:border-[#fffaf0] hover:text-[#fffaf0]"
            onClick={onMarkRunInterrupted}
            type="button"
          >
            Mark Interrupted
          </button>
        ) : null}
      </div>
    </aside>
  );
}
