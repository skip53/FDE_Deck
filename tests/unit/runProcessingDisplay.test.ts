import { strict as assert } from "node:assert";
import { test } from "node:test";

import {
  advanceRunProcessingDisplay,
  completeRunProcessingDisplay,
  createRunProcessingDisplay,
  failRunProcessingDisplay,
  getRunProcessingStageIndex,
  RUN_PROCESSING_STAGES,
} from "../../src/lib/runtime/runProcessingDisplay.ts";

test("run processing stages stay in the expected product order", () => {
  assert.deepEqual(
    RUN_PROCESSING_STAGES.map((stage) => stage.id),
    [
      "sessionCreated",
      "readingContext",
      "callingMethodCard",
      "decomposingStructure",
      "generatingStructuredOutput",
      "completed",
    ],
  );
});

test("createRunProcessingDisplay starts at Session created", () => {
  const display = createRunProcessingDisplay("run-1", "FDE Card");

  assert.equal(display.runId, "run-1");
  assert.equal(display.cardName, "FDE Card");
  assert.equal(display.stage, "sessionCreated");
  assert.equal(display.status, "running");
  assert.equal(display.error, undefined);
});

test("advanceRunProcessingDisplay updates stage and clears stale error", () => {
  const failed = failRunProcessingDisplay(
    advanceRunProcessingDisplay(createRunProcessingDisplay("run-1", "FDE Card"), "readingContext"),
    "temporary failure",
  );

  const advanced = advanceRunProcessingDisplay(failed, "callingMethodCard");

  assert.equal(advanced.stage, "callingMethodCard");
  assert.equal(advanced.status, "running");
  assert.equal(advanced.error, undefined);
});

test("completeRunProcessingDisplay moves to completed success state", () => {
  const display = advanceRunProcessingDisplay(
    createRunProcessingDisplay("run-1", "FDE Card"),
    "generatingStructuredOutput",
  );

  const completed = completeRunProcessingDisplay(display);

  assert.equal(completed.stage, "completed");
  assert.equal(completed.status, "success");
  assert.equal(completed.error, undefined);
});

test("failRunProcessingDisplay preserves the last reached stage", () => {
  const display = advanceRunProcessingDisplay(
    createRunProcessingDisplay("run-1", "FDE Card"),
    "decomposingStructure",
  );

  const failed = failRunProcessingDisplay(display, "JSON parsing failed");

  assert.equal(failed.stage, "decomposingStructure");
  assert.equal(failed.status, "error");
  assert.equal(failed.error, "JSON parsing failed");
});

test("getRunProcessingStageIndex returns ordinal stage positions", () => {
  assert.equal(getRunProcessingStageIndex("sessionCreated"), 0);
  assert.equal(getRunProcessingStageIndex("callingMethodCard"), 2);
  assert.equal(getRunProcessingStageIndex("completed"), 5);
});
