"use client";

import { blobFromStorage } from "./album-sync";
import { DAYS_KEY, longestStreak, readDays, totalXp } from "./player";
import { loadProgress } from "./progress";
import { MASTERED_LEVEL, type Measures } from "./achievements";

/** Everything the achievements count, read from this browser. */
export function readMeasures(): Measures {
  const collections = Object.values(blobFromStorage(localStorage).sets).map(s => s.collection);
  const progress = loadProgress();
  return {
    xp: totalXp(collections),
    mastered: collections.reduce((n, c) => n + Object.values(c).filter(k => k.level >= MASTERED_LEVEL).length, 0),
    bestStreak: longestStreak(readDays(localStorage.getItem(DAYS_KEY))),
    quizzes: progress.totalQuizzes,
    perfectQuizzes: progress.perfectQuizzes || 0,
  };
}
