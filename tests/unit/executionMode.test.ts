import { strict as assert } from "node:assert";
import { test } from "node:test";

import {
  createDefaultExecutionSettings,
  detectProviderFromBaseUrl,
  isByokMode,
  isCliMode,
  PROVIDER_PRESETS,
} from "../../src/lib/runtime/executionMode.ts";

test("detectProviderFromBaseUrl classifies common endpoints", () => {
  assert.equal(
    detectProviderFromBaseUrl("https://openrouter.ai/api/v1"),
    "openrouter",
  );
  assert.equal(
    detectProviderFromBaseUrl("https://api.openai.com/v1"),
    "openaiCompatible",
  );
  assert.equal(
    detectProviderFromBaseUrl("https://my-custom-llm.example.com/v1"),
    "custom",
  );
  assert.equal(detectProviderFromBaseUrl(""), "custom");
});

test("createDefaultExecutionSettings defaults to byok + openrouter", () => {
  const settings = createDefaultExecutionSettings("https://openrouter.ai/api/v1");
  assert.equal(settings.mode, "byok");
  assert.equal(settings.provider, "openrouter");
  assert.equal(settings.language, "zh");
});

test("isCliMode and isByokMode classify execution mode", () => {
  assert.equal(isCliMode("byok"), false);
  assert.equal(isCliMode("localCli"), true);
  assert.equal(isByokMode("byok"), true);
  assert.equal(isByokMode("localCli"), false);
});

test("PROVIDER_PRESETS exposes openrouter + openaiCompatible + custom", () => {
  assert.ok(PROVIDER_PRESETS.openrouter.baseUrl.includes("openrouter.ai"));
  assert.ok(PROVIDER_PRESETS.openaiCompatible.baseUrl.includes("api.openai.com"));
  assert.equal(PROVIDER_PRESETS.custom.baseUrl, "");
});
