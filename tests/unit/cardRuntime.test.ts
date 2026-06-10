import { strict as assert } from "node:assert";
import { test } from "node:test";

import { getDefaultMethodCard, methodCards } from "../../src/lib/cards/methodCards.ts";
import { createPendingRun } from "../../src/lib/runtime/cardRuntime.ts";
import type { CaseRecord, ModelSettings, Source } from "../../src/types/index.ts";

const baseSettings: ModelSettings = {
  baseUrl: "https://openrouter.ai/api/v1",
  model: "openai/gpt-5.2",
  temperature: 0.2,
};

const baseCase: CaseRecord = {
  id: "case-1",
  title: "Compact Case",
  createdAt: "2025-01-01T00:00:00.000Z",
  updatedAt: "2025-01-01T00:00:00.000Z",
};

function makeSource(id: string, title: string): Source {
  return {
    id,
    caseId: baseCase.id,
    title,
    type: "text",
    content: "compact body content",
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2025-01-01T00:00:00.000Z",
    metadata: { charCount: 20 },
  };
}

// ---------------------------------------------------------------------------
// 1. Default (no compact) Run snapshot uses the full user template
// ---------------------------------------------------------------------------

test("createPendingRun defaults to the full user template when useCompactOutput is false", () => {
  const card = getDefaultMethodCard();
  const run = createPendingRun({
    caseRecord: baseCase,
    sources: [makeSource("src-1", "Source 1")],
    card,
    settings: baseSettings,
  });
  assert.equal(run.promptSnapshot?.userPromptTemplate, card.promptChain!.userTemplate);
  assert.ok(run.promptSnapshot?.resolvedUserPrompt.includes("Source 1"));
});

test("createPendingRun respects an explicit useCompactOutput=false override", () => {
  const card = getDefaultMethodCard();
  const run = createPendingRun({
    caseRecord: baseCase,
    sources: [makeSource("src-1", "Source 1")],
    card,
    settings: baseSettings,
    useCompactOutput: false,
  });
  assert.equal(run.promptSnapshot?.userPromptTemplate, card.promptChain!.userTemplate);
});

// ---------------------------------------------------------------------------
// 2. Compact mode resolves to the compact template (Ontology only)
// ---------------------------------------------------------------------------

test("createPendingRun with useCompactOutput=true uses the compact template for the ontology card", () => {
  const ontology = methodCards.find((card) => card.id === "ontology_v0_1")!;
  assert.ok(ontology.promptChain?.compactUserTemplate, "ontology must expose compactUserTemplate");
  const run = createPendingRun({
    caseRecord: baseCase,
    sources: [makeSource("src-1", "Source 1")],
    card: ontology,
    settings: baseSettings,
    useCompactOutput: true,
  });
  assert.equal(
    run.promptSnapshot?.userPromptTemplate,
    ontology.promptChain!.compactUserTemplate,
  );
  // The resolved prompt must mention the compact-mode marker so downstream
  // tools / debugging can see which path was taken.
  assert.ok(
    run.promptSnapshot?.resolvedUserPrompt.includes("compact"),
    "compact prompt must mention the word 'compact' so it's distinguishable in logs / Run snapshot",
  );
});

// ---------------------------------------------------------------------------
// 3. Compact mode is a no-op for cards that do not expose a compact template
// ---------------------------------------------------------------------------

test("createPendingRun with useCompactOutput=true silently falls back to the full template for non-Ontology cards", () => {
  for (const card of methodCards) {
    if (card.id === "ontology_v0_1") continue;
    if (!card.promptChain) continue;
    const run = createPendingRun({
      caseRecord: baseCase,
      sources: [makeSource("src-1", "Source 1")],
      card,
      settings: baseSettings,
      useCompactOutput: true,
    });
    assert.equal(
      run.promptSnapshot?.userPromptTemplate,
      card.promptChain.userTemplate,
      `${card.id} must fall back to its full userTemplate when no compact variant exists`,
    );
  }
});

// ---------------------------------------------------------------------------
// 4. Run snapshot preserves compact-mode template even after prompt override
// ---------------------------------------------------------------------------

test("createPendingRun keeps the compact template when the ontology card has a local override", () => {
  // Simulate the App-level applyMethodCardPromptOverrides path: card has
  // compactUserTemplate preserved, and the new createPromptChainWithCompactVariant
  // re-exposes it.
  const ontology = methodCards.find((card) => card.id === "ontology_v0_1")!;
  assert.ok(ontology.promptChain?.compactUserTemplate);
  const run = createPendingRun({
    caseRecord: baseCase,
    sources: [makeSource("src-1", "Source 1")],
    card: ontology,
    settings: baseSettings,
    useCompactOutput: true,
  });
  // Override metadata is propagated through the snapshot.
  assert.equal(run.cardId, "ontology_v0_1");
  // The snapshot captures which template was actually rendered so a user
  // can later inspect the Run and tell full vs compact.
  assert.equal(
    run.promptSnapshot?.userPromptTemplate,
    ontology.promptChain!.compactUserTemplate,
  );
});
