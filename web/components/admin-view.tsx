"use client";

import { useAuth } from "./auth-provider";
import SignInPanel from "./sign-in-panel";
import { CHAT_URL, isOwner } from "@/lib/auth";
import { TEST_ITEMS, TODOS } from "@/lib/admin-board";

const STATE_STYLE: Record<string, string> = {
  "in progress": "border-ink text-ink", waiting: "border-line text-muted", idea: "border-accent text-accent", bug: "border-accent bg-accent text-paper",
};

export default function AdminView() {
  const { user, loading, signOut } = useAuth();

  if (loading) return <main className="flex-1 bg-paper" />;
  if (!isOwner(user)) return <main className="flex-1 bg-paper text-ink">
    <div className="mx-auto max-w-md px-5 py-10 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">This page is for the site owner</h1>
      {user ? <p className="mt-3 text-sm text-muted">Signed in as {user.email}.</p>
        : <div className="mt-6"><SignInPanel /></div>}
    </div>
  </main>;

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

      <section className="mt-8" aria-labelledby="test-heading">
        <h2 id="test-heading" className="text-lg font-semibold">Please test</h2>
        <ol className="mt-3 space-y-3">
          {TEST_ITEMS.map((item, i) => <li key={item.title} className="border border-line bg-card p-4">
            <p className="font-semibold"><span className="mr-2 text-accent">{i + 1}</span>{item.title}</p>
            <p className="mt-1 text-sm leading-6 text-muted">{item.how}</p>
            <a href={CHAT_URL} target="_blank" rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-11 items-center text-sm text-accent">Tell me in chat: works, or not ↗</a>
          </li>)}
        </ol>
      </section>

      <section className="mt-10" aria-labelledby="todo-heading">
        <h2 id="todo-heading" className="text-lg font-semibold">Todos</h2>
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {TODOS.map(todo => <li key={todo.text} className="flex gap-3 py-3">
            <span className="w-12 shrink-0 text-xs text-muted">{todo.date}</span>
            <span className="text-sm leading-6"><span className={`mr-2 inline-block border px-1 text-[10px] uppercase tracking-wide ${STATE_STYLE[todo.state]}`}>{todo.state}</span>{todo.text}</span>
          </li>)}
        </ul>
        <a href={CHAT_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center text-sm text-accent">Add an idea: tell me in chat ↗</a>
      </section>

      <details className="mt-10 text-xs text-muted">
        <summary className="info-toggle list-none [&::-webkit-details-marker]:hidden" aria-label="About this page">i</summary>
        <p className="mt-2 leading-6">Only {user?.email} sees this page. Tapping works / not and adding todos here directly comes when the three Auth Hub tables land; until then the chat carries them to the agent.</p>
      </details>
    </div>
  </main>;
}
