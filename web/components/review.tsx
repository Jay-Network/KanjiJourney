"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { blobFromStorage } from "@/lib/album-sync";
import { queueAlbumSync } from "@/lib/cloud";
import { localDay } from "@/lib/player";
import { readSrs, review, SRS_KEY, todaysCards, type Grade, type SrsLog } from "@/lib/srs";
import type { ExampleSentence } from "@/lib/example-sentences";
import type { Rarity } from "@/lib/collection";
import { LevelBadge, rarityStyle } from "./kanji-mark";
import { usePrivateSets } from "./use-private-sets";
import { useCaughtKanji } from "./use-set-kanji";
import { rarity } from "@/lib/collection";

export type ReviewKanji = { literal: string; meaning: string; readings: string; rarity: Rarity; sentence?: ExampleSentence };

type Session = { queue: string[]; done: number; total: number; flipped: boolean; log: SrsLog; levels: Record<string, number> };

/** Today's review of the kanji you caught: front shows the kanji, back its meaning, readings and a sentence. */
export default function Review({ kanji }: { kanji: ReviewKanji[] }) {
  // Grade 1 from the page; this player's own practice set kanji from the sign-in hub (Jay 12-18 13:02); every other
  // kanji they caught (any grade) from /api/kanji.
  const own = usePrivateSets();
  const known = useMemo(() => [...kanji.map(k => k.literal), ...own.flatMap(s => s.kanji.map(k => k.literal))], [kanji, own]);
  const caught = useCaughtKanji(known);
  const byLiteral = useMemo(() => new Map([...kanji, ...[...own.flatMap(s => s.kanji), ...caught].map(k => ({
    literal: k.literal, meaning: k.meanings.slice(0, 2).join(", "), rarity: rarity(k),
    readings: [...k.onReadings.slice(0, 2), ...k.kunReadings.slice(0, 2)].map(r => r.replace(/[.-]/g, "")).join(" · "),
    ...(k.sentences?.[0] ? { sentence: k.sentences[0] } : {}),
  }))].map(k => [k.literal, k])), [kanji, own, caught]);
  const [session, setSession] = useState<Session | null>(null);
  const [empty, setEmpty] = useState<"none" | "done" | null>(null);

  useEffect(() => {
    const load = () => {
      try {
        const sets = Object.values(blobFromStorage(localStorage).sets);
        const levels: Record<string, number> = {};
        for (const s of sets) for (const [k, item] of Object.entries(s.collection)) levels[k] = Math.max(levels[k] ?? 1, item.level);
        const caught = Object.keys(levels).filter(k => byLiteral.has(k));
        const log = readSrs(localStorage.getItem(SRS_KEY));
        const { due, fresh } = todaysCards([...new Set(caught)], log, localDay());
        const queue = [...due, ...fresh];
        if (!caught.length) setEmpty("none"); else if (!queue.length) setEmpty("done");
        else setSession({ queue, done: 0, total: queue.length, flipped: false, log, levels });
      } catch { setEmpty("none"); }
    };
    load();
  }, [byLiteral]);

  function answer(grade: Grade) {
    if (!session) return;
    const [literal, ...rest] = session.queue;
    const log = { ...session.log, [literal]: review(session.log[literal], grade, localDay()) };
    try { localStorage.setItem(SRS_KEY, JSON.stringify(log)); queueAlbumSync(); } catch { /* this visit still works */ }
    // "Again" comes back at the end of today's session.
    const queue = grade === "again" ? [...rest, literal] : rest;
    setSession({ ...session, queue, done: session.done + (grade === "again" ? 0 : 1), flipped: false, log });
  }

  if (empty === "none") return <Box title="Nothing to review yet" text="Catch a kanji in your album; it comes back here to review the next day." />;
  if (empty === "done") return <Box title="All caught up" text="Every kanji you caught is reviewed. They come back here when it is time." />;
  if (!session) return null;
  if (!session.queue.length) return <Box title={`${session.total} kanji reviewed`} text="See you tomorrow. The ones you knew well come back later." />;

  const k = byLiteral.get(session.queue[0])!;
  return <div>
    <div className="flex items-center justify-between text-sm text-muted">
      <span>{session.done} / {session.total} reviewed</span><span>{session.queue.length} left</span>
    </div>
    <progress className="level-bar mt-2 block h-1.5 w-full" max={session.total} value={session.done} aria-label="Review progress" />
    <button type="button" onClick={() => setSession({ ...session, flipped: true })} disabled={session.flipped}
      className="mt-4 block min-h-[260px] w-full border border-ink bg-card p-6 text-center" aria-label={session.flipped ? undefined : `Show the meaning of ${k.literal}`}>
      <span className="relative mx-auto flex h-32 w-32 items-center justify-center rounded border-2 border-[var(--rarity)]" style={rarityStyle(k.rarity)}>
        <span className="font-kanji text-8xl leading-none" lang="ja">{k.literal}</span>
        <LevelBadge level={session.levels[k.literal] ?? 1} rarity={k.rarity} />
      </span>
      {session.flipped ? <span className="mt-3 block">
        <span className="block text-xl font-semibold">{k.meaning}</span>
        <span className="mt-1 block text-sm text-muted" lang="ja">{k.readings}</span>
        {k.sentence && <span className="mt-3 block border-t border-dashed border-line pt-3 text-sm">
          <span className="font-kanji block text-base" lang="ja">{k.sentence.sentence}</span>
          <span className="block text-xs text-muted">{k.sentence.english}</span>
        </span>}
      </span> : <span className="mt-4 block text-sm text-muted">Do you remember it? Tap to check.</span>}
    </button>
    {session.flipped && <div className="mt-4 grid grid-cols-3 gap-2" role="group" aria-label="How well did you know it?">
      <button type="button" onClick={() => answer("again")} className="min-h-12 rounded-sm border border-accent px-2 font-semibold text-accent">Again</button>
      <button type="button" onClick={() => answer("good")} className="min-h-12 rounded-sm bg-accent px-2 font-semibold text-paper">Good</button>
      <button type="button" onClick={() => answer("easy")} className="min-h-12 rounded-sm border border-ink px-2 font-semibold">Easy</button>
    </div>}
  </div>;
}

function Box({ title, text }: { title: string; text: string }) {
  return <div className="border border-line bg-card p-6 text-center">
    <h2 className="text-xl font-semibold">{title}</h2>
    <p className="mt-2 text-sm text-muted">{text}</p>
    <Link href="/album" className="mt-5 flex min-h-12 items-center justify-center rounded-sm bg-accent px-6 font-semibold text-paper">My Kanji Album</Link>
  </div>;
}
