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

// --- Two friends on one word deck (hub 012: kind = 'word' matches, turn by turn through kanji_match_move). ---
// Each player brings 2 to 5 words of the deck as row numbers. On your turn you are asked your next word that is
// still in: right knocks out the friend's first word still in, wrong loses the word asked. The state is written by
// the player whose turn it was, so both browsers always draw the same battle.

export type WordDeck = { set: string; w: number[] };
export type Side = "a" | "b";
export type FriendState = { v: 1; out: { a: number[]; b: number[] }; ask: { a: number; b: number };
  last: { by: Side; word: number; right: boolean } | null };

export function newFriendState(): FriendState {
  return { v: 1, out: { a: [], b: [] }, ask: { a: 0, b: 0 }, last: null };
}

const indexList = (x: unknown, size: number): number[] | null =>
  Array.isArray(x) && x.every(n => Number.isInteger(n) && n >= 0 && n < size) ? [...new Set(x as number[])] : null;

/** The state as the hub holds it; anything malformed (or the empty {} of a new match) reads as a fresh battle. */
export function readFriendState(x: unknown, sizes: { a: number; b: number }): FriendState {
  const s = x as Partial<FriendState> | null;
  if (!s || s.v !== 1 || !s.out || !s.ask) return newFriendState();
  const outA = indexList(s.out.a, sizes.a), outB = indexList(s.out.b, sizes.b);
  const askA = s.ask.a, askB = s.ask.b;
  if (!outA || !outB || !Number.isInteger(askA) || !Number.isInteger(askB) || askA < 0 || askA >= sizes.a || askB < 0 || askB >= sizes.b)
    return newFriendState();
  const last = s.last && (s.last.by === "a" || s.last.by === "b") && Number.isInteger(s.last.word) && typeof s.last.right === "boolean"
    ? { by: s.last.by, word: s.last.word, right: s.last.right } : null;
  return { v: 1, out: { a: outA, b: outB }, ask: { a: askA, b: askB }, last };
}

/** A word deck sent to the hub: {set, w: 2..5 different row numbers}, as 012's kanji_valid_word_deck wants it. */
export function validWordDeck(d: WordDeck, rows: number): boolean {
  return /^[a-z0-9-]{1,40}$/.test(d.set) && d.w.length >= 2 && d.w.length <= 5 && new Set(d.w).size === d.w.length
    && d.w.every(n => Number.isInteger(n) && n >= 0 && n < rows && n <= 9999);
}

/** One answer by `side`: the new state and the winner, if the battle is over. */
export function friendAnswer(s: FriendState, side: Side, right: boolean, sizes: { a: number; b: number }):
  { state: FriendState; winner: Side | null } {
  const other: Side = side === "a" ? "b" : "a";
  const out = { a: [...s.out.a], b: [...s.out.b] };
  const word = s.ask[side];
  if (right) {
    const knock = [...Array(sizes[other]).keys()].find(i => !out[other].includes(i));
    if (knock !== undefined) out[other].push(knock);
  } else if (!out[side].includes(word)) out[side].push(word);
  const ask = { ...s.ask };
  if (out[side].length < sizes[side]) {
    let next = word;
    do { next = (next + 1) % sizes[side]; } while (out[side].includes(next));
    ask[side] = next;
  }
  const state: FriendState = { v: 1, out, ask, last: { by: side, word, right } };
  const winner = out[other].length >= sizes[other] ? side : out[side].length >= sizes[side] ? other : null;
  return { state, winner };
}
