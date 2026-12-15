export interface SentenceInput {
  schemaVersion: 1;
  requestId: string;
  kanjiId: number;
  sentence: string;
}

export type SentenceCheck = "ok" | "needs_work" | "uncertain";
export interface SentenceChecks {
  kanjiUse: SentenceCheck;
  grammar: SentenceCheck;
  meaning: SentenceCheck;
}

export type SentenceFeedback = {
  schemaVersion: 1;
  requestId: string;
  feedback: string;
  rubricRevision: string;
  modelRevision: string | null;
} & ({
  status: "feedback" | "uncertain";
  checks: SentenceChecks;
  suggestedRevision: string | null;
} | {
  status: "unavailable";
  checks: null;
  suggestedRevision: null;
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const encoder = new TextEncoder();
const record = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v);
const keysMatch = (v: Record<string, unknown>, keys: string[]) =>
  Object.keys(v).length === keys.length && keys.every(k => Object.prototype.hasOwnProperty.call(v, k));
const boundedText = (v: unknown, max: number): v is string =>
  typeof v === "string" && v.trim().length > 0 && [...v].length <= max &&
  !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ud800-\udfff]/u.test(v);
const check = (v: unknown): v is SentenceCheck =>
  v === "ok" || v === "needs_work" || v === "uncertain";

// Bound encoded transport bytes before parsing, including escaped JSON input.
function readJson(raw: string): unknown {
  if (encoder.encode(raw).length > 8192) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function readSentenceInput(raw: string): SentenceInput | null {
  const v = readJson(raw);
  if (!record(v) || !keysMatch(v, ["schemaVersion", "requestId", "kanjiId", "sentence"]) ||
    v.schemaVersion !== 1 || typeof v.requestId !== "string" || !UUID.test(v.requestId) ||
    !Number.isSafeInteger(v.kanjiId) || Number(v.kanjiId) < 1 || !boundedText(v.sentence, 200)) return null;
  return { schemaVersion: 1, requestId: v.requestId, kanjiId: Number(v.kanjiId), sentence: v.sentence };
}

// The caller resolves this character from the catalogue. Presence is not a grade.
export function containsTargetKanji(input: SentenceInput, catalogueCharacter: string): boolean {
  return /^\p{Script=Han}$/u.test(catalogueCharacter) && input.sentence.includes(catalogueCharacter);
}

export interface SentenceRevisions {
  rubricRevision: string;
  modelRevision: string;
}

export function readSentenceFeedback(raw: string, requestId: string,
  expected: SentenceRevisions): SentenceFeedback | null {
  const v = readJson(raw);
  if (!record(v) || !keysMatch(v, ["schemaVersion", "requestId", "status", "checks", "feedback",
    "suggestedRevision", "rubricRevision", "modelRevision"]) || v.schemaVersion !== 1 ||
    !UUID.test(requestId) || v.requestId !== requestId || !boundedText(v.feedback, 600) ||
    !boundedText(expected.rubricRevision, 120) || !boundedText(expected.modelRevision, 120) ||
    v.rubricRevision !== expected.rubricRevision) return null;
  const base = { schemaVersion: 1 as const, requestId, feedback: v.feedback,
    rubricRevision: expected.rubricRevision };
  if (v.status === "unavailable") {
    if (v.checks !== null || v.suggestedRevision !== null ||
      (v.modelRevision !== null && v.modelRevision !== expected.modelRevision)) return null;
    return { ...base, status: "unavailable", checks: null, suggestedRevision: null,
      modelRevision: v.modelRevision as string | null };
  }
  if ((v.status !== "feedback" && v.status !== "uncertain") ||
    v.modelRevision !== expected.modelRevision || !record(v.checks) ||
    !keysMatch(v.checks, ["kanjiUse", "grammar", "meaning"]) ||
    !check(v.checks.kanjiUse) || !check(v.checks.grammar) || !check(v.checks.meaning) ||
    (v.suggestedRevision !== null && !boundedText(v.suggestedRevision, 200))) return null;
  const checks: SentenceChecks = { kanjiUse: v.checks.kanjiUse,
    grammar: v.checks.grammar, meaning: v.checks.meaning };
  if ((v.status === "uncertain") !== Object.values(checks).includes("uncertain")) return null;
  return { ...base, status: v.status, checks, suggestedRevision: v.suggestedRevision as string | null,
    modelRevision: expected.modelRevision };
}

export function readCurrentSentenceFeedback(raw: string, pending: SentenceInput,
  currentDraft: string, expected: SentenceRevisions): SentenceFeedback | null {
  if (currentDraft !== pending.sentence) return null;
  return readSentenceFeedback(raw, pending.requestId, expected);
}
