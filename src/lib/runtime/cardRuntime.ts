import { createChatCompletion, getFirstAssistantText } from "../ai/openaiCompatible";
import { buildMemoMarkdown } from "../export/exporters";
import { createId, nowIso } from "../id";
import { normalizeKnowledgeObject, parseKnowledgeJson } from "./knowledgeObject";
import type {
  Artifact,
  CaseRecord,
  MethodCard,
  ModelSettings,
  Run,
  Source,
} from "../../types";

interface CreatePendingRunArgs {
  caseRecord: CaseRecord;
  sources: Source[];
  card: MethodCard;
  settings: ModelSettings;
}

interface ExecuteRunArgs extends CreatePendingRunArgs {
  run: Run;
  apiKey: string;
}

export function validateRunInputs(
  card: MethodCard,
  sources: Source[],
  settings: ModelSettings,
  apiKey: string,
) {
  if (card.status !== "available") return "Selected card is not runnable in v0.1.";
  if (!card.promptChain) return "Selected card has no runtime contract.";
  if (sources.length === 0) return "Add at least one Source before running.";
  if (!settings.baseUrl.trim()) return "Base URL is required.";
  if (!settings.model.trim()) return "Model is required.";
  if (!apiKey.trim()) return "API Key is required for a real model call.";
  if (settings.temperature < 0 || settings.temperature > 2) {
    return "Temperature must be between 0 and 2.";
  }
  return null;
}

export function createPendingRun({
  caseRecord,
  sources,
  card,
  settings,
}: CreatePendingRunArgs): Run {
  return {
    id: createId("run"),
    caseId: caseRecord.id,
    cardId: card.id,
    cardVersion: card.version,
    status: "running",
    inputSnapshot: {
      sourceIds: sources.map((source) => source.id),
      sources: sources.map((source) => ({
        id: source.id,
        title: source.title,
        type: source.type,
        content: source.content,
        metadata: source.metadata,
      })),
    },
    modelConfig: {
      baseUrl: settings.baseUrl.trim(),
      model: settings.model.trim(),
      temperature: settings.temperature,
      maxTokens: settings.maxTokens,
    },
    startedAt: nowIso(),
  };
}

export async function executeMethodCard({
  run,
  caseRecord,
  sources,
  card,
  settings,
  apiKey,
}: ExecuteRunArgs): Promise<{ run: Run; artifact?: Artifact }> {
  const started = Date.parse(run.startedAt);

  try {
    const validationError = validateRunInputs(card, sources, settings, apiKey);
    if (validationError) throw new Error(validationError);
    if (!card.promptChain) throw new Error("Selected card has no runtime contract.");

    const response = await createChatCompletion({
      baseUrl: settings.baseUrl.trim(),
      apiKey: apiKey.trim(),
      model: settings.model.trim(),
      temperature: settings.temperature,
      maxTokens: settings.maxTokens || card.modelPolicy.recommendedMaxTokens,
      messages: [
        {
          role: "system",
          content: card.promptChain.system,
        },
        {
          role: "user",
          content: card.promptChain.buildUserPrompt(sources, caseRecord),
        },
      ],
    });

    const rawOutput = getFirstAssistantText(response);
    if (!response.choices.length) throw new Error("Model returned no choices.");
    if (!rawOutput?.trim()) throw new Error("Model returned an empty assistant message.");

    const parsed = parseKnowledgeJson(rawOutput);
    const sourceIds = sources.map((source) => source.id);
    const artifactId = createId("artifact");
    const finishedAt = nowIso();
    const knowledgeObject = normalizeKnowledgeObject(parsed, {
      sourceIds,
      metadata: {
        caseId: caseRecord.id,
        runId: run.id,
        cardId: card.id,
        cardVersion: card.version,
        model: response.model || settings.model.trim(),
        sourceIds,
        createdAt: finishedAt,
      },
    });
    const completedRun: Run = {
      ...run,
      status: "success",
      finishedAt,
      durationMs: Number.isFinite(started) ? Date.parse(finishedAt) - started : undefined,
      outputArtifactId: artifactId,
      rawOutput,
      usage: response.usage,
    };
    const artifact: Artifact = {
      id: artifactId,
      caseId: caseRecord.id,
      runId: run.id,
      sourceIds,
      type: "knowledgeObject",
      createdAt: finishedAt,
      knowledgeObject,
      memoMarkdown: buildMemoMarkdown(knowledgeObject, caseRecord.title, completedRun),
      rawJson: JSON.stringify(knowledgeObject, null, 2),
    };

    return { run: completedRun, artifact };
  } catch (error) {
    const finishedAt = nowIso();
    return {
      run: {
        ...run,
        status: "error",
        finishedAt,
        durationMs: Number.isFinite(started) ? Date.parse(finishedAt) - started : undefined,
        error: error instanceof Error ? error.message : String(error),
      },
    };
  }
}
