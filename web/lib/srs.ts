// Spaced review (Android's flashcards with spaced repetition, on the web): the kanji you caught come back just
// before you would forget them. A card climbs boxes on "Good" / "Easy" and waits longer each time; "Again"
// sends it back to the start. Pure rules, unit-tested; the screen keeps the states in this browser.

export const SRS_KEY = "kanjijourney-review-v1";
/** Days to wait after a card reaches each box. */
export const INTERVALS = [0, 1, 3, 7, 14, 30, 60] as const;
export const NEW_PER_DAY = 5;
export const SESSION_SIZE = 15;

export type CardState = { box: number; due: string; seen: number };
export type SrsLog = Record<string, CardState>;
export type Grade = "again" | "good" | "easy";

const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  const t = new Date(y, m - 1, d + n);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
}

export function readSrs(raw: string | null): SrsLog {
  try {
    const v: unknown = raw ? JSON.parse(raw) : {};
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    const out: SrsLog = {};
    for (const [k, s] of Object.entries(v as Record<string, CardState>)) {
      if (s && Number.isInteger(s.box) && s.box >= 0 && s.box < INTERVALS.length && typeof s.due === "string" && DAY.test(s.due) &&
          Number.isInteger(s.seen) && s.seen >= 0) out[k] = { box: s.box, due: s.due, seen: s.seen };
    }
    return out;
  } catch { return {}; }
}

/** After an answer: Again starts over (due again today), Good climbs one box, Easy climbs two. */
export function review(state: CardState | undefined, grade: Grade, today: string): CardState {
  const box = grade === "again" ? 0 : Math.min(INTERVALS.length - 1, (state?.box ?? 0) + (grade === "easy" ? 2 : 1));
  return { box, due: addDays(today, INTERVALS[box]), seen: (state?.seen ?? 0) + 1 };
}

/**
 * Today's cards: every caught kanji that is due (the most overdue first), then up to NEW_PER_DAY caught kanji
 * never reviewed, in album order; at most SESSION_SIZE.
 */
export function todaysCards(caught: string[], log: SrsLog, today: string): { due: string[]; fresh: string[] } {
  const due = caught.filter(k => log[k] && log[k].due <= today).sort((a, b) => log[a].due.localeCompare(log[b].due));
  const fresh = caught.filter(k => !log[k]).slice(0, Math.max(0, Math.min(NEW_PER_DAY, SESSION_SIZE - due.length)));
  return { due: due.slice(0, SESSION_SIZE), fresh };
}
