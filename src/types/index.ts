export type SourceType = "text" | "context" | "question" | "markdown" | "txt" | "pdfText";

export type RunStatus = "idle" | "running" | "success" | "error";

export type MethodCardStatus = "available" | "comingSoon";

export type ArtifactType = "knowledgeObject" | "memoMarkdown" | "json";

export type ExecutionMode = "byok" | "localCli";

export type UiLanguage = "zh" | "en" | "ja";

export type ProviderPreset = "openaiCompatible" | "openrouter" | "custom";

export interface ProviderProfile {
  preset: ProviderPreset;
  label: string;
  defaultBaseUrl: string;
}

export interface CaseRecord {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface SourceMetadata {
  fileName?: string;
  fileType?: string;
  fileSize?: number;
  charCount: number;
  extractionWarning?: string;
}

export interface Source {
  id: string;
  caseId: string;
  title: string;
  type: SourceType;
  content: string;
  createdAt: string;
  updatedAt: string;
  metadata: SourceMetadata;
}

export type SourceTraceSummary = Pick<Source, "id" | "title" | "type" | "metadata">;

export type SourceSnapshot = Pick<
  Source,
  "id" | "title" | "type" | "content" | "metadata"
>;

export interface EvidenceRef {
  sourceId: string;
  locator?: string;
  quote?: string;
  note?: string;
}

export type KnowledgeNodeType =
  | "entity"
  | "concept"
  | "question"
  | "assumption"
  | "evidence"
  | "conclusion"
  | "event"
  | "rule"
  | "source"
  | string;

export interface KnowledgeNodePosition {
  x: number;
  y: number;
}

export interface KnowledgeNode {
  id: string;
  label: string;
  type: KnowledgeNodeType;
  description?: string;
  sourceRefs?: EvidenceRef[];
  confidence?: number;
  position?: KnowledgeNodePosition;
}

export interface KnowledgeEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
  label?: string;
  description?: string;
  sourceRefs?: EvidenceRef[];
  confidence?: number;
}

export type KnowledgeClaimType =
  | "fact"
  | "assumption"
  | "inference"
  | "conclusion"
  | string;

export interface KnowledgeClaim {
  id: string;
  type: KnowledgeClaimType;
  text: string;
  sourceRefs?: EvidenceRef[];
  confidence?: number;
}

export interface EvidenceItem {
  id: string;
  sourceId?: string;
  quote?: string;
  note?: string;
  supports?: string[];
}

export interface MemoSection {
  id: string;
  title: string;
  body: string;
  bullets?: string[];
  relatedNodeIds?: string[];
}

export interface KnowledgeMemo {
  title?: string;
  sections: MemoSection[];
}

export interface KnowledgeMetadata {
  caseId: string;
  runId: string;
  cardId: string;
  cardVersion: string;
  model: string;
  sourceIds: string[];
  createdAt: string;
}

export interface UniversalKnowledgeObject {
  summary: string;
  coreQuestion: string;
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
  claims: KnowledgeClaim[];
  evidence: EvidenceItem[];
  openQuestions: string[];
  memo: KnowledgeMemo;
  metadata: KnowledgeMetadata;
}

export interface ModelSettings {
  baseUrl: string;
  model: string;
  temperature: number;
  maxTokens?: number;
}

export interface ExecutionSettings {
  mode: ExecutionMode;
  provider: ProviderPreset;
  language: UiLanguage;
}

export interface MethodCardPromptOverride {
  cardId: string;
  system: string;
  userTemplate: string;
  updatedAt: string;
}

export interface RunPromptSnapshot {
  system: string;
  userPromptTemplate: string;
  resolvedUserPrompt: string;
  outputSchema: string;
  inputContract: string[];
  processSteps: string[];
  modelPolicy: {
    defaultTemperature: number;
    recommendedMaxTokens?: number;
  };
  overrideUpdatedAt?: string;
}

export interface RunInputSnapshot {
  sourceIds: string[];
  sources: SourceSnapshot[];
}

export interface Run {
  id: string;
  caseId: string;
  cardId: string;
  cardVersion: string;
  status: RunStatus;
  inputSnapshot: RunInputSnapshot;
  modelConfig: ModelSettings;
  promptSnapshot?: RunPromptSnapshot;
  startedAt: string;
  finishedAt?: string;
  durationMs?: number;
  outputArtifactId?: string;
  rawOutput?: string;
  error?: string;
  usage?: unknown;
}

export interface Artifact {
  id: string;
  caseId: string;
  runId: string;
  sourceIds: string[];
  type: ArtifactType;
  createdAt: string;
  knowledgeObject: UniversalKnowledgeObject;
  memoMarkdown: string;
  rawJson: string;
}

export interface PromptChain {
  system: string;
  userTemplate: string;
  compactUserTemplate?: string;
  buildUserPrompt: (sources: Source[], caseRecord: CaseRecord) => string;
  buildCompactUserPrompt?: (sources: Source[], caseRecord: CaseRecord) => string;
}

export interface MethodCard {
  id: string;
  name: string;
  shortName: string;
  version: string;
  status: MethodCardStatus;
  purpose: string;
  inputContract: string[];
  processSteps: string[];
  outputSchema: string;
  promptChain?: PromptChain;
  promptOverride?: MethodCardPromptOverride;
  modelPolicy: {
    defaultTemperature: number;
    recommendedMaxTokens?: number;
  };
  viewMapping: string[];
}
