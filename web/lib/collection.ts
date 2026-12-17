import type { Kanji } from "./types";
import type { ExampleWord } from "./speaking";
import type { ExampleSentence } from "./example-sentences";

export type AlbumKanji = Kanji & { exampleWord?: ExampleWord; strokeTypes?: string[]; sentences?: ExampleSentence[] };
export type CollectedKanji = { level: number; xp: number; guidedClean?: true };
export type Collection = Record<string, CollectedKanji>;
export const RARITIES = {
  Common: "#9e9e9e", Uncommon: "#4caf50", Rare: "#2196f3",
  Epic: "#9c27b0", Legendary: "#ffd700",
} as const;
export type Rarity = keyof typeof RARITIES;

// Keep in step with shared-core RarityCalculator.calculateKanjiRarity.
export function rarity(kanji: AlbumKanji): Rarity {
  const grade = kanji.grade ?? 8;
  const frequency = kanji.frequency ?? Number.MAX_SAFE_INTEGER;
  if (grade === 8 && kanji.strokeCount >= 15) return "Legendary";
  if (grade === 6 || (grade < 6 && frequency > 3000)) return "Epic";
  if (grade >= 4 && grade <= 5 && frequency >= 1501 && frequency <= 3000) return "Rare";
  if (grade >= 2 && grade <= 3 && frequency >= 501 && frequency <= 1500) return "Uncommon";
  if (grade === 1 && frequency <= 500) return "Common";
  if (grade >= 6) return "Epic";
  if (grade >= 4) return "Rare";
  if (grade >= 2) return "Uncommon";
  return "Common";
}

export const xpForLevel = (level: number) => level * level * 25;

export function growthText(literal: string, before: number, after: number): string {
  if (before === 10) return `${literal} is well practised.`;
  return after > before ? `${literal} grew: Level ${after}.` : `${literal} grew a little.`;
}

// ItemLevelEngine, without the optional combo bonus (this game has no combos).
export function train(item: CollectedKanji, correct: boolean): CollectedKanji {
  return gainXp(item, correct ? 10 : 2);
}

export function gainXp(item: CollectedKanji, amount: number): CollectedKanji {
  let { level, xp } = item;
  xp += amount;
  if (level < 10 && xp >= xpForLevel(level)) {
    xp -= xpForLevel(level);
    level++;
  }
  return { ...item, level, xp };
}

export function readCollection(raw: string | null, kanji: AlbumKanji[]): Collection {
  if (!raw) return {};
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid album");
  const result: Collection = {};
  for (const k of kanji) {
    const item = (value as Collection)[k.literal];
    if (item && Number.isInteger(item.level) && item.level >= 1 && item.level <= 10 &&
        Number.isInteger(item.xp) && item.xp >= 0 && (item.level === 10 || item.xp < xpForLevel(item.level))) {
      result[k.literal] = { level: item.level, xp: item.xp, ...(item.guidedClean === true ? { guidedClean: true as const } : {}) };
    }
  }
  return result;
}

export type QuestionKind = "meaning" | "reading" | "kanji";
export type Question = { kind: QuestionKind; prompt: string; answer: string; choices: string[] };

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const readings = (k: AlbumKanji) => [...k.onReadings, ...k.kunReadings].map(reading => reading.replace(/[.-]/g, ""));

export function questionFor(kanji: AlbumKanji, pool: AlbumKanji[], kind: QuestionKind): Question {
  const answers = kind === "meaning" ? kanji.meanings : kind === "reading" ? readings(kanji) : [kanji.literal];
  const answer = answers[0];
  if (!answer) throw new Error("Missing question data");
  // Exclude every valid meaning/reading, so another valid answer cannot be a distractor.
  const candidates = pool.filter(k => k.literal !== kanji.literal &&
    (kind !== "kanji" || !k.meanings.includes(kanji.meanings[0]))).flatMap(k =>
    kind === "meaning" ? k.meanings.slice(0, 1) : kind === "reading" ? readings(k).slice(0, 1) : [k.literal]);
  const wrong = shuffle([...new Set(candidates)].filter(x => !answers.includes(x))).slice(0, 3);
  return {
    kind, answer, choices: shuffle([answer, ...wrong]),
    prompt: kind === "meaning" ? "What does it mean?" : kind === "reading" ? "Choose one of its readings." : `Which kanji means “${kanji.meanings[0]}”?`,
  };
}
