import { useCallback, useEffect, useMemo, useState } from "react";
import { ArtifactWorkspace, type ArtifactView } from "./components/ArtifactWorkspace";
import { ContextInputPanel } from "./components/ContextInputPanel";
import { MethodCartridgeRack } from "./components/MethodCartridgeRack";
import { getDefaultMethodCard, methodCards } from "./lib/cards/methodCards";
import {
  artifactToJson,
  buildMemoMarkdown,
  downloadTextFile,
  makeExportFileName,
} from "./lib/export/exporters";
import { createId, nowIso } from "./lib/id";
import {
  createPendingRun,
  executeMethodCard,
  validateRunInputs,
} from "./lib/runtime/cardRuntime";
import { createTextSource, readFileAsSource } from "./lib/source/fileSources";
import {
  loadWorkspaceState,
  saveWorkspaceState,
  type StoredWorkspaceState,
} from "./lib/storage/localStore";
import type { Artifact, CaseRecord, ModelSettings, Run, Source } from "./types";
import "./App.css";

const defaultSettings: ModelSettings = {
  baseUrl: import.meta.env.VITE_OPENAI_BASE_URL ?? "https://api.openai.com",
  model: import.meta.env.VITE_OPENAI_MODEL ?? "",
  temperature: getDefaultMethodCard().modelPolicy.defaultTemperature,
};

function createDefaultCase(): CaseRecord {
  const createdAt = nowIso();
  return {
    id: createId("case"),
    title: "Untitled Ontology Case",
    createdAt,
    updatedAt: createdAt,
  };
}

function createInitialState(): StoredWorkspaceState {
  const saved = loadWorkspaceState();
  if (saved) return saved;

  return {
    caseRecord: createDefaultCase(),
    sources: [],
    runs: [],
    artifacts: [],
    settings: defaultSettings,
  };
}

function nextSourceTitle(text: string, count: number) {
  const firstLine = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find(Boolean);
  return firstLine ? firstLine.slice(0, 54) : `Pasted Source ${count + 1}`;
}

function replaceRun(runs: Run[], updatedRun: Run) {
  return runs.map((run) => (run.id === updatedRun.id ? updatedRun : run));
}

function App() {
  const initialState = useMemo(createInitialState, []);
  const [caseRecord, setCaseRecord] = useState(initialState.caseRecord);
  const [sources, setSources] = useState<Source[]>(initialState.sources);
  const [runs, setRuns] = useState<Run[]>(initialState.runs);
  const [artifacts, setArtifacts] = useState<Artifact[]>(initialState.artifacts);
  const [settings, setSettings] = useState<ModelSettings>(initialState.settings);
  const [selectedRunId, setSelectedRunId] = useState<string | undefined>(
    initialState.selectedRunId,
  );
  const [selectedSourceId, setSelectedSourceId] = useState<string | undefined>(
    initialState.sources[0]?.id,
  );
  const [selectedCardId, setSelectedCardId] = useState(getDefaultMethodCard().id);
  const [selectedNodeId, setSelectedNodeId] = useState<string | undefined>();
  const [activeView, setActiveView] = useState<ArtifactView>("graph");
  const [draftText, setDraftText] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [notice, setNotice] = useState("");

  const selectedCard = useMemo(
    () => methodCards.find((card) => card.id === selectedCardId) ?? getDefaultMethodCard(),
    [selectedCardId],
  );

  const selectedRun = useMemo(() => {
    const explicitRun = runs.find((run) => run.id === selectedRunId);
    return explicitRun ?? runs[runs.length - 1];
  }, [runs, selectedRunId]);

  const selectedArtifact = useMemo(() => {
    if (!selectedRun?.outputArtifactId) return undefined;
    return artifacts.find((artifact) => artifact.id === selectedRun.outputArtifactId);
  }, [artifacts, selectedRun]);

  const validationMessage = useMemo(
    () => validateRunInputs(selectedCard, sources, settings, apiKey) ?? "",
    [apiKey, selectedCard, settings, sources],
  );

  useEffect(() => {
    try {
      saveWorkspaceState({
        caseRecord,
        sources,
        runs,
        artifacts,
        settings,
        selectedRunId,
      });
    } catch (error) {
      setNotice(`Local save failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }, [artifacts, caseRecord, runs, selectedRunId, settings, sources]);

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

  const handleAddTextSource = useCallback(() => {
    const content = draftText.trim();
    if (!content) {
      setNotice("Source cannot be empty.");
      return;
    }

    const source = createTextSource({
      caseId: caseRecord.id,
      content,
      title: nextSourceTitle(content, sources.length),
    });
    setSources((current) => [...current, source]);
    setSelectedSourceId(source.id);
    setDraftText("");
    setNotice("Source added.");
  }, [caseRecord.id, draftText, sources.length]);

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
        setNotice(`${loadedSources.length} file Source${loadedSources.length > 1 ? "s" : ""} added.`);
      }
    },
    [caseRecord.id],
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
      setSources((current) => current.filter((source) => source.id !== sourceId));
      if (selectedSourceId === sourceId) setSelectedSourceId(undefined);
    },
    [selectedSourceId],
  );

  const handleRun = useCallback(async () => {
    const validationError = validateRunInputs(selectedCard, sources, settings, apiKey);
    if (validationError) {
      setNotice(validationError);
      return;
    }

    const pendingRun = createPendingRun({
      caseRecord,
      sources,
      card: selectedCard,
      settings,
    });
    setRuns((current) => [...current, pendingRun]);
    setSelectedRunId(pendingRun.id);
    setActiveView("graph");
    setNotice("");

    const result = await executeMethodCard({
      run: pendingRun,
      caseRecord,
      sources,
      card: selectedCard,
      settings,
      apiKey,
    });

    setRuns((current) => replaceRun(current, result.run));
    if (result.artifact) {
      setArtifacts((current) => [...current, result.artifact as Artifact]);
      setSelectedNodeId(result.artifact.knowledgeObject.nodes[0]?.id);
      setNotice("Run completed.");
    } else {
      setNotice(result.run.error || "Run failed.");
    }
  }, [apiKey, caseRecord, selectedCard, settings, sources]);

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
      setNotice("Markdown exported.");
    } catch (error) {
      setNotice(`Markdown export failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }, [caseRecord.title, selectedArtifact, selectedRun]);

  const handleExportJson = useCallback(() => {
    if (!selectedArtifact) return;
    try {
      downloadTextFile(
        makeExportFileName(caseRecord.title, selectedRun, "json"),
        artifactToJson(selectedArtifact),
        "application/json;charset=utf-8",
      );
      setNotice("JSON exported.");
    } catch (error) {
      setNotice(`JSON export failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }, [caseRecord.title, selectedArtifact, selectedRun]);

  const handleCopyJson = useCallback(async () => {
    if (!selectedArtifact) return;
    const json = artifactToJson(selectedArtifact);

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
      setNotice("JSON copied.");
    } catch (error) {
      setNotice(`Copy failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }, [selectedArtifact]);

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
          cards={methodCards}
          selectedCard={selectedCard}
          selectedCardId={selectedCardId}
          settings={settings}
          apiKey={apiKey}
          sourcesCount={sources.length}
          runStatus={selectedRun?.status ?? "idle"}
          durationMs={selectedRun?.durationMs}
          validationMessage={
            selectedRun?.status === "running" ? "A card run is already in progress." : validationMessage
          }
          onSelectCard={setSelectedCardId}
          onSettingsChange={setSettings}
          onApiKeyChange={setApiKey}
          onRun={handleRun}
        />

        <ArtifactWorkspace
          artifact={selectedArtifact}
          run={selectedRun}
          activeView={activeView}
          selectedNodeId={selectedNodeId}
          onActiveViewChange={setActiveView}
          onSelectNode={setSelectedNodeId}
          onExportMarkdown={handleExportMarkdown}
          onExportJson={handleExportJson}
          onCopyJson={handleCopyJson}
        />
      </div>

      {notice ? (
        <div className="fixed bottom-5 left-1/2 max-w-[680px] -translate-x-1/2 border border-[#232821] bg-[#fffaf0] px-4 py-2 text-sm font-bold shadow-[4px_4px_0_#232821]">
          {notice}
        </div>
      ) : null}
    </main>
  );
}

export default App;
