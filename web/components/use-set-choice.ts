"use client";

import { useEffect, useState } from "react";
import { readSetChoice, SET_CHOICE_KEY } from "@/lib/set-choice";

/** The chosen set id and a chooser that remembers it (lib/set-choice.ts). */
export function useSetChoice(ids: string[]): [string, (id: string) => void] {
  const key = ids.join(",");
  const [id, setId] = useState(ids[0]);
  useEffect(() => {
    const all = key.split(",");
    let stored: string | null = null, linked: string | null = null;
    try { linked = new URLSearchParams(window.location.search).get("set"); stored = localStorage.getItem(SET_CHOICE_KEY); }
    catch { /* no storage: open the first set */ }
    const next = readSetChoice([linked, stored], all);
    if (next !== all[0]) queueMicrotask(() => setId(next));
  }, [key]);
  const choose = (next: string) => {
    setId(next);
    try { localStorage.setItem(SET_CHOICE_KEY, next); } catch { /* chosen for this visit */ }
  };
  return [id, choose];
}
