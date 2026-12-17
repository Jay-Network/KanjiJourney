import { difficultyOrder } from "./challenge";
import { rarity, type AlbumKanji, type Collection, type Rarity } from "./collection";

// Jay 12-14 09:21: "We should reward the player for longer daily streaks. Also show them how much they studied,
// and give milestones so they can draw more rare kanji when a milestone reached." Every achievement earned
// (day streaks among them) is a milestone; each milestone makes one album draw a rare one. No coins.

export const MILESTONE_KEY = "kanjijourney-milestones-v1";
const RANK: Record<Rarity, number> = { Common: 0, Uncommon: 1, Rare: 2, Epic: 3, Legendary: 4 };

/** Milestone draws still owed: achievements earned minus the milestone draws already made. */
export const owedDraws = (earned: number, used: number) => Math.max(0, Math.floor(earned) - Math.max(0, Math.floor(used)));

export function readUsed(raw: string | null): number {
  try { const v = raw ? JSON.parse(raw) : null; return v && Number.isInteger(v.used) && v.used >= 0 ? v.used : 0; }
  catch { return 0; }
}

/**
 * A milestone draw: one of the rarest kanji the player has not caught yet in this set, easiest first among
 * those (up to 3 to choose from). Nothing rarer than Common left: the usual pick decides.
 */
export function pickRare(set: AlbumKanji[], collection: Collection, random: () => number = Math.random): AlbumKanji | undefined {
  const byLiteral = new Map(set.map(k => [k.literal, k]));
  const uncaught = difficultyOrder(set).filter(literal => !collection[literal]).map(literal => byLiteral.get(literal)!);
  const top = Math.max(-1, ...uncaught.map(k => RANK[rarity(k)]));
  if (top <= 0) return undefined;
  const pool = uncaught.filter(k => RANK[rarity(k)] === top).slice(0, 3);
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
}
