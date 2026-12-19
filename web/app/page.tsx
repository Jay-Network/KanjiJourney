import Link from "next/link";
import SupportLink from "@/components/support-link";
import LevelCard from "@/components/level-card";
import AlbumProgress from "@/components/album-progress";
import { albumSets } from "@/lib/album-sets";
import { APP } from "@/lib/app";
import EigoHome from "@/components/eigo-home";

// The school grades, the main path (Jay 12-18 18:44); Home shows the grade the player is on.
const SETS = albumSets().filter(s => s.group === "grade")
  .map(s => ({ id: s.id, name: s.name, literals: s.literals ?? s.kanji.map(k => k.literal) }));

const activities = [
  { href: "/battle", glyph: "", title: "Battle", note: "Build a deck and battle a rival." },
  { href: "/quiz?set=g1", glyph: "漢", title: "Kanji Quiz", note: "Practice readings and meanings." },
  { href: "/vocabulary?level=5", glyph: "語", title: "Vocabulary", note: "Find a word and its reading." },
  { href: "/radicals", glyph: "部", title: "Radicals", note: "Build kanji from their parts." },
  { href: "/decks", glyph: "専", title: "Word Decks", note: "Physics, quantum, math, programming, grammar words." },
];

export default function Home() {
  if (APP === "eigo") return <EigoHome />;
  return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-2xl px-5 pb-12 pt-10 sm:pt-16">
      <header className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Your kanji notebook.</h1>
        <p className="mt-3 max-w-sm text-muted">Meet a kanji. Learn its shape.<br />Make it part of your day.</p>
      </header>
      <LevelCard />
      <Link href="/album" className="mb-10 flex items-center justify-between gap-5 border-y border-ink py-6">
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold">My Kanji Album <span className="text-accent">→</span></h2>
          <p className="mt-2 text-sm text-muted">Collect, train and write your kanji.</p>
          <AlbumProgress sets={SETS} />
        </div>
        <span className="font-kanji border border-accent px-3 py-2 text-4xl text-accent" aria-hidden="true">書</span>
      </Link>
      <nav aria-label="Practice activities">
        {activities.map(a => <Link key={a.href} href={a.href} className="group flex items-center gap-5 border-b border-line py-5">
          {a.glyph ? <span className="font-kanji w-10 shrink-0 text-center text-3xl" aria-hidden="true">{a.glyph}</span>
            : <svg viewBox="0 0 40 40" className="h-10 w-10 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 35L25 15M31 35L15 15" /><path d="M23 13Q26 7 32 3Q31 11 27 17ZM17 13Q14 7 8 3Q9 11 13 17Z" fill="currentColor" /></svg>}
          <div className="flex-1"><h2 className="font-semibold group-hover:text-accent">{a.title}</h2><p className="mt-1 text-sm text-muted">{a.note}</p></div>
          <span className="text-muted" aria-hidden="true">→</span>
        </Link>)}
      </nav>
      <details className="mt-6 border-b border-line text-sm">
        <summary className="min-h-11 py-3 font-semibold text-muted">Reference</summary>
        <nav aria-label="Reference" className="flex flex-col pb-3 pl-4">
          <Link href="/browse?set=g1" className="flex min-h-11 items-center py-2 hover:text-accent">Browse &amp; Flashcards</Link>
          <Link href="/kana" className="flex min-h-11 items-center py-2 hover:text-accent">Kana Reference</Link>
        </nav>
      </details>
      {/* Community first (Jay 12-18 19:40): the other places Jay's learners meet. */}
      <nav aria-label="More from Jay" className="mt-6 border-b border-line pb-2 text-sm">
        <p className="py-2 font-semibold text-muted">More from Jay</p>
        <a href="https://eigo.tutoringjay.com" className="flex min-h-11 items-center justify-between gap-3 hover:text-accent">EigoJourney: English words for Japanese speakers<span className="text-muted" aria-hidden="true">→</span></a>
        <a href="https://books.jayismocking.com" className="flex min-h-11 items-center justify-between gap-3 hover:text-accent">Books<span className="text-muted" aria-hidden="true">→</span></a>
        <a href="https://boston-j-lounge.com" className="flex min-h-11 items-center justify-between gap-3 hover:text-accent">Tuesday dinner, Boston J Lounge<span className="text-muted" aria-hidden="true">→</span></a>
        <SupportLink className="flex min-h-11 items-center justify-between gap-3 hover:text-accent" />
      </nav>
      <details className="mt-8 text-sm text-muted">
        <summary className="info-toggle flex min-h-11 w-11 items-center justify-center" aria-label="About KanjiJourney">i</summary>
        <p className="my-3">No account needed. Your progress is saved in this browser.</p>
        <p className="my-3">Letterforms: Klee One. Interface: Zen Kaku Gothic New. Both are bundled here under the SIL Open Font License.</p>
        <a className="mr-5 underline" href="/fonts/KleeOne-Regular-OFL.txt">Klee One licence</a>
        <a className="underline" href="/fonts/ZenKakuGothicNew-Regular-OFL.txt">Zen Kaku Gothic New licence</a>
      </details>
    </div>
  </main>;
}
