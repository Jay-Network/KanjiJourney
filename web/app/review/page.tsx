import Link from "next/link";
import Review, { type ReviewKanji } from "@/components/review";
import { albumSets } from "@/lib/album-sets";
import { rarity } from "@/lib/collection";

export const metadata = { title: "Review — KanjiJourney" };

export default function ReviewPage() {
  // Grade 1 here; the screen adds every other kanji this player caught (any grade or practice set) and keeps only those.
  const kanji: ReviewKanji[] = [...new Map(albumSets().flatMap(s => s.kanji).map(k => [k.literal, {
    literal: k.literal, meaning: k.meanings.slice(0, 2).join(", "), rarity: rarity(k),
    readings: [...k.onReadings.slice(0, 2), ...k.kunReadings.slice(0, 2)].map(r => r.replace(/[.-]/g, "")).join(" · "),
    ...(k.sentences?.[0] ? { sentence: k.sentences[0] } : {}),
  }])).values()];
  return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-md px-4 pb-12 pt-6">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Review</h1>
        <Link href="/" aria-label="All activities" className="inline-flex min-h-11 min-w-11 items-center justify-center text-xl text-muted">⌂</Link>
      </div>
      <Review kanji={kanji} />
      <details className="mt-6 text-xs text-muted">
        <summary className="info-toggle flex min-h-11 w-11 items-center justify-center" aria-label="How review works">i</summary>
        <p className="mt-2 leading-6">The kanji you caught come back just before you would forget them. Good: it waits longer next time. Easy: even longer. Again: it comes back today. Up to 5 new kanji a day.</p>
      </details>
    </div>
  </main>;
}
