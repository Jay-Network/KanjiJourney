import type { CSSProperties } from "react";
import { RARITIES, type Rarity } from "@/lib/collection";

// Kanji tile rules (Jay 12-17 ~11:58, docs/DESIGN.md "Kanji tiles"): the level is a number in a circle at the
// top right of each kanji, never the word "Level"; each kanji wears its rarity colour; no HP or stat numbers,
// only a bar under the kanji.

/** The rarity colour as a CSS variable, for a frame or a bar. */
export const rarityStyle = (rarity: Rarity): CSSProperties => ({ ["--rarity" as string]: RARITIES[rarity] });

/** The level badge: put it inside a positioned box around the kanji. */
export function LevelBadge({ level, rarity }: { level: number; rarity: Rarity }) {
  return <span className="lv-badge" data-rarity={rarity} style={rarityStyle(rarity)} aria-label={`level ${level}, ${rarity}`}>{level}</span>;
}
