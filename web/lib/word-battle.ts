// Word battles and word levels (Jay 12-19 00:03: "Let words level up when battle is won").
// A word battle is fought with up to five words from one deck. Each turn asks one of your words: the right meaning
// knocks out a rival word, a wrong one loses the word asked. Win, and every word in your deck goes up one level.
// Words start at level 1; the most a word reaches is level 10. Kept in this browser (localStorage), per deck.

export const WORD_LEVELS_KEY = "kanjijourney-word-levels-v1";
export const WORD_MAX_LEVEL = 10;
export const WORD_DECK_SIZE = 5;

export type WordLevels = Record<string, number>;
export type BattleWord = { term_ja: string; reading: string; en: string };

/** One word of one deck: the same Japanese term can mean two things, so the English is part of the key. */
export function wordKey(deckId: string, w: { term_ja: string; en: string }): string {
  return `${deckId}|${w.term_ja}|${w.en}`;
}

/** A word's level: 1 until it has won a battle. */
export function levelOf(levels: WordLevels, key: string): number {
  const n = levels[key];
  return Number.isInteger(n) && n >= 1 ? Math.min(WORD_MAX_LEVEL, n) : 1;
}

/** After a won battle: each word in the deck goes up one level (once, even if listed twice), up to level 10. */
export function levelUp(levels: WordLevels, keys: string[]): WordLevels {
  const next = { ...levels };
  for (const key of new Set(keys)) next[key] = Math.min(WORD_MAX_LEVEL, levelOf(levels, key) + 1);
  return next;
}

/** Stored levels, keeping only sensible entries; anything broken reads as no levels yet. */
export function parseLevels(raw: string | null): WordLevels {
  try {
    const value: unknown = JSON.parse(raw ?? "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value as Record<string, unknown>)
      .filter((e): e is [string, number] => Number.isInteger(e[1]) && (e[1] as number) >= 1 && (e[1] as number) <= WORD_MAX_LEVEL));
  } catch { return {}; }
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Up to four answers: the right one and others from the same deck, none repeated, in a shuffled order. */
export function choices(answer: string, pool: string[], rand: () => number = Math.random): string[] {
  const others = shuffle([...new Set(pool)].filter(a => a !== answer), rand).slice(0, 3);
  return shuffle([answer, ...others], rand);
}

/** The rival's words: from the same deck, none of yours. */
export function rivalWords<W extends BattleWord>(rows: W[], mine: W[], rand: () => number = Math.random): W[] {
  const taken = new Set(mine.map(w => `${w.term_ja}|${w.en}`));
  return shuffle(rows.filter(r => !taken.has(`${r.term_ja}|${r.en}`)), rand).slice(0, mine.length);
}

export type WordFight = { mine: number; rival: number; out: number[]; asked: number; over: null | "won" | "lost" };

/** A new fight: your words by index, the rival's count, none out yet, your first word asked. */
export function newFight(mine: number, rival: number): WordFight {
  return { mine, rival, out: [], asked: 0, over: mine && rival ? null : "lost" };
}

/** One answer: right knocks out the next rival word; wrong loses the word asked. Then the next word still in is asked. */
export function answerFight(f: WordFight, right: boolean): WordFight {
  if (f.over) return f;
  const rival = right ? f.rival - 1 : f.rival;
  const out = right ? f.out : [...f.out, f.asked];
  if (rival <= 0) return { ...f, rival: 0, out, over: "won" };
  if (out.length >= f.mine) return { ...f, rival, out, over: "lost" };
  let asked = f.asked;
  do { asked = (asked + 1) % f.mine; } while (out.includes(asked));
  return { ...f, rival, out, asked, over: null };
}
