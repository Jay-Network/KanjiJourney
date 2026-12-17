import Link from "next/link";
import { getKanjiByLevel, getRadicals } from "@/lib/data";
import RadicalBuilder from "@/components/radical-builder";
import { buildable, type BuildKanji } from "@/lib/radical-builder";
import kanjiRadicals from "@/data/relationships/kanji-radical.json";

export const metadata = { title: "Build a kanji — KanjiJourney" };

export default function RadicalBuildPage() {
  const parts = new Map(getRadicals().map(r => [r.id, { id: r.id, literal: r.literal, meaning: r.meaningEn }]));
  const rel = kanjiRadicals as Record<string, number[]>;
  // N5 and N4: only the kanji with 2 or 3 known parts cross to the browser.
  const pool: BuildKanji[] = ([5, 4] as const).flatMap(getKanjiByLevel).map(k => ({
    literal: k.literal, meaning: k.meanings[0] ?? "",
    reading: [...k.onReadings.slice(0, 1), ...k.kunReadings.slice(0, 1)].map(r => r.replace(/[.-]/g, "")).join(" · "),
    parts: (rel[String(k.id)] ?? []).flatMap(id => parts.has(id) ? [parts.get(id)!] : []),
  })).filter(k => k.meaning && buildable(k));
  return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-md px-4 pb-12 pt-6">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Build a kanji</h1>
        <Link href="/radicals" className="inline-flex min-h-11 items-center text-sm text-muted">All radicals</Link>
      </div>
      <RadicalBuilder pool={pool} />
    </div>
  </main>;
}
