// The main path: kanji in the order Japanese children learn them at school (Jay 12-18 18:44: "Can't we organize kanjis
// based on how Japanese people learn them?"). Grade 1 to Grade 6 are the 1,026 教育漢字; Junior high is the rest of
// the 2,136 常用漢字 (KANJIDIC2 grade 8). This replaces N5-N1 in the Album, Battle and Home; students' own practice
// sets stay as they are.

export const GRADE_SETS = [
  { id: "g1", name: "Grade 1", grade: 1 },
  { id: "g2", name: "Grade 2", grade: 2 },
  { id: "g3", name: "Grade 3", grade: 3 },
  { id: "g4", name: "Grade 4", grade: 4 },
  { id: "g5", name: "Grade 5", grade: 5 },
  { id: "g6", name: "Grade 6", grade: 6 },
  { id: "jh", name: "Junior high", grade: 8 },
] as const;

export const GRADE_SET_IDS: readonly string[] = GRADE_SETS.map(g => g.id);

/** The school set a kanji belongs to, or undefined for kanji outside the 常用 list. */
export function gradeSetId(grade: number | null | undefined): string | undefined {
  return GRADE_SETS.find(g => g.grade === grade)?.id;
}

type Orderable = { literal: string; grade: number | null; frequency: number | null; strokeCount: number };

/** Each school set's kanji, most common first (then fewer strokes first), each kanji once. */
export function gradeLiterals(kanji: Orderable[]): Record<string, string[]> {
  const seen = new Set<string>();
  const out: Record<string, Orderable[]> = Object.fromEntries(GRADE_SETS.map(g => [g.id, []]));
  for (const k of kanji) {
    const id = gradeSetId(k.grade);
    if (!id || seen.has(k.literal)) continue;
    seen.add(k.literal);
    out[id].push(k);
  }
  const rank = (k: Orderable) => k.frequency ?? Number.MAX_SAFE_INTEGER;
  return Object.fromEntries(Object.entries(out).map(([id, list]) =>
    [id, list.sort((a, b) => rank(a) - rank(b) || a.strokeCount - b.strokeCount).map(k => k.literal)]));
}
