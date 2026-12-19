"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { DeckRow } from "@/lib/decks";
import { EIGO_TEXT } from "@/lib/eigo-text";
import { choices, friendAnswer, levelOf, levelUp, readFriendState, validWordDeck, WORD_DECK_SIZE, wordKey,
  type Side, type WordDeck } from "@/lib/word-battle";
import { findFriendWords, friendsList, getMatch, leaveMatch, sendMove, stopFindingWords, type FriendRow,
  type MatchRow } from "@/lib/rival-cloud";
import { readWordLevels, saveWordLevels } from "./word-levels";

// Two friends battle each other on this word deck (tutoringjay:0 dlg-2e0966ed, for Jay's class with a student; Jay 12-19
// 00:03 "Let words level up when battle is won"). One presses Battle on a friend here, the friend presses Word battle
// on the Friends page (or here); the hub (012) matches them and keeps the battle as a real-player match. Turn by turn,
// each is asked one of their own words; the winner's words go up a level, as in the battle against Rival.

type Phase = { at: "choose" } | { at: "finding"; link: number; name: string; deck: WordDeck } | { at: "match"; id: number; name: string };

function drawDeck(deckId: string, rows: DeckRow[], pool: DeckRow[]): WordDeck {
  const idx = pool.map(r => rows.indexOf(r)).filter(i => i >= 0);
  return { set: deckId, w: [...idx].sort(() => Math.random() - 0.5).slice(0, WORD_DECK_SIZE) };
}

type Levels = { before: number[]; after: number[]; saved: boolean };

/** At the end: my words' levels before and after; up one each only if I won. */
function finishLevels(r: MatchRow, rows: DeckRow[], deckId: string): Levels {
  const keys = ((r.my_deck as unknown as WordDeck).w ?? []).map(i => rows[i]).filter(Boolean).map(w => wordKey(deckId, w));
  const stored = readWordLevels();
  const before = keys.map(k => levelOf(stored, k));
  if (!r.i_won) return { before, after: before, saved: true };
  const grown = levelUp(stored, keys);
  return { before, after: keys.map(k => levelOf(grown, k)), saved: saveWordLevels(grown) };
}

const dots = (left: number, out: number) => <>{"●".repeat(left)}<span className="text-line">{"●".repeat(out)}</span></>;

export default function FriendBattle({ deckId, rows, pool, japaneseFirst, eigo = false, start, onDone }: {
  deckId: string; rows: DeckRow[]; pool: DeckRow[]; japaneseFirst: boolean; eigo?: boolean;
  start?: { link: number; name: string }; onDone: () => void;
}) {
  const [phase, setPhase] = useState<Phase>(() => start ? { at: "finding", ...start, deck: drawDeck(deckId, rows, pool) } : { at: "choose" });
  const [friends, setFriends] = useState<FriendRow[] | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (phase.at !== "choose") return;
    let gone = false;
    void friendsList().then(list => { if (!gone) setFriends((list ?? []).filter(f => f.state === "friends")); });
    return () => { gone = true; };
  }, [phase.at]);

  // Waiting for the friend: ask the hub every 2 s, as the kanji friend battle does.
  useEffect(() => {
    if (phase.at !== "finding") return;
    let gone = false;
    const { link, name, deck } = phase;
    const tick = async () => {
      const found = await findFriendWords(deck, link);
      if (gone || !found) return;
      if (found.status === "matched" && found.match_id) setPhase({ at: "match", id: found.match_id, name });
      else if (found.status === "pick_name") setNote("Pick a player name on the Friends page first.");
      else if (found.status === "not_friends") setNote(`You and ${name} are not friends on KanjiJourney any more.`);
    };
    void tick();
    const timer = window.setInterval(tick, 2000);
    return () => { gone = true; window.clearInterval(timer); };
  }, [phase]);

  if (phase.at === "choose") return <div>
    <h2 className="font-semibold">Battle a friend</h2>
    <p className="mt-1 text-sm text-muted">Five words each from this deck. Your friend presses Word battle on their Friends page.</p>
    {friends === null ? <p className="mt-3 text-sm text-muted" role="status">Loading your friends…</p>
      : friends.length === 0 ? <p className="mt-3 text-sm">No friends yet. <Link href="/friends" className="underline">Add one on the Friends page</Link>.</p>
      : <ul className="mt-3 border-t border-line">{friends.map(f => <li key={f.id} className="border-b border-line">
          <button type="button" className="flex w-full items-center justify-between gap-3 py-2 text-left"
            onClick={() => {
              const deck = drawDeck(deckId, rows, pool);
              if (validWordDeck(deck, rows.length)) setPhase({ at: "finding", link: f.id, name: f.name, deck });
              else setNote("Choose a level with at least two words.");
            }}>
            <span>{f.name}{f.here && <span className="ml-2 text-xs text-muted">here now</span>}</span>
            <span className="text-sm font-semibold">Battle →</span>
          </button></li>)}</ul>}
    {note && <p className="mt-2 text-sm text-accent" role="alert">{note}</p>}
    <button type="button" onClick={onDone} className="mt-2 w-full text-sm text-muted">Back</button>
  </div>;

  if (phase.at === "finding") return <div className="text-center">
    <h2 className="font-semibold">Waiting for {phase.name}…</h2>
    <p className="mt-2 text-sm text-muted">Ask {phase.name} to open Friends and press Word battle. Your five words are ready.</p>
    {note && <p className="mt-2 text-sm text-accent" role="alert">{note}</p>}
    <button type="button" onClick={() => { void stopFindingWords(); onDone(); }} className="mt-4 w-full rounded-sm border border-line px-4">Stop waiting</button>
  </div>;

  return <FriendMatch id={phase.id} name={phase.name} deckId={deckId} rows={rows} japaneseFirst={japaneseFirst} eigo={eigo} onDone={onDone} />;
}

function FriendMatch({ id, name, deckId, rows, japaneseFirst, eigo, onDone }: {
  id: number; name: string; deckId: string; rows: DeckRow[]; japaneseFirst: boolean; eigo: boolean; onDone: () => void;
}) {
  const say = (k: keyof typeof EIGO_TEXT) => eigo && EIGO_TEXT[k].ja ? `${EIGO_TEXT[k].ja} · ${EIGO_TEXT[k].en}` : EIGO_TEXT[k].en;
  const [row, setRow] = useState<MatchRow | null>(null);
  const [picked, setPicked] = useState<{ version: number; option: string } | null>(null);
  const [levels, setLevels] = useState<Levels | null>(null);
  const finished = useRef(false);

  // Every read of the match goes through here; the first read that shows it over levels the winner's words, once.
  const take = useRef((r: MatchRow) => {
    setRow(r);
    if (r.status === "over" && !finished.current) { finished.current = true; setLevels(finishLevels(r, rows, deckId)); }
  });
  useEffect(() => {
    let gone = false;
    const read = async () => { const r = await getMatch(id); if (!gone && r) take.current(r); };
    void read();
    const timer = window.setInterval(read, 1500);
    return () => { gone = true; window.clearInterval(timer); };
  }, [id]);

  const mineDeck = (row?.my_deck as unknown as WordDeck | undefined)?.w ?? [];
  const theirDeck = (row?.rival_deck as unknown as WordDeck | undefined)?.w ?? [];
  const side: Side = row?.i_am_a ? "a" : "b";
  const other: Side = side === "a" ? "b" : "a";
  const sizes = side === "a" ? { a: mineDeck.length, b: theirDeck.length } : { a: theirDeck.length, b: mineDeck.length };
  const state = readFriendState(row?.state, sizes);
  const answerOf = (w: DeckRow) => japaneseFirst ? w.en : w.term_ja;
  const asked = rows[mineDeck[state.ask[side]]] as DeckRow | undefined;
  const answers = useMemo(() => rows.map(r => japaneseFirst ? r.en : r.term_ja), [rows, japaneseFirst]);
  const version = row?.version ?? -1;
  const askedKey = asked ? `${asked.term_ja}|${asked.en}` : "";
  // eslint-disable-next-line react-hooks/exhaustive-deps -- new answers once per turn, not on every poll
  const options = useMemo(() => asked ? choices(answerOf(asked), answers) : [], [version, askedKey, answers]);

  const over = row?.status === "over";
  if (!row) return <p className="text-center text-sm text-muted" role="status">Starting the battle with {name}…</p>;

  const myLeft = sizes[side] - state.out[side].length;
  const theirLeft = sizes[other] - state.out[other].length;
  const lastByThem = state.last && state.last.by === other ? rows[theirDeck[state.last.word]] : undefined;

  if (over) {
    const won = !!row.i_won;
    const why = won && row.end_reason === "left" ? `${name} left the battle.` : won && row.end_reason === "timeout" ? `${name} ran out of time.` : null;
    return <div className="text-center">
      <h2 className="text-xl font-semibold">{say(won ? "won" : "lost")}</h2>
      <p className="mt-1 text-sm text-muted">{why ?? (won ? `You beat ${name}. ${say("won_note")}` : `${name} won this one. ${say("lost_note")}`)}</p>
      <ul className="mt-4 border-t border-line text-left">
        {mineDeck.map((i, n) => rows[i] && <li key={i} className="flex items-center justify-between gap-3 border-b border-line py-2">
          <span className="min-w-0"><span lang="ja" className="font-kanji block text-xl leading-snug">{rows[i].term_ja}</span>
            <span className="block text-sm text-muted">{rows[i].en}</span></span>
          <span className="shrink-0 text-sm">{levels && won ? <>Lv {levels.before[n]} → <strong className="text-accent">Lv {levels.after[n]}</strong></> : `Lv ${levels?.before[n] ?? 1}`}</span>
        </li>)}
      </ul>
      {levels && !levels.saved && <p className="mt-2 text-sm text-accent">This browser could not keep the new levels.</p>}
      <button type="button" onClick={onDone} className="mt-4 w-full rounded-sm border border-line px-4">{say("done")}</button>
    </div>;
  }

  function answer(option: string) {
    if (!row || !asked || picked || !row.my_turn) return;
    const right = option === answerOf(asked);
    setPicked({ version: row.version, option });
    const { state: next, winner } = friendAnswer(state, side, right, sizes);
    const sent = row.version;
    window.setTimeout(async () => {
      await sendMove(id, sent, next, true, winner ? winner === side : null);
      const fresh = await getMatch(id);
      if (fresh) take.current(fresh);
      setPicked(null);
    }, right ? 700 : 1600);
  }

  const mine = picked && picked.version === row.version ? picked.option : null;
  const right = asked ? answerOf(asked) : "";
  return <div>
    <div className="flex items-center justify-between gap-3 text-sm">
      <span>{name} <span aria-label={`${theirLeft} words left`}>{dots(theirLeft, sizes[other] - theirLeft)}</span></span>
      <span>You <span aria-label={`${myLeft} words left`}>{dots(myLeft, sizes[side] - myLeft)}</span></span>
    </div>
    {lastByThem && <p className="mt-3 text-center text-sm text-muted" role="status">
      {state.last!.right ? `${name} knew ${lastByThem.term_ja}: one of your words is out.` : `${name} missed ${lastByThem.term_ja}: their word is out.`}
    </p>}
    {row.my_turn && asked ? <>
      {japaneseFirst
        ? <><p lang="ja" className="font-kanji mt-5 text-center text-4xl leading-snug">{asked.term_ja}</p><p lang="ja" className="text-center text-sm text-muted">{asked.reading}</p></>
        : <p className="mt-5 text-center text-3xl leading-snug">{asked.en}</p>}
      <div className="mt-5 grid gap-2" role="group" aria-label={say("choose")}>
        {options.map(o => {
          const mark = mine ? (o === right ? "border-ink font-semibold" : o === mine ? "border-accent text-accent" : "border-line text-muted") : "border-line";
          return <button key={o} type="button" onClick={() => answer(o)} disabled={!!mine} lang={japaneseFirst ? undefined : "ja"}
            className={`flex items-center justify-between gap-3 rounded-sm border bg-card px-4 text-left ${japaneseFirst ? "" : "font-kanji text-xl"} ${mark}`}>
            <span>{o}</span>{mine && o === right && <span aria-label="right answer">✓</span>}</button>;
        })}
      </div>
      <p role="status" className="mt-3 min-h-6 text-center text-sm">{mine ? say(mine === right ? "right" : "wrong") : ""}</p>
    </> : <p className="mt-8 text-center text-sm text-muted" role="status">{name}&apos;s turn…{!row.rival_here && " (not here right now)"}</p>}
    <button type="button" onClick={() => { void leaveMatch(id); onDone(); }} className="mt-4 w-full text-sm text-muted">Leave the battle</button>
  </div>;
}
