import { useEffect, useMemo, useRef, useState } from "react";
import type { MethodCard, Run, RunStatus } from "../types";
import { useTranslator } from "../lib/i18n";
import {
  getRunProcessingStageIndex,
  RUN_PROCESSING_STAGES,
  type RunProcessingDisplay,
} from "../lib/runtime/runProcessingDisplay";

interface MethodCartridgeRackProps {
  cards: MethodCard[];
  selectedCard: MethodCard;
  selectedCardId: string;
  sourcesCount: number;
  runs: Run[];
  selectedRunId?: string;
  runStatus: RunStatus;
  durationMs?: number;
  processingDisplay?: RunProcessingDisplay;
  validationMessage: string;
  requestedDetailCardId?: string;
  compactOutputMode: boolean;
  onToggleCompactOutputMode: (next: boolean) => void;
  onSelectCard: (cardId: string) => void;
  onSavePromptOverride: (cardId: string, system: string, userTemplate: string) => boolean;
  onSelectRun: (runId: string) => void;
  onRun: () => void;
  onMarkRunInterrupted: () => void;
  onReorderCards: (fromIndex: number, toIndex: number) => void;
  onPromptDetailHandled?: () => void;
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

function processingStatusLabelKey(status: RunProcessingDisplay["status"]) {
  if (status === "success") return "rack.processing.status.success";
  if (status === "error") return "rack.processing.status.error";
  return "rack.processing.status.running";
}

function processingStatusTone(status: RunProcessingDisplay["status"]) {
  if (status === "success") return "border-[#b2c8b7] text-[#b2c8b7]";
  if (status === "error") return "border-[#ffd29c] text-[#ffd29c]";
  return "border-[#c49a32] text-[#ffd29c]";
}

function RunProcessingPanel({ display }: { display: RunProcessingDisplay }) {
  const t = useTranslator();
  const currentStageIndex = getRunProcessingStageIndex(display.stage);

  return (
    <section
      aria-live="polite"
      className="mb-3 border border-[#596258] bg-[#141814] p-3"
      data-current-stage={display.stage}
      data-processing-status={display.status}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-black uppercase text-[#b2c8b7]">
          {t("rack.processing.title")}
        </p>
        <span
          className={`shrink-0 border px-2 py-0.5 text-[9px] font-black uppercase ${processingStatusTone(
            display.status,
          )}`}
        >
          {t(processingStatusLabelKey(display.status))}
        </span>
      </div>
      <ol className="mt-2 space-y-1">
        {RUN_PROCESSING_STAGES.map((stage, index) => {
          const reached = index <= currentStageIndex;
          const active = stage.id === display.stage && display.status === "running";
          const label =
            stage.id === "callingMethodCard"
              ? t(stage.labelKey, { cardName: display.cardName })
              : t(stage.labelKey);

          return (
            <li
              className={`grid grid-cols-[10px_minmax(0,1fr)] items-start gap-2 text-[11px] leading-4 ${
                reached ? "text-[#fffaf0]" : "text-[#7d8779]"
              }`}
              key={stage.id}
            >
              <span
                className={`mt-[3px] h-2 w-2 border ${
                  active
                    ? "border-[#c49a32] bg-[#c49a32]"
                    : reached
                      ? "border-[#b2c8b7] bg-[#b2c8b7]"
                      : "border-[#596258]"
                }`}
              />
              <span className={active ? "font-black" : "font-bold"}>{label}</span>
            </li>
          );
        })}
      </ol>
      {display.status === "error" && display.error ? (
        <p className="mt-2 border-t border-[#596258] pt-2 text-[11px] font-bold leading-4 text-[#ffd29c]">
          {t("rack.processing.failureReason")}：{display.error}
        </p>
      ) : null}
    </section>
  );
}

function CompactOutputToggle({
  enabled,
  available,
  onToggle,
}: {
  enabled: boolean;
  available: boolean;
  onToggle: (next: boolean) => void;
}) {
  const t = useTranslator();
  return (
    <section
      className="mb-3 border border-[#596258] bg-[#141814] p-3"
      data-compact-toggle
      data-compact-available={available ? "true" : "false"}
      data-compact-enabled={enabled ? "true" : "false"}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-black uppercase text-[#b2c8b7]">
          {t("rack.compactMode")}
        </p>
        <button
          type="button"
          aria-pressed={enabled}
          disabled={!available}
          onClick={() => onToggle(!enabled)}
          className={`border px-2 py-0.5 text-[10px] font-black uppercase transition ${
            enabled
              ? "border-[#c49a32] bg-[#c49a32] text-[#20251f]"
              : "border-[#596258] bg-[#20251f] text-[#e4ddcf]"
          } disabled:cursor-not-allowed disabled:opacity-50`}
        >
          {enabled ? t("rack.compactModeOn") : t("rack.compactModeOff")}
        </button>
      </div>
      <p className="mt-2 text-[11px] leading-5 text-[#e4ddcf]">
        {t("rack.compactModeHint")}
      </p>
      {!available ? (
        <p className="mt-1 text-[10px] font-bold uppercase text-[#ffd29c]">
          {t("rack.compactModeUnavailable")}
        </p>
      ) : null}
    </section>
  );
}

export function MethodCartridgeRack({
  cards,
  selectedCard,
  selectedCardId,
  sourcesCount,
  runs,
  selectedRunId,
  runStatus,
  durationMs,
  processingDisplay,
  validationMessage,
  requestedDetailCardId,
  compactOutputMode,
  onToggleCompactOutputMode,
  onSelectCard,
  onSavePromptOverride,
  onSelectRun,
  onRun,
  onMarkRunInterrupted,
  onReorderCards,
  onPromptDetailHandled,
}: MethodCartridgeRackProps) {
  const t = useTranslator();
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
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [deltaY, setDeltaY] = useState(0);
  const draggingIdRef = useRef<string | null>(null);
  const draggingIndexRef = useRef<number | null>(null);
  const hoverIndexRef = useRef<number | null>(null);
  const cardHeightRef = useRef(0);
  const dragStartYRef = useRef(0);
  const didDragRef = useRef(false);
  const detailCard = useMemo(
    () => cards.find((card) => card.id === detailCardId),
    [cards, detailCardId],
  );

  // External request to open a specific card's prompt detail (from Settings)
  useEffect(() => {
    if (!requestedDetailCardId) return;
    const target = cards.find((card) => card.id === requestedDetailCardId);
    if (target) {
      setDetailCardId(target.id);
      setIsEditingPrompt(false);
      setDraftSystem(target.promptChain?.system ?? "");
      setDraftUserTemplate(target.promptChain?.userTemplate ?? "");
    }
    onPromptDetailHandled?.();
  }, [requestedDetailCardId, cards, onPromptDetailHandled]);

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

  function handlePointerDown(event: React.PointerEvent<HTMLButtonElement>, index: number) {
    if (event.button !== 0) return; // 只响应左键
    const rect = event.currentTarget.getBoundingClientRect();
    cardHeightRef.current = rect.height;
    dragStartYRef.current = event.clientY;
    didDragRef.current = false;

    draggingIdRef.current = cards[index].id;
    draggingIndexRef.current = index;
    hoverIndexRef.current = index;
    setDraggingId(cards[index].id);
    setDraggingIndex(index);
    setHoverIndex(index);
    setDeltaY(0);

    document.addEventListener("pointermove", handleDocumentPointerMove);
    document.addEventListener("pointerup", handleDocumentPointerUp);
    document.addEventListener("pointercancel", handleDocumentPointerUp);
  }

  function handleDocumentPointerMove(event: PointerEvent) {
    if (draggingIndexRef.current === null) return;
    const dy = event.clientY - dragStartYRef.current;
    if (Math.abs(dy) > 3) didDragRef.current = true;
    setDeltaY(dy);

    const steps = Math.round(dy / cardHeightRef.current);
    const newHover = Math.max(
      0,
      Math.min(cards.length - 1, draggingIndexRef.current + steps),
    );
    if (newHover !== hoverIndexRef.current) {
      hoverIndexRef.current = newHover;
      setHoverIndex(newHover);
    }
  }

  function handleDocumentPointerUp() {
    const fromIndex = draggingIndexRef.current;
    const toIndex = hoverIndexRef.current;
    if (fromIndex !== null && toIndex !== null && fromIndex !== toIndex) {
      onReorderCards(fromIndex, toIndex);
    }

    draggingIdRef.current = null;
    draggingIndexRef.current = null;
    hoverIndexRef.current = null;
    setDraggingId(null);
    setDraggingIndex(null);
    setHoverIndex(null);
    setDeltaY(0);

    document.removeEventListener("pointermove", handleDocumentPointerMove);
    document.removeEventListener("pointerup", handleDocumentPointerUp);
    document.removeEventListener("pointercancel", handleDocumentPointerUp);

    // 延后清空 didDrag，避免 React 同步触发的 onClick 误判
    setTimeout(() => {
      didDragRef.current = false;
    }, 0);
  }

  const statusLabelText =
    runStatus === "running"
      ? t("rack.status.running")
      : runStatus === "success"
        ? durationMs
          ? t("rack.status.success", { seconds: Math.round(durationMs / 1000) })
          : t("rack.status.success", { seconds: 0 })
        : runStatus === "error"
          ? t("rack.status.error")
          : t("rack.status.idle");

  return (
    <aside className="flex min-h-0 flex-col border-r border-[#232821] bg-[#20251f] text-[#fffaf0]">
      <div className="border-b border-[#41483f] p-4">
        <p className="text-[11px] font-black uppercase text-[#b2c8b7]">{t("rack.title")}</p>
        <h2 className="mt-2 text-2xl font-black leading-none">{t("rack.appName")}</h2>
      </div>

      <section className="scrollbar-hide min-h-0 flex-1 overflow-auto p-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[11px] font-black uppercase text-[#b2c8b7]">{t("rack.cards")}</p>
          <span className="text-[11px] font-bold uppercase text-[#aeb5aa]">
            {t("rack.sourcesCount", { count: sourcesCount })}
          </span>
        </div>
        <div className="space-y-1">
          {cards.map((card, index) => {
            const selected = card.id === selectedCardId;
            const isDragging = draggingId === card.id;
            const shift = (() => {
              if (!draggingId || isDragging) return 0;
              if (draggingIndex === null || hoverIndex === null) return 0;
              const ch = cardHeightRef.current;
              if (draggingIndex < hoverIndex) {
                if (index > draggingIndex && index <= hoverIndex) return -ch;
              } else if (draggingIndex > hoverIndex) {
                if (index >= hoverIndex && index < draggingIndex) return ch;
              }
              return 0;
            })();
            const transform = isDragging
              ? `translateY(${deltaY}px)`
              : `translateY(${shift}px)`;
            return (
              <button
                key={card.id}
                className={`block w-full select-none border p-2 text-left ${
                  selected
                    ? "border-[#fffaf0] bg-[#fffaf0] text-[#20251f] shadow-[4px_4px_0_#c49a32]"
                    : "border-[#596258] bg-[#2b312b] text-[#fffaf0]"
                } ${isDragging ? "scale-[1.02] shadow-[6px_6px_0_#c49a32]" : ""}`}
                style={{
                  transform,
                  transition: "transform 180ms cubic-bezier(0.2, 0, 0, 1)",
                  zIndex: isDragging ? 20 : 0,
                  position: "relative",
                }}
                onPointerDown={(event) => handlePointerDown(event, index)}
                onClick={() => {
                  if (didDragRef.current) return;
                  onSelectCard(card.id);
                }}
                onDoubleClick={() => {
                  if (didDragRef.current) return;
                  openPromptDetail(card);
                }}
                aria-pressed={selected}
                type="button"
              >
                <span className="flex items-center justify-between gap-2 text-[10px] font-black uppercase">
                  <span>
                    {card.status === "available"
                      ? t("settings.cardStatusAvailable")
                      : t("settings.cardStatusComingSoon")}
                  </span>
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
            <p className="text-[10px] font-black uppercase text-[#b2c8b7]">
              {t("rack.inputContract")}
            </p>
            <ul className="mt-1 space-y-1 text-xs leading-5 text-[#e4ddcf]">
              {selectedCard.inputContract.map((item) => (
                <li key={item}>- {item}</li>
              ))}
            </ul>
          </div>
          <div className="mt-3">
            <p className="text-[10px] font-black uppercase text-[#b2c8b7]">
              {t("rack.outputViews")}
            </p>
            <p className="mt-1 text-xs text-[#e4ddcf]">{selectedCard.viewMapping.join(" / ")}</p>
          </div>
        </article>

        <section className="mt-4 border border-[#596258] bg-[#141814] p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-black uppercase text-[#b2c8b7]">
              {t("rack.runHistory")}
            </p>
            <span className="text-[10px] font-bold uppercase text-[#aeb5aa]">
              {t("rack.runHistorySaved", { count: runs.length })}
            </span>
          </div>
          {sortedRuns.length === 0 ? (
            <p className="mt-2 text-xs leading-5 text-[#aeb5aa]">{t("rack.runHistoryEmpty")}</p>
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
            {statusLabelText}
          </span>
          <span className="text-[11px] font-bold text-[#aeb5aa]">{selectedCard.version}</span>
        </div>
        <CompactOutputToggle
          enabled={compactOutputMode}
          available={Boolean(selectedCard.promptChain?.buildCompactUserPrompt)}
          onToggle={onToggleCompactOutputMode}
        />
        {processingDisplay ? <RunProcessingPanel display={processingDisplay} /> : null}
        <button
          className="w-full border border-[#fffaf0] bg-[#c49a32] px-4 py-3 text-sm font-black uppercase text-[#20251f] shadow-[4px_4px_0_#fffaf0] disabled:cursor-not-allowed disabled:bg-[#6d736b] disabled:text-[#b9bdb5] disabled:shadow-none"
          disabled={!canRun}
          onClick={onRun}
          type="button"
        >
          {runStatus === "running" ? t("rack.runningButton") : t("rack.runButton")}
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
            {t("app.notice.markInterruptedAction")}
          </button>
        ) : null}
      </div>

      {detailCard ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[rgba(32,37,31,0.58)] p-5 text-[#20251f]">
          <section className="grid max-h-[88vh] w-[min(980px,calc(100vw-40px))] grid-cols-[280px_minmax(0,1fr)] overflow-hidden border border-[#232821] bg-[#fffaf0] shadow-[8px_8px_0_#232821]">
            <aside className="border-r border-[#232821] bg-[#f5efe2] p-4">
              <p className="text-[11px] font-black uppercase text-[#6f5f35]">
                {t("rack.promptDetailTitle")}
              </p>
              <h3 className="mt-2 text-2xl font-black leading-tight">{detailCard.name}</h3>
              <p className="mt-3 text-sm leading-6">{detailCard.purpose}</p>
              <div className="mt-4 space-y-3 text-xs leading-5">
                <div>
                  <p className="text-[10px] font-black uppercase text-[#6f5f35]">
                    {t("rack.promptDetailVersion")}
                  </p>
                  <p className="mt-1 font-bold">{detailCard.version}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-[#6f5f35]">
                    {t("rack.promptDetailModelPolicy")}
                  </p>
                  <p className="mt-1 font-bold">
                    Temp {detailCard.modelPolicy.defaultTemperature}
                    {detailCard.modelPolicy.recommendedMaxTokens
                      ? ` · ${detailCard.modelPolicy.recommendedMaxTokens} max tokens`
                      : ""}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-[#6f5f35]">
                    {t("rack.promptDetailInputContract")}
                  </p>
                  <ul className="mt-1 space-y-1">
                    {detailCard.inputContract.map((item) => (
                      <li key={item}>- {item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-[#6f5f35]">
                    {t("rack.promptDetailProcessSteps")}
                  </p>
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
                      {t("rack.promptDetailLocalOverride")}
                    </p>
                    <p className="mt-1 font-bold">{formatUpdatedAt(detailCard.promptOverride.updatedAt)}</p>
                  </div>
                ) : null}
              </div>
            </aside>

            <div className="flex min-h-0 flex-col">
              <header className="flex h-[58px] items-center justify-between border-b border-[#232821] px-4">
                <p className="text-[11px] font-black uppercase text-[#6f5f35]">
                  {t("rack.promptDetailContract")}
                </p>
                <button
                  className="border border-[#232821] bg-[#f5efe2] px-3 py-2 text-xs font-black uppercase"
                  onClick={() => {
                    setDetailCardId(undefined);
                    setIsEditingPrompt(false);
                  }}
                  type="button"
                >
                  {t("settings.close")}
                </button>
              </header>

              <div className="min-h-0 flex-1 overflow-auto p-4">
                <section>
                  <p className="text-[11px] font-black uppercase text-[#6f5f35]">
                    {t("rack.promptDetailSystem")}
                  </p>
                  {isEditingPrompt ? (
                    <textarea
                      className="mt-2 h-36 w-full resize-none border border-[#232821] bg-[#fffaf0] p-3 font-mono text-xs leading-5 outline-none focus:border-[#c49a32]"
                      value={draftSystem}
                      onChange={(event) => setDraftSystem(event.currentTarget.value)}
                      spellCheck={false}
                    />
                  ) : (
                    <pre className="mt-2 max-h-44 overflow-auto whitespace-pre-wrap border border-[#d1c7b5] bg-[#f5efe2] p-3 font-mono text-xs leading-5">
                      {detailCard.promptChain?.system || t("rack.promptDetailNoSystem")}
                    </pre>
                  )}
                </section>

                <section className="mt-4">
                  <p className="text-[11px] font-black uppercase text-[#6f5f35]">
                    {t("rack.promptDetailUser")}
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
                      {detailCard.promptChain?.userTemplate || t("rack.promptDetailNoUser")}
                    </pre>
                  )}
                </section>

                <section className="mt-4">
                  <p className="text-[11px] font-black uppercase text-[#6f5f35]">
                    {t("rack.promptDetailSchema")}
                  </p>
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
                      {t("rack.promptDetailCancel")}
                    </button>
                    <button
                      className="border border-[#232821] bg-[#c49a32] px-4 py-2 text-xs font-black uppercase shadow-[3px_3px_0_#232821]"
                      onClick={savePromptOverride}
                      type="button"
                    >
                      {t("rack.promptDetailSave")}
                    </button>
                  </>
                ) : (
                  <button
                    className="border border-[#232821] bg-[#c49a32] px-4 py-2 text-xs font-black uppercase shadow-[3px_3px_0_#232821] disabled:cursor-not-allowed disabled:bg-[#d1c7b5] disabled:shadow-none"
                    disabled={!detailCard.promptChain}
                    onClick={startPromptEditing}
                    type="button"
                  >
                    {t("rack.promptDetailEdit")}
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
