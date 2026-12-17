"use client";

import { useMemo, useSyncExternalStore } from "react";
import { markPlayed } from "./player";

const STORAGE_KEY = "kj-demo-progress";

interface Progress {
  totalQuizzes: number;
  totalCorrect: number;
  totalAnswered: number;
  streak: number;
  bestStreak: number;
  lastPlayed: string | null;
  kanjiSeen: number[];
  /** Quizzes with every answer right (achievements). */
  perfectQuizzes: number;
}

function getDefault(): Progress {
  return {
    totalQuizzes: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    streak: 0,
    bestStreak: 0,
    lastPlayed: null,
    kanjiSeen: [],
    perfectQuizzes: 0,
  };
}

let memorySnapshot: string | null = null;

function getSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(STORAGE_KEY) ?? memorySnapshot;
  } catch {
    return memorySnapshot;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("kj-progress", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("kj-progress", onChange);
  };
}

function parseProgress(raw: string | null): Progress {
  try {
    return raw ? { ...getDefault(), ...JSON.parse(raw) } : getDefault();
  } catch {
    return getDefault();
  }
}

export function useProgress(): Progress {
  const raw = useSyncExternalStore(subscribe, getSnapshot, () => null);
  return useMemo(() => parseProgress(raw), [raw]);
}

export function loadProgress(): Progress {
  return parseProgress(getSnapshot());
}

export function saveProgress(progress: Progress): void {
  if (typeof window === "undefined") return;
  memorySnapshot = JSON.stringify(progress);
  try {
    localStorage.setItem(STORAGE_KEY, memorySnapshot);
  } catch {
    // Private browsing or full storage must not prevent a quiz from finishing.
  }
  window.dispatchEvent(new Event("kj-progress"));
}

export function recordQuizResult(correct: number, total: number, kanjiIds: number[]): Progress {
  markPlayed();
  const prev = loadProgress();
  const today = new Date().toISOString().slice(0, 10);
  const isConsecutiveDay =
    prev.lastPlayed &&
    (prev.lastPlayed === today ||
      daysBetween(prev.lastPlayed, today) === 1);

  const updated: Progress = {
    totalQuizzes: prev.totalQuizzes + 1,
    totalCorrect: prev.totalCorrect + correct,
    totalAnswered: prev.totalAnswered + total,
    streak: isConsecutiveDay ? prev.streak + 1 : 1,
    bestStreak: Math.max(prev.bestStreak, isConsecutiveDay ? prev.streak + 1 : 1),
    lastPlayed: today,
    kanjiSeen: [...new Set([...prev.kanjiSeen, ...kanjiIds])],
    perfectQuizzes: (prev.perfectQuizzes || 0) + (total > 0 && correct === total ? 1 : 0),
  };
  saveProgress(updated);
  return updated;
}

function daysBetween(a: string, b: string): number {
  const d1 = new Date(a).getTime();
  const d2 = new Date(b).getTime();
  return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
}
