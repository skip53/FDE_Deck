import { createId, nowIso } from "../id.ts";
import type {
  EvidenceItem,
  EvidenceRef,
  KnowledgeClaim,
  KnowledgeClaimType,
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

function asList(value: unknown): unknown[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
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

function asFiniteNumber(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  return value;
}

function normalizeNodePosition(record: Record<string, unknown>) {
  const positionRecord = asRecord(record.position);
  const x = asFiniteNumber(positionRecord.x ?? record.x);
  const y = asFiniteNumber(positionRecord.y ?? record.y);

  return typeof x === "number" && typeof y === "number" ? { x, y } : undefined;
}

function asStringList(value: unknown) {
  return asList(value)
    .map((item) => asString(item))
    .filter(Boolean);
}

function firstValue(record: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (value !== undefined && value !== null) return value;
  }
  return undefined;
}

function firstString(record: Record<string, unknown>, keys: string[], fallback = "") {
  for (const key of keys) {
    const value = asString(record[key]);
    if (value) return value;
  }
  return fallback;
}

function stableIdPart(value: string) {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/gi, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return normalized || "item";
}

function stableId(prefix: string, label: string, index: number) {
  return `${prefix}-${stableIdPart(label).slice(0, 48)}-${index + 1}`;
}

function normalizeSourceRefs(value: unknown, sourceIds: string[]) {
  const refs = asList(value)
    .map((item): EvidenceRef | null => {
      if (typeof item === "string") {
        return sourceIds.includes(item) ? { sourceId: item } : null;
      }

      const record = asRecord(item);
      const sourceId = asString(firstValue(record, ["sourceId", "source_id", "source", "id"]));
      if (!sourceId) return null;

      return {
        sourceId,
        locator: asString(firstValue(record, ["locator", "location", "page", "section"])) || undefined,
        quote: asString(record.quote) || undefined,
        note: asString(record.note) || undefined,
      };
    })
    .filter((item): item is EvidenceRef => Boolean(item));

  return refs.length > 0 ? refs : undefined;
}

function normalizeNode(
  item: unknown,
  index: number,
  sourceIds: string[],
  fallbackType = "concept",
): KnowledgeNode | null {
  if (typeof item === "string") {
    const label = item.trim();
    if (!label) return null;

    return {
      id: stableId("node", label, index),
      label,
      type: fallbackType,
    };
  }

  const record = asRecord(item);
  const label = firstString(record, [
    "label",
    "name",
    "title",
    "term",
    "entity",
    "concept",
    "question",
    "text",
      "quote",
      "note",
      "value",
      "id",
    ]);
  if (!label) return null;

  const type = asString(record.type || record.kind, fallbackType) || fallbackType;

  return {
    id: asString(record.id) || stableId("node", label, index),
    label,
    type,
    description:
      firstString(record, ["description", "summary", "definition", "note", "body", "text", "quote"]) ||
      undefined,
    sourceRefs: normalizeSourceRefs(
      firstValue(record, [
        "sourceRefs",
        "source_refs",
        "sources",
        "sourceId",
        "source_id",
        "sourceIds",
        "source_ids",
        "evidence",
      ]),
      sourceIds,
    ),
    confidence: asOptionalNumber(record.confidence),
    position: normalizeNodePosition(record),
  };
}

function normalizeNodes(rawNodes: unknown[], sourceIds: string[], fallbackType = "concept") {
  return rawNodes
    .map((item, index) => normalizeNode(item, index, sourceIds, fallbackType))
    .filter((item): item is KnowledgeNode => Boolean(item));
}

function makeNodeLookup(nodes: KnowledgeNode[]) {
  const lookup = new Map<string, string>();

  for (const node of nodes) {
    lookup.set(node.id, node.id);
    lookup.set(node.label, node.id);
    lookup.set(node.label.toLowerCase(), node.id);
  }

  return lookup;
}

function resolveNodeId(value: unknown, lookup: Map<string, string>) {
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    const text = String(value).trim();
    return lookup.get(text) || lookup.get(text.toLowerCase()) || text;
  }

  const record = asRecord(value);
  const id = firstString(record, [
    "id",
    "nodeId",
    "node_id",
    "label",
    "name",
    "title",
    "term",
    "entity",
    "concept",
    "subject",
  ]);
  if (!id) return "";
  return lookup.get(id) || lookup.get(id.toLowerCase()) || id;
}

function normalizeEdges(rawEdges: unknown[], sourceIds: string[], nodes: KnowledgeNode[] = []) {
  const nodeLookup = makeNodeLookup(nodes);

  return rawEdges
    .map((item, index): KnowledgeEdge | null => {
      const record = asRecord(item);
      const source = resolveNodeId(
        firstValue(record, ["source", "from", "sourceId", "sourceNode", "subject", "nodeA", "start"]),
        nodeLookup,
      );
      const target = resolveNodeId(
        firstValue(record, ["target", "to", "targetId", "targetNode", "object", "nodeB", "end"]),
        nodeLookup,
      );
      if (!source || !target) return null;

      const type = asString(record.type || record.relation || record.kind);
      const label = firstString(record, ["label", "name", "predicate", "relationship"], type);

      return {
        id: asString(record.id) || stableId("edge", `${source}-${label || "relates"}-${target}`, index),
        source,
        target,
        type: type || undefined,
        label: label || undefined,
        description: asString(record.description || record.note) || undefined,
        sourceRefs: normalizeSourceRefs(
          firstValue(record, [
            "sourceRefs",
            "source_refs",
            "sources",
            "sourceId",
            "source_id",
            "sourceIds",
            "source_ids",
            "evidence",
          ]),
          sourceIds,
        ),
        confidence: asOptionalNumber(record.confidence),
      };
    })
    .filter((item): item is KnowledgeEdge => Boolean(item));
}

function nodeInputsFromRecord(record: Record<string, unknown>) {
  const inputGroups: Array<{ items: unknown[]; type: string }> = [
    { items: asArray(firstValue(record, ["entities", "objects", "items", "elements"])), type: "entity" },
    { items: asArray(firstValue(record, ["concepts", "ideas", "notions"])), type: "concept" },
    { items: asArray(firstValue(record, ["events", "occurrences", "happenings"])), type: "event" },
    { items: asArray(firstValue(record, ["rules", "principles", "guidelines"])), type: "rule" },
    { items: asArray(firstValue(record, ["assumptions", "hypotheses", "premises"])), type: "assumption" },
    { items: asArray(firstValue(record, ["conclusions", "outcomes", "results"])), type: "conclusion" },
    { items: asArray(firstValue(record, ["questions", "openQuestions", "open_questions", "queries"])), type: "question" },
    { items: asArray(firstValue(record, ["evidence", "evidences", "supportingEvidence", "supporting_evidence", "quotes", "references"])), type: "evidence" },
    { items: asArray(firstValue(record, ["observations", "findings", "insights"])), type: "entity" },
    { items: asArray(firstValue(record, ["metrics", "KPIs", "measurements"])), type: "entity" },
    { items: asArray(firstValue(record, ["actors", "agents", "stakeholders", "players"])), type: "entity" },
  ];

  return inputGroups.flatMap(({ items, type }) =>
    items.map((item) => {
      if (typeof item === "string") return { label: item, type };
      const record = asRecord(item);
      const label = firstString(record, [
        "label",
        "name",
        "title",
        "term",
        "entity",
        "concept",
        "question",
        "text",
        "quote",
        "note",
        "value",
        "id",
      ]);
      return {
        ...record,
        label: label || undefined,
        type: asString(record.type, type) || type,
      };
    }),
  );
}

function relationshipInputsFromRecord(record: Record<string, unknown>, graph: Record<string, unknown>) {
  return [
    ...asArray(record.relationships),
    ...asArray(record.relations),
    ...asArray(record.edges),
    ...asArray(graph.edges),
    ...asArray(graph.relationships),
    ...asArray(graph.relations),
  ];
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
      const text = asString(
        firstValue(record, ["text", "claim", "body", "conclusion", "proposition", "fact"]),
      );
      if (!text) return null;

      return {
        id: asString(record.id) || createId(`claim_${index + 1}`),
        type: asString(firstValue(record, ["type", "kind"]), "inference") || "inference",
        text,
        sourceRefs: normalizeSourceRefs(
          firstValue(record, [
            "sourceRefs",
            "source_refs",
            "sources",
            "sourceId",
            "source_id",
            "sourceIds",
            "source_ids",
          ]),
          sourceIds,
        ),
        confidence: asOptionalNumber(record.confidence),
      };
    })
    .filter((item): item is KnowledgeClaim => Boolean(item));
}

function claimInputWithFallbackType(item: unknown, type: KnowledgeClaimType) {
  if (typeof item === "string") return { text: item, type };

  const record = asRecord(item);
  return {
    ...record,
    type: asString(record.type, type) || type,
  };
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
      const sourceId = asString(firstValue(record, ["sourceId", "source_id", "source"]));
      if (!quote && !note) return null;

      return {
        id: asString(record.id) || createId(`evidence_${index + 1}`),
        sourceId: sourceId || (sourceIds.length === 1 ? sourceIds[0] : undefined),
        quote: quote || undefined,
        note: note || undefined,
        supports: asStringList(firstValue(record, ["supports", "supporting", "supportsIds", "support_ids"])),
      };
    })
    .filter((item): item is EvidenceItem => Boolean(item));
}

function tryParseStringSection(value: string, index: number): MemoSection | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  // Try to detect "Title：Body" or "Title: Body" pattern
  const colonMatch = trimmed.match(/^(【([^】]+)】|([^：:\n]+)[：:]\s*)([\s\S]*)$/);
  if (colonMatch) {
    const possibleTitle = (colonMatch[2] || colonMatch[3] || "").trim();
    const knownTitles = [
      "背景", "核心问题", "对象与关系", "关键假设", "证据", "结论", "开放问题",
      "下一步建议", "下一步", "后续建议", "建议", "Background", "Core Question",
      "Objects and Relations", "Key Assumptions", "Evidence", "Conclusions",
      "Open Questions", "Next Steps",
    ];
    const matched = knownTitles.find((t) => possibleTitle.toLowerCase().includes(t.toLowerCase()));
    return {
      id: createId(`section_${index + 1}`),
      title: matched || `Section ${index + 1}`,
      body: colonMatch[4].trim(),
    };
  }

  return null;
}

function normalizeMemoSections(rawSections: unknown[]) {
  return rawSections
    .map((item, index): MemoSection | null => {
      if (typeof item === "string") {
        return tryParseStringSection(item, index);
      }

      const record = asRecord(item);
      const title = asString(
        firstValue(record, [
          "title",
          "heading",
          "name",
          "背景",
          "核心问题",
          "对象与关系",
          "关键假设",
          "证据",
          "结论",
          "开放问题",
          "下一步建议",
          "下一步",
          "后续建议",
          "建议",
        ]),
        `Section ${index + 1}`,
      );
      const body = asString(firstValue(record, ["body", "content", "text", "summary"]));
      const bullets = asStringList(record.bullets || record.points);
      if (!title && !body && bullets.length === 0) return null;

      return {
        id: asString(record.id) || createId(`section_${index + 1}`),
        title: title || `Section ${index + 1}`,
        body,
        bullets: bullets.length > 0 ? bullets : undefined,
        relatedNodeIds: asStringList(
          firstValue(record, ["relatedNodeIds", "related_node_ids", "nodeIds", "node_ids", "nodes"]),
        ),
      };
    })
    .filter((item): item is MemoSection => Boolean(item));
}

function buildFallbackMemoSections(args: {
  summary: string;
  coreQuestion: string;
  nodes: KnowledgeNode[];
  claims: KnowledgeClaim[];
  evidence: EvidenceItem[];
  openQuestions: string[];
  assumptionClaimsCount?: number;
}) {
  const sections: MemoSection[] = [];

  if (args.summary) {
    sections.push({
      id: "section-background",
      title: "背景",
      body: args.summary,
    });
  }

  if (args.coreQuestion) {
    sections.push({
      id: "section-core-question",
      title: "核心问题",
      body: args.coreQuestion,
    });
  }

  if (args.nodes.length > 0) {
    sections.push({
      id: "section-objects-relations",
      title: "对象与关系",
      body: "当前 Knowledge Object 已抽取出核心对象、概念和关系，可在 Graph View 中继续检查。",
      bullets: args.nodes.slice(0, 8).map((node) => `${node.label}：${node.description || node.type}`),
      relatedNodeIds: args.nodes.slice(0, 8).map((node) => node.id),
    });
  }

  const assumptionClaims = args.claims.filter((claim) => claim.type === "assumption");
  if (assumptionClaims.length > 0) {
    sections.push({
      id: "section-assumptions",
      title: "关键假设",
      body: "以下假设来自同一次结构化输出，后续需要结合证据继续校验。",
      bullets: assumptionClaims.map((claim) => claim.text),
    });
  }

  if (args.evidence.length > 0) {
    sections.push({
      id: "section-evidence",
      title: "证据",
      body: "以下证据条目用于支撑节点、关系或结论。",
      bullets: args.evidence.slice(0, 8).map((item) => item.quote || item.note || item.id),
    });
  }

  const conclusionClaims = args.claims.filter((claim) => claim.type === "conclusion");
  if (conclusionClaims.length > 0) {
    sections.push({
      id: "section-conclusions",
      title: "结论",
      body: "以下结论来自本次运行的 claims / conclusions 结构。",
      bullets: conclusionClaims.map((claim) => claim.text),
    });
  }

  if (args.openQuestions.length > 0) {
    sections.push({
      id: "section-open-questions",
      title: "开放问题",
      body: "以下问题需要补充上下文或在后续运行中继续澄清。",
      bullets: args.openQuestions,
    });
  }

  // Always append a 下一步建议 section so the Memo is never empty even when
  // the model returned nothing useful to summarize. This guarantees the Memo
  // view has a structured layout for any non-empty Knowledge Object.
  const nextStepNodes = args.nodes.filter((n) => n.type === "question" || n.type === "assumption");
  const nextStepBullets: string[] = [];
  if (nextStepNodes.length > 0) {
    nextStepBullets.push(
      ...nextStepNodes.slice(0, 5).map((n) => `深入验证：${n.label}`),
    );
  }
  if (args.assumptionClaimsCount && args.assumptionClaimsCount > 0) {
    nextStepBullets.push("建议结合更多证据来源对关键假设进行校验。");
  }
  if (args.openQuestions.length > 0) {
    nextStepBullets.push("可在后续运行中添加补充上下文以进一步澄清开放问题。");
  }
  if (args.evidence.length === 0) {
    nextStepBullets.push("建议追加可引用的来源（Source）以增强证据强度。");
  }
  if (
    args.summary === "" &&
    args.coreQuestion === "" &&
    args.nodes.length === 0 &&
    args.claims.length === 0
  ) {
    nextStepBullets.push("模型本次未返回结构化字段，本轮 Memo 由本地兜底生成，请检查 prompt 与 maxTokens 配置后重试。");
  }
  if (nextStepBullets.length === 0) {
    nextStepBullets.push("本轮 Memo 由本地兜底生成，可作为下一轮迭代的基线。");
  }

  sections.push({
    id: "section-next-steps",
    title: "下一步建议",
    body: "基于本次分析的建议后续动作。",
    bullets: nextStepBullets,
  });

  return sections;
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

interface JsonDiagnostic {
  reason: string;
  position?: number;
  line?: number;
  column?: number;
  truncationHint?: string;
}

const JSON_POSITION_PATTERN = /position\s+(\d+)/i;
const JSON_LINECOLUMN_PATTERN = /line\s+(\d+)\s+column\s+(\d+)/i;

function computeLineColumn(text: string, position: number) {
  if (position < 0 || position > text.length) return undefined;
  let line = 1;
  let column = 1;
  for (let i = 0; i < position; i += 1) {
    if (text[i] === "\n") {
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
  }
  return { line, column };
}

function detectTruncationPattern(text: string): string | undefined {
  const trimmed = text.trim();
  if (!trimmed) return undefined;

  // Count braces / brackets to detect imbalance, skipping string content.
  let braces = 0;
  let brackets = 0;
  let inString = false;
  let escape = false;
  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (ch === "\\") {
      escape = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === "{") braces += 1;
    else if (ch === "}") braces -= 1;
    else if (ch === "[") brackets += 1;
    else if (ch === "]") brackets -= 1;
  }

  const parts: string[] = [];
  if (inString) parts.push("an unterminated string literal");
  if (braces > 0) parts.push(`${braces} unclosed object brace${braces === 1 ? "" : "s"}`);
  if (brackets > 0) parts.push(`${brackets} unclosed array bracket${brackets === 1 ? "" : "s"}`);
  if (braces < 0) parts.push(`${-braces} extra closing object brace${braces === -1 ? "" : "s"}`);
  if (brackets < 0) parts.push(`${-brackets} extra closing array bracket${brackets === -1 ? "" : "s"}`);

  if (parts.length === 0) {
    if (/,\s*[}\]]/.test(trimmed)) {
      parts.push("a trailing comma before } or ] (invalid in strict JSON)");
    } else if (/[{,]\s*"\s*:?\s*$/.test(trimmed)) {
      parts.push("a dangling colon or unterminated key (key with no value)");
    }
  }

  return parts.length > 0
    ? ` The output appears truncated or malformed: ${parts.join(", ")}.`
    : undefined;
}

function diagnoseJsonParseError(error: unknown, jsonText: string): JsonDiagnostic {
  const reason = error instanceof Error ? error.message : String(error);
  const diagnostic: JsonDiagnostic = { reason };

  const positionMatch = JSON_POSITION_PATTERN.exec(reason);
  if (positionMatch) {
    const position = Number.parseInt(positionMatch[1], 10);
    if (Number.isFinite(position)) {
      diagnostic.position = position;
      const coords = computeLineColumn(jsonText, position);
      if (coords) {
        diagnostic.line = coords.line;
        diagnostic.column = coords.column;
      }
    }
  }

  const lineColMatch = JSON_LINECOLUMN_PATTERN.exec(reason);
  if (lineColMatch) {
    diagnostic.line = Number.parseInt(lineColMatch[1], 10);
    diagnostic.column = Number.parseInt(lineColMatch[2], 10);
  }

  diagnostic.truncationHint = detectTruncationPattern(jsonText);
  return diagnostic;
}

function buildParseErrorMessage(jsonText: string, diagnostic: JsonDiagnostic) {
  const parts: string[] = [`JSON parsing failed: ${diagnostic.reason}.`];
  if (typeof diagnostic.line === "number" && typeof diagnostic.column === "number") {
    parts.push(` Near line ${diagnostic.line}, column ${diagnostic.column}.`);
  }
  if (diagnostic.truncationHint) {
    parts.push(diagnostic.truncationHint);
  }
  if (diagnostic.reason.includes("Unexpected") || diagnostic.reason.includes("Unexpected end")) {
    parts.push(
      " The model returned invalid JSON. Check for unescaped quotes, trailing commas, or unterminated strings.",
    );
  } else {
    parts.push(" The model returned invalid JSON.");
  }
  parts.push(` Raw output preview: ${buildParseErrorPreview(jsonText)}`);
  return parts.join("");
}

export function parseKnowledgeJson(raw: string) {
  const jsonText = stripJsonEnvelope(raw);
  try {
    return JSON.parse(jsonText) as unknown;
  } catch (error) {
    throw new Error(buildParseErrorMessage(jsonText, diagnoseJsonParseError(error, jsonText)));
  }
}

export function normalizeKnowledgeObject(
  raw: unknown,
  context: NormalizeContext,
): UniversalKnowledgeObject {
  const record = asRecord(raw);
  const graph = asRecord(record.graph);
  const memo = asRecord(record.memo);

  const summary = asString(record.summary);
  const coreQuestion = asString(firstValue(record, ["coreQuestion", "core_question", "question"]));
  const explicitClaims = asArray(record.claims);
  const rawClaims =
    explicitClaims.length > 0
      ? explicitClaims
      : [
          ...asArray(firstValue(record, ["facts", "observations", "findings"])).map((item) =>
            claimInputWithFallbackType(item, "fact"),
          ),
          ...asArray(firstValue(record, ["propositions", "insights", "keyFindings"])).map((item) =>
            claimInputWithFallbackType(item, "inference"),
          ),
          ...asArray(firstValue(record, ["assumptions", "hypotheses", "premises"])).map((item) =>
            claimInputWithFallbackType(item, "assumption"),
          ),
          ...asArray(firstValue(record, ["conclusions", "outcomes", "results", "decisions"])).map(
            (item) => claimInputWithFallbackType(item, "conclusion"),
          ),
        ];

  const topLevelNodes = asArray(record.nodes);
  const graphNodes = asArray(graph.nodes);
  const rawNodeInputs =
    topLevelNodes.length > 0
      ? topLevelNodes
      : graphNodes.length > 0
        ? graphNodes
        : nodeInputsFromRecord(record);
  const nodes = normalizeNodes(rawNodeInputs, context.sourceIds);
  const edges = normalizeEdges(relationshipInputsFromRecord(record, graph), context.sourceIds, nodes);
  const claims = normalizeClaims(rawClaims, context.sourceIds);
  const evidence = normalizeEvidence(
    asArray(firstValue(record, ["evidence", "evidences", "supportingEvidence", "supporting_evidence"])),
    context.sourceIds,
  );
  const openQuestions = asStringList(firstValue(record, ["openQuestions", "open_questions", "questions"]));
  const memoSections = normalizeMemoSections(
    asArray(firstValue(memo, ["sections", "memoSections", "memo_sections", "analysis", "narrative"])),
  );
  const sections =
    memoSections.length > 0
      ? memoSections
      : buildFallbackMemoSections({
          summary,
          coreQuestion,
          nodes,
          claims,
          evidence,
          openQuestions,
          assumptionClaimsCount: claims.filter((c) => c.type === "assumption").length,
        });

  return {
    summary,
    coreQuestion,
    nodes,
    edges,
    claims,
    evidence,
    openQuestions,
    memo: {
      title: asString(memo.title) || undefined,
      sections,
    },
    metadata: {
      ...context.metadata,
      createdAt: context.metadata.createdAt || nowIso(),
    },
  };
}
