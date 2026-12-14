"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth";

// Jay 12-14 01:19: "I need agents whom I can talk to inside the app". The panel talks only to this site's
// /api/admin/agent-chat, which checks the owner on the server and forwards to the private chat service.

type Answer = { seq: number; text: string; ts: number };
type Card = { agent: string; label?: string; delivery?: string; answers: Answer[] };
type Question = { request_id: string; text: string; ts: number; failed?: boolean; cards: Card[] };
type Message = { seq: number; agent: string; role: "agent" | "admin"; text: string; ts: number; recipients?: string[] };
type Stream = { messages: Message[]; questions?: Question[] };

const DEFAULT_AGENTS: Record<string, string> = {
  "jworks:47": "Website + iPad (jworks:47)",
  "jworks:44": "Android (jworks:44)",
};

const elapsed = (seconds: number) => {
  const s = Math.max(0, Math.round(seconds));
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;
};
const clock = (ts: number) => new Date(ts * 1000).toLocaleString(undefined, { month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" });
const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

class ChatError extends Error { constructor(public kind: "not_connected" | "signed_out" | "failed") { super(kind); } }

async function call(path: string, body?: unknown) {
  const session = (await authClient()?.auth.getSession())?.data.session;
  if (!session) throw new ChatError("signed_out");
  const res = await fetch(`/api/admin/agent-chat${path}`, {
    cache: "no-store", redirect: "manual",
    headers: { Authorization: `Bearer ${session.access_token}`, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    ...(body === undefined ? {} : { method: "POST", body: JSON.stringify(body) }),
  });
  if (res.status === 503) throw new ChatError("not_connected");
  // Only this site's own empty 404 means "not the owner"; an error from the chat service is a load failure.
  const isJson = (res.headers.get("content-type") ?? "").includes("application/json");
  if (res.status === 404 && !isJson) throw new ChatError("signed_out");
  if (!res.ok || !isJson) throw new ChatError("failed");
  return res.json();
}

export default function AgentChat() {
  const [agents, setAgents] = useState<Record<string, string>>(DEFAULT_AGENTS);
  const [to, setTo] = useState<string[]>(["jworks:47"]);
  const [draft, setDraft] = useState("");
  const [stream, setStream] = useState<Stream>({ messages: [], questions: [] });
  const [unread, setUnread] = useState(0);
  const [state, setState] = useState<"loading" | "ready" | "not_connected" | "signed_out" | "failed">("loading");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [optimistic, setOptimistic] = useState<Question | null>(null);
  const pending = useRef(new Map<string, string>());
  const busy = useRef(false);
  const [, tick] = useState(0);

  const refresh = useCallback(async () => {
    if (busy.current || document.hidden) return;
    busy.current = true;
    try {
      const summary = await call("");
      if (summary?.agents && Object.keys(summary.agents).length) setAgents(summary.agents);
      setUnread(Number(summary?.unread ?? 0));
      const data: Stream = await call("/stream");
      setStream({ messages: data.messages ?? [], questions: data.questions ?? [] });
      setState("ready");
      const last = data.messages?.at(-1);
      if (last && Number(summary?.unread ?? 0) > 0) {
        await call("/read-all", { seq: last.seq });
        setUnread(0);
      }
    } catch (e) {
      setState(e instanceof ChatError ? e.kind : "failed");
    } finally {
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    // The first read runs after mount; the timer keeps replies coming in while the page is open.
    const first = setTimeout(() => void refresh(), 0);
    const timer = setInterval(() => { void refresh(); tick(n => n + 1); }, 15000);
    const onVisible = () => void refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => { clearTimeout(first); clearInterval(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, [refresh]);

  function toggle(agent: string) {
    setTo(current => current.includes(agent) ? (current.length > 1 ? current.filter(a => a !== agent) : current) : [...current, agent]);
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || sending || state === "not_connected") return;
    const chosen = [...to].sort();
    const key = JSON.stringify([chosen, text]);
    // The same draft to the same agents keeps one id, so a retry is never saved twice.
    if (!pending.current.has(key)) pending.current.set(key, newId());
    const id = pending.current.get(key)!;
    setOptimistic({ request_id: id, text, ts: Date.now() / 1000, cards: chosen.map(agent => ({ agent, answers: [] })) });
    setSending(true);
    setNote("");
    try {
      await call("/reply", { text, id, agents: chosen });
      pending.current.delete(key);
      setDraft("");
      setNote("Sent. The reply appears here.");
    } catch (e) {
      setOptimistic(q => q && { ...q, failed: true });
      setNote(e instanceof ChatError && e.kind === "not_connected" ? "Chat is not connected yet." : "Not confirmed. Your message is kept; Send again is safe.");
    } finally {
      setSending(false);
    }
    await refresh();
  }

  const questions = stream.questions ?? [];
  const shown = optimistic && !questions.some(q => q.request_id === optimistic.request_id) ? [optimistic, ...questions] : questions;
  const linked = new Set(shown.flatMap(q => q.cards.flatMap(c => c.answers.map(a => a.seq))));
  const updates = stream.messages.filter(m => m.role === "agent" && !linked.has(m.seq)).slice(-5).reverse();
  const label = (agent: string) => agents[agent] ?? agent;
  const now = Date.now() / 1000;

  return <section id="agent-chat" className="mt-6 border border-line bg-card p-4" aria-labelledby="agent-chat-heading">
    <div className="flex items-baseline justify-between gap-3">
      <h2 id="agent-chat-heading" className="text-lg font-semibold">Talk with the app&apos;s agents</h2>
      {unread > 0 && <span className="rounded-sm bg-accent px-2 text-xs font-semibold text-paper">{unread} new</span>}
    </div>

    {state === "not_connected" ? <p className="mt-3 text-sm text-muted">Chat is not connected yet.</p>
      : state === "signed_out" ? <p className="mt-3 text-sm text-muted">Chat is unavailable. Sign in again, then reload.</p>
      : <form onSubmit={e => void send(e)} className="mt-3">
        <fieldset>
          <legend className="text-sm text-muted">To</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {Object.keys(agents).map(agent => <button key={agent} type="button" onClick={() => toggle(agent)} aria-pressed={to.includes(agent)}
              className={`min-h-11 rounded-sm border px-3 text-sm ${to.includes(agent) ? "border-accent bg-accent text-paper" : "border-line text-ink"}`}>
              {label(agent)}</button>)}
          </div>
        </fieldset>
        <label className="sr-only" htmlFor="agent-chat-text">Message</label>
        <textarea id="agent-chat-text" value={draft} onChange={e => setDraft(e.target.value)} rows={3} maxLength={2000}
          placeholder="Ask a question, report a bug or share an idea" className="mt-3 w-full rounded-sm border border-line bg-paper p-3 text-base" />
        <button type="submit" disabled={sending || !draft.trim()}
          className="mt-2 min-h-12 w-full rounded-sm bg-accent px-4 font-semibold text-paper disabled:opacity-50">
          {sending ? "Sending…" : `Send to ${to.length > 1 ? "both" : label(to[0])}`}</button>
        {note && <p role="status" className="mt-2 text-sm text-muted">{note}</p>}
        {state === "failed" && <p role="status" className="mt-2 text-sm text-accent">Messages could not load. Your draft is kept.</p>}
      </form>}

    {state !== "not_connected" && state !== "signed_out" && <div className="mt-5 space-y-4" aria-live="polite">
      {state === "loading" && <p className="text-sm text-muted">Loading messages…</p>}
      {state === "ready" && !shown.length && !updates.length && <p className="text-sm text-muted">No messages yet. Write the first one above.</p>}
      {updates.length > 0 && <div className="border-l-2 border-accent pl-3">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">From the agents</h3>
        {updates.map(m => <p key={m.seq} className="mt-2 text-sm leading-6"><strong>{label(m.agent)}</strong> · <span className="text-muted">{clock(m.ts)}</span><br />{m.text}</p>)}
      </div>}
      {shown.map(q => <article key={q.request_id} className="border-t border-line pt-3">
        <p className="text-sm font-semibold leading-6">{q.text}</p>
        <p className="text-xs text-muted">You · {clock(q.ts)}</p>
        {q.cards.map(card => {
          const first = card.answers[0];
          const waiting = q.failed ? "Not confirmed yet. Send again above."
            : now - q.ts >= 600 ? "Still waiting after 10 minutes." : "Thinking…";
          return <div key={card.agent} className="mt-2 rounded-sm bg-paper p-3">
            <p className="text-xs font-semibold">{card.label ?? label(card.agent)}
              <span className="ml-2 font-normal text-muted">{first ? `answered in ${elapsed(first.ts - q.ts)}` : waiting}</span></p>
            {card.answers.map(a => <p key={a.seq} className="mt-1 whitespace-pre-wrap text-sm leading-6">{a.text}</p>)}
          </div>;
        })}
      </article>)}
    </div>}
  </section>;
}
