import { gradeWriting } from "./freehand";
import { matchesStroke, strokePaths, type Point } from "./writing";
import type { Kanji } from "./types";

// Writing bonus at the end of each quiz (Jay, admin chat 12-14: "Can we have higher score questions at the
// end of each quiz that involve writing? One is guessing the stroke order, another is writing free form").
// Same rules as the Android app: 10 points per choice question, then stroke order for 25 and free writing
// for 40. Answer accuracy stays separate from the score.

export const POINTS = { choice: 10, order: 25, free: 40 } as const;

export type BonusKind = "order" | "free";
export type BonusQuestion = { kind: BonusKind; kanji: Kanji; paths: string[]; points: number };
export type BonusResult = { kind: BonusKind; earned: number; skipped: boolean };

/**
 * Two different kanji from this quiz that have stroke data. The one with fewer strokes is written from
 * memory (the harder task); the other is traced in order. Fewer than two usable kanji: no bonus round.
 */
export function pickBonus(quiz: { kanji: Kanji }[], random: () => number = Math.random): BonusQuestion[] {
  const seen = new Set<number>();
  const usable: { kanji: Kanji; paths: string[] }[] = [];
  for (const { kanji } of quiz) {
    if (seen.has(kanji.id)) continue;
    seen.add(kanji.id);
    const paths = strokePaths(kanji.strokeSvg);
    if (paths.length > 0 && paths.length <= 30) usable.push({ kanji, paths });
  }
  if (usable.length < 2) return [];
  for (let i = usable.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [usable[i], usable[j]] = [usable[j], usable[i]];
  }
  const [a, b] = usable[0].paths.length <= usable[1].paths.length ? [usable[1], usable[0]] : [usable[0], usable[1]];
  return [
    { kind: "order", ...a, points: POINTS.order },
    { kind: "free", ...b, points: POINTS.free },
  ];
}

/** Stroke order: every stroke present, each in its own place, in the reference order and direction. */
export function gradeOrder(drawn: Point[][], expected: Point[][]): boolean {
  return expected.length > 0 && drawn.length === expected.length &&
    expected.every((reference, i) => matchesStroke(drawn[i], reference));
}

/** Free writing: the site's free-hand check (80 of 100 or more), which allows a shifted or resized drawing. */
export function gradeFree(drawn: Point[][], expected: Point[][]): boolean {
  return drawn.length > 0 && gradeWriting(drawn, expected).passed;
}

export function gradeBonus(kind: BonusKind, drawn: Point[][], expected: Point[][]): boolean {
  return kind === "order" ? gradeOrder(drawn, expected) : gradeFree(drawn, expected);
}

export function quizScore(answers: (boolean | null)[], bonus: BonusQuestion[], results: BonusResult[]) {
  const score = answers.filter(Boolean).length * POINTS.choice + results.reduce((sum, r) => sum + r.earned, 0);
  const max = answers.length * POINTS.choice + bonus.reduce((sum, q) => sum + q.points, 0);
  return { score, max };
}

/** What the free-writing question may show: meaning and readings, never the kanji itself. */
export function freeCue(kanji: Kanji): { meaning: string; reading: string } {
  const readings = [...kanji.onReadings.slice(0, 1), ...kanji.kunReadings.slice(0, 1)].filter(Boolean);
  return { meaning: kanji.meanings.slice(0, 2).join(", "), reading: readings.join(" · ") };
}
