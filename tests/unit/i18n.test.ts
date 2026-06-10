import { strict as assert } from "node:assert";
import { test } from "node:test";

import {
  createTranslator,
  DEFAULT_LANGUAGE,
  normalizeLanguage,
  SUPPORTED_LANGUAGES,
} from "../../src/lib/i18n/index.ts";

test("normalizeLanguage returns DEFAULT_LANGUAGE for invalid input", () => {
  assert.equal(normalizeLanguage(null), DEFAULT_LANGUAGE);
  assert.equal(normalizeLanguage(undefined), DEFAULT_LANGUAGE);
  assert.equal(normalizeLanguage(""), DEFAULT_LANGUAGE);
  assert.equal(normalizeLanguage("fr"), DEFAULT_LANGUAGE);
  assert.equal(normalizeLanguage("EN"), DEFAULT_LANGUAGE);
});

test("normalizeLanguage accepts supported values", () => {
  for (const lang of SUPPORTED_LANGUAGES) {
    assert.equal(normalizeLanguage(lang), lang);
  }
});

test("createTranslator returns key when key is missing in current + default table", () => {
  const translator = createTranslator("zh");
  const fallback = translator("totally.missing.key");
  assert.equal(fallback, "totally.missing.key");
});

test("createTranslator returns translated value for known key", () => {
  const zh = createTranslator("zh");
  const en = createTranslator("en");
  const ja = createTranslator("ja");

  assert.equal(zh("context.case"), "Case");
  assert.equal(en("context.case"), "Case");
  assert.equal(ja("context.case"), "Case");
  assert.equal(zh("context.addText"), "添加资料");
  assert.equal(en("context.addText"), "Add Data");
  assert.equal(ja("context.addText"), "資料を追加");
});

test("createTranslator interpolates {placeholders}", () => {
  const zh = createTranslator("zh");
  const en = createTranslator("en");

  assert.equal(zh("context.chars", { count: 12 }), "12 字符");
  assert.equal(en("context.chars", { count: 12 }), "12 chars");
  assert.equal(
    en("app.notice.fileSourcesAdded", { count: 3 }),
    "3 file source(s) added.",
  );
  assert.equal(
    zh("rack.processing.callingMethodCard", { cardName: "FDE Card" }),
    "正在调用方法卡：FDE Card",
  );
});

test("createTranslator exposes language + t() alias", () => {
  const translator = createTranslator("ja");
  assert.equal(translator.language, "ja");
  assert.equal(typeof translator.t, "function");
  assert.equal(translator.t("settings.close"), "閉じる");
});
