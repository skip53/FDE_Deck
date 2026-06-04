import type { Artifact, CaseRecord, ModelSettings, Run, Source } from "../../types";

const STORAGE_KEY = "pixel-knowledge-lab:v0.1";

export interface StoredWorkspaceState {
  caseRecord: CaseRecord;
  sources: Source[];
  runs: Run[];
  artifacts: Artifact[];
  settings: ModelSettings;
  selectedRunId?: string;
}

export function loadWorkspaceState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredWorkspaceState;
  } catch {
    return null;
  }
}

export function saveWorkspaceState(state: StoredWorkspaceState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
