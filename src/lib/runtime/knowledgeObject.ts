import { createId, nowIso } from "../id";
import type {
  EvidenceItem,
  EvidenceRef,
  KnowledgeClaim,
  KnowledgeEdge,
  KnowledgeMetadata,
  KnowledgeNode,
  MemoSection,
  UniversalKnowledgeObject,
} from "../../types";

interface NormalizeContext {
  metadata: KnowledgeMetadata;
  sourceIds: string[];
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }

  return {};
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function asString(value: unknown, fallback = "") {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return fallback;
}

function asOptionalNumber(value: unknown) {
  if (typeof value !== "number" || Number.isNaN(value)) return undefined;
  return Math.max(0, Math.min(1, value));
}

function asStringList(value: unknown) {
  return asArray(value)
    .map((item) => asString(item))
    .filter(Boolean);
}

function normalizeSourceRefs(value: unknown, sourceIds: string[]) {
  const refs = asArray(value)
    .map((item): EvidenceRef | null => {
      if (typeof item === "string") {
        return sourceIds.includes(item) ? { sourceId: item } : null;
      }

      const record = asRecord(item);
      const sourceId = asString(record.sourceId || record.source || record.id);
      if (!sourceId) return null;

      return {
        sourceId,
        locator: asString(record.locator) || undefined,
        quote: asString(record.quote) || undefined,
        note: asString(record.note) || undefined,
      };
    })
    .filter((item): item is EvidenceRef => Boolean(item));

  return refs.length > 0 ? refs : undefined;
}

function normalizeNodes(rawNodes: unknown[], sourceIds: string[]) {
  return rawNodes
    .map((item, index): KnowledgeNode | null => {
      const record = asRecord(item);
      const label = asString(record.label || record.name || record.title || record.id);
      if (!label) return null;

      return {
        id: asString(record.id) || createId(`node_${index + 1}`),
        label,
        type: asString(record.type, "concept") || "concept",
        description: asString(record.description || record.summary || record.note) || undefined,
        sourceRefs: normalizeSourceRefs(record.sourceRefs || record.sources, sourceIds),
        confidence: asOptionalNumber(record.confidence),
      };
    })
    .filter((item): item is KnowledgeNode => Boolean(item));
}

function normalizeEdges(rawEdges: unknown[], sourceIds: string[]) {
  return rawEdges
    .map((item, index): KnowledgeEdge | null => {
      const record = asRecord(item);
      const source = asString(record.source || record.from || record.sourceId);
      const target = asString(record.target || record.to || record.targetId);
      if (!source || !target) return null;

      const type = asString(record.type || record.relation || record.kind);
      const label = asString(record.label || record.name || type);

      return {
        id: asString(record.id) || createId(`edge_${index + 1}`),
        source,
        target,
        type: type || undefined,
        label: label || undefined,
        description: asString(record.description || record.note) || undefined,
        sourceRefs: normalizeSourceRefs(record.sourceRefs || record.sources, sourceIds),
        confidence: asOptionalNumber(record.confidence),
      };
    })
    .filter((item): item is KnowledgeEdge => Boolean(item));
}

function normalizeClaims(rawClaims: unknown[], sourceIds: string[]) {
  return rawClaims
    .map((item, index): KnowledgeClaim | null => {
      if (typeof item === "string") {
        return {
          id: createId(`claim_${index + 1}`),
          type: "inference",
          text: item,
        };
      }

      const record = asRecord(item);
      const text = asString(record.text || record.claim || record.body || record.conclusion);
      if (!text) return null;

      return {
        id: asString(record.id) || createId(`claim_${index + 1}`),
        type: asString(record.type, "inference") || "inference",
        text,
        sourceRefs: normalizeSourceRefs(record.sourceRefs || record.sources, sourceIds),
        confidence: asOptionalNumber(record.confidence),
      };
    })
    .filter((item): item is KnowledgeClaim => Boolean(item));
}

function normalizeEvidence(rawEvidence: unknown[], sourceIds: string[]) {
  return rawEvidence
    .map((item, index): EvidenceItem | null => {
      if (typeof item === "string") {
        return {
          id: createId(`evidence_${index + 1}`),
          note: item,
        };
      }

      const record = asRecord(item);
      const quote = asString(record.quote);
      const note = asString(record.note || record.text || record.description);
      const sourceId = asString(record.sourceId || record.source);
      if (!quote && !note) return null;

      return {
        id: asString(record.id) || createId(`evidence_${index + 1}`),
        sourceId: sourceId || (sourceIds.length === 1 ? sourceIds[0] : undefined),
        quote: quote || undefined,
        note: note || undefined,
        supports: asStringList(record.supports),
      };
    })
    .filter((item): item is EvidenceItem => Boolean(item));
}

function normalizeMemoSections(rawSections: unknown[]) {
  return rawSections
    .map((item, index): MemoSection | null => {
      if (typeof item === "string") {
        const body = item.trim();
        if (!body) return null;
        return {
          id: createId(`section_${index + 1}`),
          title: `Section ${index + 1}`,
          body,
        };
      }

      const record = asRecord(item);
      const title = asString(record.title || record.heading, `Section ${index + 1}`);
      const body = asString(record.body || record.content || record.text);
      const bullets = asStringList(record.bullets || record.points);
      if (!title && !body && bullets.length === 0) return null;

      return {
        id: asString(record.id) || createId(`section_${index + 1}`),
        title: title || `Section ${index + 1}`,
        body,
        bullets: bullets.length > 0 ? bullets : undefined,
        relatedNodeIds: asStringList(record.relatedNodeIds || record.nodes),
      };
    })
    .filter((item): item is MemoSection => Boolean(item));
}

export function stripJsonEnvelope(raw: string) {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) return fenceMatch[1].trim();

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }

  return trimmed;
}

function buildParseErrorPreview(jsonText: string) {
  const compact = jsonText.replace(/\s+/g, " ").trim();
  if (!compact) return "(empty output)";
  return compact.length > 700 ? `${compact.slice(0, 700)}...` : compact;
}

export function parseKnowledgeJson(raw: string) {
  const jsonText = stripJsonEnvelope(raw);
  try {
    return JSON.parse(jsonText) as unknown;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    const trimmed = jsonText.trim();
    const truncationHint =
      trimmed && !trimmed.endsWith("}")
        ? " The output appears truncated because it does not end with a closing object brace."
        : "";

    throw new Error(
      `JSON parsing failed: ${reason}.${truncationHint} The model returned invalid JSON. Raw output preview: ${buildParseErrorPreview(jsonText)}`,
    );
  }
}

export function normalizeKnowledgeObject(
  raw: unknown,
  context: NormalizeContext,
): UniversalKnowledgeObject {
  const record = asRecord(raw);
  const graph = asRecord(record.graph);
  const memo = asRecord(record.memo);

  const rawClaims =
    asArray(record.claims).length > 0
      ? asArray(record.claims)
      : [
          ...asArray(record.assumptions).map((item) =>
            typeof item === "string" ? { text: item, type: "assumption" } : item,
          ),
          ...asArray(record.conclusions).map((item) =>
            typeof item === "string" ? { text: item, type: "conclusion" } : item,
          ),
        ];

  const nodes = normalizeNodes(
    asArray(record.nodes).length > 0 ? asArray(record.nodes) : asArray(graph.nodes),
    context.sourceIds,
  );
  const edges = normalizeEdges(
    asArray(record.edges).length > 0 ? asArray(record.edges) : asArray(graph.edges),
    context.sourceIds,
  );
  const memoSections = normalizeMemoSections(asArray(memo.sections));

  return {
    summary: asString(record.summary),
    coreQuestion: asString(record.coreQuestion || record.question),
    nodes,
    edges,
    claims: normalizeClaims(rawClaims, context.sourceIds),
    evidence: normalizeEvidence(asArray(record.evidence), context.sourceIds),
    openQuestions: asStringList(record.openQuestions || record.questions),
    memo: {
      title: asString(memo.title) || undefined,
      sections: memoSections,
    },
    metadata: {
      ...context.metadata,
      createdAt: context.metadata.createdAt || nowIso(),
    },
  };
}
