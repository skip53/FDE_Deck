import { strict as assert } from "node:assert";
import { test } from "node:test";

import {
  normalizeKnowledgeObject,
  parseKnowledgeJson,
  stripJsonEnvelope,
} from "../../src/lib/runtime/knowledgeObject.ts";
import type {
  EvidenceRef,
  KnowledgeClaim,
  KnowledgeEdge,
  KnowledgeMetadata,
  KnowledgeNode,
  UniversalKnowledgeObject,
} from "../../src/types/index.ts";

const baseMetadata: KnowledgeMetadata = {
  caseId: "case-1",
  runId: "run-1",
  cardId: "ontology_v0_1",
  cardVersion: "0.1.0",
  model: "openai/gpt-5.2",
  sourceIds: ["src-1", "src-2"],
  createdAt: "2025-01-01T00:00:00.000Z",
};

function normalize(raw: unknown, sourceIds: string[] = ["src-1", "src-2"]): UniversalKnowledgeObject {
  return normalizeKnowledgeObject(raw, {
    sourceIds,
    metadata: baseMetadata,
  });
}

// ---------------------------------------------------------------------------
// 1. core_question / open_questions / source_refs / source_id snake_case
// ---------------------------------------------------------------------------

test("normalize handles snake_case core_question + open_questions", () => {
  const result = normalize({
    summary: "x",
    core_question: "What is the question?",
    open_questions: ["q1", "q2"],
  });
  assert.equal(result.coreQuestion, "What is the question?");
  assert.deepEqual(result.openQuestions, ["q1", "q2"]);
});

test("normalize accepts openQuestions as a single string", () => {
  const result = normalize({
    summary: "x",
    openQuestions: "just one question",
  });
  assert.deepEqual(result.openQuestions, ["just one question"]);
});

test("normalize sourceRefs accepts string arrays and source_id snake_case", () => {
  const result = normalize({
    summary: "x",
    nodes: [{ id: "n1", label: "Node", type: "entity", confidence: 0.9 }],
    claims: [
      {
        id: "c1",
        text: "A claim",
        source_refs: [{ source_id: "src-1", quote: "abc" }],
        confidence: 0.5,
      },
    ],
  });
  const ref: EvidenceRef | undefined = result.claims[0].sourceRefs?.[0];
  assert.ok(ref);
  assert.equal(ref.sourceId, "src-1");
  assert.equal(ref.quote, "abc");
});

// ---------------------------------------------------------------------------
// 2. entities / concepts / relationships / facts / propositions aliases
// ---------------------------------------------------------------------------

test("normalize promotes entities + concepts + relations to nodes / edges", () => {
  const result = normalize({
    summary: "x",
    entities: [{ id: "e1", name: "Alpha" }],
    concepts: [{ id: "c1", title: "Beta" }],
    relationships: [
      { id: "r1", from: "e1", to: "c1", label: "relates to" },
    ],
  });
  assert.ok(result.nodes.length >= 2, `expected ≥ 2 nodes, got ${result.nodes.length}`);
  const labels = result.nodes.map((n) => n.label);
  assert.ok(labels.includes("Alpha"));
  assert.ok(labels.includes("Beta"));
  assert.equal(result.edges.length, 1);
  const edge: KnowledgeEdge = result.edges[0];
  assert.equal(edge.source, "e1");
  assert.equal(edge.target, "c1");
});

test("normalize handles graph.relationships nested under graph", () => {
  const result = normalize({
    summary: "x",
    graph: {
      nodes: [{ id: "a", label: "A" }, { id: "b", label: "B" }],
      relationships: [{ id: "ab", source: "a", target: "b", label: "links" }],
    },
  });
  assert.equal(result.nodes.length, 2);
  assert.equal(result.edges.length, 1);
  assert.equal(result.edges[0].source, "a");
  assert.equal(result.edges[0].target, "b");
});

test("normalize falls back to facts + propositions + assumptions + conclusions", () => {
  const result = normalize({
    summary: "x",
    facts: ["fact-one"],
    propositions: [{ proposition: "prop-one" }],
    assumptions: ["assume-one"],
    conclusions: [{ text: "concl-one" }],
  });
  const claimTypes = result.claims.map((c) => c.type);
  const claimTexts = result.claims.map((c) => c.text);
  assert.ok(claimTypes.includes("fact"));
  assert.ok(claimTypes.includes("inference"));
  assert.ok(claimTypes.includes("assumption"));
  assert.ok(claimTypes.includes("conclusion"));
  assert.ok(claimTexts.includes("fact-one"));
  assert.ok(claimTexts.includes("prop-one"));
  assert.ok(claimTexts.includes("assume-one"));
  assert.ok(claimTexts.includes("concl-one"));
});

// ---------------------------------------------------------------------------
// 3. memo_sections + 标题：正文 pattern + Chinese aliases
// ---------------------------------------------------------------------------

test("normalize accepts memo_sections snake_case alias", () => {
  const result = normalize({
    summary: "x",
    memo: {
      memo_sections: [
        { id: "s1", title: "背景", body: "Background" },
        { id: "s2", title: "核心问题", body: "Core" },
      ],
    },
  });
  assert.equal(result.memo.sections.length, 2);
  assert.equal(result.memo.sections[0].title, "背景");
});

test("normalize parses string sections with 标题：正文 pattern", () => {
  const result = normalize({
    summary: "x",
    memo: {
      sections: ["背景：some context", "【核心问题】the real question", "证据："],
    },
  });
  assert.equal(result.memo.sections.length, 3);
  assert.equal(result.memo.sections[0].title, "背景");
  assert.equal(result.memo.sections[0].body, "some context");
  assert.equal(result.memo.sections[1].title, "核心问题");
  assert.equal(result.memo.sections[1].body, "the real question");
  assert.equal(result.memo.sections[2].title, "证据");
});

test("normalize builds fallback memo sections when none provided", () => {
  const result = normalize({
    summary: "ctx",
    coreQuestion: "cq",
    openQuestions: ["oq1"],
  });
  const titles = result.memo.sections.map((s) => s.title);
  assert.ok(titles.includes("背景"));
  assert.ok(titles.includes("核心问题"));
  assert.ok(titles.includes("开放问题"));
  // The fallback Memo MUST always end with a 下一步建议 section so the
  // Memo view never renders as empty for a non-empty Knowledge Object.
  assert.equal(titles[titles.length - 1], "下一步建议");
});

test("normalize fallback memo always has 下一步建议 section even when model returned nothing", () => {
  const result = normalize({});
  const titles = result.memo.sections.map((s) => s.title);
  assert.deepEqual(titles, ["下一步建议"]);
  const nextSteps = result.memo.sections[0];
  assert.ok(nextSteps.bullets && nextSteps.bullets.length > 0);
  // At least one bullet must mention the local-fallback path so the user
  // understands the Memo was synthesized locally rather than from the model.
  assert.ok(
    nextSteps.bullets!.some((b) => /本地兜底/.test(b)),
    "empty-input fallback must include 本地兜底 wording",
  );
});

// ---------------------------------------------------------------------------
// 4. confidence clamp + out-of-range values
// ---------------------------------------------------------------------------

test("normalize clamps confidence to [0, 1] for nodes, edges, and claims", () => {
  const result = normalize({
    summary: "x",
    nodes: [
      { id: "n1", label: "high", confidence: 1.5 },
      { id: "n2", label: "low", confidence: -0.4 },
      { id: "n3", label: "stringy", confidence: "0.6" as unknown as number },
    ],
    edges: [{ id: "e1", source: "n1", target: "n2", confidence: 100 }],
    claims: [{ id: "c1", text: "x", confidence: 0.5 }],
  });
  const byLabel = new Map<string, KnowledgeNode>(result.nodes.map((n) => [n.label, n]));
  assert.equal(byLabel.get("high")!.confidence, 1);
  assert.equal(byLabel.get("low")!.confidence, 0);
  // "0.6" is a string, not a number, so it should be dropped to undefined
  assert.equal(byLabel.get("stringy")!.confidence, undefined);
  assert.equal(result.edges[0].confidence, 1);
  assert.equal(result.claims[0].confidence, 0.5);
});

// ---------------------------------------------------------------------------
// 5. Edge alias robustness (sourceNode, nodeA, end, targetNode, ...)
// ---------------------------------------------------------------------------

test("normalize edges accept sourceNode / targetNode + subject / object aliases", () => {
  const result = normalize({
    summary: "x",
    nodes: [
      { id: "n1", label: "A" },
      { id: "n2", label: "B" },
    ],
    edges: [
      { id: "e1", sourceNode: "n1", targetNode: "n2", label: "sn-tn" },
      { id: "e2", subject: "n1", object: "n2", label: "subj-obj" },
      { id: "e3", nodeA: "n1", nodeB: "n2", label: "AB" },
    ],
  });
  assert.equal(result.edges.length, 3);
  for (const edge of result.edges) {
    assert.equal(edge.source, "n1");
    assert.equal(edge.target, "n2");
  }
});

// ---------------------------------------------------------------------------
// 6. Robustness on broken / unusual input
// ---------------------------------------------------------------------------

test("normalize returns empty arrays on null / undefined / array root", () => {
  const fromNull = normalize(null);
  const fromArray = normalize([]);
  assert.equal(fromNull.nodes.length, 0);
  assert.equal(fromNull.edges.length, 0);
  assert.equal(fromNull.claims.length, 0);
  assert.equal(fromNull.evidence.length, 0);
  assert.equal(fromNull.openQuestions.length, 0);
  assert.equal(fromArray.nodes.length, 0);
});

test("normalize keeps unknown claim types as-is", () => {
  const result = normalize({
    summary: "x",
    claims: [{ id: "c1", text: "weird", type: "speculation" }],
  });
  const claim: KnowledgeClaim = result.claims[0];
  assert.equal(claim.type, "speculation");
});

test("normalize sourceRefs is undefined when claim has no source data", () => {
  const result = normalize({
    summary: "x",
    claims: [{ id: "c1", text: "no refs" }],
  });
  assert.equal(result.claims[0].sourceRefs, undefined);
});

test("normalize drops claim with empty text", () => {
  const result = normalize({
    summary: "x",
    claims: [
      { id: "c1", text: "kept" },
      { id: "c2", text: "   " },
      { id: "c3" },
    ],
  });
  assert.equal(result.claims.length, 1);
  assert.equal(result.claims[0].text, "kept");
});

// ---------------------------------------------------------------------------
// 7. parseKnowledgeJson + stripJsonEnvelope
// ---------------------------------------------------------------------------

test("stripJsonEnvelope unwraps ```json code fence", () => {
  const out = stripJsonEnvelope('```json\n{"a":1}\n```');
  assert.equal(out, '{"a":1}');
});

test("stripJsonEnvelope unwraps ``` code fence without language tag", () => {
  const out = stripJsonEnvelope('```\n{"a":2}\n```');
  assert.equal(out, '{"a":2}');
});

test("stripJsonEnvelope extracts first {…} object from prose", () => {
  const out = stripJsonEnvelope('Sure! Here is the JSON: {"a":3} thanks!');
  assert.equal(out, '{"a":3}');
});

test("stripJsonEnvelope returns trimmed text when no JSON present", () => {
  const out = stripJsonEnvelope("   just text   ");
  assert.equal(out, "just text");
});

test("parseKnowledgeJson parses plain JSON", () => {
  const out = parseKnowledgeJson('{"x":1}');
  assert.deepEqual(out, { x: 1 });
});

test("parseKnowledgeJson throws with helpful preview on invalid JSON", () => {
  assert.throws(
    () => parseKnowledgeJson('{"x": 1, broken'),
    /JSON parsing failed/,
  );
});

test("parseKnowledgeJson suggests truncation when JSON does not end with }", () => {
  assert.throws(
    () => parseKnowledgeJson('{"x": "abc'),
    /truncated/,
  );
});

test("parseKnowledgeJson surfaces a diagnostic + truncation hint from V8 SyntaxError", () => {
  // V8 sometimes emits "Unexpected token X, ... is not valid JSON" without
  // position. In that case the diagnostic should still include either the
  // truncation hint (computed from a brace-count walk) or the raw output
  // preview, so the user can locate the failure.
  assert.throws(
    () => parseKnowledgeJson('{\n  "a": b\n}'),
    /unclosed object brace|Raw output preview/,
  );
});

test("parseKnowledgeJson detects unclosed object braces in error hint", () => {
  // Two open braces, only one close — the brace counter should report imbalance.
  assert.throws(
    () => parseKnowledgeJson('{"outer": {"inner": 1}'),
    /unclosed object brace/,
  );
});

test("parseKnowledgeJson detects unterminated string literal", () => {
  assert.throws(
    () => parseKnowledgeJson('{"a": "unterminated'),
    /unterminated string/,
  );
});

test("parseKnowledgeJson detects trailing comma", () => {
  assert.throws(
    () => parseKnowledgeJson('{"a": 1,}'),
    /trailing comma/,
  );
});

// ---------------------------------------------------------------------------
// 8. Idempotency + metadata passthrough
// ---------------------------------------------------------------------------

test("normalize preserves metadata.createdAt from input", () => {
  const result = normalize(
    { summary: "x" },
    ["src-1"],
  );
  assert.equal(result.metadata.createdAt, baseMetadata.createdAt);
  assert.equal(result.metadata.caseId, baseMetadata.caseId);
  assert.equal(result.metadata.runId, baseMetadata.runId);
});

test("normalize two passes on the same input produce stable shape", () => {
  const input = {
    summary: "stable",
    core_question: "q",
    entities: [{ id: "e1", name: "X" }],
    open_questions: ["a", "b"],
  };
  const a = normalize(input);
  const b = normalize(input);
  assert.equal(a.summary, b.summary);
  assert.equal(a.coreQuestion, b.coreQuestion);
  assert.equal(a.nodes.length, b.nodes.length);
  assert.equal(a.openQuestions.length, b.openQuestions.length);
});

// ---------------------------------------------------------------------------
// 9. JSON parse error diagnostic edge cases (long input, line/column, etc.)
// ---------------------------------------------------------------------------

test("parseKnowledgeJson preview is trimmed to 700 characters when raw is huge", () => {
  const huge = "{" + "x".repeat(2000) + "}";
  // The first { is at 0, but the last } might be missing (since no closing),
  // so the truncation detection kicks in.
  try {
    parseKnowledgeJson(huge);
    assert.fail("expected parse to throw");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // The preview must end with "..." when content exceeds 700 chars
    assert.match(message, /\.\.\./);
  }
});

test("parseKnowledgeJson error message includes raw output preview even for short input", () => {
  try {
    parseKnowledgeJson("{not json");
    assert.fail("expected parse to throw");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    assert.match(message, /Raw output preview: \{not json/);
  }
});

test("parseKnowledgeJson does not throw for valid JSON inside code fence with trailing prose", () => {
  const out = parseKnowledgeJson('```json\n{"a": 1}\n```\nLet me know if you need more.');
  assert.deepEqual(out, { a: 1 });
});

test("parseKnowledgeJson handles nested braces in string values", () => {
  const out = parseKnowledgeJson('{"a": "has { nested } braces", "b": 2}');
  assert.deepEqual(out, { a: "has { nested } braces", b: 2 });
});

test("parseKnowledgeJson handles escaped quotes inside strings", () => {
  const out = parseKnowledgeJson('{"a": "escaped \\"quote\\" here", "b": 1}');
  assert.deepEqual(out, { a: 'escaped "quote" here', b: 1 });
});

test("parseKnowledgeJson strips whitespace before code fence", () => {
  const out = parseKnowledgeJson('   \n  ```json\n{"a": 5}\n```  \n  ');
  assert.deepEqual(out, { a: 5 });
});

test("parseKnowledgeJson accepts a bare array root (stripJsonEnvelope keeps arrays)", () => {
  // stripJsonEnvelope only slices out {…} ranges; a bare array passes
  // through untouched. The downstream normalizeKnowledgeObject then sees
  // an array at root and falls back to empty arrays.
  const out = parseKnowledgeJson("[1, 2, 3]");
  assert.deepEqual(out, [1, 2, 3]);
});
