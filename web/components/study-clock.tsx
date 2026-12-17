"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { localDay } from "@/lib/player";
import { addStudy, PRACTICE, readStudy, STUDY_KEY } from "@/lib/study-time";

const TICK = 15;

/** Counts study time: on a practice page, tab in front, a touch or key in the last minute. Renders nothing. */
export default function StudyClock() {
  const path = usePathname();
  useEffect(() => {
    if (!PRACTICE.test(path)) return;
    let last = performance.now();
    const active = () => { last = performance.now(); };
    const events = ["pointerdown", "keydown", "input"] as const;
    for (const e of events) window.addEventListener(e, active, { passive: true });
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible" || performance.now() - last > 60000) return;
      try { localStorage.setItem(STUDY_KEY, JSON.stringify(addStudy(readStudy(localStorage.getItem(STUDY_KEY)), localDay(), TICK))); }
      catch { /* private browsing: practice still works */ }
    }, TICK * 1000);
    return () => { window.clearInterval(timer); for (const e of events) window.removeEventListener(e, active); };
  }, [path]);
  return null;
}
