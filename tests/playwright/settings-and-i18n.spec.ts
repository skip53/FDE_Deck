/**
 * Playwright e2e fixtures for Settings Center 4 tabs, BYOK/CLI mode, UI i18n,
 * and the previously-unverified UI behaviors (view tab layout, Method Card
 * Pointer Events drag).
 *
 * Run with:
 *   1) `npx playwright install` (download browsers)
 *   2) `npm run tauri dev` in one terminal (provides the Tauri shell + IPC)
 *   3) `npm run dev` in another terminal (Vite dev server on a free port)
 *   4) `npx playwright test tests/playwright/settings-and-i18n.spec.ts`
 *
 * If Playwright is not yet installed in the project, run:
 *   pnpm add -D @playwright/test
 *
 * Each test uses `data-*` attributes we already wired into the components:
 *   - SettingsPanel tabs:   `data-settings-tab="model|cards|language|about"`
 *   - Execution mode:       `data-exec-mode="byok|localCli"`
 *   - Language switcher:    `data-language="zh|en|ja"`
 *   - Artifact view tabs:   `data-view="graph|memo|prop|json"`
 *   - Method Card:          the cart button has class .select-none and inline style z-index
 *
 * These tests are intended to be runnable after the user installs Playwright.
 * They are kept dependency-free so the project still builds & lints without
 * Playwright installed.
 */
import { test, expect, type Page } from "@playwright/test";

async function openSettings(page: Page) {
  // Gear button is the only square (w-9 h-9) button in the artifact header
  await page.locator('button[title="Settings"], button[title="設定"]').first().click();
}

async function pickExecutionMode(page: Page, mode: "byok" | "localCli") {
  await openSettings(page);
  await page.locator(`[data-exec-mode="${mode}"]`).click();
}

test.describe("Settings Center — 4 tabs", () => {
  test("model tab shows execution mode + provider", async ({ page }) => {
    await page.goto("/");
    await openSettings(page);
    await page.locator('[data-settings-tab="model"]').click();
    await expect(page.getByText("Execution Mode", { exact: false })).toBeVisible();
    await expect(page.locator('[data-exec-mode="byok"]')).toBeVisible();
    await expect(page.locator('[data-exec-mode="localCli"]')).toBeVisible();
  });

  test("cards tab lists all 5 unlocked method cards", async ({ page }) => {
    await page.goto("/");
    await openSettings(page);
    await page.locator('[data-settings-tab="cards"]').click();
    await expect(page.getByText("Method Cards", { exact: false })).toBeVisible();
    // 5 cards should all be available
    await expect(page.getByText("Ontology", { exact: false })).toBeVisible();
    await expect(page.getByText("Tractatus", { exact: false })).toBeVisible();
    await expect(page.getByText("FDE", { exact: false })).toBeVisible();
    await expect(page.getByText("Product Analysis", { exact: false })).toBeVisible();
    await expect(page.getByText("AI Coding Spec", { exact: false })).toBeVisible();
    // No more "Coming Soon" badges since all 5 are available in v0.1
    await expect(page.getByText("Coming Soon", { exact: false })).toHaveCount(0);
    await expect(page.getByText("Runnable", { exact: false })).toHaveCount(5);
  });

  test("language tab shows zh/en/ja options", async ({ page }) => {
    await page.goto("/");
    await openSettings(page);
    await page.locator('[data-settings-tab="language"]').click();
    await expect(page.locator('[data-language="zh"]')).toBeVisible();
    await expect(page.locator('[data-language="en"]')).toBeVisible();
    await expect(page.locator('[data-language="ja"]')).toBeVisible();
  });

  test("about tab shows app name + version + config", async ({ page }) => {
    await page.goto("/");
    await openSettings(page);
    await page.locator('[data-settings-tab="about"]').click();
    await expect(page.getByText("App Name", { exact: false })).toBeVisible();
    await expect(page.getByText("App Version", { exact: false })).toBeVisible();
    await expect(page.getByText("Current Configuration", { exact: false })).toBeVisible();
  });
});

test.describe("BYOK / Local CLI mode", () => {
  test("selecting Local CLI disables model fields and shows Coming Soon banner", async ({ page }) => {
    await page.goto("/");
    await pickExecutionMode(page, "localCli");
    await expect(page.getByText("Local CLI", { exact: false })).toBeVisible();
    await expect(
      page.getByText("Local CLI mode is disabled", { exact: false }),
    ).toBeVisible();

    // Switch back to BYOK for subsequent tests
    await pickExecutionMode(page, "byok");
  });
});

test.describe("UI i18n", () => {
  test("switching to English updates header labels", async ({ page }) => {
    await page.goto("/");
    await openSettings(page);
    await page.locator('[data-settings-tab="language"]').click();
    await page.locator('[data-language="en"]').click();
    // Close settings to see the main UI
    await page.locator('button:has-text("Close")').first().click();
    // The method rack title should now be English
    await expect(page.getByText("Method Cartridge Rack", { exact: false })).toBeVisible();
    await expect(page.getByText("Artifact Workspace", { exact: false })).toBeVisible();
  });

  test("switching to Japanese updates header labels", async ({ page }) => {
    await page.goto("/");
    await openSettings(page);
    await page.locator('[data-settings-tab="language"]').click();
    await page.locator('[data-language="ja"]').click();
    await page.locator('button:has-text("閉じる")').first().click();
    await expect(page.getByText("メソッド カートリッジ ラック", { exact: false })).toBeVisible();
  });
});

test.describe("View switcher tab layout", () => {
  test("GRAPH / MEMO / PROP / JSON labels fit inside their cards", async ({ page }) => {
    await page.goto("/");
    // Wait for the artifact header buttons
    const viewButtons = page.locator('[data-view]');
    await expect(viewButtons).toHaveCount(4);
    for (const view of viewButtons.all()) {
      const box = await view.boundingBox();
      expect(box).not.toBeNull();
      // Tab width should accommodate the longest label (GRAPH/MEMO/PROP/JSON all 4-5 chars)
      // and have padding. We check overflow by comparing scrollWidth vs clientWidth.
      const overflows = await view.evaluate(
        (el) => el.scrollWidth > el.clientWidth + 1,
      );
      expect(overflows).toBeFalsy();
    }
  });
});

test.describe("Method Card Pointer Events drag", () => {
  test("dragging a card down by one slot updates the visible order", async ({ page }) => {
    await page.goto("/");

    // Capture the initial card labels
    const initialLabels = await page
      .locator('aside button.select-none .text-base')
      .allTextContents();
    expect(initialLabels.length).toBeGreaterThanOrEqual(2);

    const firstCard = page.locator('aside button.select-none').first();
    const secondCard = page.locator('aside button.select-none').nth(1);
    const firstBox = await firstCard.boundingBox();
    const secondBox = await secondCard.boundingBox();
    expect(firstBox).not.toBeNull();
    expect(secondBox).not.toBeNull();
    if (!firstBox || !secondBox) return;

    // Drag the first card onto the second card's slot
    await page.mouse.move(firstBox.x + firstBox.width / 2, firstBox.y + firstBox.height / 2);
    await page.mouse.down();
    // Move in two steps so the 3px threshold is crossed
    await page.mouse.move(firstBox.x + firstBox.width / 2, firstBox.y + firstBox.height + 8, {
      steps: 4,
    });
    await page.mouse.move(secondBox.x + secondBox.width / 2, secondBox.y + secondBox.height + 4, {
      steps: 4,
    });
    await page.mouse.up();

    const afterLabels = await page
      .locator('aside button.select-none .text-base')
      .allTextContents();
    // The label that was first should now be later
    expect(afterLabels[1]).toBe(initialLabels[0]);
  });

  test("clicking a card (no drag) selects it", async ({ page }) => {
    await page.goto("/");
    const secondCard = page.locator('aside button.select-none').nth(1);
    const initialPressed = await secondCard.getAttribute("aria-pressed");
    await secondCard.click();
    const afterPressed = await secondCard.getAttribute("aria-pressed");
    expect(initialPressed).not.toBe(afterPressed);
    expect(afterPressed).toBe("true");
  });
});

test.describe("Selected Source preview removal", () => {
  test("left panel does not show the old `Selected Source` preview box", async ({ page }) => {
    await page.goto("/");
    // Add a source first
    await page.locator("textarea").fill("hello world context");
    await page.getByRole("button", { name: "添加资料" }).first().click();
    // Old preview box had bg-[#20251f] with max-h-[160px]
    const oldPreview = page.locator('div.max-h-\\[160px\\]');
    await expect(oldPreview).toHaveCount(0);
  });
});

test.describe("Prompt Detail — Edit button unlocked for all 5 cards", () => {
  test("non-Ontology card's edit button is not disabled", async ({ page }) => {
    await page.goto("/");
    // FDE is the second method card in the static order (index 2)
    const fdeCard = page.locator("aside button.select-none").nth(2);
    // Double-click to open Prompt Detail
    await fdeCard.dblclick();
    // The edit button's localized label is one of: 编辑修改 / Edit / 編集
    const editButton = page
      .locator('button:has-text("编辑修改"), button:has-text("Edit"), button:has-text("編集")')
      .first();
    await expect(editButton).toBeVisible();
    await expect(editButton).toBeEnabled();
  });
});
