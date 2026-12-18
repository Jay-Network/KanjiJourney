import type { Metadata } from "next";
import practiceSet from "@/data/practice-set-a.json";

// One tap on an iPad: opens the KanjiJourney app and adds Practice set A (every kanji of one student's notebook;
// 187 on 12-13, 433 since 12-18). A long kanjijourney:// link is not tappable in most texts and emails, so this short
// https page carries it (tutoringjay:1, 12-13). Same form as the simulator run that imported all 187: kanji
// percent-encoded, commas left plain.
const IMPORT_LINK = "kanjijourney://import?kanji=" +
  practiceSet.map(k => encodeURIComponent(k)).join(",") + "&source=tutoringjay";

export const metadata: Metadata = {
  title: "Open your kanji — KanjiJourney",
  robots: { index: false, follow: false },
};

export default function IpadImportPage() {
  const preview = practiceSet.slice(0, 12);
  return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-md px-5 py-10 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Your kanji, on iPad</h1>
      <p className="mt-2 text-sm text-muted">{practiceSet.length} kanji are ready for you.</p>

      <div className="mx-auto mt-6 grid max-w-xs grid-cols-6 gap-1" aria-hidden="true">
        {preview.map(k => <span key={k} className="flex aspect-square items-center justify-center border border-line bg-card text-2xl"
          style={{ fontFamily: "var(--font-kanji)" }}>{k}</span>)}
      </div>
      <p className="mt-2 text-xs text-muted">and {practiceSet.length - preview.length} more</p>

      <a href={IMPORT_LINK} className="mt-8 flex min-h-14 items-center justify-center rounded-sm bg-accent px-4 text-lg font-semibold text-paper">
        Open in KanjiJourney
      </a>
      <p className="mt-3 text-sm text-muted">The iPad asks “Open in KanjiJourney?” Tap <b className="text-ink">Open</b>.</p>

      <p className="mt-8 border-t border-line pt-5 text-sm leading-6">
        No KanjiJourney app yet? Install it first with the TestFlight link you were sent, open it once, then come back here and tap the button.
      </p>

      <details className="mt-8 text-left text-xs text-muted">
        <summary className="info-toggle mx-auto flex min-h-11 w-11 items-center justify-center list-none [&::-webkit-details-marker]:hidden" aria-label="About this page">i</summary>
        <p className="mt-2 leading-6">The button adds the {practiceSet.length} kanji of Practice set A to the KanjiJourney app on this iPad. Nothing is sent anywhere.</p>
      </details>
    </div>
  </main>;
}
