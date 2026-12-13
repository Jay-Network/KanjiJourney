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
    <main className="min-h-screen bg-paper text-ink">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <header className="mb-8 text-center">
          <Link href="/" className="text-sm text-muted hover:text-muted">
            &larr; Home
          </Link>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Kana Reference
          </h1>
          <p className="mt-2 text-muted">
            {kana.length} characters — Hiragana &amp; Katakana
          </p>
        </header>
        <KanaClient kanaList={kana} />
      </div>
    </main>
  );
}
