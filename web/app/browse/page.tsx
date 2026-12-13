import Link from "next/link";
import { getKanjiByLevel } from "@/lib/data";
import type { Kanji, JlptLevel } from "@/lib/types";
import BrowseClient from "./browse-client";

export const metadata = {
  title: "Browse Kanji — KanjiJourney Demo",
  description:
    "Browse kanji by JLPT level. View readings, meanings, and stroke counts.",
};

export default async function BrowsePage({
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

  const kanji: Kanji[] = getKanjiByLevel(level);

  return (
    <main className="min-h-screen bg-paper text-ink">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <header className="mb-8 text-center">
          <Link href="/" className="text-sm text-muted hover:text-muted">
            &larr; Home
          </Link>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Browse Kanji
          </h1>
          <p className="mt-2 text-muted">
            JLPT N{level} — {kanji.length} kanji
          </p>
        </header>
        <BrowseClient kanjiList={kanji} level={level} />
      </div>
    </main>
  );
}
