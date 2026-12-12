import Link from "next/link";
import { getRadicals } from "@/lib/data";
import RadicalsClient from "./radicals-client";

export const metadata = {
  title: "Radicals — KanjiJourney Demo",
  description:
    "Browse 247 kanji radicals organized by stroke count with meanings and example kanji.",
};

export default function RadicalsPage() {
  const radicals = getRadicals();
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 text-white">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <header className="mb-8 text-center">
          <Link href="/" className="text-sm text-slate-500 hover:text-slate-300">
            &larr; Home
          </Link>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Radicals</h1>
          <p className="mt-2 text-slate-400">
            {radicals.length} radicals by stroke count
          </p>
        </header>
        <RadicalsClient radicals={radicals} />
      </div>
    </main>
  );
}
