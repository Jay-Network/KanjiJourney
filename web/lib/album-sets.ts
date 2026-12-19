import { getKanjiByLevel, getUnlevelledVocab, getVocabByLevel } from "./data";
import { exampleFor } from "./speaking";
import type { AlbumKanji } from "./collection";
import type { JlptLevel } from "./types";
import extra from "@/data/kanji/extra.json";
import { GRADE_SETS, gradeLiterals } from "./grade-sets";
import strokeTypes from "@/data/kanji/stroke-types.json";
import sentenceStock from "@/data/example-sentences.json";
import type { ExampleSentence } from "@/lib/example-sentences";

/** A set of kanji. A school grade other than the first comes as `literals` only and loads when opened (use-set-kanji). */
export type AlbumSet = { id: string; name: string; kanji: AlbumKanji[]; literals?: string[]; group?: "grade" | "jlpt" };

// Server only: these read the full kanji data. The pages carry Grade 1 in full and the other school grades as lists
// of kanji (their data loads from /api/kanji when opened); a student's own practice set is never in a page. It comes from the sign-in hub to that student's signed-in account (Jay 12-18 13:02: "Make sure <student> doesn't
// see the other student's set, and vice versa. Only I see everyone's"), and its dictionary data from /api/kanji.

let cache: { index: Map<string, AlbumKanji>; compact: (k: AlbumKanji) => AlbumKanji; grades: Record<string, string[]> } | null = null;
function data() {
  if (cache) return cache;
  const all = [...([5, 4, 3, 2, 1] as JlptLevel[]).flatMap(getKanjiByLevel), ...(extra as AlbumKanji[])];
  const words = [...([5, 4, 3, 2, 1] as JlptLevel[]).flatMap(getVocabByLevel), ...getUnlevelledVocab()];
  const knownLevels = new Map(all.map(k => [k.literal, k.jlpt]));
  // Only what the album, battle and review screens use crosses to the browser, including writing paths.
  const compact = (k: AlbumKanji): AlbumKanji => ({
    id: k.id, literal: k.literal, grade: k.grade, jlpt: k.jlpt,
    frequency: k.frequency, strokeCount: k.strokeCount, meanings: k.meanings,
    onReadings: k.onReadings, kunReadings: k.kunReadings,
    strokeSvg: k.strokeSvg,
    exampleWord: exampleFor(k, words, knownLevels),
    strokeTypes: (strokeTypes as Record<string, string[]>)[k.literal],
    sentences: (sentenceStock as Record<string, ExampleSentence[]>)[k.literal],
  });
  const index = new Map(all.map(k => [k.literal, k]));
  cache = { index, compact, grades: gradeLiterals([...index.values()]) };
  return cache;
}

/** The public sets every player has: the school grades (Grade 1 to Grade 6, then Junior high), the main path; then
 *  JLPT N5 to N1 as an extra option for anyone who wants it (Jay 12-18 18:5x: "Keep jlpt as an extra deck/option for
 *  anyone interested"). N5 keeps its old id, so progress made there stays in its album. */
export function albumSets(): AlbumSet[] {
  const { index, compact, grades } = data();
  const school: AlbumSet[] = GRADE_SETS.map((g, i) => i === 0
    ? { id: g.id, name: g.name, group: "grade", kanji: grades[g.id].map(l => compact(index.get(l)!)) }
    : { id: g.id, name: g.name, group: "grade", kanji: [], literals: grades[g.id] });
  const jlpt: AlbumSet[] = ([5, 4, 3, 2, 1] as JlptLevel[]).map(n =>
    ({ id: `n${n}`, name: `N${n}`, group: "jlpt", kanji: [], literals: getKanjiByLevel(n).map(k => k.literal) }));
  return [...school, ...jlpt];
}

/** Every kanji of one set key (g1..g6, jh, n5..n1), full data, for the Quiz and Browse pages. */
export function kanjiForSet(key: string): AlbumKanji[] {
  const jlpt = /^n([1-5])$/.exec(key);
  if (jlpt) return getKanjiByLevel(Number(jlpt[1]) as JlptLevel);
  const { index, grades } = data();
  return (grades[key] ?? grades.g1).map(l => index.get(l)!);
}

/** Dictionary data for these kanji (unknown ones are left out), in the order asked. Public data: no set is named. */
export function compactKanji(literals: string[]): AlbumKanji[] {
  const { index, compact } = data();
  return literals.flatMap(l => index.has(l) ? [compact(index.get(l)!)] : []);
}
