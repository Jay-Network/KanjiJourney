"use client";

import { useState, useMemo } from "react";
import type { Vocabulary, JlptLevel } from "@/lib/types";

const PAGE_SIZE = 50;

export default function VocabClient({
  vocabList,
  level,
}: {
  vocabList: Vocabulary[];
  level: JlptLevel;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [expanded, setExpanded] = useState<number | null>(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return vocabList;
    const q = search.trim().toLowerCase();
    return vocabList.filter(
      (v) =>
        v.kanjiForm.includes(q) ||
        v.reading.includes(q) ||
        v.meanings.some((m) => m.toLowerCase().includes(q))
    );
  }, [vocabList, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageItems = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const changePage = (p: number) => {
    setPage(p);
    setExpanded(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <LevelPicker current={level} />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
            setExpanded(null);
          }}
          placeholder="Search kanji, reading, or meaning..."
          className="rounded-sm border border-line bg-card px-4 py-2 text-sm text-ink placeholder-muted outline-none focus:border-accent"
        />
      </div>

      <p className="text-sm text-muted">
        {filtered.length === vocabList.length
          ? `${filtered.length.toLocaleString()} words`
          : `${filtered.length.toLocaleString()} of ${vocabList.length.toLocaleString()} words`}
        {totalPages > 1 && ` · Page ${page + 1} of ${totalPages}`}
      </p>

      <div className="space-y-1">
        {pageItems.map((v) => (
          <button
            key={v.id}
            onClick={() => setExpanded(expanded === v.id ? null : v.id)}
            className={`w-full rounded-sm border p-3 text-left transition ${
              expanded === v.id
                ? "border-accent bg-card"
                : "border-line bg-card hover:bg-card"
            }`}
          >
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-kanji text-xl font-medium">{v.kanjiForm}</span>
              <span className="text-sm text-muted">{v.reading}</span>
              <span className="w-full text-sm text-muted sm:ml-auto sm:w-auto">
                {v.meanings[0]}
              </span>
            </div>
            {expanded === v.id && (
              <div className="mt-3 border-t border-line pt-3">
                <p className="text-sm text-muted">
                  {v.meanings.join("; ")}
                </p>
                <div className="mt-2 flex gap-3 text-xs text-muted">
                  <span>JLPT N{v.jlpt}</span>
                  {v.frequency && <span>Freq #{v.frequency}</span>}
                </div>
              </div>
            )}
          </button>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => changePage(Math.max(0, page - 1))}
            disabled={page === 0}
            className="rounded-sm border border-line px-3 py-1.5 text-sm transition hover:bg-card disabled:opacity-30"
          >
            Prev
          </button>
          {pageRange(page, totalPages).map((p) =>
            p === -1 ? (
              <span key={`ellipsis-${p}`} className="px-1 text-muted">
                ...
              </span>
            ) : (
              <button
                key={p}
                onClick={() => changePage(p)}
                className={`rounded-sm px-3 py-1.5 text-sm transition ${
                  p === page
                    ? "bg-accent text-paper"
                    : "border border-line text-muted hover:bg-card"
                }`}
              >
                {p + 1}
              </button>
            )
          )}
          <button
            onClick={() => changePage(Math.min(totalPages - 1, page + 1))}
            disabled={page === totalPages - 1}
            className="rounded-sm border border-line px-3 py-1.5 text-sm transition hover:bg-card disabled:opacity-30"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

function pageRange(current: number, total: number): number[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const pages: number[] = [0];
  const start = Math.max(1, current - 1);
  const end = Math.min(total - 2, current + 1);
  if (start > 1) pages.push(-1);
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 2) pages.push(-1);
  pages.push(total - 1);
  return pages;
}

function LevelPicker({ current }: { current: JlptLevel }) {
  return (
    <div className="flex gap-2">
      {([5, 4, 3, 2, 1] as JlptLevel[]).map((l) => (
        <a
          key={l}
          href={`/vocabulary?level=${l}`}
          className={`rounded-sm px-3 py-1.5 text-sm font-medium transition ${
            l === current
              ? "bg-accent text-paper"
              : "border border-line text-muted hover:bg-card"
          }`}
        >
          N{l}
        </a>
      ))}
    </div>
  );
}
