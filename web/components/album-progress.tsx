"use client";

import { useEffect, useState } from "react";
import { blobFromStorage } from "@/lib/album-sync";
import { SYNCED_EVENT } from "@/lib/cloud";
import { usePrivateSets } from "./use-private-sets";

/** How far the player is through each album set: the web's Learning Path, inside the album row on Home. */
export default function AlbumProgress({ sets: open }: { sets: { id: string; name: string; total: number }[] }) {
  const sets = [...open, ...usePrivateSets().map(s => ({ id: s.id, name: s.name, total: s.kanji.length }))];
  const [have, setHave] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    const load = () => {
      try {
        const blob = blobFromStorage(localStorage);
        setHave(Object.fromEntries(Object.entries(blob.sets).map(([id, s]) => [id, Object.keys(s.collection).length])));
      } catch { setHave({}); }
    };
    load();
    window.addEventListener("storage", load);
    window.addEventListener(SYNCED_EVENT, load);
    return () => { window.removeEventListener("storage", load); window.removeEventListener(SYNCED_EVENT, load); };
  }, []);
  return <ul className="mt-3 space-y-2 text-xs text-muted">
    {sets.map(s => {
      const n = Math.min(have?.[s.id] ?? 0, s.total);
      return <li key={s.id}>
        <div className="flex justify-between gap-3"><span>{s.name}</span><span>{have ? `${n} of ${s.total}` : ""}</span></div>
        <progress className="level-bar mt-1 block h-1.5 w-full" max={s.total} value={n} aria-label={`${s.name}: ${n} of ${s.total} kanji`} />
      </li>;
    })}
  </ul>;
}
