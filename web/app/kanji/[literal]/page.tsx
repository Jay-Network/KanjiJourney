import Link from "next/link";
import { notFound } from "next/navigation";
import { compactKanji } from "@/lib/album-sets";
import { gradeSetId, GRADE_SETS } from "@/lib/grade-sets";
import { LEVEL_NAMES, termsWith } from "@/lib/decks";
import { strokePaths } from "@/lib/writing";

// One kanji's card, where a word deck's kanji lead (Jay 12-18 18:44: the kanji in a term lead to their own cards).

export async function generateMetadata({ params }: { params: Promise<{ literal: string }> }) {
  return { title: `${decodeURIComponent((await params).literal)} — KanjiJourney` };
}

export default async function KanjiPage({ params }: { params: Promise<{ literal: string }> }) {
  const literal = decodeURIComponent((await params).literal);
  const kanji = [...literal].length === 1 ? compactKanji([literal])[0] : undefined;
  if (!kanji) notFound();
  const set = gradeSetId(kanji.grade) ?? (kanji.jlpt ? `n${kanji.jlpt}` : undefined);
  const where = GRADE_SETS.find(g => g.id === set)?.name ?? (set ? `JLPT ${set.toUpperCase()}` : null);
  const paths = strokePaths(kanji.strokeSvg);
  const words = termsWith(literal);
  return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-md px-5 pb-12 pt-6">
      <div className="flex items-baseline justify-between gap-3">
        <Link href="/decks" className="inline-flex min-h-11 items-center text-sm text-muted">← Word Decks</Link>
        <Link href="/" aria-label="All activities" className="inline-flex min-h-11 min-w-11 items-center justify-center text-xl text-muted">⌂</Link>
      </div>
      <section className="mt-2 border border-line bg-card p-6 text-center">
        <p lang="ja" className="font-kanji text-8xl leading-none">{kanji.literal}</p>
        <p className="mt-4 text-lg">{kanji.meanings.slice(0, 4).join(", ")}</p>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-left text-sm">
          <div><dt className="text-xs text-muted">On reading</dt><dd lang="ja">{kanji.onReadings.join("、") || "—"}</dd></div>
          <div><dt className="text-xs text-muted">Kun reading</dt><dd lang="ja">{kanji.kunReadings.join("、") || "—"}</dd></div>
          <div><dt className="text-xs text-muted">Strokes</dt><dd>{kanji.strokeCount}</dd></div>
          <div><dt className="text-xs text-muted">At school</dt><dd>{where ?? "Outside the school list"}</dd></div>
        </dl>
        {paths.length > 0 && <svg viewBox="0 0 109 109" className="mx-auto mt-5 h-32 w-32 text-ink" role="img" aria-label={`${kanji.literal}, how it is written`}>
          {paths.map((d, i) => <path key={i} d={d} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />)}
        </svg>}
        {set && <Link href={`/album?set=${set}`} className="mt-5 flex w-full items-center justify-center rounded-sm bg-accent px-4 font-semibold text-card">Find it in My Kanji Album</Link>}
      </section>
      {words.length > 0 && <section className="mt-8">
        <h2 className="border-b border-ink pb-2 font-semibold">In the word decks</h2>
        <ul>
          {words.slice(0, 20).map(({ deck, row }) => <li key={deck.id + row.term_ja}>
            <Link href={`/decks/${deck.id}`} className="flex items-baseline justify-between gap-4 border-b border-line py-3 hover:text-accent">
              <span><span lang="ja" className="font-kanji text-xl">{row.term_ja}</span> <span lang="ja" className="text-sm text-muted">{row.reading}</span></span>
              <span className="text-right text-sm">{row.en}<span className="block text-xs text-muted">{deck.name} · {LEVEL_NAMES[row.level]}</span></span>
            </Link>
          </li>)}
        </ul>
      </section>}
    </div>
  </main>;
}
