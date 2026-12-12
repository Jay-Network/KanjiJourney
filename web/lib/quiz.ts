import type { Kanji, QuizQuestion } from "./types";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickDistractors(
  pool: Kanji[],
  correct: Kanji,
  getAnswer: (k: Kanji) => string,
  count: number
): string[] {
  const correctAnswer = getAnswer(correct);
  const candidates = pool.filter(
    (k) => k.id !== correct.id && getAnswer(k) !== correctAnswer
  );
  const shuffled = shuffle(candidates);
  const seen = new Set<string>([correctAnswer]);
  const result: string[] = [];
  for (const c of shuffled) {
    const val = getAnswer(c);
    if (!seen.has(val)) {
      seen.add(val);
      result.push(val);
      if (result.length >= count) break;
    }
  }
  return result;
}

export function generateQuiz(
  kanjiList: Kanji[],
  count: number
): QuizQuestion[] {
  const selected = shuffle(kanjiList).slice(0, count);
  return selected.map((kanji) => {
    const mode: "reading" | "meaning" = Math.random() < 0.5 ? "reading" : "meaning";

    const getAnswer =
      mode === "reading"
        ? (k: Kanji) => k.onReadings[0] || k.kunReadings[0] || ""
        : (k: Kanji) => k.meanings[0] || "";

    const correctAnswer = getAnswer(kanji);
    const distractors = pickDistractors(kanjiList, kanji, getAnswer, 3);
    const choices = shuffle([correctAnswer, ...distractors]);

    return { kanji, correctAnswer, choices, mode };
  });
}

export function generateReadingQuiz(
  kanjiList: Kanji[],
  count: number
): QuizQuestion[] {
  const selected = shuffle(kanjiList).slice(0, count);
  return selected.map((kanji) => {
    const getAnswer = (k: Kanji) => k.onReadings[0] || k.kunReadings[0] || "";
    const correctAnswer = getAnswer(kanji);
    const distractors = pickDistractors(kanjiList, kanji, getAnswer, 3);
    return {
      kanji,
      correctAnswer,
      choices: shuffle([correctAnswer, ...distractors]),
      mode: "reading" as const,
    };
  });
}

export function generateMeaningQuiz(
  kanjiList: Kanji[],
  count: number
): QuizQuestion[] {
  const selected = shuffle(kanjiList).slice(0, count);
  return selected.map((kanji) => {
    const getAnswer = (k: Kanji) => k.meanings[0] || "";
    const correctAnswer = getAnswer(kanji);
    const distractors = pickDistractors(kanjiList, kanji, getAnswer, 3);
    return {
      kanji,
      correctAnswer,
      choices: shuffle([correctAnswer, ...distractors]),
      mode: "meaning" as const,
    };
  });
}
