import type { Metadata } from "next";
import IpadImport from "@/components/ipad-import";

export const metadata: Metadata = {
  title: "Open your kanji — KanjiJourney",
  robots: { index: false, follow: false },
};

export default function IpadImportPage() {
  return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-md px-5 py-10 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Your kanji, on iPad</h1>
      <IpadImport />

      <p className="mt-8 border-t border-line pt-5 text-sm leading-6">
        No KanjiJourney app yet? Install it first with the TestFlight link you were sent, open it once, then come back here and tap the button.
      </p>

      <details className="mt-8 text-left text-xs text-muted">
        <summary className="info-toggle mx-auto flex min-h-11 w-11 items-center justify-center list-none [&::-webkit-details-marker]:hidden" aria-label="About this page">i</summary>
        <p className="mt-2 leading-6">The button adds the kanji of your own practice set to the KanjiJourney app on this iPad. Only you see your set when you are signed in.</p>
      </details>
    </div>
  </main>;
}
