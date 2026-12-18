"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { rarity, xpForLevel, type AlbumKanji, type Collection } from "@/lib/collection";
import { checkSentence, sentenceStrike, SENTENCE_MAX, SENTENCE_SECONDS } from "@/lib/sentence-battle";
import { current, newLiveState, other, overFor, readLiveState, resolveBrush, sentence, startBrush, NAME_ANIMALS, NAME_WORDS,
  STAMPS, type DeckEntry, type LiveState, type LiveStep, type Side as Team, type StampId } from "@/lib/live-battle";
import { addFriendAfter, blockRival, findFriend, findRival, getMatch, leaveMatch, me as readMe, reportRival, sendMove, sendStamp,
  setName, stopFinding, type MatchRow } from "@/lib/rival-cloud";
import { gradeFree } from "@/lib/quiz-bonus";
import { samplePath, strokePaths, type Point } from "@/lib/writing";
import { useAuth } from "./auth-provider";
import WritingPad from "./writing-pad";
import { LevelBadge, rarityStyle } from "./kanji-mark";
import { askGrade, Lines, Side, type Anim, type Line } from "./battle-parts";
import styles from "./battle.module.css";

// A live battle with a real player who is online now (Jay 12-18 12:14: "Isn't the whole point to battle with real
// people, let players make friends, and grow our community?"). Kids' rules: a name picked from a list, no typed words
// between players (only the four stamps), Report and Block on every rival. The rules are lib/live-battle.ts; the hub
// keeps the match (lib/rival-cloud.ts).

type Phase = { at: "name" } | { at: "finding"; since: number } | { at: "match"; id: number };
type Turn = { at: "move" } | { at: "sentence"; until: number } | { at: "busy"; text: string } | { at: "defend" };

const FIND_EVERY = 2000, MATCH_EVERY = 1500;

type Grow = (deck: string[], result: "won" | "lost") => { before: Collection; after: Collection; saved: boolean };

export type FriendPick = { link: number; name: string };

export default function LiveBattle({ deck, levels, kanji, grow, onLeave, friend }: {
  deck: string[]; levels: Record<string, number>; kanji: Map<string, AlbumKanji>; grow: Grow; onLeave: () => void;
  /** Battle this one friend (010), not a random rival. */
  friend?: FriendPick;
}) {
  const { user, loading } = useAuth();
  const [phase, setPhase] = useState<Phase | null>(null);
  const [problem, setProblem] = useState("");

  // The deck as the hub keeps it: each kanji with its level in this album.
  const [entries] = useState<DeckEntry[]>(() => deck.map(k => ({ k, lv: levels[k] ?? 1 })));

  // Signed in: make sure the player has a picked name, then start looking.
  useEffect(() => {
    if (!user || phase) return;
    let gone = false;
    void readMe().then(row => {
      if (gone) return;
      if (!row) { setProblem("Battles with players could not start. Check your connection and try again."); return; }
      setPhase(row.name ? { at: "finding", since: Date.now() } : { at: "name" });
    });
    return () => { gone = true; };
  }, [user, phase]);

  if (loading) return null;
  if (!user) return <div className={styles.empty}>
    <strong>Sign in to battle real players</strong>
    <p>You pick a game name from a list. Your real name and email are never shown to anyone.</p>
    <Link href="/sign-in" className={styles.go}>Sign in</Link>
    <button type="button" className={styles.plain} onClick={onLeave}>Back</button>
  </div>;
  if (problem) return <div className={styles.empty}><p>{problem}</p>
    <button type="button" className={styles.plain} onClick={onLeave}>Back</button></div>;
  if (!phase) return <p className={styles.cue}>One moment…</p>;
  if (phase.at === "name") return <PickName onDone={() => setPhase({ at: "finding", since: Date.now() })} onLeave={onLeave} />;
  if (phase.at === "finding") return <Finding entries={entries} since={phase.since} friend={friend}
    onMatch={id => setPhase({ at: "match", id })} onLeave={onLeave} onName={() => setPhase({ at: "name" })} />;
  return <Match id={phase.id} deck={deck} kanji={kanji} grow={grow} onLeave={onLeave}
    onAgain={() => setPhase({ at: "finding", since: Date.now() })} />;
}

export function PickName({ onDone, onLeave }: { onDone: () => void; onLeave: () => void }) {
  const [word, setWord] = useState<string>(() => NAME_WORDS[Math.floor(Math.random() * NAME_WORDS.length)]);
  const [animal, setAnimal] = useState<string>(() => NAME_ANIMALS[Math.floor(Math.random() * NAME_ANIMALS.length)]);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  async function save() {
    setSaving(true);
    const ok = await setName(`${word} ${animal}`);
    setSaving(false);
    if (ok) onDone(); else setFailed(true);
  }
  return <section className={styles.block} aria-labelledby="name-title">
    <h2 id="name-title" ref={heading} tabIndex={-1}>Pick your game name</h2>
    <p className={styles.cue}>Other players see only this name. Never your real one.</p>
    <div className={styles.names} role="group" aria-label="First word">
      {NAME_WORDS.map(w => <button type="button" key={w} aria-pressed={word === w} onClick={() => setWord(w)}>{w}</button>)}
    </div>
    <div className={styles.names} role="group" aria-label="Animal">
      {NAME_ANIMALS.map(a => <button type="button" key={a} aria-pressed={animal === a} onClick={() => setAnimal(a)}>{a}</button>)}
    </div>
    <p className={styles.preview} aria-live="polite">{word} {animal}</p>
    {failed && <p className={styles.cue}>That did not save. Try again.</p>}
    <button type="button" className={styles.go} disabled={saving} onClick={save}>Use this name</button>
    <button type="button" className={styles.plain} onClick={onLeave}>Back</button>
  </section>;
}

function Finding({ entries, since, friend, onMatch, onLeave, onName }: {
  entries: DeckEntry[]; since: number; friend?: FriendPick; onMatch: (id: number) => void; onLeave: () => void; onName: () => void;
}) {
  const [waited, setWaited] = useState(0);
  const [closed, setClosed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const done = useRef({ onMatch, onName });
  useEffect(() => { done.current = { onMatch, onName }; });
  useEffect(() => heading.current?.focus(), []);
  useEffect(() => {
    let gone = false;
    async function look() {
      const found = friend ? await findFriend(entries, friend.link) : await findRival(entries);
      if (gone || !found) return;   // a failed call is safe to repeat on the next tick
      if (found.status === "matched" && found.match_id) { gone = true; done.current.onMatch(found.match_id); }
      else if (found.status === "pick_name") { gone = true; done.current.onName(); }
      else if (found.status === "closed" || found.status === "not_friends") setClosed(true);
    }
    void look();
    const tick = setInterval(() => { setWaited(Math.floor((Date.now() - since) / 1000)); void look(); }, FIND_EVERY);
    return () => { gone = true; clearInterval(tick); void stopFinding(); };
  }, [entries, since, friend]);
  if (closed) return <div className={styles.empty}><strong>{friend ? `You can't battle ${friend.name} right now` : "Battles with other players are turned off"}</strong>
    <button type="button" className={styles.plain} onClick={onLeave}>Back</button></div>;
  return <section className={styles.block} aria-labelledby="finding-title">
    <h2 id="finding-title" ref={heading} tabIndex={-1}>{friend ? `Calling ${friend.name}` : "Finding a rival"}</h2>
    <div className={styles.wait} role="status"><span className={styles.dots} aria-hidden="true"><i /><i /><i /></span>
      {friend ? `Waiting for ${friend.name} to press Battle too…`
        : waited < 30 ? "Looking for a player who is online now…" : "Nobody else is here yet. Keep looking, or come back soon."}</div>
    <div className={styles.deck} aria-label="Your deck">
      {entries.map(e => <span key={e.k} className={styles.tile} lang="ja">{e.k}</span>)}
    </div>
    <button type="button" className={styles.plain} onClick={onLeave}>Stop looking</button>
  </section>;
}

function Match({ id, deck, kanji, grow: growDeckAfter, onLeave, onAgain }: {
  id: number; deck: string[]; kanji: Map<string, AlbumKanji>; grow: Grow; onLeave: () => void; onAgain: () => void;
}) {
  const [row, setRow] = useState<MatchRow | null>(null);
  const [turn, setTurn] = useState<Turn>({ at: "move" });
  const [draft, setDraft] = useState("");
  const [left, setLeft] = useState(SENTENCE_SECONDS);
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [anim, setAnim] = useState<Anim>({ key: 0 });
  const [bubble, setBubble] = useState("");
  const [stampPause, setStampPause] = useState(false);
  const [friend, setFriend] = useState<"" | "waiting" | "friends" | "blocked">("");
  const [grown, setGrown] = useState<{ before: Collection; after: Collection; saved: boolean } | null>(null);
  const [notes, setNotes] = useState<Line[]>([]);
  const [told, setTold] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const busy = useRef(false);
  const seenVersion = useRef(-1);
  const seenStamp = useRef<string | null>(null);

  // Poll the match. The hub also ends it when a player stays quiet for 90 s on their turn.
  useEffect(() => {
    let gone = false;
    async function read() {
      const next = await getMatch(id);
      if (!gone && next) setRow(next);
    }
    void read();
    const tick = setInterval(() => void read(), MATCH_EVERY);
    return () => { gone = true; clearInterval(tick); };
  }, [id]);

  const side: Team | null = row ? (row.i_am_a ? "a" : "b") : null;
  const state: LiveState | null = row && side ? readLiveState(row.state, () => newLiveState(
    row.i_am_a ? row.my_deck : row.rival_deck, row.i_am_a ? row.rival_deck : row.my_deck, kanji)) : null;

  async function post(step: LiveStep, notesLines: Line[] = []) {
    if (!row || !side) return;
    busy.current = true;
    const v = await sendMove(id, row.version, step.state, step.pass, overFor(step.state, side));
    busy.current = false;
    setNotes(notesLines);
    if (v === null) setTurn({ at: "move" });   // the match moved on; the next read shows where
    const fresh = await getMatch(id);
    if (fresh) setRow(fresh);
  }

  async function submit(typed: boolean) {
    if (!state || !side || busy.current || turn.at !== "sentence") return;
    busy.current = true;
    const target = current(state, other(side)).literal;
    const check = checkSentence(target, typed ? draft : "");
    if (!check.ok) {
      busy.current = false;
      setTurn({ at: "busy", text: typed ? (check as { reason: string }).reason : "Time's up." });
      await post(sentence(state, side, false), [{ text: typed ? (check as { reason: string }).reason : "Time's up.", tone: "bad" }]);
      return;
    }
    const said = (check as { sentence: string }).sentence;
    setTurn({ at: "busy", text: "Checking your sentence…" });
    const strike = sentenceStrike(target, await askGrade(target, said));
    busy.current = false;
    // Only you see your sentence and its check; your rival sees the hit or the miss.
    await post(sentence(state, side, strike.right, strike.multiplier), [{ text: `“${said}”` }, ...strike.notes.map(text => ({ text }))]);
  }

  // A new version: animate the last strike and start my turn fresh.
  useEffect(() => {
    if (!row || !state || !side || row.version === seenVersion.current) return;
    const first = seenVersion.current === -1;
    seenVersion.current = row.version;
    const last = state.last;
    queueMicrotask(() => {
      if (last && !first) {
        const mine = last.by === side, from = state[last.by].findIndex(f => f.literal === last.attacker);
        const to = state[other(last.by)].findIndex(f => f.literal === last.target);
        setAnim(a => ({ key: a.key + 1, ...(mine ? { player: { from, to, landed: last.landed } } : { rival: { from, to, landed: last.landed } }) }));
      }
      if (!busy.current) { setTurn(row.my_turn && state.brush ? { at: "defend" } : { at: "move" }); setStrokes([]); }
    });
  });

  // The rival's stamp shows for a few seconds.
  useEffect(() => {
    if (!row?.rival_stamp || !row.rival_stamp_at || row.rival_stamp_at === seenStamp.current) return;
    const firstRead = seenStamp.current === null;
    seenStamp.current = row.rival_stamp_at;
    if (firstRead && Date.now() - Date.parse(row.rival_stamp_at) > 6000) return;
    const text = `${STAMPS[row.rival_stamp].ja} ${STAMPS[row.rival_stamp].en}`;
    queueMicrotask(() => setBubble(text));
    const t = setTimeout(() => setBubble(""), 5000);
    return () => clearTimeout(t);
  }, [row?.rival_stamp, row?.rival_stamp_at]);

  // After the battle the deck grows, as after a battle with a computer rival. Once.
  const over = row?.status === "over";
  useEffect(() => {
    if (!over || grown || !row) return;
    const result = growDeckAfter(deck, row.i_won ? "won" : "lost");
    queueMicrotask(() => setGrown(result));
  }, [over, grown, row, deck, growDeckAfter]);

  // The sentence clock.
  const until = turn.at === "sentence" ? turn.until : 0;
  useEffect(() => {
    if (!until) return;
    const tick = setInterval(() => setLeft(Math.max(0, Math.ceil((until - performance.now()) / 1000))), 250);
    return () => clearInterval(tick);
  }, [until]);
  useEffect(() => { if (until && left === 0 && !busy.current) void submit(false); });

  const turnKey = `${turn.at}:${row?.version ?? -1}:${row?.status}`;
  useEffect(() => { heading.current?.focus(); }, [turnKey]);

  if (!row || !state || !side) return <div className={styles.wait} role="status">
    <span className={styles.dots} aria-hidden="true"><i /><i /><i /></span>{row && !state ? "This battle can't be shown here." : "Starting the battle…"}</div>;

  const theirs = other(side), mineNow = current(state, side), theirNow = current(state, theirs);
  const name = row.rival_name;

  function choose(move: "sentence" | "write", at: number) {
    if (!state || !side || !row?.my_turn || busy.current) return;
    if (move === "write") { void post(startBrush(state, side)); setTurn({ at: "busy", text: `${name} has to write your ${mineNow.literal}…` }); return; }
    setDraft("");
    setLeft(SENTENCE_SECONDS);
    setTurn({ at: "sentence", until: at + SENTENCE_SECONDS * 1000 });
  }

  function block(blocked: boolean) {
    if (!state || busy.current) return;
    void post(resolveBrush(state, blocked));
    setTurn({ at: "busy", text: blocked ? "Blocked!" : "Ouch." });
  }

  async function stamp(id_: StampId) {
    if (stampPause) return;
    setStampPause(true);
    setTimeout(() => setStampPause(false), 3000);
    await sendStamp(id, id_);
  }

  const lastLine = (): Line | null => {
    const l = state.last;
    if (!l) return null;
    const mine = l.by === side;
    if (l.move === "sentence") return mine
      ? l.landed ? { text: `Your ${l.attacker} hit ${l.target}.${l.natural ? " A natural sentence!" : ""}`, tone: "good" } : { text: "Your sentence missed.", tone: "bad" }
      : l.landed ? { text: `${name}'s ${l.attacker} hit your ${l.target}.`, tone: "bad" } : { text: `${name}'s sentence missed.`, tone: "good" };
    return mine
      ? l.landed ? { text: `${name} could not write ${l.attacker}! Your Brush strike hits.`, tone: "good" } : { text: `${name} wrote ${l.attacker}. Blocked.`, tone: "bad" }
      : l.landed ? { text: "The Brush strike hit you.", tone: "bad" } : { text: "You blocked the Brush strike!", tone: "good" };
  };
  const last = lastLine();

  const sides = <div className={styles.liveTop}>
    {bubble && <span className={styles.bubble} role="status">{bubble}</span>}
    <Side title={name} team={state[theirs]} index={theirs === "a" ? state.ai : state.bi} anim={anim} />
    <Side title="Your deck" team={state[side]} index={side === "a" ? state.ai : state.bi} mine anim={anim} />
  </div>;

  const report = <details className={styles.menu}>
    <summary>Report or block {name}</summary>
    <div>
      <button type="button" onClick={async () => { if (await blockRival(id)) setTold(`You blocked ${name}. You won't meet again.`); }}>Block {name}</button>
      {(["unkind", "cheating", "other"] as const).map(reason => <button type="button" key={reason}
        onClick={async () => { if (await reportRival(id, reason)) setTold(`Thank you for telling us. ${name} is blocked, and the teacher will see your report.`); }}>
        Report: {reason === "other" ? "something else" : reason}</button>)}
    </div>
  </details>;

  if (over) {
    const won = Boolean(row.i_won);
    const why = row.end_reason === "left" ? (won ? `${name} left the battle.` : "You left the battle.")
      : row.end_reason === "timeout" ? (won ? `${name} ran out of time.` : "You ran out of time.")
      : row.end_reason === "blocked" ? "This battle has ended." : won ? `You beat ${name}.` : `${name} won this time.`;
    const friendNow = row.friends || friend === "friends";
    return <>
      {sides}
      <div className={styles.result}>
        <h2 ref={heading} tabIndex={-1}>{won ? "You won!" : "Good battle!"}</h2>
        <p>{told || why}</p>
        {grown && <ul className={styles.grown} aria-label="Your deck after the battle">
          {deck.filter(l => grown.after[l]).map(l => {
            const was = grown.before[l]?.level ?? 1, now = grown.after[l]?.level ?? 1, k = kanji.get(l)!, item = grown.after[l];
            return <li key={l} style={rarityStyle(rarity(k))}>
              <span className={styles.tile}><span className={styles.glyph} lang="ja">{l}</span><LevelBadge level={now} rarity={rarity(k)} /></span>
              <div className={styles.grow}>{now > was && <strong>Level up!</strong>}
                <progress className={styles.hp} max={1} value={now === 10 ? 1 : item.xp / xpForLevel(now)} aria-label={`${l} growth`} /></div></li>;
          })}
        </ul>}
        {grown && !grown.saved && <p>This browser could not save the growth.</p>}
      </div>
      {row.end_reason !== "blocked" && (friendNow ? <p className={styles.cue}>You and {name} are friends.</p>
        : friend === "waiting" ? <p className={styles.cue}>Waiting for {name} to add you too.</p>
        : friend === "blocked" ? null
        : <button type="button" className={styles.go} onClick={async () => setFriend((await addFriendAfter(id)) ?? "")}>Add {name} as a friend</button>)}
      <div className={styles.stamps}>
        {(Object.keys(STAMPS) as StampId[]).map(s => <button type="button" key={s} onClick={() => void stamp(s)}
          disabled={stampPause}><span lang="ja">{STAMPS[s].ja}</span> <small>{STAMPS[s].en}</small></button>)}
      </div>
      <button type="button" className={styles.go} onClick={onAgain}>Find another rival</button>
      <button type="button" className={styles.plain} onClick={onLeave}>Back</button>
      {row.end_reason !== "blocked" && report}
    </>;
  }

  const myTurn = row.my_turn;
  const theirKanji = kanji.get(theirNow.literal);
  const cue = theirKanji ? [theirKanji.meanings.slice(0, 2).join(", "),
    [...theirKanji.onReadings.slice(0, 1), ...theirKanji.kunReadings.slice(0, 1)].map(r => r.replace(/[.-]/g, "")).join(" · ")] : ["", ""];
  const blockKanji = state.brush?.kanji ?? theirNow.literal;
  const blockPaths = strokePaths(kanji.get(blockKanji)?.strokeSvg ?? null);

  return <>
    {sides}
    <div className={styles.panel}>
      {last && <Lines lines={state.last?.by === side ? [...notes, last] : [last]} />}
      {!myTurn && <>
        <h2 ref={heading} tabIndex={-1}>{name}&apos;s turn</h2>
        <div className={styles.wait} role="status"><span className={styles.dots} aria-hidden="true"><i /><i /><i /></span>
          {state.brush?.by === side ? <>{name} is writing your <span lang="ja">{state.brush.kanji}</span> to block</>
            : <>{name} is making a sentence with <span lang="ja">{mineNow.literal}</span></>}</div>
      </>}
      {myTurn && turn.at === "move" && !state.brush && <>
        <h2 ref={heading} tabIndex={-1}>Your turn</h2>
        <div className={styles.moves}>
          <button type="button" className={styles.move} onClick={e => choose("sentence", e.timeStamp)}>
            <span><strong>Sentence strike</strong>A sentence with <span lang="ja">{theirNow.literal}</span></span></button>
          <button type="button" className={`${styles.move} ${styles.brush}`} disabled={state.brushUsed[side]} onClick={e => choose("write", e.timeStamp)}>
            <span><strong>Brush strike</strong>{state.brushUsed[side] ? "Used" : <>{name} writes your <span lang="ja">{mineNow.literal}</span> · once</>}</span></button>
        </div>
      </>}
      {myTurn && turn.at === "sentence" && <form onSubmit={e => { e.preventDefault(); void submit(true); }}>
        <h2 ref={heading} tabIndex={-1}>A sentence with <span lang="ja">{theirNow.literal}</span></h2>
        <p className={styles.cue}>{cue[0]}{cue[1] && <> · <span lang="ja">{cue[1]}</span></>}</p>
        <div className={styles.clock} aria-live="off"><span>{left} s</span>
          <progress className={styles.hp} max={SENTENCE_SECONDS} value={left} aria-label={`${left} seconds left`} /></div>
        <label className={styles.quiet} htmlFor="live-sentence">Your sentence</label>
        <input id="live-sentence" className={styles.sentence} lang="ja" value={draft} maxLength={SENTENCE_MAX}
          autoComplete="off" autoCorrect="off" enterKeyHint="send" placeholder="Type a Japanese sentence"
          onChange={e => setDraft(e.target.value)} />
        <button type="submit" className={styles.go} disabled={!draft.trim()}>Strike</button>
        <p className={styles.quiet}>Only you see your sentence. {name} sees the hit or the miss.</p>
      </form>}
      {myTurn && (turn.at === "defend" || (turn.at === "move" && state.brush)) && <>
        <h2 ref={heading} tabIndex={-1}>Write <span lang="ja">{blockKanji}</span> to block</h2>
        <p className={styles.cue}>{name} used the Brush strike.</p>
        <div className={`${styles.pad} ${styles.padSmall}`}>
          <WritingPad strokes={strokes} onChange={setStrokes} label={`Write ${blockKanji} here to block the Brush strike`} />
        </div>
        <p className={styles.count}>{strokes.length} {strokes.length === 1 ? "stroke" : "strokes"}</p>
        <div className={styles.padControls}>
          <button type="button" onClick={() => setStrokes(strokes.slice(0, -1))} disabled={!strokes.length}>Undo</button>
          <button type="button" onClick={() => setStrokes([])} disabled={!strokes.length}>Clear</button>
          <button type="button" className={styles.strike} disabled={!strokes.length}
            onClick={() => block(gradeFree(strokes, blockPaths.map(samplePath)))}>Block</button>
        </div>
        <button type="button" className={styles.plain} onClick={() => block(false)}>Can’t draw? Take the hit</button>
      </>}
      {myTurn && turn.at === "busy" && <><h2 ref={heading} tabIndex={-1}>{turn.text}</h2></>}
    </div>
    <div className={styles.stamps} aria-label="Stamps">
      {(Object.keys(STAMPS) as StampId[]).map(s => <button type="button" key={s} onClick={() => void stamp(s)}
        disabled={stampPause}><span lang="ja">{STAMPS[s].ja}</span> <small>{STAMPS[s].en}</small></button>)}
    </div>
    <button type="button" className={styles.plain} onClick={() => void leaveMatch(id)}>Leave this battle</button>
    {report}
  </>;
}
