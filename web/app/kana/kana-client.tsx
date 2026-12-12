"use client";

import { useState, useMemo } from "react";
import type { Kana } from "@/lib/types";

type KanaType = "hiragana" | "katakana";
type Variant = "basic" | "dakuten" | "handakuten" | "combination";

const ROW_ORDER = [
  "a-row",
  "ka-row",
  "sa-row",
  "ta-row",
  "na-row",
  "ha-row",
  "ma-row",
  "ya-row",
  "ra-row",
  "wa-row",
  "n-row",
];

const ROW_LABELS: Record<string, string> = {
  "a-row": "あ行",
  "ka-row": "か行",
  "sa-row": "さ行",
  "ta-row": "た行",
  "na-row": "な行",
  "ha-row": "は行",
  "ma-row": "ま行",
  "ya-row": "や行",
  "ra-row": "ら行",
  "wa-row": "わ行",
  "n-row": "ん",
};

const VARIANT_LABELS: Record<Variant, string> = {
  basic: "Basic",
  dakuten: "Dakuten (゛)",
  handakuten: "Handakuten (゜)",
  combination: "Combinations",
};

export default function KanaClient({ kanaList }: { kanaList: Kana[] }) {
  const [type, setType] = useState<KanaType>("hiragana");
  const [variant, setVariant] = useState<Variant>("basic");
  const [selected, setSelected] = useState<Kana | null>(null);

  const filtered = useMemo(
    () => kanaList.filter((k) => k.type === type && k.variant === variant),
    [kanaList, type, variant]
  );

  const grouped = useMemo(() => {
    const map = new Map<string, Kana[]>();
    for (const k of filtered) {
      const arr = map.get(k.group) || [];
      arr.push(k);
      map.set(k.group, arr);
    }
    return ROW_ORDER.filter((r) => map.has(r)).map((r) => ({
      row: r,
      label: ROW_LABELS[r],
      kana: map.get(r)!,
    }));
  }, [filtered]);

  const availableVariants = useMemo(() => {
    const set = new Set(
      kanaList.filter((k) => k.type === type).map((k) => k.variant)
    );
    return (["basic", "dakuten", "handakuten", "combination"] as Variant[]).filter(
      (v) => set.has(v)
    );
  }, [kanaList, type]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          {(["hiragana", "katakana"] as KanaType[]).map((t) => (
            <button
              key={t}
              onClick={() => {
                setType(t);
                setSelected(null);
              }}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${
                t === type
                  ? "bg-indigo-600 text-white"
                  : "border border-white/10 text-slate-400 hover:bg-white/10"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {availableVariants.map((v) => (
            <button
              key={v}
              onClick={() => {
                setVariant(v);
                setSelected(null);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                v === variant
                  ? "bg-slate-700 text-white"
                  : "border border-white/10 text-slate-500 hover:bg-white/10"
              }`}
            >
              {VARIANT_LABELS[v]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {grouped.map(({ row, label, kana }) => (
          <div key={row} className="flex items-start gap-3">
            <span className="w-10 pt-2 text-right text-sm text-slate-600">
              {label}
            </span>
            <div className="flex flex-wrap gap-2">
              {kana.map((k) => (
                <button
                  key={k.id}
                  onClick={() =>
                    setSelected(selected?.id === k.id ? null : k)
                  }
                  className={`flex h-16 w-16 flex-col items-center justify-center rounded-lg border transition ${
                    selected?.id === k.id
                      ? "border-indigo-500 bg-indigo-500/20"
                      : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"
                  }`}
                >
                  <span className="text-2xl">{k.literal}</span>
                  <span className="text-[10px] text-slate-500">
                    {k.romanization}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-6">
              <span className="text-6xl">{selected.literal}</span>
              <div>
                <h3 className="text-xl font-semibold">
                  {selected.romanization}
                </h3>
                <p className="mt-1 text-sm capitalize text-slate-400">
                  {selected.type} · {selected.variant}
                </p>
                <p className="text-sm text-slate-500">
                  {selected.strokeCount} strokes · {selected.group}
                </p>
              </div>
            </div>
            <button
              onClick={() => setSelected(null)}
              className="text-slate-500 hover:text-white"
            >
              &times;
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
