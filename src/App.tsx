import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArtifactWorkspace, type ArtifactView } from "./components/ArtifactWorkspace";
import { ContextInputPanel } from "./components/ContextInputPanel";
import { MethodCartridgeRack } from "./components/MethodCartridgeRack";
import { SettingsPanel, type ApiKeySaveState } from "./components/SettingsPanel";
import {
  applyMethodCardOrder,
  applyMethodCardPromptOverrides,
  getDefaultMethodCard,
  methodCards,
} from "./lib/cards/methodCards";
import {
  buildMemoMarkdown,
  downloadTextFile,
  knowledgeObjectToJson,
  makeExportFileName,
} from "./lib/export/exporters";
import { createId, nowIso } from "./lib/id";
import { isTauriRuntimeAvailable } from "./lib/ai/openaiCompatible";
import {
  createPendingRun,
  executeMethodCard,
  validateRunInputs,
} from "./lib/runtime/cardRuntime";
import { createDefaultExecutionSettings } from "./lib/runtime/executionMode";
import {
  advanceRunProcessingDisplay,
  completeRunProcessingDisplay,
  createRunProcessingDisplay,
  failRunProcessingDisplay,
  type RunProcessingDisplay,
} from "./lib/runtime/runProcessingDisplay";
import { createTextSource, readFileAsSource } from "./lib/source/fileSources";
import {
  loadWorkspaceState,
  saveWorkspaceState,
  type StoredWorkspaceState,
} from "./lib/storage/localStore";
import {
  clearApiKeyFromSecureStorage,
  probeSecureStorage,
  saveApiKeyToSecureStorage,
} from "./lib/storage/secureStorage";
import { setCurrentLanguage, useLanguage, useTranslator } from "./lib/i18n";
import type {
  Artifact,
  CaseRecord,
  ExecutionSettings,
  MethodCardPromptOverride,
  ModelSettings,
  Run,
  Source,
  SourceTraceSummary,
  SourceType,
  KnowledgeNodePosition,
} from "./types";
import "./App.css";

const defaultSettings: ModelSettings = {
  baseUrl:
    import.meta.env.VITE_OPENROUTER_BASE_URL ??
    import.meta.env.VITE_OPENAI_BASE_URL ??
    "https://openrouter.ai/api/v1",
  model: import.meta.env.VITE_OPENROUTER_MODEL ?? import.meta.env.VITE_OPENAI_MODEL ?? "",
  temperature: getDefaultMethodCard().modelPolicy.defaultTemperature,
};

const APP_VERSION = "0.1.0";
const RUNTIME_LABEL = `${navigator.userAgent.split(" ").slice(-1)[0] ?? "Unknown"}`.trim();
const IS_TAURI = isTauriRuntimeAvailable();

const INTERRUPTED_RUN_ERROR = "Run was interrupted before completion.";

function createDefaultCase(): CaseRecord {
  const createdAt = nowIso();
  return {
    id: createId("case"),
    title: "Untitled Ontology Case",
    createdAt,
    updatedAt: createdAt,
  };
}

function markRunInterrupted(run: Run, finishedAt = nowIso()): Run {
  const started = Date.parse(run.startedAt);

  return {
    ...run,
    status: "error",
    finishedAt,
    durationMs: Number.isFinite(started) ? Date.parse(finishedAt) - started : run.durationMs,
    error: run.error || INTERRUPTED_RUN_ERROR,
  };
}

function isTransientInterruptedRun(run: Run) {
  return (
    run.status === "running" ||
    (run.status === "error" &&
      run.error === INTERRUPTED_RUN_ERROR &&
      !run.rawOutput &&
      !run.outputArtifactId)
  );
}

function removeTransientRuns(state: StoredWorkspaceState): StoredWorkspaceState {
  const runs = state.runs.filter((run) => !isTransientInterruptedRun(run));
  if (runs.length === state.runs.length) return state;

  return {
    ...state,
    runs,
    selectedRunId: runs.some((run) => run.id === state.selectedRunId)
      ? state.selectedRunId
      : runs[runs.length - 1]?.id,
  };
}

function getPersistableRuns(runs: Run[]) {
  return runs.filter((run) => run.status !== "running");
}

function createInitialState(): StoredWorkspaceState {
  const saved = loadWorkspaceState();
  if (saved) return removeTransientRuns(saved);

  return {
    caseRecord: createDefaultCase(),
    sources: [],
    runs: [],
    artifacts: [],
    settings: defaultSettings,
    execution: createDefaultExecutionSettings(defaultSettings.baseUrl),
    methodCardOverrides: [],
  };
}

type DraftSourceType = Extract<SourceType, "text" | "context" | "question">;

function nextSourceTitle(text: string, count: number, type: DraftSourceType) {
  const firstLine = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean);
  const fallbackTitle = `Pasted Source ${count + 1}`;
  const title = firstLine ? firstLine.slice(0, 48) : fallbackTitle;
  if (type === "context") return `补充上下文：${title}`;
  if (type === "question") return `追问：${title}`;
  return title;
}

function sourceAddedNotice(type: DraftSourceType, t: (key: string) => string) {
  if (type === "context") return t("app.notice.contextAdded");
  if (type === "question") return t("app.notice.questionAdded");
  return t("app.notice.sourceAdded");
}

function replaceRun(runs: Run[], updatedRun: Run) {
  return runs.map((run) => (run.id === updatedRun.id ? updatedRun : run));
}

function updateArtifactNodePositions(
  artifact: Artifact,
  updates: Array<{ id: string; position: KnowledgeNodePosition }>,
): Artifact {
  const positionById = new Map(updates.map((item) => [item.id, item.position]));
  const knowledgeObject = {
    ...artifact.knowledgeObject,
    nodes: artifact.knowledgeObject.nodes.map((node) => {
      const position = positionById.get(node.id);
      return position ? { ...node, position } : node;
    }),
  };

  return {
    ...artifact,
    knowledgeObject,
    rawJson: JSON.stringify(knowledgeObject, null, 2),
  };
}

function App() {
  const initialState = useMemo(createInitialState, []);
  const t = useTranslator();
  const [, setLanguage] = useLanguage();
  const [caseRecord, setCaseRecord] = useState(initialState.caseRecord);
  const [sources, setSources] = useState<Source[]>(initialState.sources);
  const [runs, setRuns] = useState<Run[]>(initialState.runs);
  const [artifacts, setArtifacts] = useState<Artifact[]>(initialState.artifacts);
  const [settings, setSettings] = useState<ModelSettings>(initialState.settings);
  const [execution, setExecution] = useState<ExecutionSettings>(
    initialState.execution ?? createDefaultExecutionSettings(initialState.settings.baseUrl),
  );
  const [methodCardOverrides, setMethodCardOverrides] = useState<MethodCardPromptOverride[]>(
    initialState.methodCardOverrides,
  );
  const [methodCardOrder, setMethodCardOrder] = useState<string[]>(
    initialState.methodCardOrder ?? [],
  );
  const [selectedRunId, setSelectedRunId] = useState<string | undefined>(
    initialState.selectedRunId,
  );
  const [selectedSourceId, setSelectedSourceId] = useState<string | undefined>(
    initialState.sources[0]?.id,
  );
  const [selectedCardId, setSelectedCardId] = useState(getDefaultMethodCard().id);
  const [selectedNodeId, setSelectedNodeId] = useState<string | undefined>();
  const [compactOutputMode, setCompactOutputMode] = useState<boolean>(
    initialState.compactOutputMode ?? false,
  );
  const [activeView, setActiveView] = useState<ArtifactView>("graph");
  const [draftText, setDraftText] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [notice, setNotice] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [secureStorageAvailable, setSecureStorageAvailable] = useState(false);
  const [apiKeySaveState, setApiKeySaveState] = useState<ApiKeySaveState>("idle");
  const [apiKeySaveError, setApiKeySaveError] = useState<string | undefined>();
  const [processingDisplay, setProcessingDisplay] = useState<RunProcessingDisplay | undefined>();
  const [requestedPromptDetailCardId, setRequestedPromptDetailCardId] = useState<
    string | undefined
  >();
  const apiKeySaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const interruptedRunIds = useMemo(() => new Set<string>(), []);

  // Sync i18n language with execution.language on mount and when it changes
  useEffect(() => {
    setCurrentLanguage(execution.language);
  }, [execution.language]);

  useEffect(() => {
    setLanguage(execution.language);
  }, [execution.language, setLanguage]);

  const cards = useMemo(
    () =>
      applyMethodCardOrder(
        applyMethodCardPromptOverrides(methodCards, methodCardOverrides),
        methodCardOrder,
      ),
    [methodCardOrder, methodCardOverrides],
  );

  const selectedCard = useMemo(
    () => cards.find((card) => card.id === selectedCardId) ?? cards[0] ?? getDefaultMethodCard(),
    [cards, selectedCardId],
  );

  const selectedRun = useMemo(() => {
    const explicitRun = runs.find((run) => run.id === selectedRunId);
    return explicitRun ?? runs[runs.length - 1];
  }, [runs, selectedRunId]);

  const runningRun = useMemo(() => runs.find((run) => run.status === "running"), [runs]);

  const selectedArtifact = useMemo(() => {
    if (!selectedRun?.outputArtifactId) return undefined;
    return artifacts.find((artifact) => artifact.id === selectedRun.outputArtifactId);
  }, [artifacts, selectedRun]);

  const sourceTraceCatalog = useMemo<SourceTraceSummary[]>(() => {
    const sourceById = new Map<string, SourceTraceSummary>(
      sources.map((source) => [source.id, source]),
    );

    selectedRun?.inputSnapshot.sources.forEach((source) => {
      sourceById.set(source.id, source);
    });

    return Array.from(sourceById.values());
  }, [selectedRun, sources]);

  const validationMessage = useMemo(
    () => validateRunInputs(selectedCard, sources, settings, execution.mode, apiKey) ?? "",
    [apiKey, execution.mode, selectedCard, settings, sources],
  );
  const runValidationMessage = runningRun
    ? t("app.notice.methodCardRunInProgress")
    : validationMessage;
  const displayedRunStatus = runningRun?.status ?? selectedRun?.status ?? "idle";
  const displayedRunDurationMs = runningRun?.durationMs ?? selectedRun?.durationMs;
  const displayedProcessingDisplay = useMemo(() => {
    if (!processingDisplay) return undefined;
    const activeRunId = runningRun?.id ?? selectedRun?.id;
    return processingDisplay.runId === activeRunId ? processingDisplay : undefined;
  }, [processingDisplay, runningRun, selectedRun]);

  useEffect(() => {
    setRuns((current) => {
      const cleaned = current.filter((run) => !isTransientInterruptedRun(run));
      return cleaned.length === current.length ? current : cleaned;
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const probe = await probeSecureStorage();
        if (cancelled) return;
        setSecureStorageAvailable(probe.status !== "unsupported");
        if (probe.apiKey) {
          setApiKey(probe.apiKey);
          setApiKeySaveState("saved");
        }
      } catch (error) {
        if (cancelled) return;
        setNotice(
          t("app.notice.apiKeyLoadFailed", {
            message: error instanceof Error ? error.message : String(error),
          }),
        );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [t]);

  useEffect(() => {
    return () => {
      if (apiKeySaveTimerRef.current) {
        clearTimeout(apiKeySaveTimerRef.current);
        apiKeySaveTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    try {
      const persistableRuns = getPersistableRuns(runs);
      saveWorkspaceState({
        caseRecord,
        sources,
        runs: persistableRuns,
        artifacts,
        settings,
        execution,
        methodCardOverrides,
        methodCardOrder,
        selectedRunId: persistableRuns.some((run) => run.id === selectedRunId)
          ? selectedRunId
          : undefined,
        compactOutputMode,
      });
    } catch (error) {
      setNotice(
        t("app.notice.localSaveFailed", {
          message: error instanceof Error ? error.message : String(error),
        }),
      );
    }
  }, [
    artifacts,
    caseRecord,
    compactOutputMode,
    execution,
    methodCardOverrides,
    methodCardOrder,
    runs,
    selectedRunId,
    settings,
    sources,
    t,
  ]);

  useEffect(() => {
    const nodes = selectedArtifact?.knowledgeObject.nodes ?? [];
    if (nodes.length === 0) {
      setSelectedNodeId(undefined);
      return;
    }
    if (!selectedNodeId || !nodes.some((node) => node.id === selectedNodeId)) {
      setSelectedNodeId(nodes[0].id);
    }
  }, [selectedArtifact, selectedNodeId]);

  const handleCaseTitleChange = useCallback((title: string) => {
    setCaseRecord((current) => ({
      ...current,
      title,
      updatedAt: nowIso(),
    }));
  }, []);

  const handleApiKeyChange = useCallback(
    (value: string) => {
      setApiKey(value);
      setApiKeySaveError(undefined);

      if (!secureStorageAvailable) {
        setApiKeySaveState("idle");
        return;
      }

      if (apiKeySaveTimerRef.current) {
        clearTimeout(apiKeySaveTimerRef.current);
      }

      setApiKeySaveState("saving");
      const trimmed = value;
      apiKeySaveTimerRef.current = setTimeout(() => {
        const promise = trimmed
          ? saveApiKeyToSecureStorage(trimmed)
          : clearApiKeyFromSecureStorage();

        promise
          .then(() => {
            setApiKeySaveState("saved");
            setApiKeySaveError(undefined);
          })
          .catch((error) => {
            setApiKeySaveState("error");
            setApiKeySaveError(
              error instanceof Error ? error.message : String(error),
            );
          });
      }, 500);
    },
    [secureStorageAvailable],
  );

  const handleClearApiKey = useCallback(() => {
    if (apiKeySaveTimerRef.current) {
      clearTimeout(apiKeySaveTimerRef.current);
      apiKeySaveTimerRef.current = null;
    }
    setApiKey("");
    setApiKeySaveState(secureStorageAvailable ? "saving" : "idle");
    setApiKeySaveError(undefined);

    if (!secureStorageAvailable) {
      setApiKeySaveState("idle");
      return;
    }

    clearApiKeyFromSecureStorage()
      .then(() => {
        setApiKeySaveState("saved");
        setApiKeySaveError(undefined);
      })
      .catch((error) => {
        setApiKeySaveState("error");
        setApiKeySaveError(error instanceof Error ? error.message : String(error));
      });
  }, [secureStorageAvailable]);

  const handleAddTextSource = useCallback((type: DraftSourceType) => {
    const content = draftText.trim();
    if (!content) {
      setNotice(t("app.notice.sourceEmpty"));
      return;
    }

    const source = createTextSource({
      caseId: caseRecord.id,
      content,
      title: nextSourceTitle(content, sources.length, type),
      type,
    });
    setSources((current) => [...current, source]);
    setSelectedSourceId(source.id);
    setDraftText("");
    setNotice(sourceAddedNotice(type, t));
  }, [caseRecord.id, draftText, sources.length, t]);

  const handleFilesSelected = useCallback(
    async (fileList: FileList) => {
      const files = Array.from(fileList);
      const loadedSources: Source[] = [];
      const errors: string[] = [];

      for (const file of files) {
        try {
          loadedSources.push(await readFileAsSource(file, caseRecord.id));
        } catch (error) {
          errors.push(error instanceof Error ? error.message : String(error));
        }
      }

      if (loadedSources.length > 0) {
        setSources((current) => [...current, ...loadedSources]);
        setSelectedSourceId(loadedSources[0].id);
      }

      if (errors.length > 0) {
        setNotice(errors.join(" "));
      } else if (loadedSources.length > 0) {
        setNotice(
          t("app.notice.fileSourcesAdded", { count: loadedSources.length }),
        );
      }
    },
    [caseRecord.id, t],
  );

  const handleRenameSource = useCallback((sourceId: string, title: string) => {
    setSources((current) =>
      current.map((source) =>
        source.id === sourceId ? { ...source, title, updatedAt: nowIso() } : source,
      ),
    );
  }, []);

  const handleDeleteSource = useCallback(
    (sourceId: string) => {
      const deletedIndex = sources.findIndex((source) => source.id === sourceId);
      const nextSources = sources.filter((source) => source.id !== sourceId);

      setSources(nextSources);
      if (selectedSourceId === sourceId) {
        if (nextSources.length === 0) {
          setSelectedSourceId(undefined);
        } else {
          const fallbackIndex = Math.min(Math.max(deletedIndex, 0), nextSources.length - 1);
          setSelectedSourceId(nextSources[fallbackIndex]?.id);
        }
      }
      setNotice(t("app.notice.sourceDeleted"));
    },
    [selectedSourceId, sources, t],
  );

  const handleSelectRun = useCallback((runId: string) => {
    setSelectedRunId(runId);
    setProcessingDisplay((current) => (current?.runId === runId ? current : undefined));
    setActiveView("graph");
  }, []);

  const handleSavePromptOverride = useCallback(
    (cardId: string, system: string, userTemplate: string) => {
      const trimmedSystem = system.trim();
      const trimmedUserTemplate = userTemplate.trim();
      if (!trimmedSystem || !trimmedUserTemplate) {
        setNotice(t("app.notice.promptOverrideRequired"));
        return false;
      }

      const override: MethodCardPromptOverride = {
        cardId,
        system: trimmedSystem,
        userTemplate: trimmedUserTemplate,
        updatedAt: nowIso(),
      };

      setMethodCardOverrides((current) => {
        const next = current.filter((item) => item.cardId !== cardId);
        return [...next, override];
      });
      setNotice(t("app.notice.promptOverrideSaved"));
      return true;
    },
    [t],
  );

  const handleReorderCards = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (fromIndex === toIndex) return;
      setMethodCardOrder(() => {
        const orderedIds = cards.map((card) => card.id);
        if (fromIndex < 0 || fromIndex >= orderedIds.length) return orderedIds;
        if (toIndex < 0 || toIndex >= orderedIds.length) return orderedIds;
        const next = [...orderedIds];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return next;
      });
    },
    [cards],
  );

  const handleRun = useCallback(async () => {
    if (runningRun) {
      setSelectedRunId(runningRun.id);
      setActiveView("graph");
      setNotice(t("app.notice.methodCardRunInProgress"));
      return;
    }

    const validationError = validateRunInputs(
      selectedCard,
      sources,
      settings,
      execution.mode,
      apiKey,
    );
    if (validationError) {
      setNotice(validationError);
      return;
    }

    const pendingRun = createPendingRun({
      caseRecord,
      sources,
      card: selectedCard,
      settings,
      useCompactOutput:
        compactOutputMode && Boolean(selectedCard.promptChain?.buildCompactUserPrompt),
    });
    setRuns((current) => [...current, pendingRun]);
    setSelectedRunId(pendingRun.id);
    setProcessingDisplay(createRunProcessingDisplay(pendingRun.id, selectedCard.name));
    setActiveView("graph");
    setNotice("");

    const result = await executeMethodCard({
      run: pendingRun,
      caseRecord,
      sources,
      card: selectedCard,
      settings,
      apiKey,
      useCompactOutput:
        compactOutputMode && Boolean(selectedCard.promptChain?.buildCompactUserPrompt),
      onProcessingStage: (stage) => {
        if (interruptedRunIds.has(pendingRun.id)) return;
        setProcessingDisplay((current) =>
          current?.runId === pendingRun.id
            ? advanceRunProcessingDisplay(current, stage)
            : current,
        );
      },
    });

    if (interruptedRunIds.has(pendingRun.id)) {
      return;
    }

    setRuns((current) => replaceRun(current, result.run));
    if (result.artifact) {
      setProcessingDisplay((current) =>
        current?.runId === pendingRun.id ? completeRunProcessingDisplay(current) : current,
      );
      setArtifacts((current) => [...current, result.artifact as Artifact]);
      setSelectedNodeId(result.artifact.knowledgeObject.nodes[0]?.id);
      setNotice(t("app.notice.runCompleted"));
    } else {
      setProcessingDisplay((current) =>
        current?.runId === pendingRun.id
          ? failRunProcessingDisplay(current, result.run.error || t("app.notice.runFailed"))
          : current,
      );
      setNotice(result.run.error || t("app.notice.runFailed"));
    }
  }, [apiKey, caseRecord, compactOutputMode, execution.mode, interruptedRunIds, runningRun, selectedCard, settings, sources, t]);

  const handleMarkRunInterrupted = useCallback(() => {
    if (!runningRun) return;

    interruptedRunIds.add(runningRun.id);
    const interruptedRun = markRunInterrupted(runningRun);
    const runningCardName =
      cards.find((card) => card.id === runningRun.cardId)?.name ?? selectedCard.name;
    setRuns((current) => replaceRun(current, interruptedRun));
    setSelectedRunId(runningRun.id);
    setProcessingDisplay((current) =>
      current?.runId === runningRun.id
        ? failRunProcessingDisplay(current, interruptedRun.error || INTERRUPTED_RUN_ERROR)
        : failRunProcessingDisplay(
            createRunProcessingDisplay(runningRun.id, runningCardName),
            interruptedRun.error || INTERRUPTED_RUN_ERROR,
          ),
    );
    setNotice(t("app.notice.markInterrupted"));
  }, [cards, interruptedRunIds, runningRun, selectedCard.name, t]);

  const handleExportMarkdown = useCallback(() => {
    if (!selectedArtifact) return;
    try {
      const content = buildMemoMarkdown(
        selectedArtifact.knowledgeObject,
        caseRecord.title,
        selectedRun,
      );
      downloadTextFile(
        makeExportFileName(caseRecord.title, selectedRun, "md"),
        content,
        "text/markdown;charset=utf-8",
      );
      setNotice(t("app.notice.markdownExported"));
    } catch (error) {
      setNotice(
        t("app.notice.markdownExportFailed", {
          message: error instanceof Error ? error.message : String(error),
        }),
      );
    }
  }, [caseRecord.title, selectedArtifact, selectedRun, t]);

  const handleCopyJson = useCallback(async () => {
    if (!selectedArtifact) return;
    const json = knowledgeObjectToJson(selectedArtifact.knowledgeObject);

    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(json);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = json;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        textarea.remove();
      }
      setNotice(t("app.notice.jsonCopied"));
    } catch (error) {
      setNotice(
        t("app.notice.copyFailed", {
          message: error instanceof Error ? error.message : String(error),
        }),
      );
    }
  }, [selectedArtifact, t]);

  const handleExecutionChange = useCallback((next: ExecutionSettings) => {
    setExecution(next);
  }, []);

  const handleLanguageChange = useCallback((next: ExecutionSettings["language"]) => {
    setExecution((current) => ({ ...current, language: next }));
  }, []);

  const handleOpenPromptDetail = useCallback((cardId: string) => {
    setSelectedCardId(cardId);
    setRequestedPromptDetailCardId(cardId);
    setIsSettingsOpen(false);
  }, []);

  const handleGraphNodePositionsChange = useCallback(
    (updates: Array<{ id: string; position: KnowledgeNodePosition }>) => {
      if (!selectedArtifact || updates.length === 0) return;

      setArtifacts((current) =>
        current.map((artifact) =>
          artifact.id === selectedArtifact.id
            ? updateArtifactNodePositions(artifact, updates)
            : artifact,
        ),
      );
    },
    [selectedArtifact],
  );

  return (
    <main className="h-screen overflow-hidden bg-[#d8d2c3] p-3 text-[#20251f]">
      <div className="grid h-full min-h-0 grid-cols-[360px_300px_minmax(0,1fr)] overflow-hidden border border-[#232821] bg-[#fffaf0] shadow-[7px_7px_0_#232821]">
        <ContextInputPanel
          caseRecord={caseRecord}
          sources={sources}
          selectedSourceId={selectedSourceId}
          draftText={draftText}
          onDraftChange={setDraftText}
          onCaseTitleChange={handleCaseTitleChange}
          onAddTextSource={handleAddTextSource}
          onClearDraft={() => setDraftText("")}
          onFilesSelected={handleFilesSelected}
          onSelectSource={setSelectedSourceId}
          onDeleteSource={handleDeleteSource}
          onRenameSource={handleRenameSource}
        />

        <MethodCartridgeRack
          cards={cards}
          selectedCard={selectedCard}
          selectedCardId={selectedCardId}
          sourcesCount={sources.length}
          runs={runs}
          selectedRunId={selectedRun?.id}
          runStatus={displayedRunStatus}
          durationMs={displayedRunDurationMs}
          processingDisplay={displayedProcessingDisplay}
          validationMessage={runValidationMessage}
          requestedDetailCardId={requestedPromptDetailCardId}
          compactOutputMode={compactOutputMode}
          onToggleCompactOutputMode={setCompactOutputMode}
          onSelectCard={setSelectedCardId}
          onSavePromptOverride={handleSavePromptOverride}
          onSelectRun={handleSelectRun}
          onRun={handleRun}
          onMarkRunInterrupted={handleMarkRunInterrupted}
          onReorderCards={handleReorderCards}
          onPromptDetailHandled={() => setRequestedPromptDetailCardId(undefined)}
        />

        <ArtifactWorkspace
          artifact={selectedArtifact}
          run={selectedRun}
          sourceCatalog={sourceTraceCatalog}
          activeView={activeView}
          selectedNodeId={selectedNodeId}
          onActiveViewChange={setActiveView}
          onSelectNode={setSelectedNodeId}
          onNodePositionsChange={handleGraphNodePositionsChange}
          onExportMarkdown={handleExportMarkdown}
          onCopyJson={handleCopyJson}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      </div>

      {isSettingsOpen && (
        <SettingsPanel
          settings={settings}
          execution={execution}
          apiKey={apiKey}
          secureStorageAvailable={secureStorageAvailable}
          apiKeySaveState={apiKeySaveState}
          apiKeySaveError={apiKeySaveError}
          cards={cards}
          selectedCard={selectedCard}
          appVersion={APP_VERSION}
          runtimeLabel={RUNTIME_LABEL}
          isTauri={IS_TAURI}
          onSettingsChange={setSettings}
          onExecutionChange={handleExecutionChange}
          onApiKeyChange={handleApiKeyChange}
          onClearApiKey={handleClearApiKey}
          onLanguageChange={handleLanguageChange}
          onOpenPromptDetail={handleOpenPromptDetail}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}

      {notice ? (
        <div className="fixed bottom-5 left-1/2 max-w-[680px] -translate-x-1/2 border border-[#232821] bg-[#fffaf0] px-4 py-2 text-sm font-bold shadow-[4px_4px_0_#232821]">
          {notice}
        </div>
      ) : null}
    </main>
  );
}

export default App;
