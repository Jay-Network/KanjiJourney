import { readCollection, xpForLevel, type AlbumKanji, type Collection, type CollectedKanji } from "./collection";

// One main collection per player (Jay 12-18 13:04: "we should keep their set separate and growing as we keep writing
// on JayBoard, but can't we have them grow their main KanjiJourney deck including those in their set?"). The album
// still keeps one store per set (kanjijourney-album-v1:<set>, synced as before), but a kanji is ONE kanji everywhere:
// every screen reads it at its best progress across all of the player's sets, and Home counts it once.

export const ALBUM_PREFIX = "kanjijourney-album-v1:";
type StorageLike = { length: number; key(index: number): string | null; getItem(key: string): string | null };

const valid = (item: unknown): item is CollectedKanji => {
  const k = item as CollectedKanji;
  return Boolean(k) && Number.isInteger(k.level) && k.level >= 1 && k.level <= 10 && Number.isInteger(k.xp) && k.xp >= 0 &&
    (k.level === 10 || k.xp < xpForLevel(k.level));
};

/** Each kanji once, at its best progress (higher level, then more XP) in any of these collections. */
export function mainCollection(collections: unknown[]): Collection {
  const main: Collection = {};
  for (const c of collections) {
    if (!c || typeof c !== "object" || Array.isArray(c)) continue;
    for (const [literal, item] of Object.entries(c as Record<string, unknown>)) {
      if (!valid(item)) continue;
      const was = main[literal];
      const best = !was || item.level > was.level || (item.level === was.level && item.xp > was.xp) ? item : was;
      const clean = item.guidedClean === true || was?.guidedClean === true;
      main[literal] = { level: best.level, xp: best.xp, ...(clean ? { guidedClean: true as const } : {}) };
    }
  }
  return main;
}

/** Every album store in this browser, parsed; a broken one is skipped. */
export function albumStores(storage: StorageLike): unknown[] {
  const stores: unknown[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i) ?? "";
    if (!key.startsWith(ALBUM_PREFIX)) continue;
    try { stores.push(JSON.parse(storage.getItem(key) ?? "null")); } catch { /* skip a broken store */ }
  }
  return stores;
}

/** These kanji, each at its best progress anywhere in the player's main collection. */
export function readMain(storage: StorageLike, kanji: AlbumKanji[]): Collection {
  return readCollection(JSON.stringify(mainCollection(albumStores(storage))), kanji);
}
