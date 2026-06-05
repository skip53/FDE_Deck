import { GraphView } from "./GraphView";
import { JsonView } from "./JsonView";
import { MemoView } from "./MemoView";
import { NodeInspector } from "./NodeInspector";
import type { Artifact, KnowledgeNode, Run } from "../types";

export type ArtifactView = "graph" | "memo" | "prop" | "json";

interface ArtifactWorkspaceProps {
  artifact?: Artifact;
  run?: Run;
  activeView: ArtifactView;
  selectedNodeId?: string;
  onActiveViewChange: (view: ArtifactView) => void;
  onSelectNode: (nodeId: string) => void;
  onExportMarkdown: () => void;
  onExportJson: () => void;
  onCopyJson: () => void;
}

const views: Array<{ id: ArtifactView; label: string }> = [
  { id: "graph", label: "Graph" },
  { id: "memo", label: "Memo" },
  { id: "prop", label: "Prop" },
  { id: "json", label: "JSON" },
];

function EmptyArtifact({ run }: { run?: Run }) {
  if (run?.status === "running") {
    return (
      <div className="flex h-full items-center justify-center bg-[#f8f4ea] p-8 text-sm font-black uppercase text-[#626a5b]">
        Running Ontology Card...
      </div>
    );
  }

  if (run?.status === "error") {
    return (
      <div className="flex h-full items-center justify-center bg-[#f8f4ea] p-8">
        <div className="max-w-xl border border-[#7b3f2a] bg-[#ead6c7] p-4">
          <p className="text-[11px] font-black uppercase text-[#7b3f2a]">Run Failed</p>
          <p className="mt-2 text-sm leading-6">{run.error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full items-center justify-center bg-[#f8f4ea] p-8 text-sm font-bold text-[#626a5b]">
      No Artifact yet.
    </div>
  );
}

export function ArtifactWorkspace({
  artifact,
  run,
  activeView,
  selectedNodeId,
  onActiveViewChange,
  onSelectNode,
  onExportMarkdown,
  onExportJson,
  onCopyJson,
}: ArtifactWorkspaceProps) {
  const knowledgeObject = artifact?.knowledgeObject;
  const selectedNode: KnowledgeNode | undefined = knowledgeObject?.nodes.find(
    (node) => node.id === selectedNodeId,
  );

  return (
    <section className="flex min-h-0 flex-col bg-[#f8f4ea]">
      <header className="grid h-[66px] shrink-0 grid-cols-[minmax(150px,1fr)_auto] items-center gap-3 border-b border-[#232821] bg-[#fffaf0] px-4">
        <div className="min-w-0">
          <p className="text-[11px] font-black uppercase text-[#6f5f35]">Artifact Workspace</p>
          <h2 className="truncate text-base font-black">
            {run ? `${run.cardId} · ${run.status}` : "Awaiting Run"}
          </h2>
        </div>
        <div className="flex min-w-0 items-center justify-end gap-2">
          {views.map((view) => (
            <button
              key={view.id}
              className={`h-9 w-[58px] border text-[10px] font-black uppercase ${
                activeView === view.id
                  ? "border-[#232821] bg-[#20251f] text-[#fffaf0]"
                  : "border-[#b8b0a0] bg-[#f5efe2] text-[#20251f]"
              } ${view.id === "prop" ? "opacity-70" : ""}`}
              onClick={() => onActiveViewChange(view.id)}
              type="button"
            >
              {view.label}
            </button>
          ))}
          <button
            className="h-9 w-[44px] border border-[#232821] bg-[#f5efe2] text-[10px] font-black uppercase disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!artifact}
            onClick={onExportMarkdown}
            title="Export Markdown"
            type="button"
          >
            MD
          </button>
          <button
            className="h-9 w-[52px] border border-[#232821] bg-[#f5efe2] text-[10px] font-black uppercase disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!artifact}
            onClick={onExportJson}
            title="Export JSON"
            type="button"
          >
            JSON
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
            />
            <NodeInspector
              node={selectedNode}
              nodes={knowledgeObject.nodes}
              edges={knowledgeObject.edges}
            />
          </div>
        ) : activeView === "memo" ? (
          <MemoView knowledgeObject={knowledgeObject} />
        ) : activeView === "json" ? (
          <JsonView knowledgeObject={knowledgeObject} onCopyJson={onCopyJson} />
        ) : (
          <div className="flex h-full items-center justify-center bg-[#f8f4ea] p-8 text-sm font-bold text-[#626a5b]">
            Prop/Table view is reserved for a later card output.
          </div>
        )}
      </div>
    </section>
  );
}
