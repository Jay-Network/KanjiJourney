import { getKanjiByLevel, getUnlevelledVocab, getVocabByLevel } from "./data";
import { exampleFor } from "./speaking";
import type { AlbumKanji } from "./collection";
import type { JlptLevel } from "./types";
import practiceSet from "@/data/practice-set-a.json";
import extra from "@/data/kanji/extra.json";
import strokeTypes from "@/data/kanji/stroke-types.json";
import sentenceStock from "@/data/example-sentences.json";
import type { ExampleSentence } from "@/lib/example-sentences";

export type AlbumSet = { id: string; name: string; kanji: AlbumKanji[] };

/** The two playable sets, for battles. Server only: it reads the full kanji data.
 *  app/album/page.tsx still builds the same two sets inline; keep them in step until it uses this too. */
export function albumSets(): AlbumSet[] {
  const all = [...([5, 4, 3, 2, 1] as JlptLevel[]).flatMap(getKanjiByLevel), ...extra];
  const words = [...([5, 4, 3, 2, 1] as JlptLevel[]).flatMap(getVocabByLevel), ...getUnlevelledVocab()];
  const knownLevels = new Map(all.map(k => [k.literal, k.jlpt]));
  // Only the two playable sets cross the client boundary, including writing paths.
  const compact = (k: (typeof all)[number]): AlbumKanji => ({
    id: k.id, literal: k.literal, grade: k.grade, jlpt: k.jlpt,
    frequency: k.frequency, strokeCount: k.strokeCount, meanings: k.meanings,
    onReadings: k.onReadings, kunReadings: k.kunReadings,
    strokeSvg: k.strokeSvg,
    exampleWord: exampleFor(k, words, knownLevels),
    strokeTypes: (strokeTypes as Record<string, string[]>)[k.literal],
    sentences: (sentenceStock as Record<string, ExampleSentence[]>)[k.literal],
  });
  const index = new Map(all.map(k => [k.literal, k]));
  return [
    { id: "n5", name: "N5", kanji: getKanjiByLevel(5).map(compact) },
    { id: "practice-set-a", name: "Practice set A", kanji: practiceSet.map(literal => {
      const k = index.get(literal);
      if (!k) throw new Error("Practice set data missing");
      return compact(k);
    }) },
  ];
}
