"use client";

import { useEffect, useState } from "react";
import { blobFromStorage } from "@/lib/album-sync";
import { mainCollection } from "@/lib/main-collection";
import { SYNCED_EVENT } from "@/lib/cloud";
import { usePrivateSets } from "./use-private-sets";

/** How far the player is through each album set: the web's Learning Path, inside the album row on Home. */
export default function AlbumProgress({ sets: open }: { sets: { id: string; name: string; literals: string[] }[] }) {
  const sets = [...open, ...usePrivateSets().map(s => ({ id: s.id, name: s.name, literals: s.kanji.map(k => k.literal) }))]
    .map(s => ({ ...s, total: s.literals.length }));
  // Caught kanji per set, from the one main collection: a kanji caught in any set counts in every set that has it.
  const [main, setMain] = useState<Record<string, unknown> | null>(null);
  useEffect(() => {
    const load = () => {
      try {
        setMain(mainCollection(Object.values(blobFromStorage(localStorage).sets).map(s => s.collection)));
      } catch { setMain({}); }
    };
    load();
    window.addEventListener("storage", load);
    window.addEventListener(SYNCED_EVENT, load);
    return () => { window.removeEventListener("storage", load); window.removeEventListener(SYNCED_EVENT, load); };
  }, []);
  return <ul className="mt-3 space-y-2 text-xs text-muted">
    {sets.map(s => {
      const n = main ? s.literals.filter(l => main[l]).length : 0;
      return <li key={s.id}>
        <div className="flex justify-between gap-3"><span>{s.name}</span><span>{main ? `${n} of ${s.total}` : ""}</span></div>
        <progress className="level-bar mt-1 block h-1.5 w-full" max={s.total} value={n} aria-label={`${s.name}: ${n} of ${s.total} kanji`} />
      </li>;
    })}
  </ul>;
}
