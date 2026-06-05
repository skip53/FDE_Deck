import { useEffect, useMemo, useState } from "react";
import type { MethodCard, ModelSettings, Run, RunStatus } from "../types";

interface MethodCartridgeRackProps {
  cards: MethodCard[];
  selectedCard: MethodCard;
  selectedCardId: string;
  settings: ModelSettings;
  apiKey: string;
  sourcesCount: number;
  runs: Run[];
  selectedRunId?: string;
  runStatus: RunStatus;
  durationMs?: number;
  validationMessage: string;
  onSelectCard: (cardId: string) => void;
  onSettingsChange: (settings: ModelSettings) => void;
  onApiKeyChange: (value: string) => void;
  onSavePromptOverride: (cardId: string, system: string, userTemplate: string) => boolean;
  onSelectRun: (runId: string) => void;
  onRun: () => void;
  onMarkRunInterrupted: () => void;
}

function statusLabel(status: RunStatus, durationMs?: number) {
  if (status === "running") return "Running";
  if (status === "success") return durationMs ? `Success · ${Math.round(durationMs / 1000)}s` : "Success";
  if (status === "error") return "Failed";
  return "Idle";
}

function formatUpdatedAt(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

function formatRunTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString([], {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function runStatusTone(status: RunStatus) {
  if (status === "success") return "text-[#b2c8b7]";
  if (status === "error") return "text-[#ffd29c]";
  if (status === "running") return "text-[#c49a32]";
  return "text-[#aeb5aa]";
}

function parseMaxTokens(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? Math.floor(parsed) : undefined;
}

export function MethodCartridgeRack({
  cards,
  selectedCard,
  selectedCardId,
  settings,
  apiKey,
  sourcesCount,
  runs,
  selectedRunId,
  runStatus,
  durationMs,
  validationMessage,
  onSelectCard,
  onSettingsChange,
  onApiKeyChange,
  onSavePromptOverride,
  onSelectRun,
  onRun,
  onMarkRunInterrupted,
}: MethodCartridgeRackProps) {
  const canRun = !validationMessage && runStatus !== "running";
  const sortedRuns = useMemo(
    () =>
      [...runs].sort(
        (left, right) => Date.parse(right.startedAt) - Date.parse(left.startedAt),
      ),
    [runs],
  );
  const [detailCardId, setDetailCardId] = useState<string | undefined>();
  const [isEditingPrompt, setIsEditingPrompt] = useState(false);
  const [draftSystem, setDraftSystem] = useState("");
  const [draftUserTemplate, setDraftUserTemplate] = useState("");
  const detailCard = useMemo(
    () => cards.find((card) => card.id === detailCardId),
    [cards, detailCardId],
  );

  useEffect(() => {
    if (!detailCard || isEditingPrompt) return;
    setDraftSystem(detailCard.promptChain?.system ?? "");
    setDraftUserTemplate(detailCard.promptChain?.userTemplate ?? "");
  }, [detailCard, isEditingPrompt]);

  function openPromptDetail(card: MethodCard) {
    setDetailCardId(card.id);
    setIsEditingPrompt(false);
    setDraftSystem(card.promptChain?.system ?? "");
    setDraftUserTemplate(card.promptChain?.userTemplate ?? "");
  }

  function startPromptEditing() {
    if (!detailCard?.promptChain) return;
    setDraftSystem(detailCard.promptChain.system);
    setDraftUserTemplate(detailCard.promptChain.userTemplate);
    setIsEditingPrompt(true);
  }

  function cancelPromptEditing() {
    setDraftSystem(detailCard?.promptChain?.system ?? "");
    setDraftUserTemplate(detailCard?.promptChain?.userTemplate ?? "");
    setIsEditingPrompt(false);
  }

  function savePromptOverride() {
    if (!detailCard?.promptChain) return;
    const saved = onSavePromptOverride(detailCard.id, draftSystem, draftUserTemplate);
    if (saved) setIsEditingPrompt(false);
  }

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
        <label className="mt-3 block">
          <span className="text-[11px] font-bold uppercase text-[#b2c8b7]">Max Tokens · Optional</span>
          <input
            className="mt-1 w-full border border-[#687064] bg-[#141814] px-2 py-2 text-sm text-[#fffaf0] outline-none focus:border-[#c49a32]"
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
            placeholder={String(selectedCard.modelPolicy.recommendedMaxTokens ?? "")}
          />
          <span className="mt-1 block text-[10px] font-bold text-[#aeb5aa]">
            Empty uses card default
            {selectedCard.modelPolicy.recommendedMaxTokens
              ? ` (${selectedCard.modelPolicy.recommendedMaxTokens})`
              : ""}
            .
          </span>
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
                onDoubleClick={() => openPromptDetail(card)}
                aria-pressed={selected}
                type="button"
              >
                <span className="flex items-center justify-between gap-2 text-[10px] font-black uppercase">
                  <span>{card.status === "available" ? "Runnable" : "Coming Soon"}</span>
                  {card.promptOverride ? <span>Local</span> : null}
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
          {selectedCard.promptOverride ? (
            <p className="mt-2 border border-[#c49a32] px-2 py-1 text-[10px] font-black uppercase text-[#ffd29c]">
              Local Prompt Override · {formatUpdatedAt(selectedCard.promptOverride.updatedAt)}
            </p>
          ) : null}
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

        <section className="mt-4 border border-[#596258] bg-[#141814] p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-black uppercase text-[#b2c8b7]">Run History</p>
            <span className="text-[10px] font-bold uppercase text-[#aeb5aa]">
              {runs.length} saved
            </span>
          </div>
          {sortedRuns.length === 0 ? (
            <p className="mt-2 text-xs leading-5 text-[#aeb5aa]">No saved Runs yet.</p>
          ) : (
            <div className="mt-2 max-h-44 space-y-2 overflow-auto pr-1">
              {sortedRuns.map((run) => {
                const selected = run.id === selectedRunId;
                return (
                  <button
                    key={run.id}
                    className={`w-full border p-2 text-left ${
                      selected
                        ? "border-[#c49a32] bg-[#fffaf0] text-[#20251f] shadow-[3px_3px_0_#c49a32]"
                        : "border-[#596258] bg-[#20251f] text-[#fffaf0]"
                    }`}
                    onClick={() => onSelectRun(run.id)}
                    type="button"
                  >
                    <span className="flex items-center justify-between gap-2 text-[10px] font-black uppercase">
                      <span className={selected ? "text-[#20251f]" : runStatusTone(run.status)}>
                        {run.status}
                      </span>
                      <span>{formatRunTime(run.startedAt)}</span>
                    </span>
                    <span className="mt-1 block truncate text-xs font-bold">
                      {run.cardId}@{run.cardVersion}
                    </span>
                    {run.error ? (
                      <span className="mt-1 block truncate text-[11px] text-[#7b3f2a]">
                        {run.error}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </section>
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

      {detailCard ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[rgba(32,37,31,0.58)] p-5 text-[#20251f]">
          <section className="grid max-h-[88vh] w-[min(980px,calc(100vw-40px))] grid-cols-[280px_minmax(0,1fr)] overflow-hidden border border-[#232821] bg-[#fffaf0] shadow-[8px_8px_0_#232821]">
            <aside className="border-r border-[#232821] bg-[#f5efe2] p-4">
              <p className="text-[11px] font-black uppercase text-[#6f5f35]">Prompt Detail</p>
              <h3 className="mt-2 text-2xl font-black leading-tight">{detailCard.name}</h3>
              <p className="mt-3 text-sm leading-6">{detailCard.purpose}</p>
              <div className="mt-4 space-y-3 text-xs leading-5">
                <div>
                  <p className="text-[10px] font-black uppercase text-[#6f5f35]">Version</p>
                  <p className="mt-1 font-bold">{detailCard.version}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-[#6f5f35]">Model Policy</p>
                  <p className="mt-1 font-bold">
                    Temp {detailCard.modelPolicy.defaultTemperature}
                    {detailCard.modelPolicy.recommendedMaxTokens
                      ? ` · ${detailCard.modelPolicy.recommendedMaxTokens} max tokens`
                      : ""}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-[#6f5f35]">Input Contract</p>
                  <ul className="mt-1 space-y-1">
                    {detailCard.inputContract.map((item) => (
                      <li key={item}>- {item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-[#6f5f35]">Process Steps</p>
                  <ol className="mt-1 space-y-1">
                    {detailCard.processSteps.map((item, index) => (
                      <li key={item}>
                        {index + 1}. {item}
                      </li>
                    ))}
                  </ol>
                </div>
                {detailCard.promptOverride ? (
                  <div className="border border-[#c49a32] bg-[#fffaf0] p-2">
                    <p className="text-[10px] font-black uppercase text-[#6f5f35]">
                      Local Override
                    </p>
                    <p className="mt-1 font-bold">{formatUpdatedAt(detailCard.promptOverride.updatedAt)}</p>
                  </div>
                ) : null}
              </div>
            </aside>

            <div className="flex min-h-0 flex-col">
              <header className="flex h-[58px] items-center justify-between border-b border-[#232821] px-4">
                <p className="text-[11px] font-black uppercase text-[#6f5f35]">
                  Contract / Prompt
                </p>
                <button
                  className="border border-[#232821] bg-[#f5efe2] px-3 py-2 text-xs font-black uppercase"
                  onClick={() => {
                    setDetailCardId(undefined);
                    setIsEditingPrompt(false);
                  }}
                  type="button"
                >
                  关闭
                </button>
              </header>

              <div className="min-h-0 flex-1 overflow-auto p-4">
                <section>
                  <p className="text-[11px] font-black uppercase text-[#6f5f35]">System Prompt</p>
                  {isEditingPrompt ? (
                    <textarea
                      className="mt-2 h-36 w-full resize-none border border-[#232821] bg-[#fffaf0] p-3 font-mono text-xs leading-5 outline-none focus:border-[#c49a32]"
                      value={draftSystem}
                      onChange={(event) => setDraftSystem(event.currentTarget.value)}
                      spellCheck={false}
                    />
                  ) : (
                    <pre className="mt-2 max-h-44 overflow-auto whitespace-pre-wrap border border-[#d1c7b5] bg-[#f5efe2] p-3 font-mono text-xs leading-5">
                      {detailCard.promptChain?.system || "No system prompt for this card."}
                    </pre>
                  )}
                </section>

                <section className="mt-4">
                  <p className="text-[11px] font-black uppercase text-[#6f5f35]">
                    User Prompt Template
                  </p>
                  {isEditingPrompt ? (
                    <textarea
                      className="mt-2 h-72 w-full resize-y border border-[#232821] bg-[#fffaf0] p-3 font-mono text-xs leading-5 outline-none focus:border-[#c49a32]"
                      value={draftUserTemplate}
                      onChange={(event) => setDraftUserTemplate(event.currentTarget.value)}
                      spellCheck={false}
                    />
                  ) : (
                    <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap border border-[#d1c7b5] bg-[#f5efe2] p-3 font-mono text-xs leading-5">
                      {detailCard.promptChain?.userTemplate || "No user prompt template for this card."}
                    </pre>
                  )}
                </section>

                <section className="mt-4">
                  <p className="text-[11px] font-black uppercase text-[#6f5f35]">Output Schema</p>
                  <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap border border-[#d1c7b5] bg-[#f5efe2] p-3 font-mono text-xs leading-5">
                    {detailCard.outputSchema}
                  </pre>
                </section>
              </div>

              <footer className="flex h-[62px] items-center justify-end gap-2 border-t border-[#232821] px-4">
                {isEditingPrompt ? (
                  <>
                    <button
                      className="border border-[#232821] bg-[#f5efe2] px-4 py-2 text-xs font-black uppercase"
                      onClick={cancelPromptEditing}
                      type="button"
                    >
                      取消
                    </button>
                    <button
                      className="border border-[#232821] bg-[#c49a32] px-4 py-2 text-xs font-black uppercase shadow-[3px_3px_0_#232821]"
                      onClick={savePromptOverride}
                      type="button"
                    >
                      保存
                    </button>
                  </>
                ) : (
                  <button
                    className="border border-[#232821] bg-[#c49a32] px-4 py-2 text-xs font-black uppercase shadow-[3px_3px_0_#232821] disabled:cursor-not-allowed disabled:bg-[#d1c7b5] disabled:shadow-none"
                    disabled={!detailCard.promptChain || detailCard.id !== "ontology_v0_1"}
                    onClick={startPromptEditing}
                    type="button"
                  >
                    编辑修改
                  </button>
                )}
              </footer>
            </div>
          </section>
        </div>
      ) : null}
    </aside>
  );
}
