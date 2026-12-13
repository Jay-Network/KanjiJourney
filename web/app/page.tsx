import { getKanjiIndex, getVocabIndex } from "@/lib/data";
import Link from "next/link";

export default function Home() {
  const kanjiIndex = getKanjiIndex();
  const vocabIndex = getVocabIndex();

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 text-white">
      <div className="mx-auto max-w-2xl px-4 py-8">
        <header className="text-center">
          <h1 className="text-5xl font-bold tracking-tight">
            漢字<span className="text-indigo-400">Journey</span>
          </h1>
          <p className="mt-3 text-lg text-slate-400">
            Meet a kanji. Make a friend. Watch it grow.
          </p>
        </header>

        <div className="mt-10 grid gap-4">
          <Link href="/album" className="group rounded-2xl border border-violet-400/60 bg-violet-500/15 p-6 transition hover:bg-violet-500/25">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">My Kanji Album</h2>
                <p className="mt-1 text-sm text-slate-300">Catch new kanji and help your collection grow.</p>
                <p className="mt-3 text-xs font-semibold text-violet-200">N5 · Practice set A →</p>
              </div>
              <span className="text-4xl" aria-hidden="true">✦</span>
            </div>
          </Link>
          <Link
            href="/quiz?level=5"
            className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur transition hover:border-indigo-500/30 hover:bg-white/10"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Kanji Quiz</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Test your reading and meaning knowledge
                </p>
              </div>
              <span className="text-4xl transition group-hover:scale-110">
                漢
              </span>
            </div>
          </Link>

          <Link
            href="/browse?level=5"
            className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur transition hover:border-indigo-500/30 hover:bg-white/10"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Browse &amp; Flashcards</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Explore kanji by JLPT level with flashcard mode
                </p>
              </div>
              <span className="text-4xl transition group-hover:scale-110">
                覧
              </span>
            </div>
          </Link>

          <Link
            href="/vocabulary?level=5"
            className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur transition hover:border-indigo-500/30 hover:bg-white/10"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Vocabulary</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Search and browse 25,000+ words by JLPT level
                </p>
              </div>
              <span className="text-4xl transition group-hover:scale-110">
                語
              </span>
            </div>
          </Link>

          <Link
            href="/kana"
            className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur transition hover:border-indigo-500/30 hover:bg-white/10"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Kana Reference</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Hiragana &amp; Katakana charts
                </p>
              </div>
              <span className="text-4xl transition group-hover:scale-110">
                あ
              </span>
            </div>
          </Link>

          <Link
            href="/radicals"
            className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur transition hover:border-indigo-500/30 hover:bg-white/10"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Radicals</h2>
                <p className="mt-1 text-sm text-slate-400">
                  247 radicals by stroke count with example kanji
                </p>
              </div>
              <span className="text-4xl transition group-hover:scale-110">
                部
              </span>
            </div>
          </Link>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 opacity-60 backdrop-blur">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Writing Practice</h2>
                <p className="mt-1 text-sm text-slate-400">Coming soon</p>
              </div>
              <span className="text-4xl">書</span>
            </div>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
          <h3 className="font-semibold text-slate-300">Content</h3>
          <div className="mt-3 grid grid-cols-2 gap-4 text-center sm:grid-cols-4">
            <ContentStat
              value={kanjiIndex.totalWithJlpt.toLocaleString()}
              label="Kanji"
            />
            <ContentStat
              value={vocabIndex.total.toLocaleString()}
              label="Vocabulary"
            />
            <ContentStat value="247" label="Radicals" />
            <ContentStat value="208" label="Kana" />
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs text-slate-500">
            {Object.entries(kanjiIndex.levels).map(([level, count]) => (
              <span
                key={level}
                className="rounded-full border border-white/10 px-3 py-1"
              >
                {level}: {count} kanji
              </span>
            ))}
          </div>
        </div>

        <footer className="mt-12 text-center text-xs text-slate-600">
          <p>
            No account needed. Progress saved in your
            browser.
          </p>
        </footer>
      </div>
    </main>
  );
}

function ContentStat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="text-2xl font-bold text-indigo-400">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
