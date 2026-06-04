import { useCallback, useMemo, useState } from "react";
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import {
  createChatCompletion,
  getFirstAssistantText,
  type ChatMessage,
} from "./lib/ai/openaiCompatible";
import "./App.css";

const initialNodes: Node[] = [
  {
    id: "ingest",
    type: "input",
    position: { x: 40, y: 96 },
    data: { label: "Data Ingest" },
  },
  {
    id: "normalize",
    position: { x: 270, y: 42 },
    data: { label: "Normalization" },
  },
  {
    id: "model",
    position: { x: 500, y: 118 },
    data: { label: "OpenAI Adapter" },
  },
  {
    id: "graph",
    position: { x: 730, y: 42 },
    data: { label: "Graph View" },
  },
  {
    id: "review",
    type: "output",
    position: { x: 960, y: 118 },
    data: { label: "Operator Review" },
  },
];

const initialEdges: Edge[] = [
  {
    id: "ingest-normalize",
    source: "ingest",
    target: "normalize",
    animated: true,
    label: "events",
  },
  {
    id: "normalize-model",
    source: "normalize",
    target: "model",
    animated: true,
    label: "context",
  },
  {
    id: "model-graph",
    source: "model",
    target: "graph",
    label: "nodes",
  },
  {
    id: "graph-review",
    source: "graph",
    target: "review",
    label: "insight",
  },
];

const defaultMessages: ChatMessage[] = [
  {
    role: "system",
    content:
      "You are an operations assistant. Return concise, structured analysis.",
  },
];

function App() {
  const [baseUrl, setBaseUrl] = useState(
    import.meta.env.VITE_OPENAI_BASE_URL ?? "https://api.openai.com",
  );
  const [model, setModel] = useState(
    import.meta.env.VITE_OPENAI_MODEL ?? "model-name",
  );
  const [apiKey, setApiKey] = useState("");
  const [prompt, setPrompt] = useState(
    "Summarize the current graph pipeline in three operational checkpoints.",
  );
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const canSend = useMemo(
    () => Boolean(baseUrl.trim() && model.trim() && apiKey.trim() && prompt.trim()),
    [apiKey, baseUrl, model, prompt],
  );

  const runModelProbe = useCallback(async () => {
    if (!canSend) return;

    setIsLoading(true);
    setAnswer("");
    setError("");

    try {
      const response = await createChatCompletion({
        baseUrl,
        apiKey,
        model,
        temperature: 0.2,
        messages: [
          ...defaultMessages,
          {
            role: "user",
            content: prompt,
          },
        ],
      });

      setAnswer(getFirstAssistantText(response) || "No assistant message returned.");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  }, [apiKey, baseUrl, canSend, model, prompt]);

  return (
    <main className="min-h-screen bg-[#ece7dc] p-4 text-[#1e211d]">
      <div className="grid min-h-[calc(100vh-2rem)] grid-cols-[260px_1fr] overflow-hidden border border-[#22261f] bg-[#fffaf0] shadow-[8px_8px_0_#22261f]">
        <aside className="flex flex-col border-r border-[#22261f] bg-[#20251f] text-[#fffaf0]">
          <div className="border-b border-[#454b42] p-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c7d8cc]">
              Tauri v2
            </p>
            <h1 className="mt-3 text-2xl font-black leading-none">FDE Dashboard</h1>
          </div>

          <section className="space-y-4 p-5">
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#c7d8cc]">
                Base URL
              </span>
              <input
                className="mt-2 w-full border border-[#5d665a] bg-[#131713] px-3 py-2 text-sm text-[#fffaf0] outline-none focus:border-[#d9a441]"
                value={baseUrl}
                onChange={(event) => setBaseUrl(event.currentTarget.value)}
                spellCheck={false}
              />
            </label>

            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#c7d8cc]">
                Model
              </span>
              <input
                className="mt-2 w-full border border-[#5d665a] bg-[#131713] px-3 py-2 text-sm text-[#fffaf0] outline-none focus:border-[#d9a441]"
                value={model}
                onChange={(event) => setModel(event.currentTarget.value)}
                spellCheck={false}
              />
            </label>

            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#c7d8cc]">
                API Key
              </span>
              <input
                className="mt-2 w-full border border-[#5d665a] bg-[#131713] px-3 py-2 text-sm text-[#fffaf0] outline-none focus:border-[#d9a441]"
                value={apiKey}
                onChange={(event) => setApiKey(event.currentTarget.value)}
                type="password"
                spellCheck={false}
              />
            </label>
          </section>

          <div className="mt-auto border-t border-[#454b42] p-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#93aa9b]">
            React + TypeScript + Vite
          </div>
        </aside>

        <section className="grid grid-rows-[64px_minmax(0,1fr)_260px]">
          <header className="flex items-center justify-between border-b border-[#22261f] bg-[#f5efe2] px-5">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-[#65705f]">
                Graph Workspace
              </p>
              <h2 className="text-lg font-black">Pipeline Topology</h2>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em]">
              <span className="border border-[#22261f] bg-[#d7ede3] px-2 py-1">
                React Flow
              </span>
              <span className="border border-[#22261f] bg-[#f1d28b] px-2 py-1">
                Tailwind
              </span>
            </div>
          </header>

          <div className="min-h-0 bg-[#f8f4ea]">
            <ReactFlow
              nodes={initialNodes}
              edges={initialEdges}
              fitView
              minZoom={0.35}
              maxZoom={1.6}
            >
              <Background color="#b8b1a2" gap={18} />
              <MiniMap
                nodeColor="#d7ede3"
                maskColor="rgba(32, 37, 31, 0.08)"
                pannable
                zoomable
              />
              <Controls showInteractive={false} />
            </ReactFlow>
          </div>

          <section className="grid grid-cols-[minmax(280px,0.8fr)_1fr] border-t border-[#22261f] bg-[#fffaf0]">
            <div className="border-r border-[#22261f] p-4">
              <label className="block h-full">
                <span className="text-xs font-black uppercase tracking-[0.14em] text-[#65705f]">
                  Prompt
                </span>
                <textarea
                  className="mt-2 h-[178px] w-full resize-none border border-[#22261f] bg-[#fffdf7] p-3 text-sm outline-none focus:shadow-[4px_4px_0_#d9a441]"
                  value={prompt}
                  onChange={(event) => setPrompt(event.currentTarget.value)}
                />
              </label>
            </div>

            <div className="flex min-w-0 flex-col p-4">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-black uppercase tracking-[0.14em] text-[#65705f]">
                  Model Probe
                </span>
                <button
                  className="h-10 border border-[#22261f] bg-[#246b5a] px-4 text-sm font-black uppercase tracking-[0.08em] text-white shadow-[4px_4px_0_#22261f] transition disabled:cursor-not-allowed disabled:bg-[#a9afa5] disabled:text-[#4b5148]"
                  disabled={!canSend || isLoading}
                  onClick={runModelProbe}
                  type="button"
                >
                  {isLoading ? "Running" : "Run"}
                </button>
              </div>

              <pre className="mt-3 min-h-0 flex-1 overflow-auto whitespace-pre-wrap border border-[#22261f] bg-[#20251f] p-3 text-sm leading-6 text-[#fffaf0]">
                {error || answer || "Ready."}
              </pre>
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}

export default App;
