// Sentence strikes in Battle (Jay 12-17 04:31: "I want battle mode to be about making sentences on the spot within
// time limit. Not answering boring quizzes ... I need sentences evaluated live by Gemma during a battle mode too").
// Grading is one swappable step: these code checks first, then Gemma (jworks:154's grader) through this site's
// server. A grade is never made up: when Gemma cannot answer, the turn says so and counts only what code checked.

export const SENTENCE_SECONDS = 45;
export const SENTENCE_MAX = 60;

/** Japanese script only: kana, kanji, the long-vowel and repeat marks, Japanese punctuation, digits, spaces. */
const JAPANESE = /^[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー々〆〇、。，．！？!?「」『』（）・…〜～\s0-9０-９]+$/u;
const KANA = /[\p{Script=Hiragana}\p{Script=Katakana}]/u;

export type SentenceCheck = { ok: true; sentence: string } | { ok: false; reason: string };

/** The code checks: uses the kanji, is Japanese, is a sentence (more than the kanji alone), and is not too long. */
export function checkSentence(kanji: string, raw: string): SentenceCheck {
  const sentence = raw.trim().replace(/\s+/g, " ");
  if (!sentence) return { ok: false, reason: "Nothing was written." };
  if ([...sentence].length > SENTENCE_MAX) return { ok: false, reason: `Keep it under ${SENTENCE_MAX} characters.` };
  if (!JAPANESE.test(sentence)) return { ok: false, reason: "Write it in Japanese: kana and kanji only." };
  if (!sentence.includes(kanji)) return { ok: false, reason: `The sentence has to use ${kanji}.` };
  if ([...sentence.split(kanji).join("")].filter(c => /\S/u.test(c) && !/[、。！？!?]/u.test(c)).length < 2 || !KANA.test(sentence))
    return { ok: false, reason: `Make a whole sentence around ${kanji}, not just the kanji.` };
  return { ok: true, sentence };
}

export type Grade = { usesKanji: boolean; grammatical: boolean; natural: number; meaning: string; fix: string };
export type GradeAnswer = { state: "graded"; grade: Grade } | { state: "unavailable" };

const text = (v: unknown, max: number) => typeof v === "string" ? v.trim().slice(0, max) : "";

/** Reads the grader's reply ({uses_kanji, grammatical, natural 0-3, meaning_en, fix}); anything else is no grade. */
export function readGrade(raw: unknown): Grade | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.uses_kanji !== "boolean" || typeof r.grammatical !== "boolean" || typeof r.natural !== "number" ||
      !Number.isFinite(r.natural)) return null;
  return { usesKanji: r.uses_kanji, grammatical: r.grammatical, natural: Math.max(0, Math.min(3, Math.round(r.natural))),
    meaning: text(r.meaning_en, 160), fix: text(r.fix, 120) };
}

/** Damage multiplier for a sentence strike: 1.25 for a basic hit, up to 2 for a very natural sentence. */
export const sentenceMultiplier = (natural: number) => 1.25 + .25 * Math.max(0, Math.min(3, natural));

export type SentenceStrike = { right: boolean; multiplier: number; notes: string[] };

/** Turns the checks and the grade into the strike. Unchecked by Gemma: a basic hit, and it says so. */
export function sentenceStrike(kanji: string, answer: GradeAnswer): SentenceStrike {
  if (answer.state === "unavailable") return { right: true, multiplier: sentenceMultiplier(0),
    notes: [`This sentence could not be checked live. It uses ${kanji} and is in Japanese, so it counts as a basic strike.`] };
  const g = answer.grade, notes: string[] = [];
  if (g.meaning) notes.push(`Meaning: “${g.meaning}”`);
  if (!g.usesKanji) return { right: false, multiplier: 0, notes: [...notes, `${kanji} is not used as a word here.`] };
  if (!g.grammatical) return { right: false, multiplier: 0, notes: [...notes, ...(g.fix ? [`A better way: ${g.fix}`] : [])] };
  return { right: true, multiplier: sentenceMultiplier(g.natural), notes: [...notes,
    g.natural >= 3 ? "Very natural Japanese!" : g.natural === 2 ? "Natural Japanese." : "Correct.", ...(g.fix && g.natural < 2 ? [`More natural: ${g.fix}`] : [])] };
}
