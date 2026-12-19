"use client";

import { useEffect, useMemo, useState } from "react";
import type { AlbumKanji } from "@/lib/collection";
import { albumStores, mainCollection } from "@/lib/main-collection";
import { SYNCED_EVENT } from "@/lib/cloud";

// The school grades after Grade 1 (and the JLPT levels) come to the page as lists of kanji; their dictionary data
// loads from /api/kanji when a player opens one, once per visit. Battle and Review also need every kanji the player
// caught, in any set.

type LazySet = { id: string; name: string; kanji: AlbumKanji[]; literals?: string[] };
const MAX = 1500;   // /api/kanji takes at most this many per request
const loads = new Map<string, Promise<AlbumKanji[] | null>>();

/** Dictionary data for these kanji, in the order asked (unknown ones left out); null when it could not load. */
export async function fetchKanji(literals: string[]): Promise<AlbumKanji[] | null> {
  try {
    const found: AlbumKanji[] = [];
    for (let i = 0; i < literals.length; i += MAX) {
      const res = await fetch("/api/kanji", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ literals: literals.slice(i, i + MAX) }) });
      if (!res.ok) return null;
      found.push(...((await res.json()) as { kanji: AlbumKanji[] }).kanji);
    }
    return found;
  } catch { return null; }
}

function load(key: string, literals: string[]): Promise<AlbumKanji[] | null> {
  let p = loads.get(key);
  if (!p) {
    p = fetchKanji(literals);
    loads.set(key, p);
    void p.then(found => { if (!found) loads.delete(key); });   // a failed load is tried again next time
  }
  return p;
}

/** The set with its kanji. `set` is null while it loads; `failed` when it could not. */
export function useLoadedSet<T extends LazySet>(set: T): { set: T | null; failed: boolean } {
  const lazy = !set.kanji.length && Boolean(set.literals?.length);
  const [state, setState] = useState<{ id: string; kanji: AlbumKanji[] | null } | null>(null);
  useEffect(() => {
    if (!lazy || !set.literals) return;
    let gone = false;
    void load("set:" + set.id, set.literals).then(kanji => { if (!gone) setState({ id: set.id, kanji }); });
    return () => { gone = true; };
  }, [lazy, set.id, set.literals]);
  if (!lazy) return { set, failed: false };
  if (state?.id !== set.id) return { set: null, failed: false };
  return state.kanji ? { set: { ...set, kanji: state.kanji }, failed: false } : { set: null, failed: true };
}

/** Data for every kanji this player caught (in any set) that is not among `known`. */
export function useCaughtKanji(known: string[]): AlbumKanji[] {
  const knownSet = useMemo(() => new Set(known), [known]);
  const [caught, setCaught] = useState<string[]>([]);
  useEffect(() => {
    const read = () => {
      try { setCaught(Object.keys(mainCollection(albumStores(localStorage))).sort()); } catch { setCaught([]); }
    };
    read();
    window.addEventListener("storage", read);
    window.addEventListener(SYNCED_EVENT, read);
    return () => { window.removeEventListener("storage", read); window.removeEventListener(SYNCED_EVENT, read); };
  }, []);
  const missing = useMemo(() => caught.filter(l => !knownSet.has(l)), [caught, knownSet]);
  const key = missing.join("");
  const [found, setFound] = useState<{ key: string; kanji: AlbumKanji[] } | null>(null);
  useEffect(() => {
    if (!missing.length) return;
    let gone = false;
    void load("caught:" + key, missing).then(kanji => { if (!gone && kanji) setFound({ key, kanji }); });
    return () => { gone = true; };
  }, [key, missing]);
  return missing.length && found?.key === key ? found.kanji : [];
}
