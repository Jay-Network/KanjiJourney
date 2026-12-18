"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { blobFromStorage } from "@/lib/album-sync";
import { mainCollection } from "@/lib/main-collection";
import { SYNCED_EVENT } from "@/lib/cloud";
import { DAYS_KEY, levelProgress, localDay, nextTitle, readDays, streak, title, totalXp } from "@/lib/player";
import { measureAll } from "@/lib/achievements";
import { readMeasures } from "@/lib/measures";
import { formatStudy, readStudy, STUDY_KEY, studySummary } from "@/lib/study-time";
import { readSrs, SRS_KEY, todaysCards } from "@/lib/srs";

type Card = { xp: number; kanji: number; streak: number; earned?: number; of?: number; today?: number; week?: number; review?: number };

function read(): Card {
  const blob = blobFromStorage(localStorage);
  // One main collection: a kanji caught in two sets counts once, at its best progress (Jay 12-18 13:04).
  const collections = [mainCollection(Object.values(blob.sets).map(s => s.collection))];
  return { xp: totalXp(collections), kanji: Object.keys(collections[0]).length,
    streak: streak(readDays(localStorage.getItem(DAYS_KEY)), localDay()), ...earned(),
    ...studySummary(readStudy(localStorage.getItem(STUDY_KEY)), localDay()), review: reviewCount(collections) };
}

function reviewCount(collections: Record<string, unknown>[]) {
  const caught = [...new Set(collections.flatMap(c => Object.keys(c)))];
  const { due, fresh } = todaysCards(caught, readSrs(localStorage.getItem(SRS_KEY)), localDay());
  return due.length + fresh.length;
}

function earned() {
  const list = measureAll(readMeasures());
  return { earned: list.filter(a => a.done).length, of: list.length };
}

/** Level, XP and day streak on Home, the Android Home's card without coins (Jay 12-11). */
export default function LevelCard() {
  const [card, setCard] = useState<Card | null>(null);
  useEffect(() => {
    const load = () => { try { setCard(read()); } catch { setCard({ xp: 0, kanji: 0, streak: 0 }); } };
    load();
    window.addEventListener("storage", load);
    window.addEventListener(SYNCED_EVENT, load);
    return () => { window.removeEventListener("storage", load); window.removeEventListener(SYNCED_EVENT, load); };
  }, []);
  // Same height before and after it reads the browser, so Home does not jump.
  if (!card) return <div className="mb-8 h-[261px] border border-line bg-card" aria-hidden="true" />;
  const p = levelProgress(card.xp), next = nextTitle(p.level);
  return <section className="mb-8 border border-line bg-card px-5 py-4" aria-label="Your level">
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="text-lg font-semibold">Level {p.level} <span className="font-normal text-muted">· {title(p.level)}</span></h2>
      <span className="text-sm text-muted">{card.xp.toLocaleString("en-US")} XP</span>
    </div>
    <progress className="level-bar mt-2 block h-2 w-full" max={1} value={p.share} aria-label={`${p.toNext} XP to level ${p.level + 1}`} />
    <p className="mt-1 text-xs text-muted">{p.toNext.toLocaleString("en-US")} XP to Level {p.level + 1}{next ? next.at === p.level + 1 ? `: ${next.name}` : ` · ${next.name} at Level ${next.at}` : ""}</p>
    <p className="mt-2 text-xs text-muted">Studied today: <strong className="text-ink">{formatStudy(card.today ?? 0)}</strong> · last 7 days: <strong className="text-ink">{formatStudy(card.week ?? 0)}</strong></p>
    <div className="mt-3 grid grid-cols-2 divide-x divide-line border-t border-line pt-3 text-center">
      <div><p className="text-2xl font-semibold">{card.streak}</p><p className="text-xs text-muted">{card.streak === 1 ? "Day streak" : "Days in a row"}</p></div>
      <Link href="/album" className="block"><p className="text-2xl font-semibold">{card.kanji}</p><p className="text-xs text-muted">Kanji collected</p></Link>
    </div>
    {card.kanji ? <Link href="/review" className="mt-3 flex min-h-11 items-center justify-between border-t border-line pt-2 text-sm">
      <span className="font-semibold">Review</span>{" "}<span className="text-muted">{card.review ? `${card.review} kanji today` : "All caught up"} <span className="text-accent">→</span></span>
    </Link> : null}
    {card.of ? <Link href="/achievements" className="mt-3 flex min-h-11 items-center justify-between border-t border-line pt-2 text-sm">
      <span className="font-semibold">Achievements</span>{" "}<span className="text-muted">{card.earned} of {card.of} <span className="text-accent">→</span></span>
    </Link> : null}
  </section>;
}
