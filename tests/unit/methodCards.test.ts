import { strict as assert } from "node:assert";
import { test } from "node:test";

import {
  applyMethodCardOrder,
  applyMethodCardPromptOverrides,
  getDefaultMethodCard,
  methodCards,
} from "../../src/lib/cards/methodCards.ts";

const EXPECTED_CARD_IDS = [
  "ontology_v0_1",
  "tractatus_v0_1",
  "fde_v0_1",
  "product_analysis_v0_1",
  "ai_coding_spec_v0_1",
];

test("all 5 method cards are present and available", () => {
  const ids = methodCards.map((card) => card.id);
  assert.deepEqual(ids, EXPECTED_CARD_IDS);
  for (const card of methodCards) {
    assert.equal(card.status, "available", `${card.id} should be available`);
  }
});

test("every method card has a complete promptChain", () => {
  for (const card of methodCards) {
    assert.ok(card.promptChain, `${card.id} should have a promptChain`);
    assert.ok(
      typeof card.promptChain!.system === "string" && card.promptChain!.system.length > 0,
      `${card.id} should have a non-empty system prompt`,
    );
    assert.ok(
      typeof card.promptChain!.userTemplate === "string" &&
        card.promptChain!.userTemplate.length > 0,
      `${card.id} should have a non-empty user template`,
    );
    assert.equal(
      typeof card.promptChain!.buildUserPrompt,
      "function",
      `${card.id} should have a buildUserPrompt function`,
    );
  }
});

test("every method card recommends max tokens", () => {
  for (const card of methodCards) {
    assert.ok(
      typeof card.modelPolicy.recommendedMaxTokens === "number" &&
        card.modelPolicy.recommendedMaxTokens > 0,
      `${card.id} should have a positive recommendedMaxTokens`,
    );
  }
});

test("all 5 method cards share the same Universal Knowledge Object output schema", () => {
  const first = methodCards[0].outputSchema;
  assert.ok(first.length > 0, "output schema should be non-empty");
  for (const card of methodCards) {
    assert.equal(
      card.outputSchema,
      first,
      `${card.id} should share the same output schema as ontology`,
    );
  }
});

test("renderPromptTemplate replaces all 3 tokens (caseTitle, outputSchema, sources)", () => {
  const card = getDefaultMethodCard();
  assert.ok(card.promptChain, "default card must have a promptChain");
  const userTemplate = card.promptChain!.userTemplate;
  assert.ok(
    userTemplate.includes("{{caseTitle}}"),
    "user template should reference {{caseTitle}}",
  );
  assert.ok(
    userTemplate.includes("{{outputSchema}}"),
    "user template should reference {{outputSchema}}",
  );
  assert.ok(
    userTemplate.includes("{{sources}}"),
    "user template should reference {{sources}}",
  );

  const rendered = card.promptChain!.buildUserPrompt(
    [
      {
        id: "src1",
        caseId: "c1",
        title: "Source One",
        type: "text",
        content: "hello",
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
        metadata: { charCount: 5 },
      },
    ],
    {
      id: "c1",
      title: "Case Alpha",
      createdAt: "2025-01-01T00:00:00.000Z",
      updatedAt: "2025-01-01T00:00:00.000Z",
    },
  );
  assert.ok(rendered.includes("Case Alpha"));
  assert.ok(rendered.includes("Source One"));
  assert.ok(rendered.includes("hello"));
  assert.ok(!rendered.includes("{{caseTitle}}"));
  assert.ok(!rendered.includes("{{outputSchema}}"));
  assert.ok(!rendered.includes("{{sources}}"));
});

test("applyMethodCardPromptOverrides supports all 4 newly unlocked cards", () => {
  const override = {
    cardId: "tractatus_v0_1",
    system: "OVERRIDDEN tractatus system",
    userTemplate: "OVERRIDDEN tractatus template {{caseTitle}}",
    updatedAt: "2025-01-01T00:00:00.000Z",
  };
  const next = applyMethodCardPromptOverrides(methodCards, [override]);
  const tractatus = next.find((card) => card.id === "tractatus_v0_1");
  assert.ok(tractatus, "tractatus card must be present after override");
  assert.equal(tractatus.version, "0.1.0+local");
  assert.equal(tractatus.promptChain!.system, "OVERRIDDEN tractatus system");
  assert.equal(tractatus.promptOverride?.updatedAt, override.updatedAt);
});

test("applyMethodCardOrder preserves newly unlocked card ids", () => {
  const reversed = applyMethodCardOrder(methodCards, [
    "ai_coding_spec_v0_1",
    "product_analysis_v0_1",
    "fde_v0_1",
    "tractatus_v0_1",
    "ontology_v0_1",
  ]);
  assert.deepEqual(
    reversed.map((card) => card.id),
    [
      "ai_coding_spec_v0_1",
      "product_analysis_v0_1",
      "fde_v0_1",
      "tractatus_v0_1",
      "ontology_v0_1",
    ],
  );
});

test("each unlocked card's system prompt mentions its method", () => {
  const expectations: Array<[string, RegExp]> = [
    ["tractatus_v0_1", /Tractatus Card v0\.1/i],
    ["fde_v0_1", /FDE.*Card v0\.1|Forward Deployed Engineer.*Card v0\.1/i],
    ["product_analysis_v0_1", /Product Analysis Card v0\.1/i],
    ["ai_coding_spec_v0_1", /AI Coding Spec Card v0\.1/i],
  ];
  for (const [cardId, pattern] of expectations) {
    const card = methodCards.find((item) => item.id === cardId);
    assert.ok(card, `${cardId} should exist`);
    assert.ok(
      pattern.test(card!.promptChain!.system),
      `${cardId} system prompt should mention its method name`,
    );
  }
});

// ---------------------------------------------------------------------------
// 9. Compact mode (简版输出) — designed to lower JSON truncation risk
// ---------------------------------------------------------------------------

test("Ontology Card exposes a compactUserTemplate + buildCompactUserPrompt", () => {
  const ontology = methodCards.find((card) => card.id === "ontology_v0_1");
  assert.ok(ontology, "ontology card must exist");
  assert.ok(ontology!.promptChain, "ontology must have a promptChain");
  assert.ok(
    typeof ontology!.promptChain!.compactUserTemplate === "string" &&
      ontology!.promptChain!.compactUserTemplate!.length > 0,
    "ontology promptChain must include a non-empty compactUserTemplate",
  );
  assert.equal(
    typeof ontology!.promptChain!.buildCompactUserPrompt,
    "function",
    "ontology promptChain must include a buildCompactUserPrompt function",
  );
});

test("Ontology Card compact prompt enforces hard limits + 4 section titles", () => {
  const ontology = methodCards.find((card) => card.id === "ontology_v0_1")!;
  const compactTemplate = ontology.promptChain!.compactUserTemplate!;
  // Hard limits
  assert.match(compactTemplate, /At most 5 graph nodes/);
  assert.match(compactTemplate, /At most 5 edges/);
  assert.match(compactTemplate, /At most 4 claims/);
  assert.match(compactTemplate, /At most 3 evidence items/);
  assert.match(compactTemplate, /At most 2 openQuestions/);
  // 4 memo.sections in this exact order
  assert.match(compactTemplate, /背景, 核心问题, 对象与关系, 下一步建议/);
});

test("Ontology Card compactUserPrompt renders all 3 tokens just like the full prompt", () => {
  const ontology = methodCards.find((card) => card.id === "ontology_v0_1")!;
  const rendered = ontology.promptChain!.buildCompactUserPrompt!(
    [
      {
        id: "src1",
        caseId: "c1",
        title: "Compact Source",
        type: "text",
        content: "compact body",
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
        metadata: { charCount: 12 },
      },
    ],
    {
      id: "c1",
      title: "Compact Case",
      createdAt: "2025-01-01T00:00:00.000Z",
      updatedAt: "2025-01-01T00:00:00.000Z",
    },
  );
  assert.ok(rendered.includes("Compact Case"));
  assert.ok(rendered.includes("Compact Source"));
  assert.ok(rendered.includes("compact body"));
  assert.ok(!rendered.includes("{{caseTitle}}"));
  assert.ok(!rendered.includes("{{outputSchema}}"));
  assert.ok(!rendered.includes("{{sources}}"));
});

test("Non-Ontology cards do not expose compactUserTemplate (no extra surface)", () => {
  for (const card of methodCards) {
    if (card.id === "ontology_v0_1") continue;
    assert.equal(
      card.promptChain!.compactUserTemplate,
      undefined,
      `${card.id} should not carry a compactUserTemplate in v0.1`,
    );
    assert.equal(
      card.promptChain!.buildCompactUserPrompt,
      undefined,
      `${card.id} should not carry a buildCompactUserPrompt in v0.1`,
    );
  }
});

test("applyMethodCardPromptOverrides preserves Ontology compactUserTemplate", () => {
  const override = {
    cardId: "ontology_v0_1",
    system: "OVERRIDDEN ontology system",
    userTemplate: "OVERRIDDEN ontology user {{caseTitle}}",
    updatedAt: "2025-01-01T00:00:00.000Z",
  };
  const next = applyMethodCardPromptOverrides(methodCards, [override]);
  const ontology = next.find((card) => card.id === "ontology_v0_1")!;
  assert.equal(ontology.version, "0.1.0+local");
  // The compact template is the one originally registered on the card;
  // overrides only swap the full system / userTemplate, so the compact
  // template is preserved (it still uses the new outputSchema).
  assert.ok(ontology.promptChain!.compactUserTemplate);
  assert.match(ontology.promptChain!.compactUserTemplate!, /compact/);
});
