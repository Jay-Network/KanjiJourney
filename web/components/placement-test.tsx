"use client";

import Link from "next/link";
import { useState } from "react";
import { PASS, PER_STAGE, PLACEMENT_KEY, STAGES, placement, recommendedLevel, stageQuestions, verdict,
  type Item, type Question, type StageId, type StageResult } from "@/lib/placement";

type Run = { stage: number; questions: Question[]; index: number; right: number; picked?: string; results: StageResult[]; done: boolean };

/** Placement test: Hiragana, Katakana, then N5 to N1; 4 of 5 passes a stage, the first miss ends it. */
export default function PlacementTest({ pools }: { pools: Record<StageId, Item[]> }) {
  const [run, setRun] = useState<Run | null>(null);

  function begin(stage = 0, results: StageResult[] = []): Run {
    for (let s = stage; s < STAGES.length; s++) {
      const questions = stageQuestions(STAGES[s].id, pools[STAGES[s].id]);
      if (questions.length) return { stage: s, questions, index: 0, right: 0, results, done: false };
    }
    return { stage: STAGES.length, questions: [], index: 0, right: 0, results, done: true };
  }

  function finish(results: StageResult[]) {
    const best = placement(results);
    try { localStorage.setItem(PLACEMENT_KEY, JSON.stringify({ best, results, at: new Date().toISOString() })); } catch { /* shown anyway */ }
  }

  function next() {
    if (!run) return;
    const right = run.right + (run.picked === run.questions[run.index].answer ? 1 : 0);
    if (run.index + 1 < run.questions.length) { setRun({ ...run, index: run.index + 1, right, picked: undefined }); return; }
    const results = [...run.results, { id: STAGES[run.stage].id, right, of: run.questions.length }];
    const following = right >= PASS ? begin(run.stage + 1, results) : { ...run, results, done: true };
    if (following.done) finish(following.results);
    setRun(following.done ? { ...following, results } : following);
  }

  if (!run) return <div className="border border-line bg-card p-6 text-center">
    <h2 className="text-xl font-semibold">Find your level</h2>
    <p className="mt-2 text-sm text-muted">Up to {STAGES.length} short stages: hiragana, katakana, then kanji from N5 to N1. {PER_STAGE} questions each; {PASS} right moves you on. It takes a few minutes.</p>
    <button type="button" onClick={() => setRun(begin())} className="mt-5 min-h-12 w-full rounded-sm bg-accent px-6 font-semibold text-paper">Start</button>
  </div>;

  if (run.done) {
    const best = placement(run.results), level = recommendedLevel(best);
    return <div className="border border-ink bg-card p-6 text-center">
      <p className="text-sm text-muted">Your level</p>
      <h2 className="mt-1 text-3xl font-semibold">{best ? STAGES.find(s => s.id === best)!.name : "Just starting"}</h2>
      <p className="mt-2 text-sm">{verdict(best)}</p>
      <ul className="mt-4 divide-y divide-line border-y border-line text-left text-sm">
        {run.results.map(r => <li key={r.id} className="flex min-h-11 items-center justify-between">
          <span>{STAGES.find(s => s.id === r.id)!.name}</span>
          <span className={r.right >= PASS ? "font-semibold" : "text-accent"}>{r.right} / {r.of} {r.right >= PASS ? "passed" : "not yet"}</span>
        </li>)}
      </ul>
      <Link href={`/quiz?level=${level}`} className="mt-5 flex min-h-12 items-center justify-center rounded-sm bg-accent px-6 font-semibold text-paper">Practise N{level} kanji</Link>
      <button type="button" onClick={() => setRun(null)} className="mt-2 flex min-h-11 w-full items-center justify-center text-sm text-muted">Take it again</button>
    </div>;
  }

  const q = run.questions[run.index], stage = STAGES[run.stage];
  return <div>
    <div className="flex items-center justify-between text-sm text-muted">
      <span>{stage.name} · stage {run.stage + 1} of {STAGES.length}</span><span>{run.index + 1} / {run.questions.length}</span>
    </div>
    <div className="mt-2 border border-line bg-card p-6 text-center">
      <p className="font-kanji text-7xl" lang="ja">{q.shown}</p>
      <p className="mt-3 text-sm text-muted">{q.prompt}</p>
    </div>
    <div className="mt-4 grid grid-cols-2 gap-2">
      {q.choices.map(c => {
        const shown = run.picked !== undefined;
        const cls = !shown ? "border-line bg-card" : c === q.answer ? "border-ink bg-wash font-semibold" : c === run.picked ? "border-accent bg-wash" : "border-line bg-card opacity-50";
        return <button type="button" key={c} disabled={shown} onClick={() => setRun({ ...run, picked: c })}
          className={`min-h-14 rounded-sm border px-2 ${cls}`}>{c}</button>;
      })}
    </div>
    {run.picked !== undefined && <button type="button" onClick={next} className="mt-4 min-h-12 w-full rounded-sm bg-accent font-semibold text-paper">
      {run.index + 1 < run.questions.length ? "Next" : "Finish this stage"}</button>}
  </div>;
}
