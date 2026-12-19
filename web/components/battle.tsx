"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { rarity, xpForLevel, type Collection } from "@/lib/collection";
import { checkSentence, sentenceStrike, SENTENCE_MAX, SENTENCE_SECONDS } from "@/lib/sentence-battle";
import { DECK_SIZE, MOVES, RIVALS, canUse, growDeck, newBattle, playerStrike, rivalBrush, rivalStrike, rivalTeam,
  rivalWantsBrush, rivalWrites,
  strength, suggestDeck, validDeck, type Battle as Fight, type MoveKind, type Rival, type RivalId } from "@/lib/battle";
import { gradeFree } from "@/lib/quiz-bonus";
import { samplePath, strokePaths, type Point } from "@/lib/writing";
import { queueAlbumSync, syncAlbum, SYNCED_EVENT } from "@/lib/cloud";
import type { AlbumSet } from "@/lib/album-sets";
import { useAuth } from "./auth-provider";
import WritingPad from "./writing-pad";
import { LevelBadge, rarityStyle } from "./kanji-mark";
import styles from "./battle.module.css";
import { askGrade, Lines, Side, type Anim, type Line } from "./battle-parts";
import { useSetChoice } from "./use-set-choice";
import { ALBUM_PREFIX, readMain } from "@/lib/main-collection";
import type { AlbumKanji } from "@/lib/collection";
import { usePrivateSets } from "./use-private-sets";
import { useCaughtKanji, useLoadedSet } from "./use-set-kanji";
import { gradeSetId } from "@/lib/grade-sets";
import LiveBattle, { type FriendPick } from "./live-battle";
import { friendsList, reportDeckBattle, setDeck as publishDeck } from "@/lib/rival-cloud";
import { fighter, type Fighter } from "@/lib/battle";

// Battle mode v1 (Jay 12-16: "I need battle mode with decks"). The rules live in lib/battle.ts; this is the
// screen: pick a deck from your own kanji, pick a rival, then every strike is a kanji question. No coins.

type Step = { at: "move" } | { at: "sentence"; until: number } | { at: "grading" }
  | { at: "defend"; lines: Line[] }
  | { at: "log"; lines: Line[] };
/** friendLink: a battle against a friend's deck, played by the computer; the friend gets one note after it. */
type Game = { rival: Rival; deck: string[]; fight: Fight; step: Step; friendLink?: number };
type Outcome = { result: "won" | "lost"; rival: Rival; deck: string[]; turns: number; lines: Line[];
  before: Collection; after: Collection; saved: boolean };

const MOVE_ORDER: MoveKind[] = ["sentence", "write"];
/** The strongest a kanji can be (level 10, Legendary): the end of the strength bar. */
const MAX_POWER = strength(10, "Legendary").power;

// Original line marks for the three rivals.
/** Two people: a battle with a real player. */
const REAL_PLAYER_MARK = "M11 9.5a3.5 3.5 0 1 0 .01 0M4.5 29c0-5.5 2.9-9.5 6.5-9.5s6.5 4 6.5 9.5M23 9.5a3.5 3.5 0 1 0 .01 0M16.5 29c0-5.5 2.9-9.5 6.5-9.5s6.5 4 6.5 9.5";
const MARKS: Record<RivalId, string> = {
  sprout: "M17 30V15M17 19C17 12 11 8 5 9C5 16 11 20 17 19M17 15C17 9 23 5 29 7C29 13 23 16 17 15",
  lantern: "M17 3V7M11 7H23M10 11H24V25H10ZM10 18H24M17 11V25M13 25V30H21V25",
  storm: "M10 18A5.5 5.5 0 0 1 11 7A7 7 0 0 1 24 9A4.6 4.6 0 0 1 25 18ZM18 18L14 24H19L16 31",
};


export default function Battle({ sets: open }: { sets: AlbumSet[] }) {
  // The school grades (and JLPT as an extra) for everyone; a practice set only for its own student, signed in (Jay 12-18 13:02).
  const own = usePrivateSets();
  const sets = useMemo<AlbumSet[]>(() => [...open, ...own], [open, own]);
  // A student opens on his own set; the owner, who sees every student's set, opens on Grade 1.
  const [setId, setSetId] = useSetChoice(sets.map(s => s.id), useAuth().owner ? undefined : own[0]?.id);
  const [fighting, setFighting] = useState(false);
  const selected = sets.find(s => s.id === setId) ?? sets[0];
  const { set: ready, failed } = useLoadedSet(selected);
  // One main collection (Jay 12-18 13:04): the deck comes from every kanji the player caught, in any set (the ones in
  // grades not opened yet load from /api/kanji); each kanji's growth is saved to a set that holds it.
  const loaded = useMemo(() => [...sets.flatMap(s => s.kanji), ...(ready?.kanji ?? [])], [sets, ready]);
  const known = useMemo(() => loaded.map(k => k.literal), [loaded]);
  const caught = useCaughtKanji(known);
  const pool = useMemo(() => [...new Map([...loaded, ...caught].map(k => [k.literal, k])).values()], [loaded, caught]);
  const home = useMemo(() => new Map([
    ...sets.flatMap(s => s.kanji.map(k => [k.literal, s.id] as const)),
    ...(ready ? ready.kanji.map(k => [k.literal, ready.id] as const) : []),
    ...caught.flatMap(k => { const id = gradeSetId(k.grade); return id ? [[k.literal, id] as const] : []; }),
  ].reverse()), [sets, ready, caught]);
  // Signed in: bring this player's album over first, so the deck is the one they built on any phone.
  const userId = useAuth().user?.id;
  useEffect(() => { if (userId) void syncAlbum(); }, [userId]);
  return <main className={styles.page}>
    <div className={styles.shell}>
      <div className={styles.heading}><h1>Battle</h1><span><Link href="/friends" className={styles.friendsLink}>Friends</Link><Link href="/" aria-label="All activities">⌂</Link></span></div>
      {!fighting && <>
        <div className={styles.tabs} role="group" aria-label="Choose an album">
          {sets.filter(s => s.group !== "jlpt").map(s => <button type="button" key={s.id} aria-pressed={setId === s.id}
            onClick={() => setSetId(s.id)}>{s.name}</button>)}
        </div>
        <div className={styles.tabs} role="group" aria-label="JLPT levels">
          <span className={styles.tabLabel}>JLPT</span>
          {sets.filter(s => s.group === "jlpt").map(s => <button type="button" key={s.id} aria-pressed={setId === s.id}
            onClick={() => setSetId(s.id)}>{s.name}</button>)}
        </div>
      </>}
      {ready ? <BattleSet key={setId} set={ready} pool={pool} home={home} onFighting={setFighting} />
        : <p role="status" className="mt-6 text-sm text-muted">{failed ? `${selected.name} did not load. Check the connection and open it again.` : `Opening ${selected.name}…`}</p>}
    </div>
  </main>;
}

function BattleSet({ set, pool, home, onFighting }: {
  set: AlbumSet; pool: AlbumKanji[]; home: Map<string, string>; onFighting: (on: boolean) => void;
}) {
  const [collection, setCollection] = useState<Collection>({});
  const [ready, setReady] = useState(false);
  const [deck, setDeck] = useState<string[] | null>(null);
  // Battling real players is the centre of the game (Jay 12-18 12:14): signed in, "A real player" is picked first.
  const signedIn = Boolean(useAuth().user);
  // Opened from the Friends page (/battle?friend=<link>&name=<game name>): that friend is the rival offered first.
  const [friend, setFriend] = useState<FriendPick | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search), link = Number(q.get("friend")), name = q.get("name");
    if (link > 0 && name) queueMicrotask(() => setFriend({ link, name: name.slice(0, 40) }));
  }, []);
  // The friend's last battle deck (006): when they are away, the computer plays it (Jay 12-14 plan, part 3).
  const [friendTeam, setFriendTeam] = useState<{ team: Fighter[]; here: boolean } | null>(null);
  useEffect(() => {
    if (!friend) return;
    let gone = false;
    void (async () => {
      const row = (await friendsList())?.find(r => r.id === friend.link && r.state === "friends");
      if (!row?.deck?.length || gone) return;
      const res = await fetch("/api/kanji", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ literals: row.deck.map(d => d.k) }) }).catch(() => null);
      const known = new Map(((await res?.json().catch(() => null))?.kanji as AlbumKanji[] | undefined ?? []).map(k => [k.literal, k]));
      const team = row.deck.flatMap(d => known.has(d.k) ? [fighter(known.get(d.k)!, d.lv)] : []);
      if (!gone && team.length) setFriendTeam({ team, here: row.here });
    })();
    return () => { gone = true; };
  }, [friend]);
  const [picked, setRivalId] = useState<RivalId | "live" | "friend" | "friendDeck" | null>(null);
  const rivalId = picked ?? (signedIn ? (friend ? (friendTeam && !friendTeam.here ? "friendDeck" : "friend") : "live") : "sprout");
  const [liveDeck, setLiveDeck] = useState<string[] | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [draft, setDraft] = useState("");
  const [left, setLeft] = useState(SENTENCE_SECONDS);
  const [said, setSaid] = useState("");
  const [anim, setAnim] = useState<Anim>({ key: 0 });
  const focus = useRef<HTMLHeadingElement>(null);
  const answered = useRef(false);
  const shownAt = useRef(0);

  useEffect(() => {
    function load() {
      try { setCollection(readMain(localStorage, pool)); } catch { setCollection({}); }
      setReady(true);
    }
    load();
    const sync = (event: StorageEvent) => { if (event.key?.startsWith(ALBUM_PREFIX)) load(); };
    window.addEventListener("storage", sync);
    window.addEventListener(SYNCED_EVENT, load);
    return () => { window.removeEventListener("storage", sync); window.removeEventListener(SYNCED_EVENT, load); };
  }, [pool]);

  const byLiteral = useMemo(() => new Map(pool.map(k => [k.literal, k])), [pool]);
  // Brush strikes need stroke data (each side writes the other's kanji), so kanji without it stay out of both teams.
  const writable = (k: AlbumKanji) => { const n = strokePaths(k.strokeSvg).length; return n > 0 && n <= 30; };
  // The rival's team comes from this set; your deck from every kanji you caught.
  const usable = useMemo(() => set.kanji.filter(writable), [set.kanji]);
  const mine = useMemo(() => pool.filter(writable), [pool]);
  const owned = useMemo(() => mine.filter(k => collection[k.literal])
    .map(k => ({ kanji: k, level: collection[k.literal].level, kind: rarity(k), ...strength(collection[k.literal].level, rarity(k)) }))
    .sort((a, b) => b.level - a.level || b.power - a.power || b.maxHp - a.maxHp), [mine, collection]);
  const chosen = (deck ?? suggestDeck(mine, collection)).filter(literal => collection[literal]);
  const rival = RIVALS.find(r => r.id === rivalId) ?? RIVALS[0];

  const stepKey = game ? `${game.step.at}:${game.fight.turn}` : outcome ? "result" : "setup";
  useEffect(() => {
    answered.current = false;
    shownAt.current = performance.now();
    if (stepKey !== "setup") focus.current?.focus();
  }, [stepKey]);

  /** After any battle: the deck grows, each kanji saved back to a set that holds it (this one if it can). */
  function grow(deck: string[], result: "won" | "lost") {
    let before = collection;
    try { before = readMain(localStorage, pool); } catch { /* keep this visit's album */ }
    const after = growDeck(before, deck, result);
    let saved = true;
    try {
      for (const literal of deck) {
        const storeKey = ALBUM_PREFIX + (set.kanji.some(k => k.literal === literal) ? set.id : home.get(literal) ?? set.id);
        let store: Record<string, unknown> = {};
        try { store = JSON.parse(localStorage.getItem(storeKey) ?? "{}") ?? {}; } catch { /* a broken store starts again */ }
        localStorage.setItem(storeKey, JSON.stringify({ ...store, [literal]: after[literal] }));
      }
      queueAlbumSync();
    } catch { saved = false; }
    setCollection(after);
    return { before, after, saved };
  }

  function toggle(literal: string) {
    setDeck(chosen.includes(literal) ? chosen.filter(l => l !== literal)
      : chosen.length < DECK_SIZE ? [...chosen, literal] : chosen);
  }

  function start() {
    if (!validDeck(chosen, mine, collection)) return;
    // The deck friends see on their Friends page (006): the last one used.
    if (signedIn) void publishDeck(chosen.map(l => ({ k: l, lv: collection[l]?.level ?? 1 })));
    if (rivalId === "live" || rivalId === "friend") {
      void fetch("/api/battle/warm", { method: "POST" }).catch(() => {});
      setLiveDeck(chosen);
      onFighting(true);
      return;
    }
    const deckGame = rivalId === "friendDeck" && friend && friendTeam;
    // A friend's deck plays like Lantern: their own kanji at their own levels.
    const opponent: Rival = deckGame ? { ...RIVALS[1], name: `${friend.name}'s deck` } : rival;
    const team = deckGame ? friendTeam.team.map(f => ({ ...f, hp: f.maxHp })) : rivalTeam(usable, rival, chosen);
    if (!team.length) return;
    setOutcome(null);
    setSaid("");
    // A cold Gemma takes about a minute: start it with the battle. Fire and forget.
    void fetch("/api/battle/warm", { method: "POST" }).catch(() => {});
    setStrokes([]);
    setGame({ rival: opponent, deck: chosen, fight: newBattle(chosen.map(l => byLiteral.get(l)!), collection, team), step: { at: "move" },
      ...(deckGame ? { friendLink: friend.link } : {}) });
    onFighting(true);
  }

  function leave() {
    setGame(null);
    setOutcome(null);
    onFighting(false);
  }

  function choose(move: MoveKind, at: number) {
    if (!game || !canUse(game.fight, move)) return;
    const me = game.fight.player[game.fight.pi];
    if (move === "write") {
      // The rival has to write the player's kanji; stronger rivals write better. A miss lets the strike land.
      const wrote = rivalWrites(game.rival);
      resolve("write", !wrote, `${game.rival.name} wrote ${me.literal} correctly. Your Brush strike is blocked.`, Infinity,
        wrote ? undefined : `${game.rival.name} could not write ${me.literal}!`);
      return;
    }
    setDraft("");
    setLeft(SENTENCE_SECONDS);
    setGame({ ...game, step: { at: "sentence", until: at + SENTENCE_SECONDS * 1000 } });
  }

  /** The sentence goes through the code checks here, then to Gemma; the strike follows the answer. */
  async function submitSentence(at: number) {
    if (!game || game.step.at !== "sentence" || answered.current || at - shownAt.current < 350) return;
    // Jay 12-17 ~12:03: sentences are made with the RIVAL's kanji, never the player's own.
    const kanji = game.fight.rival[game.fight.ri].literal;
    const check = checkSentence(kanji, draft);
    if (!check.ok) { resolve("sentence", false, (check as { reason: string }).reason, at); return; }
    const sentence = (check as { sentence: string }).sentence;
    const current = game;
    setGame({ ...game, step: { at: "grading" } });
    const strike = sentenceStrike(kanji, await askGrade(kanji, sentence));
    resolveFrom(current, "sentence", strike.right, "Not quite.", { multiplier: strike.multiplier, notes: [`“${sentence}”`, ...strike.notes] });
  }


  function finish(current: Game, fight: Fight, lines: Line[]) {
    const { before, after, saved } = grow(current.deck, fight.over!);
    setCollection(after);
    setOutcome({ result: fight.over!, rival: current.rival, deck: current.deck, turns: fight.turn, lines, before, after, saved });
    setGame(null);
    // A friend's deck: they get one note ("beat your deck" or "lost to your deck") next time they look.
    if (current.friendLink) { void reportDeckBattle(current.friendLink, fight.over === "won"); return; }
    // A win opens the next rival for the rematch.
    const next = RIVALS[RIVALS.findIndex(r => r.id === current.rival.id) + 1];
    if (fight.over === "won" && next) setRivalId(next.id);
  }

  /** After the rival's move: record what happened, then the next turn or the end. */
  function settle(current: Game, fight: Fight, lines: Line[]) {
    setSaid(lines.map(l => l.text).join(" "));
    if (fight.over) { finish(current, fight, lines); return; }
    setGame({ ...current, fight, step: { at: "log", lines } });
  }

  const downLine = (who: string, gone: string, fight: Fight, mine: boolean): Line => ({ text: fight.over
    ? `${gone} is down. That was ${mine ? "your" : `${who}'s`} last kanji.`
    : `${gone} is down. ${mine ? "You send" : `${who} sends`} ${mine ? fight.player[fight.pi].literal : fight.rival[fight.ri].literal}.` });

  /**
   * The player's strike, then the rival's answer. `at` is the tap's own time stamp: a second tap that lands where a
   * strike button just was is not an answer. `lead` is a line said before the hit (the rival's failed writing).
   */
  function resolve(move: MoveKind, right: boolean, miss: string, at: number, lead?: string) {
    if (!game || answered.current || at - shownAt.current < 350) return;
    resolveFrom(game, move, right, miss, { lead });
  }

  function resolveFrom(game: Game, move: MoveKind, right: boolean, miss: string,
    extra: { lead?: string; multiplier?: number; notes?: string[] } = {}) {
    if (answered.current && extra.multiplier === undefined) return;
    answered.current = true;
    const { lead, multiplier, notes = [] } = extra;
    const who = game.rival.name;
    const me = game.fight.player[game.fight.pi], target = game.fight.rival[game.fight.ri];
    const mine = playerStrike(game.fight, move, right, multiplier);
    let fight = mine.battle;
    const next: Anim = { key: anim.key + 1, player: { from: game.fight.pi, to: game.fight.ri, landed: mine.damage > 0 } };
    const lines: Line[] = [...(lead ? [{ text: lead }] : []), ...notes.slice(0, 1).map(text => ({ text })), right
      ? { text: `${MOVES[move].label}! ${me.literal} hits ${target.literal}.`, tone: "good" as const }
      : { text: miss, tone: "bad" as const }, ...notes.slice(1).map(text => ({ text }))];
    if (mine.fainted) lines.push(downLine(who, target.literal, fight, false));
    if (!fight.over && rivalWantsBrush(fight)) {
      // The rival's one Brush strike: the player must write the rival's kanji to block it.
      lines.push({ text: `${who}'s Brush strike! Write ${fight.rival[fight.ri].literal} to block it.`, tone: "bad" });
      setStrokes([]);
      setAnim(next);
      setSaid(lines.map(l => l.text).join(" "));
      setGame({ ...game, fight, step: { at: "defend", lines } });
      return;
    }
    if (!fight.over) {
      const attacker = fight.rival[fight.ri], defender = fight.player[fight.pi];
      next.rival = { from: fight.ri, to: fight.pi, landed: false };
      const theirs = rivalStrike(fight, game.rival);
      next.rival.landed = theirs.damage > 0;
      fight = theirs.battle;
      lines.push({ text: theirs.damage ? `${who}'s ${attacker.literal} hits ${defender.literal}.`
        : `${who}'s ${attacker.literal} misses.` });
      if (theirs.fainted) lines.push(downLine(who, defender.literal, fight, true));
    }
    setAnim(next);
    settle(game, fight, lines);
  }

  /** The player's answer to the rival's Brush strike: written right blocks it; otherwise double damage. */
  function defend(blocked: boolean, at: number) {
    if (!game || game.step.at !== "defend" || answered.current || at - shownAt.current < 350) return;
    answered.current = true;
    const who = game.rival.name, attacker = game.fight.rival[game.fight.ri], defender = game.fight.player[game.fight.pi];
    const theirs = rivalBrush(game.fight, blocked);
    setAnim({ key: anim.key + 1, rival: { from: game.fight.ri, to: game.fight.pi, landed: !blocked } });
    const lines: Line[] = [...game.step.lines, blocked
      ? { text: `You wrote ${attacker.literal}. The Brush strike is blocked.`, tone: "good" }
      : { text: `${who}'s Brush strike hits ${defender.literal}.`, tone: "bad" }];
    if (theirs.fainted) lines.push(downLine(who, defender.literal, theirs.battle, true));
    settle(game, theirs.battle, lines);
  }

  // The clock for a sentence: it runs from the tap that chose the strike; at zero the strike misses.
  const until = game?.step.at === "sentence" ? game.step.until : 0;
  useEffect(() => {
    if (!until) return;
    const tick = setInterval(() => setLeft(Math.max(0, Math.ceil((until - performance.now()) / 1000))), 250);
    return () => clearInterval(tick);
  }, [until]);
  useEffect(() => {
    if (until && left === 0 && game?.step.at === "sentence" && !answered.current) resolve("sentence", false, "Time's up.", Infinity);
  });

  if (!ready) return null;
  if (liveDeck) return <LiveBattle deck={liveDeck} levels={Object.fromEntries(liveDeck.map(l => [l, collection[l]?.level ?? 1]))}
    kanji={byLiteral} grow={grow} friend={rivalId === "friend" && friend ? friend : undefined}
    onLeave={() => { setLiveDeck(null); onFighting(false); }} />;
  // Always mounted through the fight and the result, so a screen reader hears each turn.
  const live = <p key="said" className={styles.quiet} aria-live="polite">{said}</p>;

  if (game) {
    const { fight, step } = game;
    const me = fight.player[fight.pi], target = fight.rival[fight.ri];
    const rivalPaths = strokePaths(byLiteral.get(target.literal)!.strokeSvg);
    const theirKanji = byLiteral.get(target.literal)!;
    const theirs = { literal: target.literal, meanings: theirKanji.meanings,
      readings: [...theirKanji.onReadings.slice(0, 1), ...theirKanji.kunReadings.slice(0, 1)].map(r => r.replace(/[.-]/g, "")).join(" · ") };
    const another = <button type="button" className={styles.plain} onClick={() => setGame({ ...game, step: { at: "move" } })}>Choose another strike</button>;
    return <>
      {live}
      <Side title={game.rival.name} team={fight.rival} index={fight.ri} anim={anim} />
      <Side title="Your deck" team={fight.player} index={fight.pi} mine anim={anim} />
      <div className={styles.panel}>
        {step.at === "move" && <>
          <h2 ref={focus} tabIndex={-1}>Your strike</h2>
          <div className={styles.moves}>
            {MOVE_ORDER.map(move => {
              const spent = !canUse(fight, move);
              const open = !spent;
              return <button type="button" key={move} className={`${styles.move} ${move === "write" ? styles.brush : ""}`}
                disabled={!open} onClick={event => choose(move, event.timeStamp)}>
                <span><strong>{MOVES[move].label}</strong>{open
                  ? move === "write" ? <>{game.rival.name} writes your <span lang="ja">{me.literal}</span> · once</>
                    : <>A sentence with <span lang="ja">{target.literal}</span></>
                  : <>Used</>}</span>
              </button>;
            })}
          </div>
          <button type="button" className={styles.plain} onClick={leave}>Leave this battle</button>
        </>}
        {step.at === "sentence" && <form onSubmit={event => { event.preventDefault(); void submitSentence(event.timeStamp); }}>
          <h2 ref={focus} tabIndex={-1}>A sentence with <span lang="ja">{theirs.literal}</span></h2>
          <p className={styles.cue}>{theirs.meanings.slice(0, 2).join(", ")}
            {theirs.readings && <> · <span lang="ja">{theirs.readings}</span></>}</p>
          <div className={styles.clock} aria-live="off"><span>{left} s</span>
            <progress className={styles.hp} max={SENTENCE_SECONDS} value={left} aria-label={`${left} seconds left`} /></div>
          <label className={styles.quiet} htmlFor="battle-sentence">Your sentence</label>
          <input id="battle-sentence" className={styles.sentence} lang="ja" value={draft} maxLength={SENTENCE_MAX}
            autoComplete="off" autoCorrect="off" enterKeyHint="send" placeholder="Type a Japanese sentence"
            onChange={event => setDraft(event.target.value)} />
          <button type="submit" className={styles.go} disabled={!draft.trim()}>Strike</button>
          {another}
        </form>}
        {step.at === "grading" && <>
          <h2 ref={focus} tabIndex={-1}>Checking your sentence…</h2>
          <p className={styles.cue}>One moment.</p>
        </>}
        {step.at === "defend" && <>
          <h2 ref={focus} tabIndex={-1}>Write <span lang="ja">{target.literal}</span> to block</h2>
          {/* Only the hit and the call here, so the pad stays in reach; the whole turn shows after the block. */}
          <Lines lines={step.lines.filter(l => l.tone)} />
          <div className={`${styles.pad} ${styles.padSmall}`}>
            <WritingPad strokes={strokes} onChange={setStrokes} label={`Write ${target.literal} here to block the Brush strike`} />
          </div>
          <p className={styles.count}>{strokes.length} {strokes.length === 1 ? "stroke" : "strokes"}</p>
          <div className={styles.padControls}>
            <button type="button" onClick={() => setStrokes(strokes.slice(0, -1))} disabled={!strokes.length}>Undo</button>
            <button type="button" onClick={() => setStrokes([])} disabled={!strokes.length}>Clear</button>
            <button type="button" className={styles.strike} disabled={!strokes.length}
              onClick={event => defend(gradeFree(strokes, rivalPaths.map(samplePath)), event.timeStamp)}>Block</button>
          </div>
          <button type="button" className={styles.plain} onClick={event => defend(false, event.timeStamp)}>Can’t draw? Take the hit</button>
        </>}
        {step.at === "log" && <>
          <h2 ref={focus} tabIndex={-1} className={styles.quiet}>What happened</h2>
          <Lines lines={step.lines} />
          <button type="button" className={styles.go} onClick={() => setGame({ ...game, step: { at: "move" } })}>Next turn</button>
        </>}
      </div>
    </>;
  }

  if (outcome) {
    const won = outcome.result === "won";
    return <>
      {live}
      <div className={styles.result}>
        <h2 ref={focus} tabIndex={-1}>{won ? "You won!" : "Not this time."}</h2>
        <p>{won ? `You beat ${outcome.rival.name}.` : "Your kanji still grew for trying."}</p>
        <ul className={styles.grown} aria-label="Your deck after the battle">
          {outcome.deck.filter(literal => outcome.after[literal]).map(literal => {
            const was = outcome.before[literal]?.level ?? 1, now = outcome.after[literal]?.level ?? 1;
            const k = byLiteral.get(literal)!, item = outcome.after[literal];
            return <li key={literal} style={rarityStyle(rarity(k))}>
              <span className={styles.tile}><span className={styles.glyph} lang="ja">{literal}</span><LevelBadge level={now} rarity={rarity(k)} /></span>
              <div className={styles.grow}>{now > was && <strong>Level up!</strong>}
                <progress className={styles.hp} max={1} value={now === 10 ? 1 : item.xp / xpForLevel(now)} aria-label={`${literal} growth`} /></div></li>;
          })}
        </ul>
        {!outcome.saved && <p>This browser could not save the growth.</p>}
      </div>
      <div className={styles.block}><Lines lines={outcome.lines} /></div>
      <button type="button" className={styles.go} onClick={leave}>Battle again</button>
      <Link href="/album" className={styles.plain}>My Kanji Album</Link>
    </>;
  }

  if (!owned.length) return <div className={styles.empty}>
    <strong>No kanji to battle with yet.</strong>
    <p>{set.kanji.some(k => collection[k.literal]) ? "Your kanji in this album have no stroke data yet. Catch another one, then bring it here."
      : "Catch a kanji in your album, then bring it here."}</p>
    <Link href="/album" className={styles.go}>Open My Kanji Album</Link>
  </div>;

  return <>
    <section className={styles.block} aria-labelledby="deck-title">
      <h2 id="deck-title">Your deck <span>{chosen.length} of {DECK_SIZE}</span></h2>
      <div className={styles.deck}>
        {owned.map(o => {
          const on = chosen.includes(o.kanji.literal);
          return <button type="button" key={o.kanji.literal} className={styles.pick} aria-pressed={on}
            disabled={!on && chosen.length >= DECK_SIZE} onClick={() => toggle(o.kanji.literal)}>
            <span className={styles.tile} style={rarityStyle(o.kind)}><span className={styles.pickGlyph} lang="ja">{o.kanji.literal}</span>
              <LevelBadge level={o.level} rarity={o.kind} /></span>
            <progress className={styles.power} max={MAX_POWER} value={o.power} style={rarityStyle(o.kind)} aria-label={`${o.kanji.literal} strength`} />
            <span className={styles.pickIn} aria-hidden="true">{on ? "✓" : ""}</span>
          </button>;
        })}
      </div>
    </section>
    <section className={styles.block} aria-labelledby="rival-title">
      <h2 id="rival-title">Your rival</h2>
      <div className={styles.rivals}>
        {friend && <button type="button" className={styles.rival} aria-pressed={rivalId === "friend"} onClick={() => setRivalId("friend")}>
          <svg className={styles.mark} viewBox="0 0 34 34" aria-hidden="true"><path d={REAL_PLAYER_MARK} /></svg>
          <span><strong>Your friend {friend.name}</strong><span>Live turns, when they press Battle too.</span></span>
        </button>}
        {friend && friendTeam && <button type="button" className={styles.rival} aria-pressed={rivalId === "friendDeck"} onClick={() => setRivalId("friendDeck")}>
          <svg className={styles.mark} viewBox="0 0 34 34" aria-hidden="true"><path d={MARKS.lantern} /></svg>
          <span><strong>{friend.name}&apos;s deck <span lang="ja">{friendTeam.team.map(f => f.literal).join(" ")}</span></strong>
            <span>The computer plays it. {friend.name} sees how it went.</span></span>
        </button>}
        <button type="button" className={styles.rival} aria-pressed={rivalId === "live"} onClick={() => setRivalId("live")}>
          <svg className={styles.mark} viewBox="0 0 34 34" aria-hidden="true"><path d={REAL_PLAYER_MARK} /></svg>
          <span><strong>A real player</strong><span>Someone online now. Live turns.</span></span>
        </button>
        {RIVALS.map(r => <button type="button" key={r.id} className={styles.rival} aria-pressed={rivalId === r.id}
          onClick={() => setRivalId(r.id)}>
          <svg className={styles.mark} viewBox="0 0 34 34" aria-hidden="true"><path d={MARKS[r.id]} /></svg>
          <span><strong>{r.name}</strong><span>{r.note}</span></span>
        </button>)}
      </div>
    </section>
    <div className={styles.startBar}>
      <button type="button" className={styles.go} disabled={!validDeck(chosen, mine, collection)} onClick={start}>Start battle</button>
    </div>
    <details className={styles.info}>
      <summary className="info-toggle flex min-h-11 w-11 items-center justify-center" aria-label="How battles work">i</summary>
      <p>Sentence strike: write a Japanese sentence with your rival&apos;s kanji before the clock runs out. It is checked live: a correct sentence hits, a more natural one hits harder. If it can&apos;t be checked in time, a sentence that uses the kanji counts as a basic hit, and the battle says so.</p>
      <p>Brush strike, once per battle: your rival must write your kanji. If it can&apos;t, you hit for double power. Your rival has one too: write its kanji to block it.</p>
      <p>Higher-level and rarer kanji have more health and power. After a battle every kanji in your deck grows: more for a win.</p>
      <p>A real player: someone else who is online now, signed in. You see only the game name they picked, never a real name. Your sentences go only to the checker; your rival sees the hit or the miss. The only words players send each other are four stamps. Every rival can be reported or blocked.</p>
      <p>A few kanji have no stroke data yet and stay out of decks.</p>
    </details>
  </>;
}
