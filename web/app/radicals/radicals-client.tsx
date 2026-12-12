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
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
            filterStrokes === null
              ? "bg-indigo-600 text-white"
              : "border border-white/10 text-slate-400 hover:bg-white/10"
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
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              filterStrokes === strokes
                ? "bg-indigo-600 text-white"
                : "border border-white/10 text-slate-400 hover:bg-white/10"
            }`}
          >
            {strokes}画 ({rads.length})
          </button>
        ))}
      </div>

      {visibleGroups.map(({ strokes, radicals: rads }) => (
        <div key={strokes}>
          <h3 className="mb-3 text-sm font-semibold text-slate-400">
            {strokes} stroke{strokes !== 1 ? "s" : ""} — {rads.length} radicals
          </h3>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-10">
            {rads.map((r) => (
              <button
                key={r.id}
                onClick={() =>
                  setSelected(selected?.id === r.id ? null : r)
                }
                className={`flex h-16 w-full flex-col items-center justify-center rounded-lg border transition ${
                  selected?.id === r.id
                    ? "border-indigo-500 bg-indigo-500/20"
                    : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                }`}
              >
                <span className="text-2xl">{r.literal}</span>
                <span className="truncate text-[10px] text-slate-500">
                  {r.meaningEn}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}

      {selected && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-6">
              <span className="text-6xl">{selected.literal}</span>
              <div>
                <h3 className="text-xl font-semibold">{selected.meaningEn}</h3>
                {selected.meaningJp && (
                  <p className="text-sm text-slate-400">{selected.meaningJp}</p>
                )}
                <div className="mt-2 flex gap-3 text-xs text-slate-500">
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
              className="text-slate-500 hover:text-white"
            >
              &times;
            </button>
          </div>
          {selected.exampleKanji.length > 0 && (
            <div className="mt-4 border-t border-white/5 pt-4">
              <p className="mb-2 text-xs text-slate-600">Example kanji</p>
              <div className="flex gap-2">
                {selected.exampleKanji.map((code) => (
                  <span
                    key={code}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xl"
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
