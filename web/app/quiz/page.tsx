import Link from "next/link";
import { getKanjiByLevel } from "@/lib/data";
import type { Kanji, JlptLevel } from "@/lib/types";
import QuizClient from "./quiz-client";

export const metadata = {
  title: "Kanji Quiz — KanjiJourney Demo",
  description:
    "Test your kanji knowledge with multiple-choice reading and meaning quizzes.",
};

export default async function QuizPage({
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
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 text-white">
      <div className="mx-auto max-w-2xl px-4 py-8">
        <header className="mb-8 text-center">
          <Link href="/" className="text-sm text-slate-500 hover:text-slate-300">
            &larr; Home
          </Link>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">漢字 Kanji Quiz</h1>
          <p className="mt-2 text-slate-400">
            JLPT N{level} — {kanji.length} kanji
          </p>
        </header>
        <QuizClient kanjiPool={kanji} level={level} />
      </div>
    </main>
  );
}
