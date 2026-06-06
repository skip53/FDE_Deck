import type { ExecutionMode, ExecutionSettings, ProviderPreset } from "../../types";

export const PROVIDER_PRESETS: Record<ProviderPreset, { label: string; baseUrl: string }> = {
  openaiCompatible: {
    label: "OpenAI Compatible",
    baseUrl: "https://api.openai.com/v1",
  },
  openrouter: {
    label: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
  },
  custom: {
    label: "Custom",
    baseUrl: "",
  },
};

export function detectProviderFromBaseUrl(baseUrl: string): ProviderPreset {
  if (!baseUrl) return "custom";
  if (baseUrl.includes("openrouter.ai")) return "openrouter";
  if (baseUrl.includes("api.openai.com")) return "openaiCompatible";
  return "custom";
}

export function createDefaultExecutionSettings(
  baseUrl: string,
  language: ExecutionSettings["language"] = "zh",
): ExecutionSettings {
  return {
    mode: "byok",
    provider: detectProviderFromBaseUrl(baseUrl),
    language,
  };
}

export function isCliMode(mode: ExecutionMode): boolean {
  return mode === "localCli";
}

export function isByokMode(mode: ExecutionMode): boolean {
  return mode === "byok";
}
