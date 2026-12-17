"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { measureAll, type AchievementState } from "@/lib/achievements";
import { readMeasures } from "@/lib/measures";

/** The Android Achievements screen on the web: each one with its progress; earned ones marked with a seal. */
export default function AchievementsView() {
  const [list, setList] = useState<AchievementState[] | null>(null);
  useEffect(() => {
    const load = () => {
      try { setList(measureAll(readMeasures())); }
      catch { setList(measureAll({ xp: 0, mastered: 0, bestStreak: 0, quizzes: 0, perfectQuizzes: 0 })); }
    };
    load();
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
  }, []);
  const done = list?.filter(a => a.done).length ?? 0;
  return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-2xl px-4 pb-12 pt-6">
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Achievements</h1>
        <Link href="/" aria-label="All activities" className="inline-flex min-h-11 min-w-11 items-center justify-center text-xl text-muted">⌂</Link>
      </div>
      {list && <p className="mt-1 text-sm text-muted">{done} of {list.length} earned</p>}
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {list?.map(a => <li key={a.id} className="flex items-center gap-4 py-3">
          <span aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-lg ${a.done ? "border-accent bg-accent text-paper" : "border-line text-line"}`}>✓</span>
          <div className="min-w-0 flex-1">
            <p className={`font-semibold ${a.done ? "" : "text-muted"}`}>{a.title}</p>
            <p className="text-xs text-muted">{a.description}</p>
            {!a.done && <progress className="level-bar mt-1.5 block h-1.5 w-full" max={a.target} value={a.progress}
              aria-label={`${a.title}: ${a.progress} of ${a.target}`} />}
          </div>
          <span className="shrink-0 text-xs text-muted">{a.done ? "Earned" : `${a.progress.toLocaleString("en-US")} / ${a.target.toLocaleString("en-US")}`}</span>
        </li>)}
      </ul>
      <details className="mt-6 text-xs text-muted">
        <summary className="info-toggle flex min-h-11 w-11 items-center justify-center" aria-label="About achievements">i</summary>
        <p className="mt-2 leading-6">Counted from this browser: your album (XP, and kanji at Level 5 count as mastered), the days you played and your Kanji Quizzes.</p>
      </details>
    </div>
  </main>;
}
