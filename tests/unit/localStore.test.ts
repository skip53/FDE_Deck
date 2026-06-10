import { strict as assert } from "node:assert";
import { test } from "node:test";

import { loadWorkspaceState } from "../../src/lib/storage/localStore.ts";

function mockLocalStorage(initial: Record<string, string> = {}) {
  const store: Record<string, string> = { ...initial };
  const localStorage = {
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    setItem(key: string, value: string) {
      store[key] = value;
    },
    removeItem(key: string) {
      delete store[key];
    },
    clear() {
      for (const k of Object.keys(store)) delete store[k];
    },
    key(index: number) {
      return Object.keys(store)[index] ?? null;
    },
    get length() {
      return Object.keys(store).length;
    },
  };
  Object.defineProperty(globalThis, "localStorage", {
    value: localStorage,
    writable: true,
    configurable: true,
  });
  return localStorage;
}

const STORAGE_KEY = "pixel-knowledge-lab:v0.1";

function writeWorkspaceState(state: unknown) {
  mockLocalStorage();
  globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  return loadWorkspaceState();
}

test("loadWorkspaceState returns null when storage is empty", () => {
  mockLocalStorage();
  const state = loadWorkspaceState();
  assert.equal(state, null);
});

test("loadWorkspaceState defaults compactOutputMode to false for legacy payloads", () => {
  const state = writeWorkspaceState({
    caseRecord: {
      id: "c1",
      title: "Legacy",
      createdAt: "2025-01-01T00:00:00.000Z",
      updatedAt: "2025-01-01T00:00:00.000Z",
    },
    sources: [],
    runs: [],
    artifacts: [],
    settings: { baseUrl: "https://api.openai.com/v1", model: "gpt-5.2", temperature: 0.2 },
    methodCardOverrides: [],
  });
  assert.ok(state);
  assert.equal(state!.compactOutputMode, false);
});

test("loadWorkspaceState preserves compactOutputMode=true when present", () => {
  const state = writeWorkspaceState({
    caseRecord: {
      id: "c1",
      title: "Compact",
      createdAt: "2025-01-01T00:00:00.000Z",
      updatedAt: "2025-01-01T00:00:00.000Z",
    },
    sources: [],
    runs: [],
    artifacts: [],
    settings: { baseUrl: "https://api.openai.com/v1", model: "gpt-5.2", temperature: 0.2 },
    methodCardOverrides: [],
    compactOutputMode: true,
  });
  assert.ok(state);
  assert.equal(state!.compactOutputMode, true);
});

test("loadWorkspaceState tolerates missing methodCardOverrides (legacy field)", () => {
  const state = writeWorkspaceState({
    caseRecord: {
      id: "c1",
      title: "No overrides field",
      createdAt: "2025-01-01T00:00:00.000Z",
      updatedAt: "2025-01-01T00:00:00.000Z",
    },
    sources: [],
    runs: [],
    artifacts: [],
    settings: { baseUrl: "https://api.openai.com/v1", model: "gpt-5.2", temperature: 0.2 },
    // no methodCardOverrides
  });
  assert.ok(state);
  assert.deepEqual(state!.methodCardOverrides, []);
});

test("loadWorkspaceState fills execution with sensible defaults when settings.baseUrl is OpenRouter", () => {
  const state = writeWorkspaceState({
    caseRecord: {
      id: "c1",
      title: "OR",
      createdAt: "2025-01-01T00:00:00.000Z",
      updatedAt: "2025-01-01T00:00:00.000Z",
    },
    sources: [],
    runs: [],
    artifacts: [],
    settings: {
      baseUrl: "https://openrouter.ai/api/v1",
      model: "anthropic/claude-3.5",
      temperature: 0.2,
    },
    methodCardOverrides: [],
  });
  assert.ok(state);
  assert.equal(state!.execution!.provider, "openrouter");
  assert.equal(state!.execution!.mode, "byok");
  assert.equal(state!.execution!.language, "zh");
});
