import { createId, nowIso } from "../id";
import type { Source, SourceMetadata, SourceType } from "../../types";

interface CreateTextSourceArgs {
  caseId: string;
  content: string;
  title?: string;
  type?: SourceType;
  metadata?: Partial<SourceMetadata>;
}

function inferSourceType(file: File): SourceType | null {
  const name = file.name.toLowerCase();
  if (name.endsWith(".md") || name.endsWith(".markdown")) return "markdown";
  if (name.endsWith(".txt")) return "txt";
  if (name.endsWith(".pdf") || file.type === "application/pdf") return "pdfText";
  return null;
}

function decodePdfLiteral(input: string) {
  return input
    .slice(1, -1)
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\n")
    .replace(/\\t/g, "\t")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\\\/g, "\\");
}

async function extractBasicPdfText(file: File) {
  const bytes = await file.arrayBuffer();
  const text = new TextDecoder("latin1").decode(bytes);
  const matches = text.match(/\((?:\\.|[^\\()]){2,}\)/g) ?? [];
  const lines = matches
    .map(decodePdfLiteral)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length > 1 && /[A-Za-z0-9\u4e00-\u9fa5]/.test(line));
  const deduped = Array.from(new Set(lines));
  const content = deduped.join("\n");

  if (content.length < 20) {
    throw new Error(
      "PDF text extraction found no readable text. Try selecting a TXT or Markdown source for this run.",
    );
  }

  return {
    content,
    warning:
      "PDF text extraction uses a lightweight local parser and may miss compressed or scanned text.",
  };
}

export function createTextSource({
  caseId,
  content,
  title,
  type = "text",
  metadata,
}: CreateTextSourceArgs): Source {
  const createdAt = nowIso();
  const trimmedContent = content.trim();

  return {
    id: createId("source"),
    caseId,
    title: title?.trim() || `Source ${createdAt.slice(0, 16).replace("T", " ")}`,
    type,
    content: trimmedContent,
    createdAt,
    updatedAt: createdAt,
    metadata: {
      charCount: trimmedContent.length,
      ...metadata,
    },
  };
}

export async function readFileAsSource(file: File, caseId: string) {
  const type = inferSourceType(file);
  if (!type) {
    throw new Error(`${file.name} is not a supported Source type.`);
  }

  if (type === "pdfText") {
    const result = await extractBasicPdfText(file);
    return createTextSource({
      caseId,
      content: result.content,
      title: file.name.replace(/\.[^.]+$/, ""),
      type,
      metadata: {
        fileName: file.name,
        fileType: file.type || "application/pdf",
        fileSize: file.size,
        extractionWarning: result.warning,
      },
    });
  }

  const content = await file.text();
  return createTextSource({
    caseId,
    content,
    title: file.name.replace(/\.[^.]+$/, ""),
    type,
    metadata: {
      fileName: file.name,
      fileType: file.type || type,
      fileSize: file.size,
    },
  });
}
