"use client";

import Link from "next/link";
import { useState, useCallback } from "react";
import type { Kanji, JlptLevel, QuizQuestion } from "@/lib/types";
import { generateQuiz } from "@/lib/quiz";
import { recordQuizResult, useProgress } from "@/lib/progress";
import { pickBonus, quizScore, type BonusQuestion, type BonusResult } from "@/lib/quiz-bonus";
import QuizBonusQuestion from "@/components/quiz-bonus-question";

const QUIZ_SIZE = 10;

type Phase = "ready" | "question" | "feedback" | "bonus" | "results";

interface QuizState {
  questions: QuizQuestion[];
  currentIndex: number;
  answers: (boolean | null)[];
  phase: Phase;
  selectedChoice: string | null;
  /** Two writing questions after the ten choices: stroke order (25) and free writing (40). */
  bonus: BonusQuestion[];
  bonusResults: BonusResult[];
}

export default function QuizClient({
  kanjiPool,
  level,
}: {
  kanjiPool: Kanji[];
  level: JlptLevel;
}) {
  const [state, setState] = useState<QuizState>({
    questions: [],
    currentIndex: 0,
    answers: [],
    phase: "ready",
    selectedChoice: null,
    bonus: [],
    bonusResults: [],
  });

  const progress = useProgress();

  const startQuiz = useCallback(() => {
    const questions = generateQuiz(kanjiPool, QUIZ_SIZE);
    setState({
      questions,
      currentIndex: 0,
      answers: new Array(questions.length).fill(null),
      phase: "question",
      selectedChoice: null,
      bonus: pickBonus(questions),
      bonusResults: [],
    });
  }, [kanjiPool]);

  const selectAnswer = useCallback(
    (choice: string) => {
      if (state.phase !== "question") return;
      const q = state.questions[state.currentIndex];
      const isCorrect = choice === q.correctAnswer;
      const newAnswers = [...state.answers];
      newAnswers[state.currentIndex] = isCorrect;

      setState((s) => ({
        ...s,
        answers: newAnswers,
        phase: "feedback",
        selectedChoice: choice,
      }));
    },
    [state]
  );

  const nextQuestion = useCallback(() => {
    const nextIdx = state.currentIndex + 1;
    if (nextIdx >= state.questions.length) {
      const correct = state.answers.filter(Boolean).length;
      const kanjiIds = state.questions.map((q) => q.kanji.id);
      recordQuizResult(correct, state.questions.length, kanjiIds);
      setState((s) => ({ ...s, phase: s.bonus.length ? "bonus" : "results" }));
    } else {
      setState((s) => ({
        ...s,
        currentIndex: nextIdx,
        phase: "question",
        selectedChoice: null,
      }));
    }
  }, [state]);

  if (state.phase === "bonus") {
    const index = state.bonusResults.length;
    return <QuizBonusQuestion key={index} question={state.bonus[index]} index={index} total={state.bonus.length}
      onDone={(result) => setState((s) => {
        const bonusResults = [...s.bonusResults, result];
        return { ...s, bonusResults, phase: bonusResults.length < s.bonus.length ? "bonus" : "results" };
      })} />;
  }

  if (state.phase === "ready") {
    return (
      <div className="space-y-6 text-center">
        <div className="rounded-sm border border-line bg-card p-8 ">
          <p className="font-kanji text-6xl">漢</p>
          <h2 className="mt-4 text-xl font-semibold">
            JLPT N{level} Kanji Quiz
          </h2>
          <p className="mt-2 text-muted">
            {QUIZ_SIZE} questions — reading &amp; meaning, then 2 writing bonuses
          </p>
          <button
            onClick={startQuiz}
            className="mt-6 rounded-sm bg-accent text-paper px-8 py-3 font-semibold transition hover:bg-accent-deep"
          >
            Start Quiz
          </button>
        </div>

        <details className="border-t border-line pt-3">
          <summary className="info-toggle flex min-h-11 w-11 items-center justify-center" aria-label="Your quiz progress">i</summary>
          <h3 className="font-semibold text-muted">Your Progress</h3>
          <div className="mt-3 grid grid-cols-2 gap-4 text-center">
            <Stat label="Quizzes" value={progress.totalQuizzes} />
            <Stat
              label="Accuracy"
              value={
                progress.totalAnswered > 0
                  ? `${Math.round((progress.totalCorrect / progress.totalAnswered) * 100)}%`
                  : "—"
              }
            />
          </div>
          <p className="mt-3 text-sm text-muted">
            {progress.kanjiSeen.length} kanji encountered
          </p>
          <p className="mt-2 text-xs text-muted">Progress saved locally in your browser. No account needed.</p>
        </details>

        <LevelPicker current={level} />
        <Link href="/placement" className="inline-flex min-h-11 items-center text-sm text-accent">Not sure which level? Find your level →</Link>


      </div>
    );
  }

  if (state.phase === "results") {
    const correct = state.answers.filter(Boolean).length;
    const pct = Math.round((correct / state.questions.length) * 100);
    const { score, max } = quizScore(state.answers, state.bonus, state.bonusResults);
    return (
      <div className="space-y-6 text-center">
        <div className="rounded-sm border border-line bg-card p-8 ">
          <h2 className="mt-4 text-3xl font-bold">
            {score}/{max} <span className="text-lg font-semibold text-muted">points</span>
          </h2>
          <p className="mt-1 text-muted">
            {correct}/{state.questions.length} correct · {pct}%
          </p>

          <div className="mt-6 flex justify-center gap-4">
            <button
              onClick={startQuiz}
              className="rounded-sm bg-accent text-paper px-6 py-3 font-semibold transition hover:bg-accent-deep"
            >
              Try Again
            </button>
            <Link
              href="/"
              className="rounded-sm border border-line px-6 py-3 font-semibold transition hover:bg-card"
            >
              Home
            </Link>
          </div>
        </div>

        <div className="space-y-2 text-left">
          <h3 className="font-semibold text-muted">Review</h3>
          {state.bonus.map((b, i) => {
            const r = state.bonusResults[i];
            return (
              <div key={b.kind} className={`flex items-center gap-3 rounded-sm border bg-wash p-3 ${r?.earned ? "border-ink" : "border-accent"}`}>
                <span className="font-kanji text-2xl" lang="ja">{b.kanji.literal}</span>
                <div className="flex-1 text-sm">
                  <p><strong>{b.kind === "order" ? "Write the strokes in order" : "Write from memory"}</strong></p>
                  <p className="text-muted">{r?.skipped ? "Skipped" : r?.earned ? `+${r.earned} points` : "0 points"} of {b.points}</p>
                </div>
                <span>{r?.earned ? "✓" : "✗"}</span>
              </div>
            );
          })}
          {state.questions.map((q, i) => (
            <div
              key={q.kanji.id}
              className={`flex items-center gap-3 rounded-sm border p-3 ${
                state.answers[i]
                  ? "border-ink bg-wash"
                  : "border-accent bg-wash"
              }`}
            >
              <span className="font-kanji text-2xl">{q.kanji.literal}</span>
              <div className="flex-1 text-sm">
                <p>
                  {q.mode === "reading" ? "Reading" : "Meaning"}:{" "}
                  <strong>{q.correctAnswer}</strong>
                </p>
                <p className="text-muted">
                  {q.kanji.meanings.join(", ")} — {q.kanji.onReadings.join(", ")}
                </p>
              </div>
              <span>{state.answers[i] ? "✓" : "✗"}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const q = state.questions[state.currentIndex];
  const progressPct = ((state.currentIndex + 1) / state.questions.length) * 100;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          {state.currentIndex + 1} / {state.questions.length}
        </span>
        <span>{q.mode === "reading" ? "Reading" : "Meaning"}</span>
      </div>

      <div className="h-1 overflow-hidden rounded-full bg-line">
        <div
          className="h-full rounded-full bg-accent text-paper transition-all"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="rounded-sm border border-line bg-card p-8 text-center ">
        <p className="font-kanji text-8xl font-light">{q.kanji.literal}</p>
        <p className="mt-4 text-sm text-muted">
          {q.mode === "reading"
            ? "What is the reading?"
            : "What does this kanji mean?"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {q.choices.map((choice) => {
          let style =
            "rounded-sm border border-line bg-card p-4 text-center font-medium transition";

          if (state.phase === "feedback") {
            if (choice === q.correctAnswer) {
              style =
                "rounded-sm border border-ink bg-wash p-4 text-center font-medium";
            } else if (
              choice === state.selectedChoice &&
              choice !== q.correctAnswer
            ) {
              style =
                "rounded-sm border border-accent bg-wash p-4 text-center font-medium";
            } else {
              style =
                "rounded-sm border border-line bg-card p-4 text-center font-medium opacity-50";
            }
          } else {
            style += " cursor-pointer hover:bg-card hover:border-line";
          }

          return (
            <button
              key={choice}
              onClick={() => selectAnswer(choice)}
              disabled={state.phase === "feedback"}
              className={style}
            >
              {choice}
            </button>
          );
        })}
      </div>

      {state.phase === "feedback" && (
        <button
          onClick={nextQuestion}
          className="w-full rounded-sm bg-accent text-paper py-3 font-semibold transition hover:bg-accent-deep"
        >
          {state.currentIndex + 1 < state.questions.length
            ? "Next"
            : "See Results"}
        </button>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}

function LevelPicker({ current }: { current: JlptLevel }) {
  return (
    <div className="flex justify-center gap-2">
      {([5, 4, 3, 2, 1] as JlptLevel[]).map((l) => (
        <Link
          key={l}
          href={`/quiz?level=${l}`}
          className={`rounded-sm px-4 py-2 text-sm font-medium transition ${
            l === current
              ? "bg-accent text-paper"
              : "border border-line text-muted hover:bg-card"
          }`}
        >
          N{l}
        </Link>
      ))}
    </div>
  );
}
