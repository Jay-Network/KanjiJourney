import Link from "next/link";
import { getKana } from "@/lib/data";
import KanaClient from "./kana-client";

export const metadata = {
  title: "Kana Chart — KanjiJourney Demo",
  description:
    "Complete hiragana and katakana reference charts with romanization.",
};

export default function KanaPage() {
  const kana = getKana();
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 text-white">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <header className="mb-8 text-center">
          <Link href="/" className="text-sm text-slate-500 hover:text-slate-300">
            &larr; Home
          </Link>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Kana Reference
          </h1>
          <p className="mt-2 text-slate-400">
            {kana.length} characters — Hiragana &amp; Katakana
          </p>
        </header>
        <KanaClient kanaList={kana} />
      </div>
    </main>
  );
}
