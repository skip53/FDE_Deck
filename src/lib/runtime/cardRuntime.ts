import {
  createChatCompletion,
  getFirstAssistantChoice,
  isTauriRuntimeAvailable,
} from "../ai/openaiCompatible.ts";
import { buildMemoMarkdown } from "../export/exporters.ts";
import { createId, nowIso } from "../id.ts";
import { normalizeKnowledgeObject, parseKnowledgeJson } from "./knowledgeObject.ts";
import type { RunProcessingStageId } from "./runProcessingDisplay.ts";
import type {
  Artifact,
  CaseRecord,
  ExecutionMode,
  MethodCard,
  ModelSettings,
  Run,
  RunPromptSnapshot,
  Source,
} from "../../types";

interface CreatePendingRunArgs {
  caseRecord: CaseRecord;
  sources: Source[];
  card: MethodCard;
  settings: ModelSettings;
  useCompactOutput?: boolean;
}

interface ExecuteRunArgs extends CreatePendingRunArgs {
  run: Run;
  apiKey: string;
  onProcessingStage?: (stage: RunProcessingStageId) => void;
}

function resolveUserPrompt(
  card: MethodCard,
  sources: Source[],
  caseRecord: CaseRecord,
  useCompactOutput: boolean,
) {
  if (useCompactOutput && card.promptChain?.buildCompactUserPrompt) {
    return {
      system: card.promptChain.system,
      user: card.promptChain.buildCompactUserPrompt(sources, caseRecord),
      promptMode: "compact" as const,
    };
  }
  if (card.promptChain) {
    return {
      system: card.promptChain.system,
      user: card.promptChain.buildUserPrompt(sources, caseRecord),
      promptMode: "full" as const,
    };
  }
  return undefined;
}

export function validateRunInputs(
  card: MethodCard,
  sources: Source[],
  settings: ModelSettings,
  mode: ExecutionMode,
  apiKey: string,
) {
  if (card.status !== "available") return "Selected card is not runnable in v0.1.";
  if (!card.promptChain) return "Selected card has no runtime contract.";
  if (sources.length === 0) return "Add at least one Source before running.";
  if (mode === "localCli") {
    return "Local CLI execution is a Coming Soon placeholder in v0.1. Switch to BYOK in Settings.";
  }
  if (!settings.baseUrl.trim()) return "Base URL is required.";
  if (!settings.model.trim()) return "Model is required.";
  if (!apiKey.trim()) return "API Key is required for a real model call.";
  if (!isTauriRuntimeAvailable()) {
    return "Tauri IPC is unavailable. Start the desktop app with `npm run tauri dev`; plain browser dev sessions cannot run model calls.";
  }
  if (settings.temperature < 0 || settings.temperature > 2) {
    return "Temperature must be between 0 and 2.";
  }
  if (
    settings.maxTokens !== undefined &&
    (!Number.isSafeInteger(settings.maxTokens) || settings.maxTokens <= 0)
  ) {
    return "Max Tokens must be a positive integer or left empty to use the card default.";
  }
  return null;
}

function resolveMaxTokens(settings: ModelSettings, card: MethodCard) {
  return settings.maxTokens ?? card.modelPolicy.recommendedMaxTokens;
}

function createPromptSnapshot(
  card: MethodCard,
  sources: Source[],
  caseRecord: CaseRecord,
  useCompactOutput: boolean,
): RunPromptSnapshot | undefined {
  if (!card.promptChain) return undefined;
  const resolved = resolveUserPrompt(card, sources, caseRecord, useCompactOutput);
  if (!resolved) return undefined;

  const userPromptTemplate =
    useCompactOutput && card.promptChain.compactUserTemplate
      ? card.promptChain.compactUserTemplate
      : card.promptChain.userTemplate;

  return {
    system: resolved.system,
    userPromptTemplate,
    resolvedUserPrompt: resolved.user,
    outputSchema: card.outputSchema,
    inputContract: [...card.inputContract],
    processSteps: [...card.processSteps],
    modelPolicy: { ...card.modelPolicy },
    overrideUpdatedAt: card.promptOverride?.updatedAt,
  };
}

export function createPendingRun({
  caseRecord,
  sources,
  card,
  settings,
  useCompactOutput = false,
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
      maxTokens: resolveMaxTokens(settings, card),
    },
    promptSnapshot: createPromptSnapshot(card, sources, caseRecord, useCompactOutput),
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
  onProcessingStage,
  useCompactOutput = false,
}: ExecuteRunArgs): Promise<{ run: Run; artifact?: Artifact }> {
  const started = Date.parse(run.startedAt);
  let rawOutputForError: string | undefined;

  try {
    onProcessingStage?.("readingContext");
    const validationError = validateRunInputs(
      card,
      sources,
      settings,
      // executionMode is recorded in run.modelConfig; pass through "byok" as the
      // runtime executes the model via Tauri command.
      "byok",
      apiKey,
    );
    if (validationError) throw new Error(validationError);
    if (!card.promptChain) throw new Error("Selected card has no runtime contract.");
    const resolved = resolveUserPrompt(card, sources, caseRecord, useCompactOutput);
    if (!resolved) throw new Error("Selected card has no runtime contract.");
    const systemPrompt = run.promptSnapshot?.system ?? resolved.system;
    const userPrompt = run.promptSnapshot?.resolvedUserPrompt ?? resolved.user;

    onProcessingStage?.("callingMethodCard");
    const response = await createChatCompletion({
      baseUrl: settings.baseUrl.trim(),
      apiKey: apiKey.trim(),
      model: settings.model.trim(),
      temperature: settings.temperature,
      maxTokens: resolveMaxTokens(settings, card),
      responseFormat: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
    });

    if (!response.choices.length) throw new Error("Model returned no choices.");
    const assistantChoice = getFirstAssistantChoice(response);
    const rawOutput = assistantChoice?.message.content;
    rawOutputForError = rawOutput;

    if (assistantChoice?.finishReason === "length") {
      throw new Error(
        "Model output was truncated before valid JSON completed. Increase Max Tokens, use a model with a larger output budget, or reduce Source length.",
      );
    }

    if (!rawOutput?.trim()) throw new Error("Model returned an empty assistant message.");

    onProcessingStage?.("decomposingStructure");
    const parsed = parseKnowledgeJson(rawOutput);
    onProcessingStage?.("generatingStructuredOutput");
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
        rawOutput: rawOutputForError,
      },
    };
  }
}
