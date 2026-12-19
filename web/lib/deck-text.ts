// Text helpers for the word decks (lib/decks.ts), kept apart so tests can build them without the deck data.

const KANJI = /[㐀-䶿一-鿿]/u;

/** A term split into runs: each kanji on its own (so it can link to its card), other text (kana, 々, marks) together. */
export function termParts(term: string): { text: string; kanji: boolean }[] {
  const parts: { text: string; kanji: boolean }[] = [];
  for (const ch of term) {
    const kanji = KANJI.test(ch);
    const last = parts[parts.length - 1];
    if (!kanji && last && !last.kanji) last.text += ch;
    else parts.push({ text: ch, kanji });
  }
  return parts;
}
