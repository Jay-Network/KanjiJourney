"use client";

import { useEffect, useState } from "react";
import { levelOf, parseLevels, WORD_LEVELS_KEY, wordKey, type WordLevels } from "@/lib/word-battle";

const CHANGED = "kanjijourney-word-levels";

export function readWordLevels(): WordLevels {
  try { return parseLevels(localStorage.getItem(WORD_LEVELS_KEY)); } catch { return {}; }
}

/** Saves the levels and tells every chip on the page; false when this browser cannot keep them. */
export function saveWordLevels(levels: WordLevels): boolean {
  try { localStorage.setItem(WORD_LEVELS_KEY, JSON.stringify(levels)); } catch { return false; }
  window.dispatchEvent(new Event(CHANGED));
  return true;
}

export function useWordLevels(): WordLevels {
  const [levels, setLevels] = useState<WordLevels>({});
  useEffect(() => {
    const read = () => setLevels(readWordLevels());
    read();
    window.addEventListener(CHANGED, read);
    window.addEventListener("storage", read);
    return () => { window.removeEventListener(CHANGED, read); window.removeEventListener("storage", read); };
  }, []);
  return levels;
}

/** "Lv 3" beside a word in the deck list, once it has won a battle (every word starts at level 1). */
export function WordLevel({ deckId, term, en }: { deckId: string; term: string; en: string }) {
  const level = levelOf(useWordLevels(), wordKey(deckId, { term_ja: term, en }));
  return level > 1 ? <span className="ml-2 rounded-sm border border-ink px-1.5 text-xs font-semibold" aria-label={`Level ${level}`}>Lv {level}</span> : null;
}
