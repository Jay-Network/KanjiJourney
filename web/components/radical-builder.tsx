"use client";

import Link from "next/link";
import { useState } from "react";
import { buildRounds, pick, type BuildKanji, type BuildRound } from "@/lib/radical-builder";

type Play = { rounds: BuildRound[]; index: number; picked: number[]; wrong: number[]; misses: number; done: boolean };

/** Radical builder: pick the parts a kanji is made of, from its meaning and reading. Android's mode on the web. */
export default function RadicalBuilder({ pool }: { pool: BuildKanji[] }) {
  const [play, setPlay] = useState<Play | null>(null);
  const start = () => setPlay({ rounds: buildRounds(pool), index: 0, picked: [], wrong: [], misses: 0, done: false });

  if (!play) return <div className="border border-line bg-card p-6 text-center">
    <p className="font-kanji text-5xl" aria-hidden="true">部</p>
    <h2 className="mt-3 text-xl font-semibold">Build a kanji</h2>
    <p className="mt-2 text-sm text-muted">You get a kanji&apos;s meaning and reading. Pick the parts it is made of.</p>
    <button type="button" onClick={start} className="mt-5 min-h-12 w-full rounded-sm bg-accent px-6 font-semibold text-paper">Start</button>
  </div>;

  if (play.index >= play.rounds.length) return <div className="border border-ink bg-card p-6 text-center">
    <h2 className="text-2xl font-semibold">{play.rounds.length} kanji built</h2>
    <p className="mt-2 text-muted">{play.misses === 0 ? "No wrong picks. Well done!" : `${play.misses} wrong ${play.misses === 1 ? "pick" : "picks"} along the way.`}</p>
    <p className="font-kanji mt-4 text-4xl tracking-widest" lang="ja">{play.rounds.map(r => r.kanji.literal).join("")}</p>
    <button type="button" onClick={start} className="mt-5 min-h-12 w-full rounded-sm bg-accent px-6 font-semibold text-paper">Build five more</button>
    <Link href="/radicals" className="mt-2 flex min-h-11 items-center justify-center text-sm text-muted">All radicals</Link>
  </div>;

  const round = play.rounds[play.index], k = round.kanji;
  function choose(id: number) {
    if (!play || play.done || play.picked.includes(id) || play.wrong.includes(id)) return;
    const r = pick(round, play.picked, id);
    setPlay(r.right ? { ...play, picked: r.picked, done: r.done } : { ...play, wrong: [...play.wrong, id], misses: play.misses + 1 });
  }
  return <div>
    <div className="flex items-center justify-between text-sm text-muted">
      <span>{play.index + 1} / {play.rounds.length}</span><span>{k.parts.length} parts</span>
    </div>
    <div className="mt-2 border border-line bg-card p-5 text-center">
      {play.done
        ? <p className="font-kanji text-7xl" lang="ja">{k.literal}</p>
        : <p className="text-sm text-muted">Build the kanji for</p>}
      <p className="mt-1 text-xl font-semibold">“{k.meaning}”</p>
      {k.reading && <p className="mt-1 text-sm text-muted" lang="ja">{k.reading}</p>}
      <div className="mt-4 flex justify-center gap-2" aria-label="Parts found">
        {k.parts.map((p, i) => {
          const found = play.picked[i] !== undefined ? k.parts.find(x => x.id === play.picked[i]) : undefined;
          return <span key={p.id} className={`font-kanji flex h-12 w-12 items-center justify-center border text-2xl ${found ? "border-ink" : "border-dashed border-line text-line"}`} lang="ja">{found?.literal ?? "?"}</span>;
        })}
      </div>
    </div>
    <div className="mt-4 grid grid-cols-4 gap-2" role="group" aria-label="Parts to choose from">
      {round.options.map(o => {
        const got = play.picked.includes(o.id), bad = play.wrong.includes(o.id);
        return <button type="button" key={o.id} onClick={() => choose(o.id)} disabled={play.done || got || bad}
          aria-label={`${o.literal}, ${o.meaning}${got ? ", part of it" : bad ? ", not part of it" : ""}`}
          className={`flex min-h-16 flex-col items-center justify-center rounded-sm border px-1 py-1 ${got ? "border-ink bg-wash" : bad ? "border-accent opacity-50" : "border-line bg-card"}`}>
          <span className="font-kanji text-2xl leading-tight" lang="ja">{o.literal}</span>
          <span className="w-full truncate text-[11px] text-muted">{o.meaning}</span>
        </button>;
      })}
    </div>
    {play.done && <button type="button" onClick={() => setPlay({ ...play, index: play.index + 1, picked: [], wrong: [], done: false })}
      className="mt-4 min-h-12 w-full rounded-sm bg-accent px-6 font-semibold text-paper">{play.index + 1 < play.rounds.length ? "Next kanji" : "See how you did"}</button>}
  </div>;
}
