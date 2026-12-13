import Link from "next/link";
import { getVocabByLevel } from "@/lib/data";
import type { Vocabulary, JlptLevel } from "@/lib/types";
import VocabClient from "./vocab-client";

export const metadata = {
  title: "Vocabulary — KanjiJourney Demo",
  description:
    "Browse Japanese vocabulary by JLPT level. Search by kanji, reading, or meaning.",
};

export default async function VocabularyPage({
  searchParams,
}: {
  searchParams: Promise<{ level?: string }>;
}) {
  const params = await searchParams;
  const level = ([5, 4, 3, 2, 1] as JlptLevel[]).includes(
    Number(params.level) as JlptLevel
  )
    ? (Number(params.level) as JlptLevel)
    : 5;

  const vocab: Vocabulary[] = getVocabByLevel(level);

  return (
    <main className="min-h-screen bg-paper text-ink">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <header className="mb-8 text-center">
          <Link href="/" className="text-sm text-muted hover:text-muted">
            &larr; Home
          </Link>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Vocabulary
          </h1>
          <p className="mt-2 text-muted">
            JLPT N{level} — {vocab.length.toLocaleString()} words
          </p>
        </header>
        <VocabClient vocabList={vocab} level={level} />
        <details className="mt-10 text-center text-xs text-muted">
          <summary className="info-toggle mx-auto flex min-h-11 w-11 items-center justify-center list-none [&::-webkit-details-marker]:hidden" aria-label="About these levels">i</summary>
          <p className="mx-auto mt-2 max-w-md leading-6">
            JLPT has published no official word list since 2010, so these levels are estimates. They come from{" "}
            <a className="underline" href="https://www.tanos.co.uk/jlpt/">Jonathan Waller&apos;s JLPT Resources</a>,{" "}
            <a className="underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY</a>.
          </p>
        </details>
      </div>
    </main>
  );
}
