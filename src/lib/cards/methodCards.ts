import type { CaseRecord, MethodCard, MethodCardPromptOverride, Source } from "../../types";

const ontologyOutputSchema = `{
  "summary": "string",
  "coreQuestion": "string",
  "nodes": [
    {
      "id": "stable-node-id",
      "label": "string",
      "type": "entity | concept | question | assumption | evidence | conclusion | event | rule",
      "description": "string",
      "sourceRefs": [{ "sourceId": "source-id", "quote": "short quote or empty" }],
      "confidence": 0.82
    }
  ],
  "edges": [
    {
      "id": "stable-edge-id",
      "source": "node-id",
      "target": "node-id",
      "type": "defines | contains | depends_on | causes | supports | refutes | derives | constrains | relates_to",
      "label": "short relation label",
      "description": "string",
      "sourceRefs": [{ "sourceId": "source-id" }],
      "confidence": 0.76
    }
  ],
  "claims": [
    {
      "id": "stable-claim-id",
      "type": "fact | assumption | inference | conclusion",
      "text": "string",
      "sourceRefs": [{ "sourceId": "source-id" }],
      "confidence": 0.7
    }
  ],
  "evidence": [
    {
      "id": "stable-evidence-id",
      "sourceId": "source-id",
      "quote": "short quote",
      "note": "why it matters",
      "supports": ["node-id or claim-id"]
    }
  ],
  "openQuestions": ["string"],
  "memo": {
    "title": "string",
    "sections": [
      {
        "id": "stable-section-id",
        "title": "string",
        "body": "string",
        "bullets": ["string"],
        "relatedNodeIds": ["node-id"]
      }
    ]
  }
}`;

function formatSourceForPrompt(source: Source, index: number) {
  return [
    `### Source ${index + 1}`,
    `sourceId: ${source.id}`,
    `title: ${source.title}`,
    `type: ${source.type}`,
    "content:",
    source.content,
  ].join("\n");
}

function replaceTemplateToken(template: string, token: string, value: string) {
  return template.split(token).join(value);
}

function renderPromptTemplate(
  template: string,
  sources: Source[],
  caseRecord: CaseRecord,
  outputSchema: string,
) {
  return replaceTemplateToken(
    replaceTemplateToken(
      replaceTemplateToken(template, "{{caseTitle}}", caseRecord.title),
      "{{outputSchema}}",
      outputSchema,
    ),
    "{{sources}}",
    sources.map(formatSourceForPrompt).join("\n\n"),
  );
}

const ontologySystemPrompt =
  "You are Ontology Card v0.1 inside Pixel Knowledge Lab / Playground. You convert messy user context into one compact, valid Universal Knowledge Object. Return JSON only, matching the requested schema. Never return markdown, apologies, explanatory prose, or trailing commas. The graph, memo, claims, evidence, and open questions must all describe the same analysis, not separate answers.";

const ontologyUserPromptTemplate = [
  "Case: {{caseTitle}}",
  "",
  "Analyze the following sources with the Ontology Card v0.1 contract.",
  "Extract objects, concepts, relations, assumptions, evidence, open questions, and conclusions.",
  "Keep the object compact. Prefer 6 to 10 graph nodes unless the source clearly needs more. Keep quotes short.",
  "Use the provided sourceId values in sourceRefs whenever possible.",
  "Source type guidance:",
  "- type=text/txt/markdown/pdfText: treat as primary material.",
  "- type=context: treat as supplemental context that can refine assumptions, evidence, and memo framing.",
  "- type=question: treat as the user's follow-up or clarifying question; reflect it in coreQuestion, openQuestions, claims, and memo when relevant.",
  "",
  "Memo requirements — your memo.sections MUST use these exact Chinese titles as section headings:",
  "1. 背景 (Background)",
  "2. 核心问题 (Core Question)",
  "3. 对象与关系 (Objects and Relations)",
  "4. 关键假设 (Key Assumptions)",
  "5. 证据 (Evidence)",
  "6. 结论 (Conclusions)",
  "7. 开放问题 (Open Questions)",
  "8. 下一步建议 (Next Steps / Recommendations)",
  "Each section must have a meaningful body paragraph (2-5 sentences) and may include 2-5 concise bullets.",
  "Reuse the same nodes, claims, evidence, and openQuestions in the memo. Do not invent a separate memo-only analysis.",
  "Use relatedNodeIds for sections that discuss specific graph nodes.",
  "",
  "Return one valid JSON object only. Do not include markdown fences, comments, prose, or trailing commas.",
  "",
  "Required JSON schema:",
  "{{outputSchema}}",
  "",
  "Sources:",
  "{{sources}}",
].join("\n");

function createPromptChain(system: string, userTemplate: string, outputSchema: string) {
  return {
    system,
    userTemplate,
    buildUserPrompt: (sources: Source[], caseRecord: CaseRecord) =>
      renderPromptTemplate(userTemplate, sources, caseRecord, outputSchema),
  };
}

export const methodCards: MethodCard[] = [
  {
    id: "ontology_v0_1",
    name: "Ontology Card",
    shortName: "Ontology",
    version: "0.1.0",
    status: "available",
    purpose:
      "Turn messy context into objects, concepts, relations, assumptions, evidence, open questions, conclusions, a graph, and a structured memo.",
    inputContract: [
      "At least one text-like Source is required.",
      "Sources should include the raw context, notes, excerpts, or problem statement.",
      "Supplemental context and follow-up question Sources may refine the analysis without starting a separate chat flow.",
      "The card can run on mixed pasted text, TXT, Markdown, and best-effort PDF text Sources.",
    ],
    processSteps: [
      "Summarize the case context.",
      "Identify the core question.",
      "Extract entities, concepts, rules, events, assumptions, evidence, and conclusions.",
      "Build typed graph nodes and labeled relations.",
      "Write a structured memo from the same knowledge object.",
      "Attach source references wherever the input supports a node, claim, or relation.",
    ],
    outputSchema: ontologyOutputSchema,
    promptChain: createPromptChain(
      ontologySystemPrompt,
      ontologyUserPromptTemplate,
      ontologyOutputSchema,
    ),
    modelPolicy: {
      defaultTemperature: 0.2,
      recommendedMaxTokens: 6000,
    },
    viewMapping: ["Graph", "Memo", "JSON", "Node Inspector"],
  },
  {
    id: "tractatus_v0_1",
    name: "Tractatus Card",
    shortName: "Tractatus",
    version: "0.1.0",
    status: "comingSoon",
    purpose:
      "Break a dense argument into terms, propositions, truth conditions, boundaries, and clarifying questions.",
    inputContract: ["Argument, essay, research note, strategy memo, or philosophical text."],
    processSteps: ["Extract terms.", "Split propositions.", "Map logical relations."],
    outputSchema: "Coming soon.",
    modelPolicy: { defaultTemperature: 0.2 },
    viewMapping: ["Prop/Table", "Memo"],
  },
  {
    id: "fde_v0_1",
    name: "FDE Card",
    shortName: "FDE",
    version: "0.1.0",
    status: "comingSoon",
    purpose:
      "Translate a customer situation into deployment objects, workflows, risks, value paths, and execution moves.",
    inputContract: ["Customer context, workflow notes, product constraints, and deployment signals."],
    processSteps: ["Map workflow.", "Identify system objects.", "Trace value path."],
    outputSchema: "Coming soon.",
    modelPolicy: { defaultTemperature: 0.2 },
    viewMapping: ["Graph", "Memo"],
  },
  {
    id: "product_analysis_v0_1",
    name: "Product Analysis Card",
    shortName: "Product",
    version: "0.1.0",
    status: "comingSoon",
    purpose:
      "Structure a product idea into users, jobs, pains, solution bets, risks, metrics, and next decisions.",
    inputContract: ["Product idea, user notes, market signal, or feature request."],
    processSteps: ["Clarify user.", "Map problem.", "Rank bets."],
    outputSchema: "Coming soon.",
    modelPolicy: { defaultTemperature: 0.25 },
    viewMapping: ["Memo", "Prop/Table"],
  },
  {
    id: "ai_coding_spec_v0_1",
    name: "AI Coding Spec Card",
    shortName: "AI Coding",
    version: "0.1.0",
    status: "comingSoon",
    purpose:
      "Prepare an AI coding task package with scope, data model, component map, runtime risks, and verification plan.",
    inputContract: ["Software idea, PRD, UI sketch notes, existing code notes, or task brief."],
    processSteps: ["Bound scope.", "Model data.", "Map interfaces.", "List checks."],
    outputSchema: "Coming soon.",
    modelPolicy: { defaultTemperature: 0.2 },
    viewMapping: ["Memo", "JSON"],
  },
];

export function getDefaultMethodCard() {
  return methodCards[0];
}

export function applyMethodCardPromptOverrides(
  cards: MethodCard[],
  overrides: MethodCardPromptOverride[],
) {
  const overrideByCardId = new Map(overrides.map((override) => [override.cardId, override]));

  return cards.map((card) => {
    const override = overrideByCardId.get(card.id);
    if (!override || !card.promptChain) return card;

    return {
      ...card,
      version: `${card.version}+local`,
      promptChain: createPromptChain(override.system, override.userTemplate, card.outputSchema),
      promptOverride: override,
    };
  });
}

export function applyMethodCardOrder(
  cards: MethodCard[],
  order: string[],
): MethodCard[] {
  if (order.length === 0) return cards;
  const cardById = new Map(cards.map((card) => [card.id, card]));
  const ordered: MethodCard[] = [];
  const used = new Set<string>();
  for (const id of order) {
    const card = cardById.get(id);
    if (card && !used.has(id)) {
      ordered.push(card);
      used.add(id);
    }
  }
  for (const card of cards) {
    if (!used.has(card.id)) ordered.push(card);
  }
  return ordered;
}
