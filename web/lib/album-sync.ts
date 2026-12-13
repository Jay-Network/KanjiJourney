import type { CollectedKanji } from "./collection";
import { readStats, type ChallengeStats } from "./challenge";

// One signed-in player's albums across phones: every set's caught kanji plus its challenge bar, as one JSON
// value in kanji_progress.album. Merging never loses progress: each kanji keeps its higher level and XP.
export const ALBUM_PREFIX = "kanjijourney-album-v1:";
export const STATS_PREFIX = "kanjijourney-challenge-v1:";

export type SavedSet = { collection: Record<string, CollectedKanji>; stats?: ChallengeStats };
export type AlbumBlob = { v: 1; sets: Record<string, SavedSet> };
type StorageLike = Pick<Storage, "length" | "key" | "getItem" | "setItem">;

const SET_ID = /^[a-z0-9-]{1,40}$/;
const isRecord = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === "object" && !Array.isArray(v);

function cleanCollection(raw: unknown): Record<string, CollectedKanji> {
  const out: Record<string, CollectedKanji> = {};
  if (!isRecord(raw)) return out;
  for (const [literal, item] of Object.entries(raw)) {
    if (literal.length > 2 || !isRecord(item)) continue;
    const { level, xp } = item;
    if (!Number.isInteger(level) || (level as number) < 1 || (level as number) > 10) continue;
    if (!Number.isInteger(xp) || (xp as number) < 0 || (xp as number) > 1e6) continue;
    out[literal] = { level: level as number, xp: xp as number, ...(item.guidedClean === true ? { guidedClean: true as const } : {}) };
  }
  return out;
}

function cleanStats(raw: unknown): ChallengeStats | undefined {
  return isRecord(raw) ? readStats(JSON.stringify(raw)) : undefined;
}

/** Reads a stored or downloaded album value; anything malformed becomes an empty album. */
export function readBlob(raw: unknown): AlbumBlob {
  const blob: AlbumBlob = { v: 1, sets: {} };
  if (!isRecord(raw) || !isRecord(raw.sets)) return blob;
  for (const [id, set] of Object.entries(raw.sets)) {
    if (!SET_ID.test(id) || !isRecord(set)) continue;
    const stats = cleanStats(set.stats);
    blob.sets[id] = { collection: cleanCollection(set.collection), ...(stats ? { stats } : {}) };
  }
  return blob;
}

const ahead = (a: CollectedKanji, b: CollectedKanji) => a.level !== b.level ? a.level > b.level : a.xp >= b.xp;

function mergeSet(a: SavedSet | undefined, b: SavedSet | undefined): SavedSet {
  const collection: Record<string, CollectedKanji> = { ...a?.collection };
  for (const [literal, item] of Object.entries(b?.collection ?? {})) {
    const mine = collection[literal];
    const best = !mine || ahead(item, mine) ? item : mine;
    const clean = mine?.guidedClean || item.guidedClean;
    collection[literal] = { level: best.level, xp: best.xp, ...(clean ? { guidedClean: true as const } : {}) };
  }
  // The bar empties at each draw, so its numbers cannot be added: keep the bar that has drawn and played more.
  const sa = a?.stats, sb = b?.stats;
  const score = (s: ChallengeStats) => [s.draws, s.rounds, s.points];
  const later = (x: ChallengeStats, y: ChallengeStats) => {
    const [p, q] = [score(x), score(y)];
    const i = p.findIndex((n, k) => n !== q[k]);
    return i === -1 || p[i] > q[i];
  };
  const stats = sa && sb ? (later(sa, sb) ? sa : sb) : sa ?? sb;
  return { collection, ...(stats ? { stats } : {}) };
}

export function mergeBlobs(a: AlbumBlob, b: AlbumBlob): AlbumBlob {
  const sets: Record<string, SavedSet> = {};
  for (const id of new Set([...Object.keys(a.sets), ...Object.keys(b.sets)])) sets[id] = mergeSet(a.sets[id], b.sets[id]);
  return { v: 1, sets };
}

export function blobFromStorage(storage: StorageLike): AlbumBlob {
  const raw: { sets: Record<string, { collection?: unknown; stats?: unknown }> } = { sets: {} };
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i) ?? "";
    const prefix = key.startsWith(ALBUM_PREFIX) ? ALBUM_PREFIX : key.startsWith(STATS_PREFIX) ? STATS_PREFIX : "";
    if (!prefix) continue;
    const id = key.slice(prefix.length);
    let value: unknown;
    try { value = JSON.parse(storage.getItem(key) ?? "null"); } catch { continue; }
    raw.sets[id] ??= {};
    if (prefix === ALBUM_PREFIX) raw.sets[id].collection = value; else raw.sets[id].stats = value;
  }
  return readBlob(raw);
}

/** Writes a merged album back to this phone; returns the keys whose value changed. */
export function writeBlobToStorage(blob: AlbumBlob, storage: StorageLike): string[] {
  const changed: string[] = [];
  // Compare by value, read the same way, so a different key order is not a change.
  const sorted = (v: unknown): unknown => isRecord(v)
    ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])])) : v;
  const put = (key: string, value: unknown, read: (raw: unknown) => unknown) => {
    let current: unknown;
    try { current = read(JSON.parse(storage.getItem(key) ?? "null")); } catch { current = undefined; }
    if (JSON.stringify(sorted(current)) === JSON.stringify(sorted(value))) return;
    storage.setItem(key, JSON.stringify(value));
    changed.push(key);
  };
  for (const [id, set] of Object.entries(blob.sets)) {
    if (Object.keys(set.collection).length) put(ALBUM_PREFIX + id, set.collection, cleanCollection);
    if (set.stats) put(STATS_PREFIX + id, set.stats, cleanStats);
  }
  return changed;
}
