import Link from "next/link";
import { DECKS, GROUPS, LEVEL_NAMES } from "@/lib/decks";
import { APP } from "@/lib/app";

export const metadata = { title: `Word Decks — ${APP === "eigo" ? "EigoJourney" : "KanjiJourney"}` };

export default function DecksPage() {
  return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-2xl px-5 pb-12 pt-8">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Word Decks</h1>
        <Link href="/" aria-label="All activities" className="inline-flex min-h-11 min-w-11 items-center justify-center text-xl text-muted">⌂</Link>
      </div>
      <p className="mb-6 text-muted">Words of a subject, basic to advanced. Tap a kanji in a word to meet it.</p>
      {/* Each group closed behind its name (Jay 12-19 00:28: "Don't clutter the UI, especially the top"). */}
      {GROUPS.filter(g => DECKS.some(d => d.group === g.id)).map(g => <details key={g.id} className="border-b border-line">
        <summary className="fold flex min-h-11 items-center gap-3 py-3">
          <h2 className="text-lg font-semibold">{g.name}</h2>
          <span className="ml-auto text-sm text-muted">{DECKS.filter(d => d.group === g.id).length} decks</span>
        </summary>
        <nav aria-label={g.name} className="mb-6">
        <p className="mb-2 text-sm text-muted">{g.note}</p>
        <div className="border-t border-ink">
        {DECKS.filter(d => d.group === g.id).map(d => {
          const counts = [1, 2, 3].map(level => d.rows.filter(r => r.level === level).length);
          return <Link key={d.id} href={`/decks/${d.id}`} className="group flex items-center gap-5 border-b border-line py-5">
            <span lang="ja" className="font-kanji min-w-16 shrink-0 text-center text-2xl" aria-hidden="true">{d.ja}</span>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold group-hover:text-accent">{d.name}</h3>
              <p className="mt-1 text-sm text-muted">{d.note}</p>
              <p className="mt-1 text-xs text-muted">{d.rows.length} words · {counts.map((c, i) => `${c} ${LEVEL_NAMES[i + 1].toLowerCase()}`).join(" · ")}</p>
            </div>
            <span className="text-muted" aria-hidden="true">→</span>
          </Link>;
        })}
        </div>
        </nav>
      </details>)}
      <details className="mt-6 text-xs text-muted">
        <summary className="info-toggle flex min-h-11 w-11 items-center justify-center" aria-label="About the decks">i</summary>
        <p className="mt-2 leading-6">The Japanese words, their readings and their levels are checked by JDialogs, our Japanese team. More subjects are on the way: the ones taught at TutoringJay and the fields JDialogs interprets in.</p>
      </details>
    </div>
  </main>;
}
