import { invoke } from "@tauri-apps/api/core";

export type ChatRole = "system" | "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface OpenAICompatibleRequest {
  baseUrl: string;
  apiKey: string;
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  responseFormat?: {
    type: "json_object";
  };
}

export interface OpenAICompatibleChoice {
  index: number;
  message: ChatMessage;
  finishReason?: string;
}

export interface OpenAICompatibleResponse {
  id?: string;
  model?: string;
  choices: OpenAICompatibleChoice[];
  usage?: unknown;
}

interface TauriInternalsWindow extends Window {
  __TAURI_INTERNALS__?: {
    invoke?: unknown;
  };
}

export function isTauriRuntimeAvailable() {
  if (typeof window === "undefined") return false;

  return typeof (window as TauriInternalsWindow).__TAURI_INTERNALS__?.invoke === "function";
}

export function createChatCompletion(request: OpenAICompatibleRequest) {
  if (!isTauriRuntimeAvailable()) {
    throw new Error(
      "Tauri IPC is unavailable. Start the desktop app with `npm run tauri dev`; plain `npm run dev` browser sessions cannot call the Rust model proxy.",
    );
  }

  return invoke<OpenAICompatibleResponse>("chat_completion", { request });
}

export function getFirstAssistantChoice(response: OpenAICompatibleResponse) {
  return response.choices.find((choice) => choice.message.role === "assistant");
}

export function getFirstAssistantText(response: OpenAICompatibleResponse) {
  return getFirstAssistantChoice(response)?.message.content;
}
