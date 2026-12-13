import { questionFor, type AlbumKanji, type Collection, type Question } from "./collection";

// Part 5 (Jay 12-13): challenges fill a bar; a full bar draws a new kanji slightly above the
// player's level. Everything here is pure, so it is unit-tested; the album keeps it in the browser.

export type ChallengeStats = { rounds: number; points: number; draws: number; misses: Record<string, number> };
export const emptyStats = (): ChallengeStats => ({ rounds: 0, points: 0, draws: 0, misses: {} });

export const ROUND_SIZE = 5;
export const POINTS = { right: 10, write: 20, say: 10 } as const;

/** What the bar needs before the next kanji, given how many this album already has.
 *  The first kanji is free; then each one needs a little more play and a few more points. */
export function barGoal(owned: number): { rounds: number; points: number } {
  if (owned <= 0) return { rounds: 0, points: 0 };
  return { rounds: Math.min(5, 1 + Math.floor(owned / 5)), points: 20 + 10 * owned };
}

/** The bar fills from both halves; it is full only when both are met. */
export function barState(stats: ChallengeStats, owned: number) {
  const goal = barGoal(owned);
  const rounds = goal.rounds ? Math.min(1, stats.rounds / goal.rounds) : 1;
  const points = goal.points ? Math.min(1, stats.points / goal.points) : 1;
  return { goal, fill: (rounds + points) / 2, full: rounds >= 1 && points >= 1 };
}

export function readStats(raw: string | null): ChallengeStats {
  if (!raw) return emptyStats();
  const value: unknown = JSON.parse(raw);
  const stats = emptyStats();
  if (!value || typeof value !== "object" || Array.isArray(value)) return stats;
  const v = value as Partial<ChallengeStats>;
  const count = (n: unknown) => (Number.isInteger(n) && (n as number) >= 0 && (n as number) < 1e7 ? (n as number) : 0);
  stats.rounds = count(v.rounds);
  stats.points = count(v.points);
  stats.draws = count(v.draws);
  if (v.misses && typeof v.misses === "object" && !Array.isArray(v.misses)) {
    for (const [literal, n] of Object.entries(v.misses)) {
      if (literal.length <= 2 && count(n) > 0) stats.misses[literal] = Math.min(count(n), 20);
    }
  }
  return stats;
}

/** Difficulty order of a set: school grade, then frequency, then stroke count (easiest first). */
export function difficultyOrder(kanji: AlbumKanji[]): string[] {
  return [...kanji].sort((a, b) =>
    (a.grade ?? 9) - (b.grade ?? 9) ||
    (a.frequency ?? 99999) - (b.frequency ?? 99999) ||
    a.strokeCount - b.strokeCount || Number(a.id) - Number(b.id)).map(k => k.literal);
}

/** "Slightly above the player's level": the player's level is the average difficulty rank of the
 *  kanji they have; the pick is one of the 3 uncaught kanji ranked just above it (never one they
 *  have). A new player gets one of the 3 easiest. If nothing is above, the hardest uncaught. */
export function pickNext(set: AlbumKanji[], collection: Collection, random: () => number = Math.random): AlbumKanji | undefined {
  const order = difficultyOrder(set);
  const rank = new Map(order.map((literal, i) => [literal, i]));
  const byLiteral = new Map(set.map(k => [k.literal, k]));
  const uncaught = order.filter(literal => !collection[literal]);
  if (!uncaught.length) return undefined;
  const owned = order.filter(literal => collection[literal]);
  let pool: string[];
  if (!owned.length) pool = uncaught.slice(0, 3);
  else {
    const level = owned.reduce((sum, literal) => sum + rank.get(literal)!, 0) / owned.length;
    const above = uncaught.filter(literal => rank.get(literal)! > level);
    pool = above.length ? above.slice(0, 3) : uncaught.slice(-3);
  }
  return byLiteral.get(pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))]);
}

export type ChallengeKind = "meaning" | "reading" | "kanji" | "word";
export type ChallengeQuestion = Omit<Question, "kind"> & { kind: ChallengeKind; literal: string; word?: { masked: string; reading: string; meaning: string } };

function wordQuestion(kanji: AlbumKanji, set: AlbumKanji[], random: () => number): ChallengeQuestion | undefined {
  const w = kanji.exampleWord;
  if (!w || w.kanjiForm.length < 2 || !w.kanjiForm.includes(kanji.literal) || !w.meanings[0]) return undefined;
  const masked = w.kanjiForm.split(kanji.literal).join("□");
  const others = set.filter(k => k.literal !== kanji.literal && !w.kanjiForm.includes(k.literal)).map(k => k.literal);
  const wrong: string[] = [];
  while (wrong.length < 3 && others.length) wrong.push(others.splice(Math.floor(random() * others.length), 1)[0]);
  if (wrong.length < 3) return undefined;
  const choices = [kanji.literal, ...wrong];
  for (let i = choices.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [choices[i], choices[j]] = [choices[j], choices[i]]; }
  return { kind: "word", literal: kanji.literal, answer: kanji.literal, choices,
    prompt: "Which kanji completes the word?", word: { masked, reading: w.reading, meaning: w.meanings[0] } };
}

/** One round: kanji the player has, the ones they missed before more often, mixed question kinds. */
export function buildRound(set: AlbumKanji[], collection: Collection, stats: ChallengeStats,
  random: () => number = Math.random, size = ROUND_SIZE): ChallengeQuestion[] {
  const owned = set.filter(k => collection[k.literal]);
  if (!owned.length) return [];
  const weight = (k: AlbumKanji) => 1 + 2 * (stats.misses[k.literal] ?? 0) + (collection[k.literal].level <= 2 ? 1 : 0);
  const kinds: ChallengeKind[] = ["meaning", "reading", "word", "kanji"];
  const round: ChallengeQuestion[] = [];
  let last: string | undefined;
  for (let i = 0; i < size; i++) {
    const choices = owned.length > 1 ? owned.filter(k => k.literal !== last) : owned;
    const total = choices.reduce((s, k) => s + weight(k), 0);
    let r = random() * total, kanji = choices[0];
    for (const k of choices) { r -= weight(k); if (r < 0) { kanji = k; break; } }
    last = kanji.literal;
    let q: ChallengeQuestion | undefined;
    for (let t = 0; t < kinds.length && !q; t++) {
      const kind = kinds[(i + t) % kinds.length];
      if (kind === "word") q = wordQuestion(kanji, set, random);
      else {
        try { q = { ...questionFor(kanji, set, kind), kind, literal: kanji.literal }; } catch { q = undefined; }
        if (q && q.choices.length < 4) q = undefined;
      }
    }
    if (q) round.push(q);
  }
  return round;
}

/** After an answer: right = points and the miss count eases; wrong = remembered for later rounds. */
export function recordAnswer(stats: ChallengeStats, literal: string, right: boolean): ChallengeStats {
  const misses = { ...stats.misses };
  if (right) { if (misses[literal]) misses[literal] = misses[literal] - 1; if (!misses[literal]) delete misses[literal]; }
  else misses[literal] = Math.min(20, (misses[literal] ?? 0) + 1);
  return { ...stats, points: stats.points + (right ? POINTS.right : 0), misses };
}

export const finishRound = (stats: ChallengeStats): ChallengeStats => ({ ...stats, rounds: stats.rounds + 1 });
export const addPoints = (stats: ChallengeStats, points: number): ChallengeStats => ({ ...stats, points: stats.points + points });
/** A draw empties the bar for the next kanji. */
export const afterDraw = (stats: ChallengeStats): ChallengeStats => ({ ...stats, rounds: 0, points: 0, draws: stats.draws + 1 });
