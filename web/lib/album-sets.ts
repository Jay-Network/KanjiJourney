import { getKanjiByLevel, getUnlevelledVocab, getVocabByLevel } from "./data";
import { exampleFor } from "./speaking";
import type { AlbumKanji } from "./collection";
import type { JlptLevel } from "./types";
import extra from "@/data/kanji/extra.json";
import strokeTypes from "@/data/kanji/stroke-types.json";
import sentenceStock from "@/data/example-sentences.json";
import type { ExampleSentence } from "@/lib/example-sentences";

export type AlbumSet = { id: string; name: string; kanji: AlbumKanji[] };

// Server only: these read the full kanji data. The pages carry N5 only; a student's own practice set is never in a
// page. It comes from the sign-in hub to that student's signed-in account (Jay 12-18 13:02: "Make sure <student> doesn't
// see the other student's set, and vice versa. Only I see everyone's"), and its dictionary data from /api/kanji.

let cache: { index: Map<string, AlbumKanji>; compact: (k: AlbumKanji) => AlbumKanji } | null = null;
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
  cache = { index: new Map(all.map(k => [k.literal, k])), compact };
  return cache;
}

/** The public set every player has: N5. */
export function albumSets(): AlbumSet[] {
  return [{ id: "n5", name: "N5", kanji: getKanjiByLevel(5).map(k => data().compact(k)) }];
}

/** Dictionary data for these kanji (unknown ones are left out), in the order asked. Public data: no set is named. */
export function compactKanji(literals: string[]): AlbumKanji[] {
  const { index, compact } = data();
  return literals.flatMap(l => index.has(l) ? [compact(index.get(l)!)] : []);
}
