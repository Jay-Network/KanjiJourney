"use client";

import { useState } from "react";
import type { Kanji, JlptLevel } from "@/lib/types";

type View = "grid" | "flashcard";

export default function BrowseClient({
  kanjiList,
  level,
}: {
  kanjiList: Kanji[];
  level: JlptLevel;
}) {
  const [view, setView] = useState<View>("grid");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const openDetail = (index: number) => {
    setSelectedIndex(index);
  };

  const startFlashcards = (startIndex = 0) => {
    setFlashcardIndex(startIndex);
    setFlipped(false);
    setView("flashcard");
  };

  if (view === "flashcard") {
    const k = kanjiList[flashcardIndex];
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              setView("grid");
              setSelectedIndex(null);
            }}
            className="text-sm text-slate-400 hover:text-white"
          >
            &larr; Back to grid
          </button>
          <span className="text-sm text-slate-500">
            {flashcardIndex + 1} / {kanjiList.length}
          </span>
        </div>

        <div className="h-1 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all"
            style={{
              width: `${((flashcardIndex + 1) / kanjiList.length) * 100}%`,
            }}
          />
        </div>

        <button
          onClick={() => setFlipped((f) => !f)}
          className="w-full cursor-pointer rounded-2xl border border-white/10 bg-white/5 p-10 text-center backdrop-blur transition hover:bg-white/10"
        >
          {!flipped ? (
            <>
              <p className="text-9xl font-light">{k.literal}</p>
              <p className="mt-6 text-sm text-slate-500">Tap to reveal</p>
            </>
          ) : (
            <>
              <p className="text-7xl font-light">{k.literal}</p>
              <div className="mt-6 space-y-2">
                <p className="text-lg font-semibold">
                  {k.meanings.join(", ")}
                </p>
                {k.onReadings.length > 0 && (
                  <p className="text-slate-400">
                    <span className="text-xs text-slate-600">ON</span>{" "}
                    {k.onReadings.join("、")}
                  </p>
                )}
                {k.kunReadings.length > 0 && (
                  <p className="text-slate-400">
                    <span className="text-xs text-slate-600">KUN</span>{" "}
                    {k.kunReadings.join("、")}
                  </p>
                )}
                <p className="text-xs text-slate-600">
                  {k.strokeCount} strokes
                  {k.grade ? ` · Grade ${k.grade}` : ""}
                  {k.frequency ? ` · #${k.frequency} freq` : ""}
                </p>
              </div>
            </>
          )}
        </button>

        <div className="flex justify-center gap-3">
          <button
            onClick={() => {
              setFlashcardIndex((i) => Math.max(0, i - 1));
              setFlipped(false);
            }}
            disabled={flashcardIndex === 0}
            className="rounded-xl border border-white/10 px-6 py-3 font-medium transition hover:bg-white/10 disabled:opacity-30"
          >
            Previous
          </button>
          <button
            onClick={() => {
              setFlashcardIndex((i) =>
                Math.min(kanjiList.length - 1, i + 1)
              );
              setFlipped(false);
            }}
            disabled={flashcardIndex === kanjiList.length - 1}
            className="rounded-xl bg-indigo-600 px-6 py-3 font-medium transition hover:bg-indigo-500 disabled:opacity-30"
          >
            Next
          </button>
        </div>

        <LevelPicker current={level} base="/browse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <LevelPicker current={level} base="/browse" />
        <button
          onClick={() => startFlashcards()}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium transition hover:bg-indigo-500"
        >
          Flashcards
        </button>
      </div>

      <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-10">
        {kanjiList.map((k, i) => (
          <button
            key={k.id}
            onClick={() => openDetail(i)}
            className={`rounded-lg border p-2 text-center text-2xl transition ${
              selectedIndex === i
                ? "border-indigo-500 bg-indigo-500/20"
                : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
            }`}
          >
            {k.literal}
          </button>
        ))}
      </div>

      {selectedIndex !== null && (
        <KanjiDetail
          kanji={kanjiList[selectedIndex]}
          onClose={() => setSelectedIndex(null)}
          onFlashcard={() => startFlashcards(selectedIndex)}
        />
      )}
    </div>
  );
}

function KanjiDetail({
  kanji,
  onClose,
  onFlashcard,
}: {
  kanji: Kanji;
  onClose: () => void;
  onFlashcard: () => void;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-6">
          <span className="text-6xl">{kanji.literal}</span>
          <div>
            <h3 className="text-xl font-semibold">
              {kanji.meanings.join(", ")}
            </h3>
            {kanji.onReadings.length > 0 && (
              <p className="mt-1 text-slate-400">
                <span className="text-xs text-slate-600">ON</span>{" "}
                {kanji.onReadings.join("、")}
              </p>
            )}
            {kanji.kunReadings.length > 0 && (
              <p className="text-slate-400">
                <span className="text-xs text-slate-600">KUN</span>{" "}
                {kanji.kunReadings.join("、")}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-slate-500 hover:text-white"
        >
          &times;
        </button>
      </div>
      <div className="mt-4 flex items-center gap-4 text-sm text-slate-500">
        <span>{kanji.strokeCount} strokes</span>
        {kanji.grade && <span>Grade {kanji.grade}</span>}
        {kanji.frequency && <span>Freq #{kanji.frequency}</span>}
        <span>JLPT N{kanji.jlpt}</span>
        <button
          onClick={onFlashcard}
          className="ml-auto text-indigo-400 hover:text-indigo-300"
        >
          Start flashcards from here &rarr;
        </button>
      </div>
    </div>
  );
}

function LevelPicker({
  current,
  base,
}: {
  current: JlptLevel;
  base: string;
}) {
  return (
    <div className="flex gap-2">
      {([5, 4, 3, 2, 1] as JlptLevel[]).map((l) => (
        <a
          key={l}
          href={`${base}?level=${l}`}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            l === current
              ? "bg-indigo-600 text-white"
              : "border border-white/10 text-slate-400 hover:bg-white/10"
          }`}
        >
          N{l}
        </a>
      ))}
    </div>
  );
}
