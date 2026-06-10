import { strict as assert } from "node:assert";
import { test } from "node:test";

import {
  createTextSource,
  readFileAsSource,
} from "../../src/lib/source/fileSources.ts";

function makeTextFile(name: string, content: string, type = "text/plain"): File {
  return new File([content], name, { type });
}

// ---------------------------------------------------------------------------
// 1. createTextSource
// ---------------------------------------------------------------------------

test("createTextSource records charCount from trimmed content", () => {
  const source = createTextSource({
    caseId: "case-1",
    content: "  hello world  ",
  });
  assert.equal(source.content, "hello world");
  assert.equal(source.metadata.charCount, 11);
  assert.equal(source.type, "text");
});

test("createTextSource applies provided title, type, and metadata", () => {
  const source = createTextSource({
    caseId: "case-1",
    content: "ctx",
    title: "follow-up",
    type: "question",
    metadata: { fileName: "x.md", charCount: 999 },
  });
  assert.equal(source.title, "follow-up");
  assert.equal(source.type, "question");
  assert.equal(source.metadata.fileName, "x.md");
  assert.equal(source.metadata.charCount, 999);
});

test("createTextSource falls back to a timestamped Source title when none provided", () => {
  const source = createTextSource({ caseId: "case-1", content: "x" });
  assert.ok(source.title.length > 0);
  assert.match(source.title, /^Source \d{4}-\d{2}-\d{2} \d{2}:\d{2}/);
});

test("createTextSource trims whitespace-only content to empty", () => {
  const source = createTextSource({ caseId: "case-1", content: "   \n  " });
  assert.equal(source.content, "");
  assert.equal(source.metadata.charCount, 0);
});

// ---------------------------------------------------------------------------
// 2. readFileAsSource — TXT / Markdown
// ---------------------------------------------------------------------------

test("readFileAsSource reads TXT file content", async () => {
  const file = makeTextFile("notes.txt", "plain text content", "text/plain");
  const source = await readFileAsSource(file, "case-1");
  assert.equal(source.type, "txt");
  assert.equal(source.content, "plain text content");
  assert.equal(source.metadata.fileName, "notes.txt");
  assert.equal(source.metadata.fileSize, file.size);
  assert.equal(source.metadata.charCount, "plain text content".length);
});

test("readFileAsSource trims leading and trailing whitespace from TXT content", async () => {
  const file = makeTextFile("notes.txt", "  hello  \n\n", "text/plain");
  const source = await readFileAsSource(file, "case-1");
  assert.equal(source.content, "hello");
  assert.equal(source.metadata.charCount, 5);
});

test("readFileAsSource reads Markdown file content", async () => {
  const md = "# Title\n\n- one\n- two\n";
  const file = makeTextFile("doc.md", md, "text/markdown");
  const source = await readFileAsSource(file, "case-1");
  assert.equal(source.type, "markdown");
  // trim() removes the trailing newline
  assert.equal(source.content, "# Title\n\n- one\n- two");
  assert.equal(source.metadata.charCount, "# Title\n\n- one\n- two".length);
});

test("readFileAsSource derives .markdown extension as markdown type", async () => {
  const file = makeTextFile("note.markdown", "x", "text/plain");
  const source = await readFileAsSource(file, "case-1");
  assert.equal(source.type, "markdown");
});

test("readFileAsSource strips file extension from title", async () => {
  const file = makeTextFile("my-notes.txt", "x", "text/plain");
  const source = await readFileAsSource(file, "case-1");
  assert.equal(source.title, "my-notes");
});

test("readFileAsSource records extractionWarning-free metadata for plain text", async () => {
  const file = makeTextFile("plain.txt", "x", "text/plain");
  const source = await readFileAsSource(file, "case-1");
  assert.equal(source.metadata.extractionWarning, undefined);
});

// ---------------------------------------------------------------------------
// 3. readFileAsSource — Unsupported types
// ---------------------------------------------------------------------------

test("readFileAsSource rejects unsupported file types", async () => {
  const file = makeTextFile("image.png", "fake-image", "image/png");
  await assert.rejects(
    () => readFileAsSource(file, "case-1"),
    /not a supported Source type/,
  );
});

test("readFileAsSource rejects files with no extension and unknown type", async () => {
  const file = makeTextFile("binary", "x", "application/octet-stream");
  await assert.rejects(
    () => readFileAsSource(file, "case-1"),
    /not a supported Source type/,
  );
});

// ---------------------------------------------------------------------------
// 4. readFileAsSource — PDF text extraction
// ---------------------------------------------------------------------------

test("readFileAsSource extracts basic text from a simple PDF", async () => {
  // Minimal hand-crafted PDF: header + body containing visible strings
  const pdfBody =
    "%PDF-1.4\n" +
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n" +
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n" +
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /Contents 4 0 R >>\nendobj\n" +
    "4 0 obj\n<< /Length 100 >>\nstream\n" +
    "BT /F1 12 Tf 50 700 Td (Hello world from a simple PDF document for testing) Tj ET\n" +
    "endstream\nendobj\n" +
    "trailer\n<< /Size 5 /Root 1 0 R >>\n%%EOF\n";
  const file = new File([pdfBody], "sample.pdf", { type: "application/pdf" });
  const source = await readFileAsSource(file, "case-1");
  assert.equal(source.type, "pdfText");
  assert.equal(source.metadata.fileName, "sample.pdf");
  assert.equal(source.metadata.fileType, "application/pdf");
  assert.ok(source.metadata.extractionWarning, "extractionWarning should be present");
  assert.match(
    source.metadata.extractionWarning!,
    /lightweight local parser/,
  );
  assert.ok(source.content.length > 0, "extracted content should be non-empty");
});

test("readFileAsSource throws on a PDF with no readable text", async () => {
  // PDF with only a binary stream — no (text) literals
  const binaryPdf = "%PDF-1.4\n" + "\x00\x01\x02\x03".repeat(20) + "\n%%EOF\n";
  const file = new File([binaryPdf], "blank.pdf", { type: "application/pdf" });
  await assert.rejects(
    () => readFileAsSource(file, "case-1"),
    /PDF text extraction found no readable text/,
  );
});

test("readFileAsSource records a warning that documents the lightweight parser limitation", async () => {
  const pdfBody =
    "%PDF-1.4\n" +
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n" +
    "4 0 obj\n<< /Length 60 >>\nstream\n" +
    "BT /F1 12 Tf 50 700 Td (Some extractable text inside the PDF body) Tj ET\n" +
    "endstream\nendobj\ntrailer\n<< /Size 5 /Root 1 0 R >>\n%%EOF\n";
  const file = new File([pdfBody], "doc.pdf", { type: "application/pdf" });
  const source = await readFileAsSource(file, "case-1");
  assert.match(
    source.metadata.extractionWarning!,
    /may miss compressed or scanned text/,
  );
});

test("readFileAsSource handles .pdf extension with empty type", async () => {
  const pdfBody =
    "%PDF-1.4\n4 0 obj\n<< /Length 60 >>\nstream\n" +
    "BT /F1 12 Tf 50 700 Td (Some extractable text inside the PDF body) Tj ET\n" +
    "endstream\nendobj\ntrailer\n<< /Size 5 /Root 1 0 R >>\n%%EOF\n";
  // No MIME type — should still be detected as pdfText by extension
  const file = new File([pdfBody], "doc.pdf", { type: "" });
  const source = await readFileAsSource(file, "case-1");
  assert.equal(source.type, "pdfText");
  assert.equal(source.metadata.fileType, "application/pdf");
});

// ---------------------------------------------------------------------------
// 5. Source id stability + caseId propagation
// ---------------------------------------------------------------------------

test("readFileAsSource propagates the caseId to the source", async () => {
  const file = makeTextFile("a.txt", "x", "text/plain");
  const source = await readFileAsSource(file, "case-42");
  assert.equal(source.caseId, "case-42");
});

test("readFileAsSource produces a unique id per file", async () => {
  const fileA = makeTextFile("a.txt", "x", "text/plain");
  const fileB = makeTextFile("b.txt", "y", "text/plain");
  const a = await readFileAsSource(fileA, "case-1");
  const b = await readFileAsSource(fileB, "case-1");
  assert.notEqual(a.id, b.id);
});

// ---------------------------------------------------------------------------
// 6. PDF text extraction — documented limitations
// ---------------------------------------------------------------------------
// The lightweight parser is regex-based over PDF literal strings `(...)`.
// It does NOT decompress FlateDecode / LZW streams, does NOT decode hex
// strings `<...>`, and produces no text for image-only (scanned) PDFs.
// The tests below pin each of these documented limitations so we don't
// silently regress.

function makePdfWithBody(body: string) {
  return (
    "%PDF-1.4\n" +
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n" +
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n" +
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /Contents 4 0 R >>\nendobj\n" +
    "4 0 obj\n<< /Length 100 >>\nstream\n" +
    body +
    "\nendstream\nendobj\n" +
    "trailer\n<< /Size 5 /Root 1 0 R >>\n%%EOF\n"
  );
}

test("PDF parser throws on image-only (scanned) PDF with no text literals", async () => {
  // Simulates a scanned PDF: only a binary image stream, no (text) literals.
  // The lightweight parser cannot read pixel data, so it must reject the file.
  const scannedPdf = makePdfWithBody("\x00\x89\x50\x4E\x47".repeat(40));
  const file = new File([scannedPdf], "scanned.pdf", { type: "application/pdf" });
  await assert.rejects(
    () => readFileAsSource(file, "case-1"),
    /no readable text/,
  );
});

test("PDF parser throws on FlateDecode-compressed text (documented limitation)", async () => {
  // Stream declares FlateDecode but the body is still raw deflate-style
  // bytes without text literals. The parser does NOT inflate — must reject.
  const compressedBody = "/FlateDecode\n\x78\x9c\x63\x00\x00\x00\x01\x00\x01".repeat(20);
  const compressedPdf = makePdfWithBody(compressedBody);
  const file = new File([compressedPdf], "compressed.pdf", { type: "application/pdf" });
  await assert.rejects(
    () => readFileAsSource(file, "case-1"),
    /no readable text/,
  );
});

test("PDF parser throws on hex-encoded text strings (documented limitation)", async () => {
  // PDF hex strings use <48656C6C6F> form rather than literal (Hello) form.
  // The parser only matches literal `(...)`; hex strings are skipped.
  const hexPdf = makePdfWithBody("BT <48656C6C6F20776F726C64> Tj ET");
  const file = new File([hexPdf], "hex-encoded.pdf", { type: "application/pdf" });
  await assert.rejects(
    () => readFileAsSource(file, "case-1"),
    /no readable text/,
  );
});

test("PDF parser extracts only ASCII / CJK literal strings, ignoring binary noise", async () => {
  // Mix text literals with binary padding; parser dedupes and joins text.
  const mixedPdf = makePdfWithBody(
    "\x00\x00\x00" + "BT (Customer interview transcript about the new system) Tj ET" + "\x00\x00",
  );
  const file = new File([mixedPdf], "mixed.pdf", { type: "application/pdf" });
  const source = await readFileAsSource(file, "case-1");
  assert.equal(source.type, "pdfText");
  assert.ok(source.content.includes("Customer interview transcript about the new system"));
  // Binary padding should NOT appear in extracted content
  assert.ok(!source.content.includes("\x00"));
});

test("PDF parser extractionWarning is present and contains the documented limitations", async () => {
  const pdfBody = makePdfWithBody("BT (Some extractable text inside the PDF body) Tj ET");
  const file = new File([pdfBody], "doc.pdf", { type: "application/pdf" });
  const source = await readFileAsSource(file, "case-1");
  // Warning must be present (we surface it in NodeInspector + Source list)
  assert.ok(source.metadata.extractionWarning, "extractionWarning must be present");
  // Must explicitly mention the lightweight parser + the known limitations.
  const warning = source.metadata.extractionWarning!;
  assert.match(warning, /lightweight local parser/);
  assert.match(warning, /may miss compressed or scanned text/);
});

test("PDF parser rejects a corrupt PDF that does not even start with %PDF", async () => {
  const notAPdf = "Not a PDF, just some random text\n".repeat(5);
  const file = new File([notAPdf], "fake.pdf", { type: "application/pdf" });
  await assert.rejects(
    () => readFileAsSource(file, "case-1"),
    /no readable text/,
  );
});

test("PDF parser rejects an empty PDF file", async () => {
  const empty = "";
  const file = new File([empty], "empty.pdf", { type: "application/pdf" });
  await assert.rejects(
    () => readFileAsSource(file, "case-1"),
    /no readable text/,
  );
});

test("PDF parser rejects a PDF whose text lines are all < 2 chars", async () => {
  // Many short 1-char literals — all filtered out by the 2-char minimum.
  const shortPdf = makePdfWithBody("(a)(b)(c)(d)(e)".repeat(30));
  const file = new File([shortPdf], "short.pdf", { type: "application/pdf" });
  await assert.rejects(
    () => readFileAsSource(file, "case-1"),
    /no readable text/,
  );
});

test("PDF parser decodes common PDF literal escapes (\\\\, \\\\, \\n, \\t)", async () => {
  // In a PDF literal string: \\( = paren, \\\\ = backslash, \n = newline.
  // The parser unwraps these via decodePdfLiteral, then collapses all
  // whitespace runs to a single space. So we can verify the decoded
  // paren / backslash substrings appear, but the newline is collapsed.
  const escapedPdf = makePdfWithBody(
    "BT (escaped \\\\ backslash and \\( paren) Tj ET",
  );
  const file = new File([escapedPdf], "escaped.pdf", { type: "application/pdf" });
  const source = await readFileAsSource(file, "case-1");
  assert.ok(source.content.includes("backslash"));
  assert.ok(source.content.includes("paren"));
  // The literal \( should decode to a real paren inside the content
  assert.ok(source.content.includes("("));
});

test("PDF parser collapses whitespace and dedupes identical lines", async () => {
  const body =
    "BT (Repeated line here) Tj ET\n" +
    "BT (Repeated line here) Tj ET\n" +
    "BT (Another unique line) Tj ET\n";
  const pdf = makePdfWithBody(body);
  const file = new File([pdf], "dedupe.pdf", { type: "application/pdf" });
  const source = await readFileAsSource(file, "case-1");
  // Each line appears once
  const occurrences = source.content.split("Repeated line here").length - 1;
  assert.equal(occurrences, 1, "identical lines should be deduped");
  assert.ok(source.content.includes("Another unique line"));
});

// ---------------------------------------------------------------------------
// 7. PDF diagnostic attribution — finer-grained failure reason
// ---------------------------------------------------------------------------

test("PDF parser error attributes scanned (binary only) PDF to its diagnostic class", async () => {
  // Pure binary noise in a valid %PDF- container — diagnosed as scanned.
  const scannedPdf = makePdfWithBody("\x00\x89\x50\x4E\x47".repeat(40));
  const file = new File([scannedPdf], "scanned.pdf", { type: "application/pdf" });
  await assert.rejects(
    () => readFileAsSource(file, "case-1"),
    /scanned or image-only/,
  );
});

test("PDF parser error attributes FlateDecode-compressed PDF to its diagnostic class", async () => {
  const compressedBody = "/FlateDecode\n\x78\x9c\x63\x00\x00\x00\x01\x00\x01".repeat(20);
  const compressedPdf = makePdfWithBody(compressedBody);
  const file = new File([compressedPdf], "compressed.pdf", { type: "application/pdf" });
  await assert.rejects(
    () => readFileAsSource(file, "case-1"),
    /compressed/,
  );
});

test("PDF parser error attributes hex-encoded-only PDF to its diagnostic class", async () => {
  const hexPdf = makePdfWithBody("BT <48656C6C6F20776F726C64> Tj ET");
  const file = new File([hexPdf], "hex-encoded.pdf", { type: "application/pdf" });
  await assert.rejects(
    () => readFileAsSource(file, "case-1"),
    /hex-encoded/,
  );
});

test("PDF parser error attributes file lacking %PDF- header to its diagnostic class", async () => {
  const notAPdf = "Not a PDF, just some random text\n".repeat(5);
  const file = new File([notAPdf], "fake.pdf", { type: "application/pdf" });
  await assert.rejects(
    () => readFileAsSource(file, "case-1"),
    /not a PDF/,
  );
});
