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

export function createChatCompletion(request: OpenAICompatibleRequest) {
  return invoke<OpenAICompatibleResponse>("chat_completion", { request });
}

export function getFirstAssistantText(response: OpenAICompatibleResponse) {
  return response.choices.find((choice) => choice.message.role === "assistant")
    ?.message.content;
}
