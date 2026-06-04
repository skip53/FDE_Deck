import type { UniversalKnowledgeObject } from "../types";

interface JsonViewProps {
  knowledgeObject: UniversalKnowledgeObject;
  onCopyJson: () => void;
}

export function JsonView({ knowledgeObject, onCopyJson }: JsonViewProps) {
  return (
    <section className="flex h-full min-h-0 flex-col bg-[#141814] text-[#fffaf0]">
      <div className="flex items-center justify-between border-b border-[#41483f] px-4 py-3">
        <p className="text-[11px] font-black uppercase text-[#b2c8b7]">Raw Knowledge Object</p>
        <button
          className="border border-[#fffaf0] px-3 py-1 text-[11px] font-black uppercase"
          onClick={onCopyJson}
          type="button"
        >
          Copy JSON
        </button>
      </div>
      <pre className="min-h-0 flex-1 overflow-auto p-4 text-xs leading-5">
        {JSON.stringify(knowledgeObject, null, 2)}
      </pre>
    </section>
  );
}
