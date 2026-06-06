import type {
  Artifact,
  CaseRecord,
  ExecutionSettings,
  MethodCardPromptOverride,
  ModelSettings,
  Run,
  Source,
} from "../../types";

const STORAGE_KEY = "pixel-knowledge-lab:v0.1";

export interface StoredWorkspaceState {
  caseRecord: CaseRecord;
  sources: Source[];
  runs: Run[];
  artifacts: Artifact[];
  settings: ModelSettings;
  execution?: ExecutionSettings;
  methodCardOverrides: MethodCardPromptOverride[];
  methodCardOrder?: string[];
  selectedRunId?: string;
}

export function loadWorkspaceState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredWorkspaceState;
    return {
      ...parsed,
      methodCardOverrides: parsed.methodCardOverrides ?? [],
      execution: parsed.execution ?? {
        mode: "byok",
        provider: parsed.settings.baseUrl.includes("openrouter.ai") ? "openrouter" : "openaiCompatible",
        language: "zh",
      },
    };
  } catch {
    return null;
  }
}

export function saveWorkspaceState(state: StoredWorkspaceState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
