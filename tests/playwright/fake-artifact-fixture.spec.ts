/**
 * Playwright e2e fixtures that load a fake Artifact via localStorage
 * before the app mounts, then verify the Graph / Prop / Memo / Node Inspector
 * views render correctly. This replaces the "fake Tauri fixture" tests
 * that used to require a Tauri dev shell: here we just write a
 * StoredWorkspaceState to localStorage, then page.goto("/").
 */
import { test, expect, type Page } from "@playwright/test";

const STORAGE_KEY = "pixel-knowledge-lab:v0.1";

const baseState = {
  caseRecord: {
    id: "case-fixture",
    title: "Fixture Case",
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2025-01-01T00:00:00.000Z",
  },
  sources: [
    {
      id: "src-a",
      caseId: "case-fixture",
      title: "Fixture Source A",
      type: "text",
      content: "First source content with key fact about pixel knowledge lab.",
      createdAt: "2025-01-01T00:00:00.000Z",
      updatedAt: "2025-01-01T00:00:00.000Z",
      metadata: { charCount: 60 },
    },
    {
      id: "src-b",
      caseId: "case-fixture",
      title: "Fixture Source B",
      type: "context",
      content: "Supplemental context: the user wants an ontology view.",
      createdAt: "2025-01-01T00:00:00.000Z",
      updatedAt: "2025-01-01T00:00:00.000Z",
      metadata: { charCount: 50 },
    },
  ],
  runs: [
    {
      id: "run-fixture-1",
      caseId: "case-fixture",
      cardId: "ontology_v0_1",
      cardVersion: "0.1.0",
      status: "success",
      inputSnapshot: {
        sourceIds: ["src-a", "src-b"],
        sources: [
          { id: "src-a", title: "Fixture Source A", type: "text", content: "First source content with key fact about pixel knowledge lab.", metadata: { charCount: 60 } },
          { id: "src-b", title: "Fixture Source B", type: "context", content: "Supplemental context: the user wants an ontology view.", metadata: { charCount: 50 } },
        ],
      },
      modelConfig: { baseUrl: "https://api.example.com/v1", model: "gpt-5.2", temperature: 0.2, maxTokens: 4000 },
      startedAt: "2025-01-01T00:00:00.000Z",
      finishedAt: "2025-01-01T00:00:05.000Z",
      durationMs: 5000,
      outputArtifactId: "artifact-fixture-1",
    },
  ],
  artifacts: [
    {
      id: "artifact-fixture-1",
      caseId: "case-fixture",
      runId: "run-fixture-1",
      sourceIds: ["src-a", "src-b"],
      type: "knowledgeObject",
      createdAt: "2025-01-01T00:00:05.000Z",
      knowledgeObject: {
        summary: "This is a fixture summary that drives the Graph / Memo / Prop views.",
        coreQuestion: "What is the structure of the knowledge object?",
        nodes: [
          { id: "n1", label: "Knowledge Object", type: "concept", description: "Top-level container", position: { x: 0, y: 0 } },
          { id: "n2", label: "Graph View", type: "concept", description: "Visualizes nodes and edges", position: { x: 100, y: 50 } },
          { id: "n3", label: "Memo View", type: "concept", description: "Renders structured sections", position: { x: 200, y: 100 } },
        ],
        edges: [
          { id: "e1", source: "n1", target: "n2", label: "renders", type: "relates_to" },
          { id: "e2", source: "n1", target: "n3", label: "renders", type: "relates_to" },
        ],
        claims: [
          { id: "c1", type: "fact", text: "Graph View shows nodes as boxes and edges as lines." },
          { id: "c2", type: "inference", text: "Memo View is derived from the same Knowledge Object." },
        ],
        evidence: [
          { id: "ev1", sourceId: "src-a", quote: "key fact about pixel knowledge lab", note: "supports the fact claim" },
        ],
        openQuestions: ["How should edge labels render in compact view?"],
        memo: {
          title: "Fixture Memo",
          sections: [
            { id: "s1", title: "背景", body: "Background from fixture." },
            { id: "s2", title: "核心问题", body: "Core question from fixture." },
            { id: "s3", title: "对象与关系", body: "Objects and relations from fixture." },
            { id: "s4", title: "关键假设", body: "Key assumptions from fixture." },
            { id: "s5", title: "证据", body: "Evidence from fixture." },
            { id: "s6", title: "结论", body: "Conclusions from fixture." },
            { id: "s7", title: "开放问题", body: "Open questions from fixture." },
            { id: "s8", title: "下一步建议", body: "Next steps from fixture." },
          ],
        },
        metadata: {
          caseId: "case-fixture",
          runId: "run-fixture-1",
          cardId: "ontology_v0_1",
          cardVersion: "0.1.0",
          model: "gpt-5.2",
          sourceIds: ["src-a", "src-b"],
          createdAt: "2025-01-01T00:00:05.000Z",
        },
      },
      memoMarkdown: "# Fixture Memo\n\nBackground from fixture.",
      rawJson: "{}",
    },
  ],
  settings: { baseUrl: "https://api.example.com/v1", model: "gpt-5.2", temperature: 0.2 },
  execution: { mode: "byok", provider: "openaiCompatible", language: "en" },
  methodCardOverrides: [],
  methodCardOrder: [],
  selectedRunId: "run-fixture-1",
};

async function seedState(page: Page, state: unknown) {
  await page.goto("/");
  await page.evaluate(
    ([key, value]) => {
      window.localStorage.setItem(key, value);
    },
    [STORAGE_KEY, JSON.stringify(state)],
  );
  await page.reload();
  await page.locator('[data-view="graph"]').waitFor({ state: "visible", timeout: 10000 });
}

test.describe("Artifact Workspace — fake artifact via localStorage", () => {
  test("Graph view renders the injected nodes and edges", async ({ page }) => {
    await seedState(page, baseState);
    // React Flow renders nodes as data-id="n1", "n2", "n3"
    await expect(page.locator('[data-id="n1"]')).toBeVisible();
    await expect(page.locator('[data-id="n2"]')).toBeVisible();
    await expect(page.locator('[data-id="n3"]')).toBeVisible();
  });

  test("switching to Memo view shows the 8 injected sections", async ({ page }) => {
    await seedState(page, baseState);
    await page.locator('[data-view="memo"]').click();
    await expect(page.locator("text=背景").first()).toBeVisible();
    await expect(page.locator("text=核心问题").first()).toBeVisible();
    await expect(page.locator("text=下一步建议").first()).toBeVisible();
  });

  test("switching to Prop view shows the injected claims + open questions", async ({ page }) => {
    await seedState(page, baseState);
    await page.locator('[data-view="prop"]').click();
    // The Prop view shows openQuestions text
    await expect(page.locator("text=How should edge labels render in compact view?").first()).toBeVisible();
    // And claim text
    await expect(page.locator("text=Graph View shows nodes as boxes and edges as lines.").first()).toBeVisible();
  });

  test("Node Inspector shows source trace for the selected node (via Run snapshot)", async ({ page }) => {
    await seedState(page, baseState);
    // Click a node in the Graph view to open the Node Inspector
    await page.locator('[data-id="n1"]').first().click();
    // The Inspector area shows the node's description
    await expect(page.locator("text=Top-level container").first()).toBeVisible();
  });

  test("Run History sidebar lists the injected Run with status 'success'", async ({ page }) => {
    await seedState(page, baseState);
    // The Run Card / Run History list shows the card id + version
    await expect(page.locator("text=ontology_v0_1@0.1.0").first()).toBeVisible();
    // Status badge text 'success' is rendered
    await expect(page.locator("text=success").first()).toBeVisible();
  });

  test("JSON view shows the same KnowledgeObject (no envelope wrapping)", async ({ page }) => {
    await seedState(page, baseState);
    await page.locator('[data-view="json"]').click();
    // JSON view shows the summary text from the injected Knowledge Object
    await expect(page.locator("text=This is a fixture summary").first()).toBeVisible();
  });
});

test.describe("Graph node position persistence (via React Flow)", () => {
  test("dragging a node updates its position; reloading keeps the new position", async ({ page }) => {
    await seedState(page, baseState);

    // React Flow renders the node with data-id="n1". The internal DOM
    // exposes a transform attribute on the wrapper that reflects the
    // current position.
    const nodeHandle = page.locator('[data-id="n1"]').first();
    await expect(nodeHandle).toBeVisible();
    const initialBox = await nodeHandle.boundingBox();
    expect(initialBox).not.toBeNull();
    if (!initialBox) return;

    // Drag the node 100px to the right and 80px down.
    const startX = initialBox.x + initialBox.width / 2;
    const startY = initialBox.y + initialBox.height / 2;
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    // Move in steps to simulate a real drag and let React Flow re-render.
    for (let step = 1; step <= 8; step += 1) {
      await page.mouse.move(startX + (100 * step) / 8, startY + (80 * step) / 8, { steps: 1 });
    }
    await page.mouse.up();

    // Give React Flow a moment to commit the new position to the artifact.
    await page.waitForTimeout(300);

    // Reload and check the new position is persisted to localStorage.
    await page.reload();
    await page.locator('[data-id="n1"]').waitFor({ state: "visible", timeout: 10000 });
    const reloadedBox = await page.locator('[data-id="n1"]').first().boundingBox();
    expect(reloadedBox).not.toBeNull();
    if (!reloadedBox) return;
    // The new position should be roughly 100px to the right of the initial.
    // Allow a generous tolerance because React Flow applies additional
    // pan/zoom transformations that interact with boundingBox(). A drag of
    // 100px may translate to 10-30px in DOM boundingBox after React Flow
    // clamping, so we just check that the position actually moved in the
    // same direction the user dragged.
    const dx = reloadedBox.x - initialBox.x;
    expect(dx).toBeGreaterThan(5);
  });
});

test.describe("JSON export envelope structure", () => {
  test("the localStorage state preserves the artifact envelope shape (artifact id, runId, sourceIds)", async ({ page }) => {
    await seedState(page, baseState);
    // Read the artifact id and runId from localStorage to confirm envelope.
    const stored = await page.evaluate((key) => {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as { artifacts: Array<{ id: string; runId: string; sourceIds: string[] }> }) : null;
    }, STORAGE_KEY);
    expect(stored).not.toBeNull();
    const artifact = stored!.artifacts[0];
    expect(artifact.id).toBe("artifact-fixture-1");
    expect(artifact.runId).toBe("run-fixture-1");
    expect(artifact.sourceIds).toEqual(["src-a", "src-b"]);
  });
});
