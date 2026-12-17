"use client";

import { useState } from "react";
import { freeCue, gradeBonus, type BonusQuestion, type BonusResult } from "@/lib/quiz-bonus";
import { samplePath, type Point } from "@/lib/writing";
import WritingPad from "./writing-pad";

/**
 * One writing question at the end of a quiz (Jay, admin chat 12-14). Stroke order: trace the kanji on its
 * outline, each stroke in its order. Free writing: write it from memory, from its meaning and readings.
 * Same words as the Android quiz.
 */
export default function QuizBonusQuestion({ question, index, total, onDone }: {
  question: BonusQuestion; index: number; total: number; onDone: (result: BonusResult) => void;
}) {
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [right, setRight] = useState<boolean | null>(null);
  const order = question.kind === "order";
  const cue = freeCue(question.kanji);
  const checked = right !== null;

  function check() {
    if (checked || !strokes.length) return;
    setRight(gradeBonus(question.kind, strokes, question.paths.map(samplePath)));
  }

  return <div className="space-y-3">
    <div className="flex items-center justify-between text-sm text-muted">
      <span>Bonus {index + 1} of {total}</span>
      <span className="font-semibold text-accent">{question.points} points</span>
    </div>
    <div className="rounded-sm border border-line bg-card px-5 py-4 text-center">
      <h2 className="text-lg font-semibold">{order ? "Write the strokes in order" : "Write from memory"}</h2>
      {order
        ? <p className="mt-1 text-sm text-muted">Trace <span className="font-kanji text-base text-ink" lang="ja">{question.kanji.literal}</span> on its outline, each stroke in its order and direction.</p>
        : <div className="mt-2 text-sm">
            <p><span className="text-muted">Meaning:</span> <strong>{cue.meaning}</strong></p>
            {cue.reading && <p className="mt-1"><span className="text-muted">Reading:</span> <strong lang="ja">{cue.reading}</strong></p>}
          </div>}
    </div>
    <div className="mx-auto max-w-[260px]">
      <WritingPad paths={order || checked ? question.paths : undefined} strokes={strokes} onChange={setStrokes}
        disabled={checked} label={order ? `Write ${question.kanji.literal} here, stroke by stroke` : "Write the kanji here"} />
    </div>
    {!checked && <>
      <p className="text-center text-xs text-muted">{strokes.length} {strokes.length === 1 ? "stroke" : "strokes"}{order ? ` of ${question.paths.length}` : ""}</p>
      <div className="grid grid-cols-[1fr_1fr_1.4fr] gap-2">
        <button type="button" className="min-h-11 rounded-sm border border-line bg-card px-3 disabled:opacity-45"
          onClick={() => setStrokes(strokes.slice(0, -1))} disabled={!strokes.length} aria-label="Undo stroke">Undo</button>
        <button type="button" className="min-h-11 rounded-sm border border-line bg-card px-3 disabled:opacity-45"
          onClick={() => setStrokes([])} disabled={!strokes.length} aria-label="Clear drawing">Clear</button>
        <button type="button" className="min-h-11 rounded-sm bg-accent px-3 font-semibold text-paper transition hover:bg-accent-deep disabled:opacity-45"
          onClick={check} disabled={!strokes.length}>Check answer</button>
      </div>
      <button type="button" className="flex min-h-11 w-full items-center justify-center text-sm text-muted"
        onClick={() => onDone({ kind: question.kind, earned: 0, skipped: true })}>Skip</button>
    </>}
    {checked && <>
      <div className={`rounded-sm border bg-wash p-4 text-center ${right ? "border-ink" : "border-accent"}`} aria-live="polite">
        <p className="text-lg font-semibold">{right ? `Correct! +${question.points} points` : "Not quite. 0 points"}</p>
        {!right && <p className="mt-1 text-sm text-muted">The kanji was <span className="font-kanji text-xl text-ink" lang="ja">{question.kanji.literal}</span>{order ? ": follow the outline, one stroke at a time, in order." : "."}</p>}
      </div>
      <button type="button" className="w-full rounded-sm bg-accent py-3 font-semibold text-paper transition hover:bg-accent-deep"
        onClick={() => onDone({ kind: question.kind, earned: right ? question.points : 0, skipped: false })}>
        {index + 1 < total ? "Next" : "See Results"}</button>
    </>}
  </div>;
}
