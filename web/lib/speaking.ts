import type { Vocabulary } from "./types";

export type ExampleWord = Pick<Vocabulary, "kanjiForm" | "reading" | "meanings">;

// Verified Aozora tab. Books' owner will supply shelf/story links when live.
export const BOOKS_URL = "https://books.jayismocking.com/?library=aozora";

export function exampleFor(literal: string, words: Vocabulary[]): ExampleWord | undefined {
  const word = words.filter(w => w.kanjiForm.includes(literal) && w.reading && w.meanings.length)
    .sort((a, b) => b.jlpt - a.jlpt ||
      Number(a.kanjiForm.length === 1) - Number(b.kanjiForm.length === 1) ||
      (a.frequency ?? 999999) - (b.frequency ?? 999999) ||
      a.kanjiForm.length - b.kanjiForm.length || a.id - b.id)[0];
  return word ? { kanjiForm: word.kanjiForm, reading: word.reading, meanings: word.meanings.slice(0, 1) } : undefined;
}

export function normalizeSpeech(text: string): string {
  return text.normalize("NFKC")
    .replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\p{P}\p{Z}\p{S}\s]/gu, "");
}

export function matchesSpokenWord(transcript: string, word: ExampleWord): boolean {
  const spoken = normalizeSpeech(transcript);
  return [word.kanjiForm, word.reading].some(form => {
    const expected = normalizeSpeech(form);
    return expected.length > 0 && spoken.includes(expected);
  });
}
