"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAuth } from "./auth-provider";
import { PickName } from "./live-battle";
import { addFriend, answerFriend, battleCalls, friendsList, me as readMe, removeFriend, renewCode, takeNews,
  wordBattleCalls, type AddAnswer, type FriendRow, type Me, type WordCall } from "@/lib/rival-cloud";

/** "quantum" -> "Quantum", "english-grammar" -> "English grammar" (the deck list stays out of this page). */
const deckLabel = (set: string) => set.charAt(0).toUpperCase() + set.slice(1).replace(/-/g, " ");

// Friends (Jay 12-14: "add others as friends so they can battle with real people and make friends"). Kids' rules:
// friends only by a code given in person or by both tapping Add friend after a battle; game names from a list; no
// typed words between players. The hub keeps it all (006, 010) and answers only about the signed-in player.

const ADD_NOTE: Record<AddAnswer, string> = {
  sent: "Request sent. They see it on their Friends page.",
  friends: "You are friends now!",
  not_found: "No player has that code. Check the letters.",
  self: "That is your own code.",
  already: "You are already friends, or a request is waiting.",
  pick_name: "Pick your game name first.",
  slow_down: "Too many tries. Wait a little and try again.",
};
const show = (code: string) => code.length === 6 ? `${code.slice(0, 3)} ${code.slice(3)}` : code;
const card = "mt-4 border border-line bg-card p-4";
const button = "min-h-11 rounded-sm px-4 text-sm font-semibold";

export default function Friends() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [mine, setMine] = useState<Me | null>(null);
  const [naming, setNaming] = useState(false);
  const [rows, setRows] = useState<FriendRow[] | null>(null);
  const [calls, setCalls] = useState<{ id: number; name: string }[]>([]);
  // A friend waiting to battle me on a word deck (012): the deck page opens the battle with them.
  const [wordCalls, setWordCalls] = useState<WordCall[]>([]);
  const [code, setCode] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  // Notes from friends who battled my deck while I was away (one each, shown once).
  const [news, setNews] = useState<string[]>([]);

  const refresh = useCallback(async () => {
    const [list, waiting, words] = await Promise.all([friendsList(), battleCalls(), wordBattleCalls()]);
    if (list) setRows(list);
    setCalls(waiting ?? []);
    setWordCalls((words ?? []).filter(w => /^[a-z0-9-]{1,40}$/.test(w.deck_set)));
  }, []);
  useEffect(() => {
    if (!user) return;
    let gone = false;
    void (async () => {
      const row = await readMe();
      if (gone) return;
      if (!row) { setFailed(true); return; }
      setMine(row);
      if (!row.name) setNaming(true);
      await refresh();
      const notes = await takeNews();
      if (!gone && notes?.length) setNews(notes.map(n => n.kind === "beat_your_deck"
        ? `${n.name} battled your deck and won!` : `${n.name} battled your deck, and your deck won!`));
    })();
    // New requests and friends who want to battle show up by themselves.
    const tick = setInterval(() => { if (document.visibilityState === "visible") void refresh(); }, 5000);
    return () => { gone = true; clearInterval(tick); };
  }, [user, refresh]);

  async function add(event: FormEvent) {
    event.preventDefault();
    if (busy || !code.trim()) return;
    setBusy(true);
    const answer = await addFriend(code);
    setBusy(false);
    setNote(answer ? ADD_NOTE[answer] : "That did not go through. Try again.");
    if (answer === "sent" || answer === "friends") { setCode(""); await refresh(); }
  }
  async function newCode() {
    const next = await renewCode();
    if (next && mine) setMine({ ...mine, friend_code: next });
  }

  if (loading) return null;
  if (!user) return <div className={card}>
    <p className="font-semibold">Sign in to add friends</p>
    <p className="mt-1 text-sm text-muted">You pick a game name from a list. Your real name and email are never shown to anyone.</p>
    <Link href="/sign-in" className={`${button} mt-4 flex items-center justify-center bg-accent text-paper`}>Sign in</Link>
  </div>;
  if (failed) return <p className="mt-4 text-sm text-muted">Friends could not load. Check your connection and try again.</p>;
  if (!mine) return <p className="mt-4 text-sm text-muted">One moment…</p>;
  if (naming) return <PickName onDone={async () => { setNaming(false); setMine(await readMe() ?? mine); }}
    onLeave={() => { if (mine.name) setNaming(false); else router.push("/battle"); }} />;

  const friends = rows?.filter(r => r.state === "friends") ?? [];
  const asking = rows?.filter(r => r.state === "asks_you") ?? [];
  const sent = rows?.filter(r => r.state === "you_asked") ?? [];
  const battle = (r: { id: number; name: string }) => `/battle?friend=${r.id}&name=${encodeURIComponent(r.name)}`;

  return <>
    {news.length > 0 && <div className="mt-4 border border-line bg-card p-4" role="status">
      {news.map((n, i) => <p key={i} className="font-semibold">{n}</p>)}
    </div>}
    {calls.map(c => <div key={c.id} className="mt-4 flex items-center gap-3 border border-accent bg-card p-4" role="status">
      <p className="flex-1 font-semibold">{c.name} wants to battle!</p>
      <Link href={battle(c)} className={`${button} flex items-center bg-accent text-paper`}>Battle</Link>
    </div>)}
    {wordCalls.map(c => <div key={`w${c.id}`} className="mt-4 flex items-center gap-3 border border-accent bg-card p-4" role="status">
      <p className="flex-1 font-semibold">{c.name} wants a word battle: {deckLabel(c.deck_set)}</p>
      <Link href={`/decks/${c.deck_set}?friend=${c.id}&name=${encodeURIComponent(c.name)}`}
        className={`${button} flex items-center bg-accent text-paper`}>Word battle</Link>
    </div>)}

    <div className={card}>
      <p className="text-sm text-muted">You appear as</p>
      <div className="mt-1 flex items-center justify-between gap-3">
        <p className="text-lg font-semibold">{mine.name}</p>
        <button type="button" className={`${button} text-accent`} onClick={() => setNaming(true)}>Change</button>
      </div>
      <p className="mt-1 text-xs text-muted">Picked from a list. Never your real name.</p>
    </div>

    <div className={card}>
      <p className="text-sm text-muted">Your friend code</p>
      <div className="mt-1 flex items-center justify-between gap-3">
        <p className="text-3xl font-semibold tracking-[0.2em]">{show(mine.friend_code)}</p>
        <button type="button" className={`${button} text-accent`} onClick={() => void newCode()}>New code</button>
      </div>
      <p className="mt-1 text-xs text-muted">Give it to a friend in person or in class. A new code stops the old one.</p>
    </div>

    <form className={card} onSubmit={e => void add(e)}>
      <label htmlFor="friend-code" className="text-sm text-muted">Add a friend</label>
      <div className="mt-2 flex gap-2">
        <input id="friend-code" value={code} maxLength={8} autoComplete="off" autoCapitalize="characters" spellCheck={false}
          onChange={e => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9 ]/g, ""))} placeholder="ABC 123"
          className="min-h-12 min-w-0 flex-1 rounded-sm border border-line bg-paper px-3 text-xl tracking-[0.2em]" />
        <button type="submit" disabled={busy || !code.trim()} className={`${button} bg-accent text-paper disabled:opacity-50`}>Add</button>
      </div>
      {note && <p className="mt-2 text-sm" role="status">{note}</p>}
    </form>

    {asking.length > 0 && <section className={card} aria-labelledby="asking-title">
      <h2 id="asking-title" className="text-sm text-muted">Wants to be your friend</h2>
      <ul className="mt-2 divide-y divide-line">
        {asking.map(r => <li key={r.id} className="flex items-center gap-2 py-2">
          <p className="flex-1 font-semibold">{r.name}</p>
          <button type="button" className={`${button} bg-accent text-paper`} onClick={async () => { await answerFriend(r.id, true); await refresh(); }}>Accept</button>
          <button type="button" className={`${button} border border-line`} onClick={async () => { await answerFriend(r.id, false); await refresh(); }}>No</button>
        </li>)}
      </ul>
    </section>}

    <section className={card} aria-labelledby="friends-title">
      <h2 id="friends-title" className="text-sm text-muted">Your friends</h2>
      {rows && !friends.length && <p className="mt-2 text-sm leading-6">No friends yet. Give your code to a friend, or battle a real player and tap Add friend after the battle.</p>}
      <ul className="mt-1 divide-y divide-line">
        {friends.map(r => <li key={r.id} className="py-3">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{r.here && <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-[#2E7D4F]" aria-label="online now" />}{r.name}</p>
              {r.deck && r.deck.length > 0 && <p className="mt-1 flex gap-1" aria-label={`${r.name}'s deck`}>
                {r.deck.map(d => <span key={d.k} lang="ja" className="flex h-7 w-7 items-center justify-center border border-line bg-paper text-base"
                  style={{ fontFamily: "var(--font-kanji)" }}>{d.k}</span>)}</p>}
            </div>
            <Link href={battle(r)} className={`${button} flex items-center ${r.here ? "bg-accent text-paper" : "border border-line"}`}>Battle</Link>
          </div>
          {removing === r.id ? <div className="mt-2 flex items-center gap-2 text-sm">
            <span className="flex-1">Remove {r.name} from your friends?</span>
            <button type="button" className={`${button} border border-line`} onClick={async () => { await removeFriend(r.id); setRemoving(null); await refresh(); }}>Remove</button>
            <button type="button" className={`${button}`} onClick={() => setRemoving(null)}>Keep</button>
          </div> : <button type="button" className="mt-1 min-h-11 text-xs text-muted" onClick={() => setRemoving(r.id)}>Remove</button>}
        </li>)}
      </ul>
    </section>

    {sent.length > 0 && <section className={card} aria-labelledby="sent-title">
      <h2 id="sent-title" className="text-sm text-muted">Requests you sent</h2>
      <ul className="mt-1 divide-y divide-line">
        {sent.map(r => <li key={r.id} className="flex items-center gap-2 py-2">
          <p className="flex-1">Waiting for {r.name}</p>
          <button type="button" className={`${button} border border-line`} onClick={async () => { await removeFriend(r.id); await refresh(); }}>Cancel</button>
        </li>)}
      </ul>
    </section>}
  </>;
}
