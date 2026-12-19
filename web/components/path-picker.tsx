"use client";

import { useRouter } from "next/navigation";
import LevelSelect from "@/components/level-select";
import { PATH_ROWS } from "@/lib/path-choice";

/** School grade and JLPT as two closed dropdowns in one row (Jay 12-19 00:28: "Don't clutter the UI, especially the top"). */
export default function PathPicker({ current, base, center = false }: { current: string; base: string; center?: boolean }) {
  const router = useRouter();
  const groups = PATH_ROWS.map(row => ({
    label: row.label || "School grade",
    options: row.keys.map(({ key, name }) => ({ id: key, name: row.label ? `${row.label} ${name}` : name })),
  }));
  return <nav aria-label="Choose kanji">
    <LevelSelect groups={groups} value={current} onChange={key => router.push(`${base}?set=${key}`)} center={center} />
  </nav>;
}
