export const RUN_PROCESSING_STAGES = [
  { id: "sessionCreated", labelKey: "rack.processing.sessionCreated" },
  { id: "readingContext", labelKey: "rack.processing.readingContext" },
  { id: "callingMethodCard", labelKey: "rack.processing.callingMethodCard" },
  { id: "decomposingStructure", labelKey: "rack.processing.decomposingStructure" },
  {
    id: "generatingStructuredOutput",
    labelKey: "rack.processing.generatingStructuredOutput",
  },
  { id: "completed", labelKey: "rack.processing.completed" },
] as const;

export type RunProcessingStageId = (typeof RUN_PROCESSING_STAGES)[number]["id"];

export type RunProcessingStatus = "running" | "success" | "error";

export interface RunProcessingDisplay {
  runId: string;
  cardName: string;
  stage: RunProcessingStageId;
  status: RunProcessingStatus;
  error?: string;
}

export function createRunProcessingDisplay(
  runId: string,
  cardName: string,
): RunProcessingDisplay {
  return {
    runId,
    cardName,
    stage: "sessionCreated",
    status: "running",
  };
}

export function advanceRunProcessingDisplay(
  display: RunProcessingDisplay,
  stage: RunProcessingStageId,
): RunProcessingDisplay {
  return {
    ...display,
    stage,
    status: "running",
    error: undefined,
  };
}

export function completeRunProcessingDisplay(
  display: RunProcessingDisplay,
): RunProcessingDisplay {
  return {
    ...display,
    stage: "completed",
    status: "success",
    error: undefined,
  };
}

export function failRunProcessingDisplay(
  display: RunProcessingDisplay,
  error: string,
): RunProcessingDisplay {
  return {
    ...display,
    status: "error",
    error,
  };
}

export function getRunProcessingStageIndex(stage: RunProcessingStageId) {
  return RUN_PROCESSING_STAGES.findIndex((item) => item.id === stage);
}
