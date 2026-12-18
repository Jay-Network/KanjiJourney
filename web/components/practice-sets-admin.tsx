"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth";

// Owner page: which practice set belongs to which student (Jay 12-18 13:02: "Only I see everyone's"). The sign-in
// hub answers kanji_sets_admin to the owner only; each set shows to its student's own Google sign-in.
type SetRow = { id: string; name: string; student_email: string | null; kanji_count: number; updated_at: string };

export default function PracticeSetsAdmin() {
  const [rows, setRows] = useState<SetRow[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let gone = false;
    void (async () => {
      const client = authClient();
      const answer = client ? await client.rpc("kanji_sets_admin") : null;
      if (gone) return;
      if (!answer || answer.error || !Array.isArray(answer.data)) setError("Practice sets could not load.");
      else setRows(answer.data as SetRow[]);
    })();
    return () => { gone = true; };
  }, []);
  return <section className="mt-8" aria-labelledby="sets-heading">
    <h2 id="sets-heading" className="text-lg font-semibold">Practice sets</h2>
    <p className="mt-1 text-sm text-muted">Each set shows only to its student, signed in with Google. You see all of them.</p>
    {error && <p role="alert" className="mt-3 text-sm text-accent">{error}</p>}
    {!rows && !error && <p className="mt-3 text-sm text-muted">Loading…</p>}
    {rows && <ul className="mt-3 divide-y divide-line border-y border-line">
      {rows.map(r => <li key={r.id} className="flex items-baseline justify-between gap-3 py-3">
        <div className="min-w-0">
          <p className="font-semibold">{r.name} <span className="font-normal text-muted">· {r.kanji_count} kanji</span></p>
          <p className="truncate text-sm text-muted">{r.student_email ?? "No student yet"}</p>
        </div>
        <a href={`/album?set=${r.id}`} className="flex min-h-11 shrink-0 items-center text-sm text-accent">Open</a>
      </li>)}
    </ul>}
  </section>;
}
