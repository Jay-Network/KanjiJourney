import Link from "next/link";
import PlacementTest from "@/components/placement-test";
import { getKana, getKanjiByLevel } from "@/lib/data";
import type { Item, StageId } from "@/lib/placement";
import type { JlptLevel } from "@/lib/types";

export const metadata = { title: "Find your level — KanjiJourney" };

/** Up to 80 of the most frequent items per stage cross to the browser: enough for five fresh questions. */
function kanjiPool(level: JlptLevel): Item[] {
  return getKanjiByLevel(level).filter(k => k.meanings[0])
    .sort((a, b) => (a.frequency ?? 99999) - (b.frequency ?? 99999)).slice(0, 80)
    .map(k => ({ shown: k.literal, answer: k.meanings[0] }));
}

export default function PlacementPage() {
  const kana = getKana().filter(k => k.variant === "basic");
  const pools: Record<StageId, Item[]> = {
    hiragana: kana.filter(k => k.type === "hiragana").map(k => ({ shown: k.literal, answer: k.romanization })),
    katakana: kana.filter(k => k.type === "katakana").map(k => ({ shown: k.literal, answer: k.romanization })),
    n5: kanjiPool(5), n4: kanjiPool(4), n3: kanjiPool(3), n2: kanjiPool(2), n1: kanjiPool(1),
  };
  return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-md px-4 pb-12 pt-6">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Find your level</h1>
        <Link href="/quiz?level=5" className="inline-flex min-h-11 items-center text-sm text-muted">Kanji Quiz</Link>
      </div>
      <PlacementTest pools={pools} />
    </div>
  </main>;
}
