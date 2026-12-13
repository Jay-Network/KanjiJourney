"use client";

import { useState, useMemo } from "react";
import type { Radical } from "@/lib/types";

const POSITION_LABELS: Record<string, string> = {
  hen: "偏 (left)",
  tsukuri: "旁 (right)",
  kanmuri: "冠 (top)",
  ashi: "脚 (bottom)",
  kamae: "構 (enclosure)",
  tare: "垂 (top-left)",
  nyou: "繞 (bottom-left)",
};

export default function RadicalsClient({
  radicals,
}: {
  radicals: Radical[];
}) {
  const [selected, setSelected] = useState<Radical | null>(null);
  const [filterStrokes, setFilterStrokes] = useState<number | null>(null);

  const strokeGroups = useMemo(() => {
    const map = new Map<number, Radical[]>();
    for (const r of radicals) {
      const arr = map.get(r.strokeCount) || [];
      arr.push(r);
      map.set(r.strokeCount, arr);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a - b)
      .map(([strokes, rads]) => ({ strokes, radicals: rads }));
  }, [radicals]);

  const visibleGroups = filterStrokes
    ? strokeGroups.filter((g) => g.strokes === filterStrokes)
    : strokeGroups;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterStrokes(null)}
          className={`rounded-sm px-3 py-1.5 text-xs font-medium transition ${
            filterStrokes === null
              ? "bg-accent text-paper"
              : "border border-line text-muted hover:bg-card"
          }`}
        >
          All
        </button>
        {strokeGroups.map(({ strokes, radicals: rads }) => (
          <button
            key={strokes}
            onClick={() =>
              setFilterStrokes(filterStrokes === strokes ? null : strokes)
            }
            className={`rounded-sm px-3 py-1.5 text-xs font-medium transition ${
              filterStrokes === strokes
                ? "bg-accent text-paper"
                : "border border-line text-muted hover:bg-card"
            }`}
          >
            {strokes}画 ({rads.length})
          </button>
        ))}
      </div>

      {visibleGroups.map(({ strokes, radicals: rads }) => (
        <div key={strokes}>
          <h3 className="mb-3 text-sm font-semibold text-muted">
            {strokes} stroke{strokes !== 1 ? "s" : ""} — {rads.length} radicals
          </h3>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-10">
            {rads.map((r) => (
              <button
                key={r.id}
                onClick={() =>
                  setSelected(selected?.id === r.id ? null : r)
                }
                className={`flex h-16 w-full flex-col items-center justify-center rounded-sm border transition ${
                  selected?.id === r.id
                    ? "border-accent bg-wash"
                    : "border-line bg-card hover:border-line hover:bg-card"
                }`}
              >
                <span className="font-kanji text-2xl">{r.literal}</span>
                <span className="truncate text-[10px] text-muted">
                  {r.meaningEn}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}

      {selected && (
        <div className="rounded-sm border border-line bg-card p-6 ">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-6">
              <span className="font-kanji text-6xl">{selected.literal}</span>
              <div>
                <h3 className="text-xl font-semibold">{selected.meaningEn}</h3>
                {selected.meaningJp && (
                  <p className="text-sm text-muted">{selected.meaningJp}</p>
                )}
                <div className="mt-2 flex gap-3 text-xs text-muted">
                  <span>{selected.strokeCount} strokes</span>
                  {selected.position && (
                    <span>{POSITION_LABELS[selected.position]}</span>
                  )}
                  <span>Used in {selected.frequency} kanji</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setSelected(null)}
              className="text-muted hover:text-ink"
            >
              &times;
            </button>
          </div>
          {selected.exampleKanji.length > 0 && (
            <div className="mt-4 border-t border-line pt-4">
              <p className="mb-2 text-xs text-muted">Example kanji</p>
              <div className="flex gap-2">
                {selected.exampleKanji.map((code) => (
                  <span
                    key={code}
                    className="rounded-sm border border-line bg-card px-3 py-1 text-xl"
                  >
                    {String.fromCodePoint(code)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
