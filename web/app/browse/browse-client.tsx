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
            className="text-sm text-muted hover:text-ink"
          >
            &larr; Back to grid
          </button>
          <span className="text-sm text-muted">
            {flashcardIndex + 1} / {kanjiList.length}
          </span>
        </div>

        <div className="h-1 overflow-hidden rounded-full bg-line">
          <div
            className="h-full rounded-full bg-accent text-paper transition-all"
            style={{
              width: `${((flashcardIndex + 1) / kanjiList.length) * 100}%`,
            }}
          />
        </div>

        <button
          onClick={() => setFlipped((f) => !f)}
          className="w-full cursor-pointer rounded-sm border border-line bg-card p-10 text-center  transition hover:bg-card"
        >
          {!flipped ? (
            <>
              <p className="font-kanji text-9xl font-light">{k.literal}</p>
              <p className="mt-6 text-sm text-muted">Tap to reveal</p>
            </>
          ) : (
            <>
              <p className="font-kanji text-7xl font-light">{k.literal}</p>
              <div className="mt-6 space-y-2">
                <p className="text-lg font-semibold">
                  {k.meanings.join(", ")}
                </p>
                {k.onReadings.length > 0 && (
                  <p className="text-muted">
                    <span className="text-xs text-muted">ON</span>{" "}
                    {k.onReadings.join("、")}
                  </p>
                )}
                {k.kunReadings.length > 0 && (
                  <p className="text-muted">
                    <span className="text-xs text-muted">KUN</span>{" "}
                    {k.kunReadings.join("、")}
                  </p>
                )}
                <p className="text-xs text-muted">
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
            className="rounded-sm border border-line px-6 py-3 font-medium transition hover:bg-card disabled:opacity-30"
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
            className="rounded-sm bg-accent text-paper px-6 py-3 font-medium transition hover:bg-accent-deep disabled:opacity-30"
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
          className="rounded-sm bg-accent text-paper px-4 py-2 text-sm font-medium transition hover:bg-accent-deep"
        >
          Flashcards
        </button>
      </div>

      <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-10">
        {kanjiList.map((k, i) => (
          <button
            key={k.id}
            onClick={() => openDetail(i)}
            className={`rounded-sm border p-2 font-kanji text-center text-2xl transition ${
              selectedIndex === i
                ? "border-accent bg-wash"
                : "border-line bg-card hover:border-line hover:bg-card"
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
    <div className="rounded-sm border border-line bg-card p-6 ">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-6">
          <span className="font-kanji text-6xl">{kanji.literal}</span>
          <div>
            <h3 className="text-xl font-semibold">
              {kanji.meanings.join(", ")}
            </h3>
            {kanji.onReadings.length > 0 && (
              <p className="mt-1 text-muted">
                <span className="text-xs text-muted">ON</span>{" "}
                {kanji.onReadings.join("、")}
              </p>
            )}
            {kanji.kunReadings.length > 0 && (
              <p className="text-muted">
                <span className="text-xs text-muted">KUN</span>{" "}
                {kanji.kunReadings.join("、")}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-muted hover:text-ink"
        >
          &times;
        </button>
      </div>
      <div className="mt-4 flex items-center gap-4 text-sm text-muted">
        <span>{kanji.strokeCount} strokes</span>
        {kanji.grade && <span>Grade {kanji.grade}</span>}
        {kanji.frequency && <span>Freq #{kanji.frequency}</span>}
        <span>JLPT N{kanji.jlpt}</span>
        <button
          onClick={onFlashcard}
          className="ml-auto text-accent hover:text-accent"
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
          className={`rounded-sm px-3 py-1.5 text-sm font-medium transition ${
            l === current
              ? "bg-accent text-paper"
              : "border border-line text-muted hover:bg-card"
          }`}
        >
          N{l}
        </a>
      ))}
    </div>
  );
}
