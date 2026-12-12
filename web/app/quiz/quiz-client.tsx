"use client";

import Link from "next/link";
import { useState, useCallback } from "react";
import type { Kanji, JlptLevel, QuizQuestion } from "@/lib/types";
import { generateQuiz } from "@/lib/quiz";
import { recordQuizResult, useProgress } from "@/lib/progress";

const QUIZ_SIZE = 10;

type Phase = "ready" | "question" | "feedback" | "results";

interface QuizState {
  questions: QuizQuestion[];
  currentIndex: number;
  answers: (boolean | null)[];
  phase: Phase;
  selectedChoice: string | null;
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
      setState((s) => ({ ...s, phase: "results" }));
    } else {
      setState((s) => ({
        ...s,
        currentIndex: nextIdx,
        phase: "question",
        selectedChoice: null,
      }));
    }
  }, [state]);

  if (state.phase === "ready") {
    return (
      <div className="space-y-6 text-center">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur">
          <p className="text-6xl">漢</p>
          <h2 className="mt-4 text-xl font-semibold">
            JLPT N{level} Kanji Quiz
          </h2>
          <p className="mt-2 text-slate-400">
            {QUIZ_SIZE} questions — reading &amp; meaning
          </p>
          <button
            onClick={startQuiz}
            className="mt-6 rounded-xl bg-indigo-600 px-8 py-3 font-semibold transition hover:bg-indigo-500"
          >
            Start Quiz
          </button>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
          <h3 className="font-semibold text-slate-300">Your Progress</h3>
          <div className="mt-3 grid grid-cols-3 gap-4 text-center">
            <Stat label="Quizzes" value={progress.totalQuizzes} />
            <Stat
              label="Accuracy"
              value={
                progress.totalAnswered > 0
                  ? `${Math.round((progress.totalCorrect / progress.totalAnswered) * 100)}%`
                  : "—"
              }
            />
            <Stat label="Streak" value={`${progress.streak}🔥`} />
          </div>
          <p className="mt-3 text-sm text-slate-500">
            {progress.kanjiSeen.length} kanji encountered
          </p>
        </div>

        <LevelPicker current={level} />

        <p className="text-xs text-slate-600">
          Progress saved locally in your browser. No account needed.
        </p>
      </div>
    );
  }

  if (state.phase === "results") {
    const correct = state.answers.filter(Boolean).length;
    const pct = Math.round((correct / state.questions.length) * 100);
    return (
      <div className="space-y-6 text-center">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur">
          <p className="text-5xl">{pct >= 80 ? "🎉" : pct >= 50 ? "👍" : "💪"}</p>
          <h2 className="mt-4 text-2xl font-bold">
            {correct}/{state.questions.length} correct
          </h2>
          <p className="mt-1 text-lg text-slate-400">{pct}%</p>

          <div className="mt-6 flex justify-center gap-4">
            <button
              onClick={startQuiz}
              className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold transition hover:bg-indigo-500"
            >
              Try Again
            </button>
            <Link
              href="/"
              className="rounded-xl border border-white/20 px-6 py-3 font-semibold transition hover:bg-white/10"
            >
              Home
            </Link>
          </div>
        </div>

        <div className="space-y-2 text-left">
          <h3 className="font-semibold text-slate-300">Review</h3>
          {state.questions.map((q, i) => (
            <div
              key={q.kanji.id}
              className={`flex items-center gap-3 rounded-lg border p-3 ${
                state.answers[i]
                  ? "border-green-500/30 bg-green-500/5"
                  : "border-red-500/30 bg-red-500/5"
              }`}
            >
              <span className="text-2xl">{q.kanji.literal}</span>
              <div className="flex-1 text-sm">
                <p>
                  {q.mode === "reading" ? "Reading" : "Meaning"}:{" "}
                  <strong>{q.correctAnswer}</strong>
                </p>
                <p className="text-slate-500">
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
      <div className="flex items-center justify-between text-sm text-slate-400">
        <span>
          {state.currentIndex + 1} / {state.questions.length}
        </span>
        <span>{q.mode === "reading" ? "Reading" : "Meaning"}</span>
      </div>

      <div className="h-1 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-indigo-500 transition-all"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center backdrop-blur">
        <p className="text-8xl font-light">{q.kanji.literal}</p>
        <p className="mt-4 text-sm text-slate-400">
          {q.mode === "reading"
            ? "What is the reading?"
            : "What does this kanji mean?"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {q.choices.map((choice) => {
          let style =
            "rounded-xl border border-white/10 bg-white/5 p-4 text-center font-medium transition";

          if (state.phase === "feedback") {
            if (choice === q.correctAnswer) {
              style =
                "rounded-xl border border-green-500 bg-green-500/20 p-4 text-center font-medium";
            } else if (
              choice === state.selectedChoice &&
              choice !== q.correctAnswer
            ) {
              style =
                "rounded-xl border border-red-500 bg-red-500/20 p-4 text-center font-medium";
            } else {
              style =
                "rounded-xl border border-white/5 bg-white/5 p-4 text-center font-medium opacity-50";
            }
          } else {
            style += " cursor-pointer hover:bg-white/10 hover:border-white/20";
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
          className="w-full rounded-xl bg-indigo-600 py-3 font-semibold transition hover:bg-indigo-500"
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
      <p className="text-xs text-slate-500">{label}</p>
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
          className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
            l === current
              ? "bg-indigo-600 text-white"
              : "border border-white/10 text-slate-400 hover:bg-white/10"
          }`}
        >
          N{l}
        </Link>
      ))}
    </div>
  );
}
