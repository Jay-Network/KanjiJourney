import Link from "next/link";
import SupportLink from "@/components/support-link";
import { DECKS, GROUPS } from "@/lib/decks";
import { EIGO_TEXT } from "@/lib/eigo-text";

// EigoJourney's Home (eigo.tutoringjay.com): English words for Japanese speakers. The decks are KanjiJourney's word
// decks turned around: the Japanese term comes first and the English word is what you learn. Japanese interface text
// from JDialogs, with the English under it (Jay uses it himself for technical decks).

function Both({ k, className = "" }: { k: keyof typeof EIGO_TEXT; className?: string }) {
  const { ja, en } = EIGO_TEXT[k];
  return ja ? <span className={className}><span lang="ja" className="block">{ja}</span><span className="block text-[0.8em] font-normal text-muted">{en}</span></span>
    : <span className={className}>{en}</span>;
}

export default function EigoHome() {
  return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-2xl px-5 pb-12 pt-10 sm:pt-16">
      <header className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl"><Both k="title" /></h1>
        <p className="mt-3 max-w-sm text-muted"><Both k="tagline1" /><Both k="tagline2" className="mt-1 block" /></p>
      </header>
      <h2 className="text-xl font-semibold"><Both k="decks" /></h2>
      <p className="mt-1 mb-4 text-sm text-muted"><Both k="decks_note" /></p>
      {/* Each group closed behind its name (Jay 12-19 00:28: "Don't clutter the UI, especially the top"). */}
      {GROUPS.filter(g => DECKS.some(d => d.group === g.id)).map(g => <details key={g.id} className="border-b border-line">
        <summary className="fold flex min-h-11 items-center gap-3 py-3">
          <h3 className="font-semibold"><Both k={g.id === "work" ? "fields" : g.id === "english" ? "english" : "subjects"} /></h3>
          <span className="ml-auto text-sm text-muted">{DECKS.filter(d => d.group === g.id).length} decks</span>
        </summary>
        <nav aria-label={g.name} className="mb-6">
        <div className="border-t border-ink">
          {DECKS.filter(d => d.group === g.id).map(d => <Link key={d.id} href={`/decks/${d.id}`}
            className="group flex items-center gap-5 border-b border-line py-4">
            <span lang="ja" className="font-kanji min-w-16 shrink-0 text-center text-2xl" aria-hidden="true">{d.ja}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold group-hover:text-accent">{d.name}</span>
              <span className="mt-1 block text-xs text-muted">{d.rows.length} words</span>
            </span>
            <span className="text-muted" aria-hidden="true">→</span>
          </Link>)}
        </div>
        </nav>
      </details>)}
      <Link href="/friends" className="flex min-h-14 items-center justify-between border-y border-line py-3 font-semibold hover:text-accent">
        <Both k="friends" /><span className="text-muted" aria-hidden="true">→</span>
      </Link>
      <nav aria-label="More from Jay" className="mt-6 border-b border-line pb-2 text-sm">
        <p className="py-2 font-semibold text-muted">More from Jay</p>
        <a href="https://kanji.tutoringjay.com" className="flex min-h-11 items-center justify-between gap-3 hover:text-accent">KanjiJourney: kanji for English speakers<span className="text-muted" aria-hidden="true">→</span></a>
        <a href="https://books.jayismocking.com" className="flex min-h-11 items-center justify-between gap-3 hover:text-accent">Books<span className="text-muted" aria-hidden="true">→</span></a>
        <a href="https://boston-j-lounge.com" className="flex min-h-11 items-center justify-between gap-3 hover:text-accent">Tuesday dinner, Boston J Lounge<span className="text-muted" aria-hidden="true">→</span></a>
        <SupportLink className="flex min-h-11 items-center justify-between gap-3 hover:text-accent" />
      </nav>
    </div>
  </main>;
}
