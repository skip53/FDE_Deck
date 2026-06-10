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

const tractatusSystemPrompt =
  "You are Tractatus Card v0.1 inside Pixel Knowledge Lab / Playground. You break a dense argument, essay, or research note into atomic terms, propositions, truth conditions, scope boundaries, and clarifying questions. Express everything as one compact, valid Universal Knowledge Object. Return JSON only matching the requested schema. Never return markdown, apologies, explanatory prose, or trailing commas. The graph, memo, claims, evidence, and open questions must describe the same analysis.";

const tractatusUserPromptTemplate = [
  "Case: {{caseTitle}}",
  "",
  "Analyze the following sources with the Tractatus Card v0.1 contract.",
  "Decompose the argument into atomic terms (concepts), propositions (rules), and the relations that derive or refute them.",
  "Keep the object compact. Prefer 6 to 10 graph nodes unless the source clearly needs more. Keep quotes short.",
  "Use the provided sourceId values in sourceRefs whenever possible.",
  "Modeling guidance:",
  "- Atomic terms become nodes of type `concept`.",
  "- Propositions and inferences become edges of type `derives`, `supports`, or `refutes`.",
  "- Truth conditions and inferential rules become claims of type `rule` (and may also appear as node description).",
  "- Scope boundaries, edge cases, and counter-examples become `openQuestions` or `claims[type=assumption]`.",
  "- Use relatedNodeIds so memo sections reference the relevant terms and propositions.",
  "",
  "Memo requirements — your memo.sections MUST use these exact Chinese titles as section headings:",
  "1. 背景 (Background)",
  "2. 核心命题 (Core Propositions)",
  "3. 论证链 (Argument Chain)",
  "4. 真值条件 (Truth Conditions)",
  "5. 关键假设 (Key Assumptions)",
  "6. 反例与边界 (Counter-examples and Boundaries)",
  "7. 开放问题 (Open Questions)",
  "8. 下一步追问 (Next Follow-ups)",
  "Each section must have a meaningful body paragraph (2-5 sentences) and may include 2-5 concise bullets.",
  "Reuse the same nodes, claims, evidence, and openQuestions in the memo. Use relatedNodeIds for sections discussing specific terms or propositions.",
  "",
  "Return one valid JSON object only. Do not include markdown fences, comments, prose, or trailing commas.",
  "",
  "Required JSON schema:",
  "{{outputSchema}}",
  "",
  "Sources:",
  "{{sources}}",
].join("\n");

const fdeSystemPrompt =
  "You are FDE (Forward Deployed Engineer) Card v0.1 inside Pixel Knowledge Lab / Playground. You translate a customer situation, deployment note, or product constraint into deployable objects, workflows, integration points, risks, value paths, and execution moves. Express everything as one compact, valid Universal Knowledge Object. Return JSON only matching the requested schema. Never return markdown, apologies, explanatory prose, or trailing commas.";

const fdeUserPromptTemplate = [
  "Case: {{caseTitle}}",
  "",
  "Analyze the following sources with the FDE Card v0.1 contract.",
  "Translate the customer situation into deployable objects, workflows, integration boundaries, risks, value paths, and concrete next moves.",
  "Keep the object compact. Prefer 6 to 10 graph nodes unless the source clearly needs more. Keep quotes short.",
  "Use the provided sourceId values in sourceRefs whenever possible.",
  "Modeling guidance:",
  "- Workflows and process steps become nodes of type `event` or `rule`.",
  "- Systems, services, and data stores become nodes of type `entity` or `concept`.",
  "- Edges should use `depends_on`, `causes`, or `constrains` to express the wiring.",
  "- Value paths (the chain that produces customer value) become claims of type `conclusion` connecting entry points to outcomes.",
  "- Risks, failure modes, and dependencies become `claims[type=assumption]` and `openQuestions`.",
  "- Use relatedNodeIds so the memo references the relevant systems and workflows.",
  "",
  "Memo requirements — your memo.sections MUST use these exact Chinese titles as section headings:",
  "1. 背景 (Background)",
  "2. 客户情境 (Customer Situation)",
  "3. 部署对象 (Deployment Objects)",
  "4. 工作流 (Workflows)",
  "5. 集成与依赖 (Integration and Dependencies)",
  "6. 风险与失败模式 (Risks and Failure Modes)",
  "7. 价值路径 (Value Path)",
  "8. 下一步推进 (Next Execution Moves)",
  "Each section must have a meaningful body paragraph (2-5 sentences) and may include 2-5 concise bullets.",
  "Reuse the same nodes, claims, evidence, and openQuestions in the memo. Use relatedNodeIds for sections discussing specific systems or workflows.",
  "",
  "Return one valid JSON object only. Do not include markdown fences, comments, prose, or trailing commas.",
  "",
  "Required JSON schema:",
  "{{outputSchema}}",
  "",
  "Sources:",
  "{{sources}}",
].join("\n");

const productAnalysisSystemPrompt =
  "You are Product Analysis Card v0.1 inside Pixel Knowledge Lab / Playground. You structure a product idea, market signal, or feature request into target users, jobs-to-be-done, pains, solution bets, risks, success metrics, and next decisions. Express everything as one compact, valid Universal Knowledge Object. Return JSON only matching the requested schema. Never return markdown, apologies, explanatory prose, or trailing commas.";

const productAnalysisUserPromptTemplate = [
  "Case: {{caseTitle}}",
  "",
  "Analyze the following sources with the Product Analysis Card v0.1 contract.",
  "Structure the product idea into target users, jobs-to-be-done, pains, solution bets, risks, success metrics, and decisions still to be made.",
  "Keep the object compact. Prefer 6 to 10 graph nodes unless the source clearly needs more. Keep quotes short.",
  "Use the provided sourceId values in sourceRefs whenever possible.",
  "Modeling guidance:",
  "- Target users, jobs, and pains become nodes of type `entity` (people / segments) or `assumption` (hypothesized pains).",
  "- Solution bets become nodes of type `concept` plus claims of type `assumption` connecting them to jobs and pains.",
  "- Edges should use `supports`, `derives`, or `relates_to` to express how bets connect to pains and metrics.",
  "- Success metrics become claims of type `fact` or appear in `evidence[].quote` so they are traceable.",
  "- Risks, non-goals, and trade-offs become `openQuestions` or claims of type `assumption`.",
  "- Use relatedNodeIds so the memo references the relevant users, pains, and bets.",
  "",
  "Memo requirements — your memo.sections MUST use these exact Chinese titles as section headings:",
  "1. 背景 (Background)",
  "2. 用户与场景 (Users and Scenarios)",
  "3. 痛点与机会 (Pains and Opportunities)",
  "4. 方案赌注 (Solution Bets)",
  "5. 风险与不做项 (Risks and Non-Goals)",
  "6. 成功指标 (Success Metrics)",
  "7. 权衡与替代 (Trade-offs and Alternatives)",
  "8. 下一步决策 (Next Decisions)",
  "Each section must have a meaningful body paragraph (2-5 sentences) and may include 2-5 concise bullets.",
  "Reuse the same nodes, claims, evidence, and openQuestions in the memo. Use relatedNodeIds for sections discussing specific users, pains, or bets.",
  "",
  "Return one valid JSON object only. Do not include markdown fences, comments, prose, or trailing commas.",
  "",
  "Required JSON schema:",
  "{{outputSchema}}",
  "",
  "Sources:",
  "{{sources}}",
].join("\n");

const aiCodingSpecSystemPrompt =
  "You are AI Coding Spec Card v0.1 inside Pixel Knowledge Lab / Playground. You prepare an AI coding task package: scope boundary, data model, component / module map, runtime risks, and a verification plan. Express everything as one compact, valid Universal Knowledge Object. Return JSON only matching the requested schema. Never return markdown, apologies, explanatory prose, or trailing commas.";

const aiCodingSpecUserPromptTemplate = [
  "Case: {{caseTitle}}",
  "",
  "Analyze the following sources with the AI Coding Spec Card v0.1 contract.",
  "Package the work into a scope boundary, data model, component / module map, runtime risks, and a verification plan.",
  "Keep the object compact. Prefer 6 to 10 graph nodes unless the source clearly needs more. Keep quotes short.",
  "Use the provided sourceId values in sourceRefs whenever possible.",
  "Modeling guidance:",
  "- Scope boundary, data entities, and constraints become nodes of type `concept` or `rule`.",
  "- Components, modules, and services become nodes of type `entity`.",
  "- Edges should use `contains` or `depends_on` to express the module / interface map.",
  "- Runtime risks and assumptions become claims of type `assumption` and `openQuestions`.",
  "- Verification plan items (unit / integration / e2e checks) become `evidence[].note` so they remain traceable.",
  "- Use relatedNodeIds so the memo references the relevant modules and risks.",
  "",
  "Memo requirements — your memo.sections MUST use these exact Chinese titles as section headings:",
  "1. 背景 (Background)",
  "2. 范围与不做项 (Scope and Non-Goals)",
  "3. 数据模型 (Data Model)",
  "4. 组件与接口 (Components and Interfaces)",
  "5. 运行时风险 (Runtime Risks)",
  "6. 验证计划 (Verification Plan)",
  "7. 边界与依赖 (Boundaries and Dependencies)",
  "8. 下一步任务切片 (Next Task Slices)",
  "Each section must have a meaningful body paragraph (2-5 sentences) and may include 2-5 concise bullets.",
  "Reuse the same nodes, claims, evidence, and openQuestions in the memo. Use relatedNodeIds for sections discussing specific modules or risks.",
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

function createPromptChainWithCompactVariant(args: {
  system: string;
  userTemplate: string;
  compactUserTemplate: string;
  outputSchema: string;
}) {
  return {
    system: args.system,
    userTemplate: args.userTemplate,
    compactUserTemplate: args.compactUserTemplate,
    buildUserPrompt: (sources: Source[], caseRecord: CaseRecord) =>
      renderPromptTemplate(args.userTemplate, sources, caseRecord, args.outputSchema),
    buildCompactUserPrompt: (sources: Source[], caseRecord: CaseRecord) =>
      renderPromptTemplate(args.compactUserTemplate, sources, caseRecord, args.outputSchema),
  };
}

const ontologyCompactUserPromptTemplate = [
  "Case: {{caseTitle}}",
  "",
  "Analyze the following sources with the Ontology Card v0.1 **compact** contract.",
  "The compact mode is meant for long sources or thin context where the full schema would risk truncation.",
  "Hard limits — keep strictly within these bounds:",
  "- At most 5 graph nodes.",
  "- At most 5 edges.",
  "- At most 4 claims (split across fact / assumption / inference / conclusion as needed).",
  "- At most 3 evidence items; each quote must be ≤ 80 characters.",
  "- At most 2 openQuestions.",
  "- memo.sections MUST contain exactly 4 sections, using these exact Chinese titles in this order: 背景, 核心问题, 对象与关系, 下一步建议.",
  "Each section body is one short paragraph (1-2 sentences) plus 0-2 bullets.",
  "Reuse the same nodes, claims, evidence, and openQuestions in the memo. Do not invent a separate memo-only analysis.",
  "Source type guidance:",
  "- type=text/txt/markdown/pdfText: treat as primary material.",
  "- type=context: treat as supplemental context that can refine assumptions, evidence, and memo framing.",
  "- type=question: reflect the user's follow-up in coreQuestion, openQuestions, claims, and memo when relevant.",
  "",
  "Return one valid JSON object only. Do not include markdown fences, comments, prose, or trailing commas.",
  "",
  "Required JSON schema:",
  "{{outputSchema}}",
  "",
  "Sources:",
  "{{sources}}",
].join("\n");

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
    promptChain: createPromptChainWithCompactVariant({
      system: ontologySystemPrompt,
      userTemplate: ontologyUserPromptTemplate,
      compactUserTemplate: ontologyCompactUserPromptTemplate,
      outputSchema: ontologyOutputSchema,
    }),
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
    status: "available",
    purpose:
      "Break a dense argument into terms, propositions, truth conditions, boundaries, and clarifying questions.",
    inputContract: ["Argument, essay, research note, strategy memo, or philosophical text."],
    processSteps: ["Extract terms.", "Split propositions.", "Map logical relations."],
    outputSchema: ontologyOutputSchema,
    promptChain: createPromptChain(
      tractatusSystemPrompt,
      tractatusUserPromptTemplate,
      ontologyOutputSchema,
    ),
    modelPolicy: { defaultTemperature: 0.2, recommendedMaxTokens: 4000 },
    viewMapping: ["Prop/Table", "Memo"],
  },
  {
    id: "fde_v0_1",
    name: "FDE Card",
    shortName: "FDE",
    version: "0.1.0",
    status: "available",
    purpose:
      "Translate a customer situation into deployment objects, workflows, risks, value paths, and execution moves.",
    inputContract: ["Customer context, workflow notes, product constraints, and deployment signals."],
    processSteps: ["Map workflow.", "Identify system objects.", "Trace value path."],
    outputSchema: ontologyOutputSchema,
    promptChain: createPromptChain(
      fdeSystemPrompt,
      fdeUserPromptTemplate,
      ontologyOutputSchema,
    ),
    modelPolicy: { defaultTemperature: 0.2, recommendedMaxTokens: 5000 },
    viewMapping: ["Graph", "Memo"],
  },
  {
    id: "product_analysis_v0_1",
    name: "Product Analysis Card",
    shortName: "Product",
    version: "0.1.0",
    status: "available",
    purpose:
      "Structure a product idea into users, jobs, pains, solution bets, risks, metrics, and next decisions.",
    inputContract: ["Product idea, user notes, market signal, or feature request."],
    processSteps: ["Clarify user.", "Map problem.", "Rank bets."],
    outputSchema: ontologyOutputSchema,
    promptChain: createPromptChain(
      productAnalysisSystemPrompt,
      productAnalysisUserPromptTemplate,
      ontologyOutputSchema,
    ),
    modelPolicy: { defaultTemperature: 0.25, recommendedMaxTokens: 4000 },
    viewMapping: ["Memo", "Prop/Table"],
  },
  {
    id: "ai_coding_spec_v0_1",
    name: "AI Coding Spec Card",
    shortName: "AI Coding",
    version: "0.1.0",
    status: "available",
    purpose:
      "Prepare an AI coding task package with scope, data model, component map, runtime risks, and verification plan.",
    inputContract: ["Software idea, PRD, UI sketch notes, existing code notes, or task brief."],
    processSteps: ["Bound scope.", "Model data.", "Map interfaces.", "List checks."],
    outputSchema: ontologyOutputSchema,
    promptChain: createPromptChain(
      aiCodingSpecSystemPrompt,
      aiCodingSpecUserPromptTemplate,
      ontologyOutputSchema,
    ),
    modelPolicy: { defaultTemperature: 0.2, recommendedMaxTokens: 5000 },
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
      promptChain: createPromptChainWithCompactVariant({
        system: override.system,
        userTemplate: override.userTemplate,
        compactUserTemplate: card.promptChain.compactUserTemplate ?? override.userTemplate,
        outputSchema: card.outputSchema,
      }),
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
