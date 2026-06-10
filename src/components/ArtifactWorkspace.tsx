import { GraphView } from "./GraphView";
import { JsonView } from "./JsonView";
import { MemoView } from "./MemoView";
import { NodeInspector } from "./NodeInspector";
import { PropTableView } from "./PropTableView";
import type {
  Artifact,
  KnowledgeNode,
  KnowledgeNodePosition,
  Run,
  SourceTraceSummary,
} from "../types";
import { useTranslator } from "../lib/i18n";

export type ArtifactView = "graph" | "memo" | "prop" | "json";

interface ArtifactWorkspaceProps {
  artifact?: Artifact;
  run?: Run;
  sourceCatalog: SourceTraceSummary[];
  activeView: ArtifactView;
  selectedNodeId?: string;
  onActiveViewChange: (view: ArtifactView) => void;
  onSelectNode: (nodeId: string) => void;
  onNodePositionsChange: (updates: Array<{ id: string; position: KnowledgeNodePosition }>) => void;
  onExportMarkdown: () => void;
  onCopyJson: () => void;
  onOpenSettings: () => void;
}

const views: Array<{ id: ArtifactView; i18nKey: string }> = [
  { id: "graph", i18nKey: "artifact.view.graph" },
  { id: "memo", i18nKey: "artifact.view.memo" },
  { id: "prop", i18nKey: "artifact.view.prop" },
  { id: "json", i18nKey: "artifact.view.json" },
];

function rawOutputPreview(rawOutput?: string) {
  const output = rawOutput?.trim();
  if (!output) return "";
  return output.length > 1400 ? `${output.slice(0, 1400)}...` : output;
}

function EmptyArtifact({ run }: { run?: Run }) {
  const t = useTranslator();
  if (run?.status === "running") {
    return (
      <div className="flex h-full items-center justify-center bg-[#f8f4ea] p-8 text-sm font-black uppercase text-[#626a5b]">
        {t("artifact.running")}
      </div>
    );
  }

  if (run?.status === "error") {
    const preview = rawOutputPreview(run.rawOutput);

    return (
      <div className="flex h-full items-center justify-center overflow-auto bg-[#f8f4ea] p-8">
        <div className="max-h-full w-full max-w-2xl overflow-auto border border-[#7b3f2a] bg-[#ead6c7] p-4">
          <p className="text-[11px] font-black uppercase text-[#7b3f2a]">
            {t("artifact.runFailed")}
          </p>
          <p className="mt-2 text-sm leading-6">{run.error}</p>
          {preview ? (
            <section className="mt-4 border border-[#7b3f2a] bg-[#fffaf0] p-3">
              <p className="text-[10px] font-black uppercase text-[#7b3f2a]">
                {t("artifact.rawOutput")}
              </p>
              <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words text-xs leading-5 text-[#20251f]">
                {preview}
              </pre>
            </section>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full items-center justify-center bg-[#f8f4ea] p-8 text-sm font-bold text-[#626a5b]">
      {t("artifact.empty")}
    </div>
  );
}

export function ArtifactWorkspace({
  artifact,
  run,
  sourceCatalog,
  activeView,
  selectedNodeId,
  onActiveViewChange,
  onSelectNode,
  onNodePositionsChange,
  onExportMarkdown,
  onCopyJson,
  onOpenSettings,
}: ArtifactWorkspaceProps) {
  const t = useTranslator();
  const knowledgeObject = artifact?.knowledgeObject;
  const selectedNode: KnowledgeNode | undefined = knowledgeObject?.nodes.find(
    (node) => node.id === selectedNodeId,
  );

  return (
    <section className="flex min-h-0 flex-col bg-[#f8f4ea]">
      <header className="grid h-[66px] shrink-0 grid-cols-[minmax(150px,1fr)_auto] items-center gap-3 border-b border-[#232821] bg-[#fffaf0] px-4">
        <div className="min-w-0">
          <p className="text-[11px] font-black uppercase text-[#6f5f35]">
            {t("artifact.title")}
          </p>
          <h2 className="truncate text-base font-black">
            {run ? `${run.cardId} · ${run.status}` : t("artifact.awaiting")}
          </h2>
        </div>
        <div className="flex min-w-0 items-center justify-end gap-2">
          {views.map((view) => (
            <button
              key={view.id}
              data-view={view.id}
              className={`h-9 min-w-[52px] border px-2.5 text-[10px] font-bold uppercase leading-none tracking-tighter ${
                activeView === view.id
                  ? "border-[#232821] bg-[#20251f] text-[#fffaf0]"
                  : "border-[#b8b0a0] bg-[#f5efe2] text-[#20251f]"
              } ${view.id === "prop" ? "opacity-70" : ""}`}
              onClick={() => onActiveViewChange(view.id)}
              type="button"
            >
              {t(view.i18nKey)}
            </button>
          ))}
          <button
            className="h-9 min-w-[44px] border border-[#232821] bg-[#f5efe2] px-2.5 text-[10px] font-bold uppercase leading-none tracking-tighter disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!artifact}
            onClick={onExportMarkdown}
            title={t("artifact.exportMd")}
            type="button"
          >
            {t("artifact.exportMd")}
          </button>
          <button
            className="flex h-9 w-9 items-center justify-center border border-[#232821] bg-[#f5efe2] text-[#20251f] transition hover:bg-[#20251f] hover:text-[#fffaf0]"
            onClick={onOpenSettings}
            data-open-settings
            title={t("artifact.settings")}
            type="button"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"/>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
          </button>
        </div>
      </header>

      <div className="min-h-0 flex-1">
        {!knowledgeObject ? (
          <EmptyArtifact run={run} />
        ) : activeView === "graph" ? (
          <div className="grid h-full grid-cols-[minmax(0,1fr)_280px]">
            <GraphView
              knowledgeObject={knowledgeObject}
              selectedNodeId={selectedNodeId}
              onSelectNode={onSelectNode}
              onNodePositionsChange={onNodePositionsChange}
            />
            <NodeInspector
              node={selectedNode}
              nodes={knowledgeObject.nodes}
              edges={knowledgeObject.edges}
              sources={sourceCatalog}
            />
          </div>
        ) : activeView === "memo" ? (
          <MemoView knowledgeObject={knowledgeObject} />
        ) : activeView === "json" ? (
          <JsonView knowledgeObject={knowledgeObject} onCopyJson={onCopyJson} />
        ) : (
          <PropTableView knowledgeObject={knowledgeObject} />
        )}
      </div>
    </section>
  );
}
