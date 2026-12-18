"use client";

import { useEffect, useState } from "react";
import { readSetChoice, SET_CHOICE_KEY } from "@/lib/set-choice";

/** The chosen set id and a chooser that remembers it (lib/set-choice.ts). With no pick yet, `first` opens (a student's own set). */
export function useSetChoice(ids: string[], first?: string): [string, (id: string) => void] {
  const key = ids.join(",") + "|" + (first ?? "");
  const [id, setId] = useState(ids[0]);
  useEffect(() => {
    const [list, own] = key.split("|"), all = list.split(",");
    let stored: string | null = null, linked: string | null = null;
    try { linked = new URLSearchParams(window.location.search).get("set"); stored = localStorage.getItem(SET_CHOICE_KEY); }
    catch { /* no storage: open the first set */ }
    const next = readSetChoice([linked, stored, own], all);
    queueMicrotask(() => setId(next));   // also when a set went away (signed out): back to one that exists
  }, [key]);
  const choose = (next: string) => {
    setId(next);
    try { localStorage.setItem(SET_CHOICE_KEY, next); } catch { /* chosen for this visit */ }
  };
  return [id, choose];
}
