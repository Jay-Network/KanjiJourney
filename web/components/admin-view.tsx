"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAuth } from "./auth-provider";
import SignInPanel from "./sign-in-panel";
import { CHAT_URL, isOwner } from "@/lib/auth";
import { TEST_ITEMS, TODOS } from "@/lib/admin-board";
import { addResult, addTodo, listResults, listTodos, setTodoStatus, type DbResult, type DbTodo } from "@/lib/cloud";

const STATE_STYLE: Record<string, string> = {
  "in progress": "border-ink text-ink", waiting: "border-line text-muted", idea: "border-accent text-accent", bug: "border-accent bg-accent text-paper",
};
const when = (iso: string) => new Date(iso).toLocaleString(undefined, { month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" });

export default function AdminView() {
  const { user, loading, signOut } = useAuth();
  const owner = isOwner(user);
  const [todos, setTodos] = useState<DbTodo[] | null>(null);
  const [results, setResults] = useState<DbResult[] | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const [t, r] = await Promise.all([listTodos(), listResults()]);
    setTodos(t);
    setResults(r);
    if (!t || !r) setError("Saved todos and results could not load. The lists below still work through the chat.");
  }, []);
  useEffect(() => {
    if (!owner) return;
    let active = true;
    Promise.all([listTodos(), listResults()]).then(([t, r]) => {
      if (!active) return;
      setTodos(t);
      setResults(r);
      if (!t || !r) setError("Saved todos and results could not load. The lists below still work through the chat.");
    });
    return () => { active = false; };
  }, [owner]);

  async function act(run: () => Promise<boolean>) {
    setBusy(true);
    setError("");
    const ok = await run();
    if (!ok) setError("That did not save. Please try again.");
    await refresh();
    setBusy(false);
    return ok;
  }

  async function submitTodo(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (text && await act(() => addTodo(text))) setDraft("");
  }

  if (loading) return <main className="flex-1 bg-paper" />;
  if (!owner) return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-md px-5 py-10 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">This page is for the site owner</h1>
      {user ? <p className="mt-3 text-sm text-muted">Signed in as {user.email}.</p>
        : <div className="mt-6"><SignInPanel /></div>}
    </div>
  </main>;

  const latest = (item: string) => results?.find(r => r.item === item);
  const open = todos?.filter(t => t.status === "open") ?? [];
  const done = todos?.filter(t => t.status === "done") ?? [];

  return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">KanjiJourney admin</h1>
        <button type="button" onClick={() => void signOut()} className="min-h-11 text-sm text-muted hover:text-ink">Sign out</button>
      </div>

      <a href={CHAT_URL} target="_blank" rel="noopener noreferrer"
        className="mt-5 flex min-h-12 items-center justify-center rounded-sm bg-accent px-4 font-semibold text-paper">
        Talk with the app&apos;s agent ↗
      </a>
      <p className="mt-2 text-center text-xs text-muted">Opens your admin chat with jworks:47 on jworks-3d.com.</p>
      {error && <p role="alert" className="mt-4 text-center text-sm text-accent">{error}</p>}

      <section className="mt-8" aria-labelledby="test-heading">
        <h2 id="test-heading" className="text-lg font-semibold">Please test</h2>
        <ol className="mt-3 space-y-3">
          {TEST_ITEMS.map((item, i) => {
            const last = latest(item.title);
            return <li key={item.title} className="border border-line bg-card p-4">
              <p className="font-semibold"><span className="mr-2 text-accent">{i + 1}</span>{item.title}</p>
              <p className="mt-1 text-sm leading-6 text-muted">{item.how}</p>
              <div className="mt-3 flex gap-2">
                <button type="button" disabled={busy} onClick={() => void act(() => addResult(item.title, "works"))}
                  className="min-h-11 flex-1 rounded-sm border border-line px-3 text-sm disabled:opacity-50">Works</button>
                <button type="button" disabled={busy} onClick={() => void act(() => addResult(item.title, "doesnt"))}
                  className="min-h-11 flex-1 rounded-sm border border-line px-3 text-sm disabled:opacity-50">Doesn&apos;t work</button>
              </div>
              {last && <p className={`mt-2 text-xs ${last.result === "works" ? "text-muted" : "text-accent"}`}>
                Your last answer: {last.result === "works" ? "works" : "doesn't work"} · {when(last.created_at)}
              </p>}
              {last?.result === "doesnt" && <a href={CHAT_URL} target="_blank" rel="noopener noreferrer"
                className="mt-1 inline-flex min-h-11 items-center text-sm text-accent">Tell me what happened ↗</a>}
            </li>;
          })}
        </ol>
      </section>

      <section className="mt-10" aria-labelledby="todo-heading">
        <h2 id="todo-heading" className="text-lg font-semibold">Your todos</h2>
        <form onSubmit={e => void submitTodo(e)} className="mt-3 flex gap-2">
          <label className="sr-only" htmlFor="new-todo">New todo</label>
          <input id="new-todo" value={draft} onChange={e => setDraft(e.target.value)} maxLength={500}
            placeholder="Add an idea or a fix" className="min-h-11 flex-1 rounded-sm border border-line bg-card px-3 text-base" />
          <button type="submit" disabled={busy || !draft.trim()}
            className="min-h-11 rounded-sm bg-accent px-4 font-semibold text-paper disabled:opacity-50">Add</button>
        </form>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {open.map(todo => <TodoRow key={todo.id} todo={todo} busy={busy} toggle={() => act(() => setTodoStatus(todo.id, "done"))} />)}
          {todos && !open.length && <li className="py-3 text-sm text-muted">Nothing open. Add one above.</li>}
        </ul>
        {done.length > 0 && <details className="mt-3 text-sm">
          <summary className="min-h-11 cursor-pointer py-2 text-muted">Done ({done.length})</summary>
          <ul className="divide-y divide-line">
            {done.map(todo => <TodoRow key={todo.id} todo={todo} busy={busy} toggle={() => act(() => setTodoStatus(todo.id, "open"))} />)}
          </ul>
        </details>}

        <h3 className="mt-8 text-sm font-semibold text-muted">From the app&apos;s agent</h3>
        <ul className="mt-2 divide-y divide-line border-y border-line">
          {TODOS.map(todo => <li key={todo.text} className="flex gap-3 py-3">
            <span className="w-12 shrink-0 text-xs text-muted">{todo.date}</span>
            <span className="text-sm leading-6"><span className={`mr-2 inline-block border px-1 text-[10px] uppercase tracking-wide ${STATE_STYLE[todo.state]}`}>{todo.state}</span>{todo.text}</span>
          </li>)}
        </ul>
      </section>

      <details className="mt-10 text-xs text-muted">
        <summary className="info-toggle flex min-h-11 w-11 items-center justify-center list-none [&::-webkit-details-marker]:hidden" aria-label="About this page">i</summary>
        <p className="mt-2 leading-6">Only {user?.email} sees this page. Your answers and todos are saved to your account; the app&apos;s agent reads them at each release.</p>
      </details>
    </div>
  </main>;
}

function TodoRow({ todo, busy, toggle }: { todo: DbTodo; busy: boolean; toggle: () => Promise<boolean> }) {
  const doneNow = todo.status === "done";
  return <li className="flex items-center gap-3 py-2">
    <button type="button" disabled={busy} onClick={() => void toggle()} aria-pressed={doneNow}
      aria-label={doneNow ? `Reopen: ${todo.text}` : `Mark done: ${todo.text}`}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-line ${doneNow ? "text-accent" : "text-transparent"}`}>✓</button>
    <span className={`text-sm leading-6 ${doneNow ? "text-muted line-through" : ""}`}>{todo.text}</span>
  </li>;
}
