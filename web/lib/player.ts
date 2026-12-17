import { xpForLevel as kanjiXpForLevel, type Collection } from "./collection";

// The level card on Home: the same player level, XP curve and titles as the Android app (shared-core
// ScoringEngine / UserProfile / LevelProgression), and a day streak. No coins (Jay 12-11).
// On the web, a player's XP is everything their kanji have grown: album training, writing, battles.

/** Android: XP needed to reach a player level is level x level x 50. */
export const xpForLevel = (level: number) => level * level * 50;

export function playerLevel(totalXp: number): number {
  let level = 1;
  while (xpForLevel(level + 1) <= totalXp) level++;
  return level;
}

/** All the XP one kanji has gathered: every level it passed, plus what it has toward the next. */
export function kanjiXp(item: { level: number; xp: number }): number {
  let total = item.xp;
  for (let l = 1; l < item.level; l++) total += kanjiXpForLevel(l);
  return total;
}

export const totalXp = (collections: Collection[]) =>
  collections.reduce((sum, c) => sum + Object.values(c).reduce((s, item) => s + kanjiXp(item), 0), 0);

/** Android LevelProgression titles (English names). */
const TITLES: [number, string][] = [[1, "Newcomer"], [2, "Script Learner"], [3, "Foundation"], [4, "Beginner"], [5, "Novice"],
  [10, "Apprentice"], [15, "Intermediate"], [20, "Advanced"], [25, "Scholar"], [30, "Expert"], [37, "Master"]];
export const title = (level: number) => TITLES.filter(([from]) => level >= from).at(-1)![1];
export function nextTitle(level: number): { name: string; at: number } | null {
  const next = TITLES.find(([from]) => from > level);
  return next ? { name: next[1], at: next[0] } : null;
}

/** Progress inside the current level, 0 to 1, and the XP still needed. Level 1 starts at 0 XP. */
export function levelProgress(total: number) {
  const level = playerLevel(total);
  const from = level === 1 ? 0 : xpForLevel(level), to = xpForLevel(level + 1);
  return { level, share: Math.min(1, Math.max(0, (total - from) / (to - from))), toNext: Math.max(0, to - total) };
}

// Days played: every saved practice marks today. Local dates (the player's own day), newest last.
export const DAYS_KEY = "kanjijourney-days-v1";
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export const localDay = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function readDays(raw: string | null): string[] {
  try {
    const value: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(value) ? [...new Set(value.filter((d): d is string => typeof d === "string" && DAY.test(d)))].sort() : [];
  } catch { return []; }
}

export function addDay(days: string[], today: string): string[] {
  return days.includes(today) ? days : [...days, today].sort().slice(-400);
}

const previous = (day: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return localDay(new Date(y, m - 1, d - 1));
};

/** Days in a row up to today. A streak that ended yesterday still counts until today is over. */
export function streak(days: string[], today: string): number {
  const set = new Set(days);
  let day = set.has(today) ? today : previous(today);
  let count = 0;
  while (set.has(day)) { count++; day = previous(day); }
  return count;
}

/** The longest run of days in a row ever played. */
export function longestStreak(days: string[]): number {
  const set = new Set(days);
  let best = 0;
  for (const day of set) {
    const [y, m, d] = day.split("-").map(Number);
    if (set.has(localDay(new Date(y, m - 1, d - 1)))) continue;   // not the start of a run
    let run = 0, cur = day;
    while (set.has(cur)) { run++; const [a, b, c] = cur.split("-").map(Number); cur = localDay(new Date(a, b - 1, c + 1)); }
    best = Math.max(best, run);
  }
  return best;
}

/** Called after every saved practice; quiet if the browser cannot store. */
export function markPlayed(storage: Pick<Storage, "getItem" | "setItem"> | undefined = typeof window === "undefined" ? undefined : window.localStorage) {
  if (!storage) return;
  try { storage.setItem(DAYS_KEY, JSON.stringify(addDay(readDays(storage.getItem(DAYS_KEY)), localDay()))); } catch { /* the day still counts in play */ }
}
