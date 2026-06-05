import { useEffect, useRef, useState } from "react";
import type { CaseRecord, Source, SourceType } from "../types";

type DraftSourceType = Extract<SourceType, "text" | "context" | "question">;

interface ContextInputPanelProps {
  caseRecord: CaseRecord;
  sources: Source[];
  selectedSourceId?: string;
  draftText: string;
  onDraftChange: (value: string) => void;
  onCaseTitleChange: (value: string) => void;
  onAddTextSource: (type: DraftSourceType) => void;
  onClearDraft: () => void;
  onFilesSelected: (files: FileList) => void;
  onSelectSource: (sourceId: string) => void;
  onDeleteSource: (sourceId: string) => void;
  onRenameSource: (sourceId: string, title: string) => void;
}

function sourceTypeLabel(source: Source) {
  if (source.type === "pdfText") return "PDF Text";
  if (source.type === "context") return "补充上下文";
  if (source.type === "question") return "追问";
  return source.type.toUpperCase();
}

function formatSize(value?: number) {
  if (!value) return "";
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / 1024 / 1024).toFixed(1)} MB`;
}

export function ContextInputPanel({
  caseRecord,
  sources,
  selectedSourceId,
  draftText,
  onDraftChange,
  onCaseTitleChange,
  onAddTextSource,
  onClearDraft,
  onFilesSelected,
  onSelectSource,
  onDeleteSource,
  onRenameSource,
}: ContextInputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const selectedSource = sources.find((source) => source.id === selectedSourceId);
  const canAdd = draftText.trim().length > 0;
  const [titleSaved, setTitleSaved] = useState(false);
  const titleSaveTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function handleTitleChange(value: string) {
    onCaseTitleChange(value);
    setTitleSaved(false);
    if (titleSaveTimerRef.current) clearTimeout(titleSaveTimerRef.current);
    titleSaveTimerRef.current = setTimeout(() => setTitleSaved(true), 1200);
  }

  useEffect(() => {
    return () => {
      if (titleSaveTimerRef.current) clearTimeout(titleSaveTimerRef.current);
    };
  }, []);

  return (
    <aside className="flex min-h-0 flex-col border-r border-[#232821] bg-[#f5efe2]">
      <div className="border-b border-[#232821] p-4">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-black uppercase text-[#6f5f35]">Case</p>
          {titleSaved && (
            <span className="animate-pulse text-[10px] font-black uppercase text-[#244f46]">Saved</span>
          )}
        </div>
        <input
          className="mt-2 w-full border border-[#232821] bg-[#fffaf0] px-3 py-2 text-lg font-black outline-none focus:shadow-[3px_3px_0_#c49a32]"
          value={caseRecord.title}
          onChange={(event) => handleTitleChange(event.currentTarget.value)}
          spellCheck={false}
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col p-4">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-black uppercase text-[#6f5f35]">Context Input</p>
          <span className="text-[11px] font-bold text-[#626a5b]">{draftText.length} chars</span>
        </div>
        <textarea
          className="mt-2 min-h-[180px] resize-none border border-[#232821] bg-[#fffdf7] p-3 text-sm leading-6 outline-none focus:shadow-[4px_4px_0_#c49a32]"
          value={draftText}
          onChange={(event) => onDraftChange(event.currentTarget.value)}
          placeholder="粘贴资料、产品想法、客户情境、会议摘录；也可以输入补充上下文或追问。"
        />

        <div className="mt-3 grid grid-cols-3 gap-2">
          <button
            className="border border-[#232821] bg-[#244f46] px-3 py-2 text-xs font-black uppercase text-white shadow-[3px_3px_0_#232821] disabled:cursor-not-allowed disabled:bg-[#b9b4a7] disabled:text-[#5f6259]"
            disabled={!canAdd}
            onClick={() => onAddTextSource("text")}
            type="button"
          >
            添加资料
          </button>
          <button
            className="border border-[#232821] bg-[#6f5f35] px-3 py-2 text-xs font-black uppercase text-white shadow-[3px_3px_0_#232821] disabled:cursor-not-allowed disabled:bg-[#b9b4a7] disabled:text-[#5f6259]"
            disabled={!canAdd}
            onClick={() => onAddTextSource("context")}
            type="button"
          >
            添加补充
          </button>
          <button
            className="border border-[#232821] bg-[#c49a32] px-3 py-2 text-xs font-black uppercase text-[#20251f] shadow-[3px_3px_0_#232821] disabled:cursor-not-allowed disabled:bg-[#b9b4a7] disabled:text-[#5f6259]"
            disabled={!canAdd}
            onClick={() => onAddTextSource("question")}
            type="button"
          >
            添加追问
          </button>
        </div>
        <div className="mt-2 grid grid-cols-1 gap-2">
          <button
            className="border border-[#232821] bg-[#fffaf0] px-3 py-2 text-xs font-black uppercase shadow-[3px_3px_0_#232821] disabled:cursor-not-allowed disabled:text-[#8a8a80]"
            disabled={!draftText}
            onClick={onClearDraft}
            type="button"
          >
            清空
          </button>
        </div>

        <input
          ref={fileInputRef}
          className="hidden"
          type="file"
          accept=".txt,.md,.markdown,.pdf,text/plain,text/markdown,application/pdf"
          multiple
          onChange={(event) => {
            if (event.currentTarget.files) onFilesSelected(event.currentTarget.files);
            event.currentTarget.value = "";
          }}
        />
        <button
          className="mt-2 border border-dashed border-[#232821] bg-[#ebe3d2] px-3 py-2 text-xs font-black uppercase text-[#232821]"
          onClick={() => fileInputRef.current?.click()}
          type="button"
        >
          添加 TXT / MD / PDF 文本
        </button>

        <section className="mt-4 flex min-h-0 flex-1 flex-col">
          <div className="flex items-center justify-between border-b border-[#232821] pb-2">
            <p className="text-[11px] font-black uppercase text-[#6f5f35]">Sources</p>
            <span className="text-[11px] font-bold text-[#626a5b]">{sources.length}</span>
          </div>

          {sources.length === 0 ? (
            <div className="mt-3 border border-[#b8b0a0] bg-[#fffaf0] p-3 text-sm text-[#5f6259]">
              暂无 Source。
            </div>
          ) : (
            <div className="mt-3 min-h-0 flex-1 space-y-2 overflow-auto pr-1">
              {sources.map((source) => {
                const isSelected = source.id === selectedSourceId;
                return (
                  <article
                    key={source.id}
                    className={`border p-2 ${
                      isSelected
                        ? "border-[#232821] bg-[#fffaf0] shadow-[3px_3px_0_#232821]"
                        : "border-[#b8b0a0] bg-[#ece4d4]"
                    }`}
                  >
                    <button
                      className="block w-full text-left"
                      onClick={() => onSelectSource(source.id)}
                      type="button"
                    >
                      <span className="text-[10px] font-black uppercase text-[#6f5f35]">
                        {sourceTypeLabel(source)} · {source.metadata.charCount} chars
                      </span>
                    </button>
                    <div className="mt-1 flex gap-2">
                      <input
                        className="min-w-0 flex-1 border border-[#b8b0a0] bg-[#fffdf7] px-2 py-1 text-sm font-bold outline-none focus:border-[#232821]"
                        value={source.title}
                        onChange={(event) => onRenameSource(source.id, event.currentTarget.value)}
                      />
                      <button
                        className="border border-[#232821] bg-[#ead6c7] px-2 text-[11px] font-black uppercase"
                        onClick={() => onDeleteSource(source.id)}
                        type="button"
                      >
                        删除
                      </button>
                    </div>
                    {source.metadata.fileName ? (
                      <p className="mt-1 truncate text-[11px] text-[#626a5b]">
                        {source.metadata.fileName} {formatSize(source.metadata.fileSize)}
                      </p>
                    ) : null}
                    {source.metadata.extractionWarning ? (
                      <p className="mt-1 text-[11px] text-[#8a5a22]">
                        {source.metadata.extractionWarning}
                      </p>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <div className="max-h-[160px] border-t border-[#232821] bg-[#20251f] p-3 text-[#fffaf0]">
        <p className="text-[11px] font-black uppercase text-[#b2c8b7]">Selected Source</p>
        {selectedSource ? (
          <p className="mt-2 line-clamp-5 whitespace-pre-wrap text-xs leading-5 text-[#efe7d7]">
            {selectedSource.content.slice(0, 700)}
          </p>
        ) : (
          <p className="mt-2 text-xs text-[#aeb5aa]">选择一个 Source 查看文本。</p>
        )}
      </div>
    </aside>
  );
}
