// Radical builder (Android's RadicalBuilderScreen on the web): a kanji's meaning and reading are shown, and the
// player picks the parts it is built from out of a small set of parts. Pure rules, unit-tested.

export type Part = { id: number; literal: string; meaning: string };
export type BuildKanji = { literal: string; meaning: string; reading: string; parts: Part[] };
export type BuildRound = { kanji: BuildKanji; options: Part[] };

export const ROUND_LENGTH = 5;
export const OPTIONS = 8;

/**
 * Kanji with 2 or 3 parts make a fair puzzle: one part gives the answer away, four or more are a slog. A kanji
 * that lists itself as one of its parts is left out too (the answer would sit among the choices).
 */
export const buildable = (k: BuildKanji) => k.parts.length >= 2 && k.parts.length <= 3 &&
  new Set(k.parts.map(p => p.id)).size === k.parts.length && k.parts.every(p => p.literal !== k.literal);

function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** A round of different kanji; each comes with its own parts and other parts from the same set as decoys. */
export function buildRounds(pool: BuildKanji[], random: () => number = Math.random): BuildRound[] {
  const usable = pool.filter(buildable);
  const allParts = [...new Map(pool.flatMap(k => k.parts).map(p => [p.id, p])).values()];
  return shuffle(usable, random).slice(0, ROUND_LENGTH).map(kanji => {
    const own = new Set(kanji.parts.map(p => p.id));
    const decoys = shuffle(allParts.filter(p => !own.has(p.id) && p.literal !== kanji.literal), random)
      .slice(0, OPTIONS - kanji.parts.length);
    return { kanji, options: shuffle([...kanji.parts, ...decoys], random) };
  });
}

/** A pick is right when the part belongs to the kanji and was not picked yet. */
export function pick(round: BuildRound, picked: number[], partId: number): { right: boolean; picked: number[]; done: boolean } {
  const right = round.kanji.parts.some(p => p.id === partId) && !picked.includes(partId);
  const next = right ? [...picked, partId] : picked;
  return { right, picked: next, done: next.length === round.kanji.parts.length };
}
