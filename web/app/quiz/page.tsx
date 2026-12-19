import Link from "next/link";
import { kanjiForSet } from "@/lib/album-sets";
import { pathKey, pathLabel } from "@/lib/path-choice";
import type { Kanji } from "@/lib/types";
import QuizClient from "./quiz-client";

export const metadata = {
  title: "Kanji Quiz — KanjiJourney Demo",
  description:
    "Test your kanji knowledge with multiple-choice reading and meaning quizzes.",
};

export default async function QuizPage({
  searchParams,
}: {
  searchParams: Promise<{ set?: string; level?: string }>;
}) {
  const params = await searchParams;
  // The school grades are the main path, JLPT an extra option (Jay 12-18 18:44, 18:5x).
  const key = pathKey(params);
  const label = pathLabel(key);
  const kanji: Kanji[] = kanjiForSet(key);

  return (
    <main className="min-h-screen bg-paper text-ink">
      <div className="mx-auto max-w-2xl px-4 py-8">
        <header className="mb-8 text-center">
          <Link href="/" className="text-sm text-muted hover:text-muted">
            &larr; Home
          </Link>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">漢字 Kanji Quiz</h1>
          <p className="mt-2 text-muted">
            {label} — {kanji.length} kanji
          </p>
        </header>
        <QuizClient kanjiPool={kanji} label={label} pathKey={key} />
      </div>
    </main>
  );
}
