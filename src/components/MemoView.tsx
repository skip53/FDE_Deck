import type { UniversalKnowledgeObject } from "../types";

interface MemoViewProps {
  knowledgeObject: UniversalKnowledgeObject;
}

export function MemoView({ knowledgeObject }: MemoViewProps) {
  const hasMemo =
    Boolean(knowledgeObject.summary) ||
    Boolean(knowledgeObject.coreQuestion) ||
    knowledgeObject.memo.sections.length > 0 ||
    knowledgeObject.claims.length > 0 ||
    knowledgeObject.openQuestions.length > 0;

  if (!hasMemo) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-sm font-bold text-[#626a5b]">
        Memo has no structured content in this Artifact.
      </div>
    );
  }

  return (
    <article className="h-full overflow-auto bg-[#fffaf0] px-8 py-7">
      <header className="border-b border-[#232821] pb-5">
        <p className="text-[11px] font-black uppercase text-[#6f5f35]">Ontology Memo</p>
        <h2 className="mt-2 text-3xl font-black leading-tight">
          {knowledgeObject.memo.title || "Structured Analysis"}
        </h2>
      </header>

      {knowledgeObject.summary ? (
        <section className="mt-6">
          <h3 className="text-[11px] font-black uppercase text-[#6f5f35]">Summary</h3>
          <p className="mt-2 max-w-3xl text-base leading-7">{knowledgeObject.summary}</p>
        </section>
      ) : null}

      {knowledgeObject.coreQuestion ? (
        <section className="mt-6 border-l-4 border-[#c49a32] pl-4">
          <h3 className="text-[11px] font-black uppercase text-[#6f5f35]">Core Question</h3>
          <p className="mt-2 text-lg font-black leading-7">{knowledgeObject.coreQuestion}</p>
        </section>
      ) : null}

      {knowledgeObject.memo.sections.map((section) => (
        <section key={section.id} className="mt-7 max-w-3xl">
          <h3 className="border-b border-[#d1c7b5] pb-2 text-xl font-black">{section.title}</h3>
          {section.body ? <p className="mt-3 text-sm leading-7">{section.body}</p> : null}
          {section.bullets?.length ? (
            <ul className="mt-3 space-y-2 text-sm leading-6">
              {section.bullets.map((bullet) => (
                <li key={bullet} className="border-l-2 border-[#244f46] pl-3">
                  {bullet}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}

      {knowledgeObject.claims.length > 0 ? (
        <section className="mt-8 max-w-3xl">
          <h3 className="text-[11px] font-black uppercase text-[#6f5f35]">Claims</h3>
          <div className="mt-3 space-y-2">
            {knowledgeObject.claims.map((claim) => (
              <div key={claim.id} className="border border-[#d1c7b5] bg-[#f5efe2] p-3">
                <span className="text-[10px] font-black uppercase text-[#6f5f35]">
                  {claim.type}
                </span>
                <p className="mt-1 text-sm leading-6">{claim.text}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {knowledgeObject.openQuestions.length > 0 ? (
        <section className="mt-8 max-w-3xl pb-8">
          <h3 className="text-[11px] font-black uppercase text-[#6f5f35]">Open Questions</h3>
          <ul className="mt-3 space-y-2 text-sm leading-6">
            {knowledgeObject.openQuestions.map((question) => (
              <li key={question} className="border-l-2 border-[#c49a32] pl-3 font-bold">
                {question}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
