import type { Artifact, Run, UniversalKnowledgeObject } from "../../types";

function safeFilePart(value: string) {
  return value
    .trim()
    .replace(/[^a-z0-9\u4e00-\u9fa5_-]+/gi, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function timestampPart(value: string) {
  return value.replace(/[:.]/g, "-");
}

export function buildMemoMarkdown(
  knowledgeObject: UniversalKnowledgeObject,
  caseTitle: string,
  run?: Run,
) {
  const lines: string[] = [
    `# ${knowledgeObject.memo.title || caseTitle}`,
    "",
    "## Run Trace",
    "",
    `- Case: ${caseTitle}`,
    `- Generated: ${knowledgeObject.metadata.createdAt}`,
    `- Run: ${run?.id || knowledgeObject.metadata.runId}`,
    `- Card: ${run ? `${run.cardId}@${run.cardVersion}` : `${knowledgeObject.metadata.cardId}@${knowledgeObject.metadata.cardVersion}`}`,
    `- Model: ${knowledgeObject.metadata.model}`,
    `- Sources: ${
      knowledgeObject.metadata.sourceIds.length > 0
        ? knowledgeObject.metadata.sourceIds.join(", ")
        : "none"
    }`,
  ];

  if (run) {
    if (run.startedAt) lines.push(`- Started: ${run.startedAt}`);
    if (run.finishedAt) lines.push(`- Finished: ${run.finishedAt}`);
    if (typeof run.durationMs === "number") lines.push(`- Duration: ${Math.round(run.durationMs / 1000)}s`);
    lines.push("");
  } else {
    lines.push("");
  }

  if (knowledgeObject.summary) {
    lines.push("## Summary", "", knowledgeObject.summary, "");
  }

  if (knowledgeObject.coreQuestion) {
    lines.push("## Core Question", "", knowledgeObject.coreQuestion, "");
  }

  for (const section of knowledgeObject.memo.sections) {
    lines.push(`## ${section.title}`, "");
    if (section.body) lines.push(section.body, "");
    for (const bullet of section.bullets ?? []) {
      lines.push(`- ${bullet}`);
    }
    if (section.bullets?.length) lines.push("");
  }

  if (knowledgeObject.claims.length > 0) {
    lines.push("## Claims", "");
    for (const claim of knowledgeObject.claims) {
      lines.push(`- [${claim.type}] ${claim.text}`);
    }
    lines.push("");
  }

  if (knowledgeObject.openQuestions.length > 0) {
    lines.push("## Open Questions", "");
    for (const question of knowledgeObject.openQuestions) {
      lines.push(`- ${question}`);
    }
    lines.push("");
  }

  return lines.join("\n").trimEnd() + "\n";
}

export function makeExportFileName(
  caseTitle: string,
  run: Run | undefined,
  extension: "md" | "json",
) {
  const title = safeFilePart(caseTitle) || "case";
  const time = run ? timestampPart(run.startedAt) : timestampPart(new Date().toISOString());
  return `${title}-${time}.${extension}`;
}

export function artifactToJson(artifact: Artifact) {
  return JSON.stringify(artifact, null, 2);
}

export function knowledgeObjectToJson(knowledgeObject: UniversalKnowledgeObject) {
  return JSON.stringify(knowledgeObject, null, 2);
}

export function downloadTextFile(fileName: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
