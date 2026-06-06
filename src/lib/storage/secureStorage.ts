import { invoke } from "@tauri-apps/api/core";
import { isTauriRuntimeAvailable } from "../ai/openaiCompatible";

export type SecureStorageStatus = "unsupported" | "empty" | "available";

export interface SecureStorageProbe {
  status: SecureStorageStatus;
  apiKey: string;
}

function formatInvokeError(action: string, error: unknown) {
  if (error instanceof Error) {
    return `${action} failed: ${error.message}`;
  }
  return `${action} failed: ${String(error)}`;
}

export async function probeSecureStorage(): Promise<SecureStorageProbe> {
  if (!isTauriRuntimeAvailable()) {
    return { status: "unsupported", apiKey: "" };
  }

  try {
    const apiKey = await invoke<string>("load_api_key");
    return { status: apiKey ? "available" : "empty", apiKey };
  } catch (error) {
    throw new Error(formatInvokeError("Failed to read API key from macOS Keychain", error));
  }
}

export async function loadApiKeyFromSecureStorage(): Promise<string> {
  const probe = await probeSecureStorage();
  return probe.apiKey;
}

export async function saveApiKeyToSecureStorage(apiKey: string): Promise<void> {
  if (!isTauriRuntimeAvailable()) {
    throw new Error("Secure storage is unavailable in this runtime.");
  }
  try {
    await invoke("save_api_key", { apiKey });
  } catch (error) {
    throw new Error(formatInvokeError("Failed to save API key to macOS Keychain", error));
  }
}

export async function clearApiKeyFromSecureStorage(): Promise<void> {
  if (!isTauriRuntimeAvailable()) {
    throw new Error("Secure storage is unavailable in this runtime.");
  }
  try {
    await invoke("clear_api_key");
  } catch (error) {
    throw new Error(formatInvokeError("Failed to clear API key from macOS Keychain", error));
  }
}
