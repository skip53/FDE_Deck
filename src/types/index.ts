export type SourceType = "text" | "markdown" | "txt" | "pdfText";

export type RunStatus = "idle" | "running" | "success" | "error";

export type MethodCardStatus = "available" | "comingSoon";

export type ArtifactType = "knowledgeObject" | "memoMarkdown" | "json";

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

export interface KnowledgeNode {
  id: string;
  label: string;
  type: KnowledgeNodeType;
  description?: string;
  sourceRefs?: EvidenceRef[];
  confidence?: number;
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

export interface RunInputSnapshot {
  sourceIds: string[];
  sources: Array<Pick<Source, "id" | "title" | "type" | "content" | "metadata">>;
}

export interface Run {
  id: string;
  caseId: string;
  cardId: string;
  cardVersion: string;
  status: RunStatus;
  inputSnapshot: RunInputSnapshot;
  modelConfig: ModelSettings;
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
  buildUserPrompt: (sources: Source[], caseRecord: CaseRecord) => string;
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
  modelPolicy: {
    defaultTemperature: number;
    recommendedMaxTokens?: number;
  };
  viewMapping: string[];
}
