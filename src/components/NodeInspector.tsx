import type { KnowledgeEdge, KnowledgeNode, SourceTraceSummary } from "../types";
import { useTranslator } from "../lib/i18n";

interface NodeInspectorProps {
  node?: KnowledgeNode;
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
  sources: SourceTraceSummary[];
}

function formatConfidence(value?: number) {
  if (typeof value !== "number") return "n/a";
  return `${Math.round(value * 100)}%`;
}

function sourceTypeLabel(source: SourceTraceSummary) {
  if (source.type === "pdfText") return "PDF Text";
  return source.type.toUpperCase();
}

export function NodeInspector({ node, nodes, edges, sources }: NodeInspectorProps) {
  const t = useTranslator();
  if (!node) {
    return (
      <aside className="border-l border-[#232821] bg-[#f5efe2] p-4 text-sm text-[#626a5b]">
        <p className="text-[11px] font-black uppercase text-[#6f5f35]">
          {t("artifact.inspectorTitle")}
        </p>
        <p className="mt-3 leading-6">{t("artifact.inspectorEmpty")}</p>
      </aside>
    );
  }

  const nodeById = new Map(nodes.map((item) => [item.id, item]));
  const sourceById = new Map(sources.map((source) => [source.id, source]));
  const relatedEdges = edges.filter((edge) => edge.source === node.id || edge.target === node.id);

  return (
    <aside className="min-h-0 overflow-auto border-l border-[#232821] bg-[#f5efe2] p-4">
      <p className="text-[11px] font-black uppercase text-[#6f5f35]">
        {t("artifact.inspectorTitle")}
      </p>
      <h3 className="mt-2 text-xl font-black leading-tight">{node.label}</h3>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="border border-[#d1c7b5] bg-[#fffaf0] p-2">
          <span className="font-black uppercase text-[#6f5f35]">
            {t("artifact.inspectorType")}
          </span>
          <p className="mt-1 font-bold">{node.type}</p>
        </div>
        <div className="border border-[#d1c7b5] bg-[#fffaf0] p-2">
          <span className="font-black uppercase text-[#6f5f35]">
            {t("artifact.inspectorConfidence")}
          </span>
          <p className="mt-1 font-bold">{formatConfidence(node.confidence)}</p>
        </div>
      </div>

      {node.description ? (
        <section className="mt-4">
          <p className="text-[11px] font-black uppercase text-[#6f5f35]">
            {t("artifact.inspectorDescription")}
          </p>
          <p className="mt-2 text-sm leading-6">{node.description}</p>
        </section>
      ) : null}

      <section className="mt-4">
        <p className="text-[11px] font-black uppercase text-[#6f5f35]">
          {t("artifact.inspectorSourceRefs")}
        </p>
        {node.sourceRefs?.length ? (
          <div className="mt-2 space-y-2">
            {node.sourceRefs.map((ref, index) => {
              const source = sourceById.get(ref.sourceId);
              return (
                <div
                  key={`${ref.sourceId}-${index}-${ref.quote || ref.note || ref.locator || ""}`}
                  className="border border-[#d1c7b5] bg-[#fffaf0] p-2 text-xs leading-5"
                >
                  <p className="break-words font-black">{source?.title || ref.sourceId}</p>
                  <p className="mt-1 break-all text-[10px] font-bold uppercase text-[#626a5b]">
                    {source
                      ? `${sourceTypeLabel(source)} · ${source.metadata.charCount} chars · ${source.id}`
                      : ref.sourceId}
                  </p>
                  {ref.locator ? <p className="mt-1 text-[#626a5b]">{ref.locator}</p> : null}
                  {ref.quote ? <p className="mt-1">{ref.quote}</p> : null}
                  {ref.note ? <p className="mt-1 text-[#626a5b]">{ref.note}</p> : null}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-2 text-sm text-[#626a5b]">{t("artifact.inspectorNoSourceRefs")}</p>
        )}
      </section>

      <section className="mt-4">
        <p className="text-[11px] font-black uppercase text-[#6f5f35]">
          {t("artifact.inspectorRelatedEdges")}
        </p>
        {relatedEdges.length > 0 ? (
          <div className="mt-2 space-y-2">
            {relatedEdges.map((edge) => {
              const otherNodeId = edge.source === node.id ? edge.target : edge.source;
              const otherNode = nodeById.get(otherNodeId);
              return (
                <div key={edge.id} className="border border-[#d1c7b5] bg-[#fffaf0] p-2 text-xs leading-5">
                  <p className="font-black">{edge.label || edge.type || "relates to"}</p>
                  <p className="mt-1 text-[#626a5b]">{otherNode?.label || otherNodeId}</p>
                  {edge.description ? <p className="mt-1">{edge.description}</p> : null}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-2 text-sm text-[#626a5b]">{t("artifact.inspectorNoEdges")}</p>
        )}
      </section>
    </aside>
  );
}
