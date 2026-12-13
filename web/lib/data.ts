import type { Kanji, Vocabulary, Radical, Kana, JlptLevel } from "./types";
import path from "path";
import { readFileSync } from "fs";

const DATA_DIR = path.join(process.cwd(), "data");

function readJson<T>(relativePath: string): T {
  const fullPath = path.join(DATA_DIR, relativePath);
  return JSON.parse(readFileSync(fullPath, "utf-8"));
}

const cache = new Map<string, unknown>();

function cached<T>(key: string, loader: () => T): T {
  if (!cache.has(key)) {
    cache.set(key, loader());
  }
  return cache.get(key) as T;
}

export function getKanjiByLevel(level: JlptLevel): Kanji[] {
  return cached(`kanji-n${level}`, () => readJson<Kanji[]>(`kanji/n${level}.json`));
}

export function getVocabByLevel(level: JlptLevel): Vocabulary[] {
  return cached(`vocab-n${level}`, () =>
    readJson<Vocabulary[]>(`vocabulary/n${level}.json`)
  );
}

/** Words not on Waller's JLPT lists: example-word candidates only, never shown under a level. */
export function getUnlevelledVocab(): Vocabulary[] {
  return cached("vocab-other", () => readJson<Vocabulary[]>("vocabulary/other.json"));
}

export function getRadicals(): Radical[] {
  return cached("radicals", () => readJson<Radical[]>("radicals.json"));
}

export function getKana(): Kana[] {
  return cached("kana", () => readJson<Kana[]>("kana.json"));
}

export function getKanjiIndex(): { totalWithJlpt: number; levels: Record<string, number> } {
  return cached("kanji-index", () => readJson("kanji/index.json"));
}

export function getVocabIndex(): { total: number; levels: Record<string, number>; other: number; source: string } {
  return cached("vocab-index", () => readJson("vocabulary/index.json"));
}
