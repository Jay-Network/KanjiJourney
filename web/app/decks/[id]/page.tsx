import Link from "next/link";
import { notFound } from "next/navigation";
import { DECKS, deckById, LEVEL_NAMES, sections, termParts } from "@/lib/decks";
import { compactKanji } from "@/lib/album-sets";
import DeckPractice from "./deck-practice";
import { WordLevel } from "./word-levels";
import { APP } from "@/lib/app";

export function generateStaticParams() {
  return DECKS.map(d => ({ id: d.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const deck = deckById((await params).id);
  const app = APP === "eigo" ? "EigoJourney" : "KanjiJourney";
  return { title: deck ? `${deck.name} words — ${app}` : `Word Decks — ${app}` };
}

export default async function DeckPage({ params }: { params: Promise<{ id: string }> }) {
  const deck = deckById((await params).id);
  if (!deck) notFound();
  // A kanji links to its card only when the dictionary has it.
  const inTerms = [...new Set(deck.rows.flatMap(r => termParts(r.term_ja).filter(p => p.kanji).map(p => p.text)))];
  const known = new Set(compactKanji(inTerms).map(k => k.literal));
  return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-2xl px-5 pb-12 pt-8">
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <Link href="/decks" className="inline-flex min-h-11 items-center text-sm text-muted">← Word Decks</Link>
        <Link href="/" aria-label="All activities" className="inline-flex min-h-11 min-w-11 items-center justify-center text-xl text-muted">⌂</Link>
      </div>
      <h1 className="text-3xl font-semibold tracking-tight">{deck.name} <span lang="ja" className="font-kanji font-normal text-muted">{deck.ja}</span></h1>
      <p className="mt-2 text-muted">{deck.rows.length} words, basic to advanced.{APP === "eigo" ? "" : " Tap a kanji to meet it."}</p>
      <DeckPractice deckId={deck.id} rows={deck.rows} eigo={APP === "eigo"} />
      {sections(deck).map(s => <section key={s.name} className="mt-10" aria-labelledby={`s-${s.name}`}>
        <h2 id={`s-${s.name}`} className="border-b border-ink pb-2 text-lg font-semibold">{s.name}</h2>
        <ul>
          {s.rows.map(r => <li key={`${r.term_ja}|${r.en}`} className="flex items-baseline justify-between gap-4 border-b border-line py-3">
            <div className="min-w-0">
              <p lang="ja" className="font-kanji text-2xl leading-snug">
                {termParts(r.term_ja).map((p, i) => p.kanji && known.has(p.text) && APP !== "eigo"
                  ? <Link key={i} href={`/kanji/${encodeURIComponent(p.text)}`} aria-label={`${p.text}: open its card`}
                      className="underline decoration-line decoration-1 underline-offset-4 hover:text-accent">{p.text}</Link>
                  : <span key={i}>{p.text}</span>)}
              </p>
              <p lang="ja" className="text-sm text-muted">{r.reading}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-sm">{r.en}<WordLevel deckId={deck.id} term={r.term_ja} en={r.en} /></p>
              <p className="text-xs text-muted">{LEVEL_NAMES[r.level]}</p>
            </div>
          </li>)}
        </ul>
      </section>)}
    </div>
  </main>;
}
