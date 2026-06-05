import type { UniversalKnowledgeObject } from "../types";

interface PropTableViewProps {
  knowledgeObject: UniversalKnowledgeObject;
}

function confidenceLabel(value?: number) {
  if (typeof value !== "number") return "n/a";
  return `${Math.round(value * 100)}%`;
}

function sourceLabel(sourceId?: string) {
  return sourceId || "unlinked";
}

export function PropTableView({ knowledgeObject }: PropTableViewProps) {
  const hasRows =
    knowledgeObject.claims.length > 0 ||
    knowledgeObject.evidence.length > 0 ||
    knowledgeObject.openQuestions.length > 0;

  if (!hasRows) {
    return (
      <div className="flex h-full items-center justify-center bg-[#fffaf0] p-8 text-sm font-bold text-[#626a5b]">
        当前 Artifact 没有可展示的命题、证据或开放问题。
      </div>
    );
  }

  return (
    <article className="h-full overflow-auto bg-[#fffaf0] px-7 py-6">
      <header className="border-b border-[#232821] pb-4">
        <p className="text-[11px] font-black uppercase text-[#6f5f35]">Prop / Table</p>
        <h2 className="mt-2 text-2xl font-black leading-tight">命题、证据与开放问题</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#626a5b]">
          该表读取同一份 Universal Knowledge Object，用于快速检查本次运行的判断、支撑材料和待澄清问题。
        </p>
      </header>

      <section className="mt-6">
        <div className="flex items-end justify-between gap-3 border-b border-[#d1c7b5] pb-2">
          <h3 className="text-lg font-black">Claims</h3>
          <span className="text-[11px] font-black uppercase text-[#6f5f35]">
            {knowledgeObject.claims.length} rows
          </span>
        </div>
        {knowledgeObject.claims.length > 0 ? (
          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border border-[#232821] bg-[#20251f] text-[#fffaf0]">
                  <th className="w-[120px] px-3 py-2 text-[11px] font-black uppercase">Type</th>
                  <th className="min-w-[360px] px-3 py-2 text-[11px] font-black uppercase">
                    Proposition
                  </th>
                  <th className="w-[120px] px-3 py-2 text-[11px] font-black uppercase">
                    Confidence
                  </th>
                  <th className="w-[180px] px-3 py-2 text-[11px] font-black uppercase">
                    Source Refs
                  </th>
                </tr>
              </thead>
              <tbody>
                {knowledgeObject.claims.map((claim) => (
                  <tr key={claim.id} className="border border-[#d1c7b5] align-top">
                    <td className="bg-[#f5efe2] px-3 py-3 text-xs font-black uppercase text-[#6f5f35]">
                      {claim.type}
                    </td>
                    <td className="px-3 py-3 leading-6">{claim.text}</td>
                    <td className="px-3 py-3 font-bold">{confidenceLabel(claim.confidence)}</td>
                    <td className="px-3 py-3 text-xs leading-5 text-[#626a5b]">
                      {claim.sourceRefs?.length
                        ? claim.sourceRefs.map((ref) => sourceLabel(ref.sourceId)).join(", ")
                        : "unlinked"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 border border-[#d1c7b5] bg-[#f5efe2] p-3 text-sm text-[#626a5b]">
            本次输出没有 claims。
          </p>
        )}
      </section>

      <section className="mt-8">
        <div className="flex items-end justify-between gap-3 border-b border-[#d1c7b5] pb-2">
          <h3 className="text-lg font-black">Evidence</h3>
          <span className="text-[11px] font-black uppercase text-[#6f5f35]">
            {knowledgeObject.evidence.length} rows
          </span>
        </div>
        {knowledgeObject.evidence.length > 0 ? (
          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border border-[#232821] bg-[#20251f] text-[#fffaf0]">
                  <th className="w-[170px] px-3 py-2 text-[11px] font-black uppercase">Source</th>
                  <th className="min-w-[300px] px-3 py-2 text-[11px] font-black uppercase">
                    Quote / Note
                  </th>
                  <th className="w-[220px] px-3 py-2 text-[11px] font-black uppercase">
                    Supports
                  </th>
                </tr>
              </thead>
              <tbody>
                {knowledgeObject.evidence.map((item) => (
                  <tr key={item.id} className="border border-[#d1c7b5] align-top">
                    <td className="bg-[#f5efe2] px-3 py-3 text-xs font-black text-[#6f5f35]">
                      {sourceLabel(item.sourceId)}
                    </td>
                    <td className="px-3 py-3 leading-6">
                      {item.quote ? <p>{item.quote}</p> : null}
                      {item.note ? <p className="mt-1 text-[#626a5b]">{item.note}</p> : null}
                    </td>
                    <td className="px-3 py-3 text-xs leading-5 text-[#626a5b]">
                      {item.supports?.length ? item.supports.join(", ") : "unlinked"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 border border-[#d1c7b5] bg-[#f5efe2] p-3 text-sm text-[#626a5b]">
            本次输出没有 evidence。
          </p>
        )}
      </section>

      <section className="mt-8 pb-8">
        <div className="flex items-end justify-between gap-3 border-b border-[#d1c7b5] pb-2">
          <h3 className="text-lg font-black">Open Questions</h3>
          <span className="text-[11px] font-black uppercase text-[#6f5f35]">
            {knowledgeObject.openQuestions.length} rows
          </span>
        </div>
        {knowledgeObject.openQuestions.length > 0 ? (
          <ol className="mt-3 space-y-2 text-sm leading-6">
            {knowledgeObject.openQuestions.map((question, index) => (
              <li key={`${question}-${index}`} className="border-l-2 border-[#c49a32] bg-[#f5efe2] px-3 py-2">
                {question}
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-3 border border-[#d1c7b5] bg-[#f5efe2] p-3 text-sm text-[#626a5b]">
            本次输出没有 open questions。
          </p>
        )}
      </section>
    </article>
  );
}
