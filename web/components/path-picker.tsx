import Link from "next/link";
import { PATH_ROWS } from "@/lib/path-choice";

/** The school grades in one row (the main path), JLPT levels in a second, smaller row. */
export default function PathPicker({ current, base, center = false }: { current: string; base: string; center?: boolean }) {
  return <nav aria-label="Choose kanji" className="space-y-2">
    {PATH_ROWS.map(row => <div key={row.label || "grades"} className={`flex flex-wrap items-center gap-2 ${center ? "justify-center" : ""}`}>
      {row.label && <span className="text-xs text-muted">{row.label}</span>}
      {row.keys.map(({ key, name }) => <Link key={key} href={`${base}?set=${key}`} aria-current={key === current ? "page" : undefined}
        className={`inline-flex min-h-11 items-center rounded-sm px-3 text-sm font-medium transition ${
          key === current ? "bg-accent text-paper" : "border border-line text-muted hover:bg-card"}`}>{name}</Link>)}
    </div>)}
  </nav>;
}
