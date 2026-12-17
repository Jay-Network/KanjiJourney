// "Show them how much they studied" (Jay 12-14 09:21): seconds of active practice per local day, kept in this
// browser. Only time on a practice page, with the tab in front and a touch or key in the last minute, counts.

export const STUDY_KEY = "kanjijourney-study-v1";
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const KEEP_DAYS = 60;

export type StudyLog = Record<string, number>;

export function readStudy(raw: string | null): StudyLog {
  try {
    const v: unknown = raw ? JSON.parse(raw) : {};
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    return Object.fromEntries(Object.entries(v as Record<string, unknown>)
      .filter(([d, s]) => DAY.test(d) && typeof s === "number" && Number.isFinite(s) && s > 0)
      .map(([d, s]) => [d, Math.min(86400, Math.floor(s as number))]));
  } catch { return {}; }
}

/** Adds seconds to a day (a day holds at most 24 h); keeps the last 60 days. */
export function addStudy(log: StudyLog, day: string, seconds: number): StudyLog {
  const next = { ...log, [day]: Math.min(86400, (log[day] ?? 0) + Math.max(0, Math.floor(seconds))) };
  const days = Object.keys(next).sort();
  for (const old of days.slice(0, Math.max(0, days.length - KEEP_DAYS))) delete next[old];
  return next;
}

/** Today and the last 7 days (today included), in seconds. */
export function studySummary(log: StudyLog, today: string): { today: number; week: number } {
  const [y, m, d] = today.split("-").map(Number);
  let week = 0;
  for (let i = 0; i < 7; i++) {
    const t = new Date(y, m - 1, d - i);
    const key = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
    week += log[key] ?? 0;
  }
  return { today: log[today] ?? 0, week };
}

/** "0 min", "12 min", "1 h 5 min". */
export function formatStudy(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60), rest = minutes % 60;
  return rest ? `${h} h ${rest} min` : `${h} h`;
}

/** Pages where time counts as study. */
export const PRACTICE = /^\/(album|quiz|battle|radicals|vocabulary|browse|kana|review|placement)(\/|$)/;
