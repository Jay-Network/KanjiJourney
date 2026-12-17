// Example sentences on the album cards (Jay 12-14 15:46: a checked sentence stock for each kanji). Only rows
// jdialogs:0 checked come in (scripts/import-sentences.mjs); a card shows one and a tap shows another.

export type ExampleSentence = { sentence: string; reading: string; english: string; checkedBy?: string };

/** The next sentence to show: a different one from the current when there is more than one. */
export function nextSentence(count: number, current: number, random: () => number = Math.random): number {
  if (count <= 1) return 0;
  const step = 1 + Math.floor(random() * (count - 1));
  return ((current < 0 ? 0 : current) + step) % count;
}
