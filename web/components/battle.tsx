"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { questionFor, rarity, readCollection, type AlbumKanji, type Collection, type Question } from "@/lib/collection";
import { BATTLE_XP, DECK_SIZE, MOVES, RIVALS, canUse, growDeck, newBattle, playerStrike, rivalStrike, rivalTeam,
  strength, suggestDeck, validDeck, type Battle as Fight, type Fighter, type MoveKind, type Rival, type RivalId } from "@/lib/battle";
import { gradeOrder } from "@/lib/quiz-bonus";
import { samplePath, strokePaths, type Point } from "@/lib/writing";
import { queueAlbumSync, syncAlbum, SYNCED_EVENT } from "@/lib/cloud";
import type { AlbumSet } from "@/lib/album-sets";
import { useAuth } from "./auth-provider";
import WritingPad from "./writing-pad";
import styles from "./battle.module.css";

// Battle mode v1 (Jay 12-16: "I need battle mode with decks"). The rules live in lib/battle.ts; this is the
// screen: pick a deck from your own kanji, pick a rival, then every strike is a kanji question. No coins.

type Line = { text: string; tone?: "good" | "bad" };
type Step = { at: "move" } | { at: "ask"; move: "meaning" | "reading" | "recall"; question: Question } | { at: "write" }
  | { at: "log"; lines: Line[] };
type Game = { rival: Rival; deck: string[]; fight: Fight; step: Step };
type Outcome = { result: "won" | "lost"; rival: Rival; deck: string[]; turns: number; lines: Line[];
  before: Collection; after: Collection; saved: boolean };

const MOVE_ORDER: MoveKind[] = ["write", "reading", "meaning"];

// Original line marks for the three rivals.
const MARKS: Record<RivalId, string> = {
  sprout: "M17 30V15M17 19C17 12 11 8 5 9C5 16 11 20 17 19M17 15C17 9 23 5 29 7C29 13 23 16 17 15",
  lantern: "M17 3V7M11 7H23M10 11H24V25H10ZM10 18H24M17 11V25M13 25V30H21V25",
  storm: "M10 18A5.5 5.5 0 0 1 11 7A7 7 0 0 1 24 9A4.6 4.6 0 0 1 25 18ZM18 18L14 24H19L16 31",
};

const Smile = () => <svg className={styles.face} viewBox="0 0 28 18" aria-hidden="true">
  <circle cx="6" cy="5" r="1.8" /><circle cx="21" cy="5" r="1.8" /><path d="M7 11q7 7 14-1" /></svg>;

export default function Battle({ sets }: { sets: AlbumSet[] }) {
  const [setId, setSetId] = useState(sets[0].id);
  const [fighting, setFighting] = useState(false);
  const selected = sets.find(s => s.id === setId)!;
  // Signed in: bring this player's album over first, so the deck is the one they built on any phone.
  const userId = useAuth().user?.id;
  useEffect(() => { if (userId) void syncAlbum(); }, [userId]);
  return <main className={styles.page}>
    <div className={styles.shell}>
      <div className={styles.heading}><h1>Battle</h1><Link href="/" aria-label="All activities">⌂</Link></div>
      {!fighting && <div className={styles.tabs} role="group" aria-label="Choose an album">
        {sets.map(s => <button type="button" key={s.id} aria-pressed={setId === s.id}
          onClick={() => setSetId(s.id)}>{s.name}</button>)}
      </div>}
      <BattleSet key={setId} set={selected} onFighting={setFighting} />
    </div>
  </main>;
}

function Side({ title, team, index, mine = false }: { title: string; team: Fighter[]; index: number; mine?: boolean }) {
  const f = team[index];
  return <section className={`${styles.side} ${mine ? styles.mine : ""}`} aria-label={`${title}: ${f.literal}`}>
    <div className={styles.sideTop}><strong>{title}</strong>
      <span className={styles.team} lang="ja" aria-hidden="true">{team.map((t, i) =>
        <span key={t.literal} className={t.hp === 0 ? styles.out : i === index ? styles.now : undefined}>{t.literal}</span>)}</span>
    </div>
    <div className={styles.fighter}>
      <span className={styles.glyph} lang="ja">{f.literal}<Smile /></span>
      <div className={styles.stats}>
        <progress className={styles.hp} max={f.maxHp} value={f.hp} aria-label={`${f.literal} health`} />
        <p>HP {f.hp} / {f.maxHp} · Level {f.level} · {f.rarity}</p>
      </div>
    </div>
  </section>;
}

/** Can this strike ask its question about this kanji? (Every kanji in today's sets can; this guards new data.) */
const askable = (k: AlbumKanji, move: MoveKind) => move === "write" ||
  (move === "meaning" ? k.meanings.length > 0 : k.onReadings.length + k.kunReadings.length > 0);

function Lines({ lines }: { lines: Line[] }) {
  return <div className={styles.log}>
    {lines.map((l, i) => <p key={i} className={l.tone ? styles[l.tone] : undefined}>{l.text}</p>)}
  </div>;
}

function BattleSet({ set, onFighting }: { set: AlbumSet; onFighting: (on: boolean) => void }) {
  const key = `kanjijourney-album-v1:${set.id}`;
  const [collection, setCollection] = useState<Collection>({});
  const [ready, setReady] = useState(false);
  const [deck, setDeck] = useState<string[] | null>(null);
  const [rivalId, setRivalId] = useState<RivalId>("sprout");
  const [game, setGame] = useState<Game | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [said, setSaid] = useState("");
  const focus = useRef<HTMLHeadingElement>(null);
  const answered = useRef(false);
  const shownAt = useRef(0);

  useEffect(() => {
    function load() {
      try { setCollection(readCollection(localStorage.getItem(key), set.kanji)); } catch { setCollection({}); }
      setReady(true);
    }
    load();
    const sync = (event: StorageEvent) => { if (event.key === key) load(); };
    window.addEventListener("storage", sync);
    window.addEventListener(SYNCED_EVENT, load);
    return () => { window.removeEventListener("storage", sync); window.removeEventListener(SYNCED_EVENT, load); };
  }, [key, set.kanji]);

  const byLiteral = useMemo(() => new Map(set.kanji.map(k => [k.literal, k])), [set.kanji]);
  // The brush strike needs stroke data, so a kanji without it stays out of decks (rivals may still bring it).
  const usable = useMemo(() => set.kanji.filter(k => { const n = strokePaths(k.strokeSvg).length; return n > 0 && n <= 30; }), [set.kanji]);
  const owned = useMemo(() => usable.filter(k => collection[k.literal])
    .map(k => ({ kanji: k, level: collection[k.literal].level, kind: rarity(k), ...strength(collection[k.literal].level, rarity(k)) }))
    .sort((a, b) => b.level - a.level || b.power - a.power || b.maxHp - a.maxHp), [usable, collection]);
  const chosen = (deck ?? suggestDeck(usable, collection)).filter(literal => collection[literal]);
  const rival = RIVALS.find(r => r.id === rivalId)!;

  const stepKey = game ? `${game.step.at}:${game.fight.turn}` : outcome ? "result" : "setup";
  useEffect(() => {
    answered.current = false;
    shownAt.current = performance.now();
    if (stepKey !== "setup") focus.current?.focus();
  }, [stepKey]);

  function toggle(literal: string) {
    setDeck(chosen.includes(literal) ? chosen.filter(l => l !== literal)
      : chosen.length < DECK_SIZE ? [...chosen, literal] : chosen);
  }

  function start() {
    if (!validDeck(chosen, usable, collection)) return;
    const team = rivalTeam(set.kanji, rival, chosen);
    if (!team.length) return;
    setOutcome(null);
    setSaid("");
    setStrokes([]);
    setGame({ rival, deck: chosen, fight: newBattle(chosen.map(l => byLiteral.get(l)!), collection, team), step: { at: "move" } });
    onFighting(true);
  }

  function leave() {
    setGame(null);
    setOutcome(null);
    onFighting(false);
  }

  function choose(move: MoveKind) {
    if (!game || !canUse(game.fight, move)) return;
    if (move === "write") { setStrokes([]); setGame({ ...game, step: { at: "write" } }); return; }
    // Meaning and reading strikes ask about the rival's kanji; recall asks for a reading of your own.
    const about = byLiteral.get(move === "recall" ? game.fight.player[game.fight.pi].literal : game.fight.rival[game.fight.ri].literal)!;
    if (!askable(about, move)) return;
    setGame({ ...game, step: { at: "ask", move, question: questionFor(about, set.kanji, move === "meaning" ? "meaning" : "reading") } });
  }

  function finish(current: Game, fight: Fight, lines: Line[]) {
    let before = collection;
    try { before = readCollection(localStorage.getItem(key), set.kanji); } catch { /* keep this visit's album */ }
    const after = growDeck(before, current.deck, fight.over!);
    let saved = true;
    try { localStorage.setItem(key, JSON.stringify(after)); queueAlbumSync(); } catch { saved = false; }
    setCollection(after);
    setOutcome({ result: fight.over!, rival: current.rival, deck: current.deck, turns: fight.turn, lines, before, after, saved });
    setGame(null);
    // A win opens the next rival for the rematch.
    const next = RIVALS[RIVALS.findIndex(r => r.id === current.rival.id) + 1];
    if (fight.over === "won" && next) setRivalId(next.id);
  }

  /** `at` is the tap's own time stamp: a second tap that lands where a strike button just was is not an answer. */
  function resolve(move: MoveKind, right: boolean, miss: string, at: number) {
    if (!game || answered.current || at - shownAt.current < 350) return;
    answered.current = true;
    const who = game.rival.name;
    const me = game.fight.player[game.fight.pi], target = game.fight.rival[game.fight.ri];
    const mine = playerStrike(game.fight, move, right);
    let fight = mine.battle;
    const lines: Line[] = [right
      ? { text: `${MOVES[move].label}! ${me.literal} hits ${target.literal} for ${mine.damage}.`, tone: "good" }
      : { text: miss, tone: "bad" }];
    if (mine.fainted) lines.push({ text: fight.over ? `${target.literal} is down. That was ${who}'s last kanji.`
      : `${target.literal} is down. ${who} sends ${fight.rival[fight.ri].literal}.` });
    if (!fight.over) {
      const attacker = fight.rival[fight.ri], defender = fight.player[fight.pi];
      const theirs = rivalStrike(fight, game.rival);
      fight = theirs.battle;
      lines.push({ text: theirs.damage ? `${who}'s ${attacker.literal} hits ${defender.literal} for ${theirs.damage}.`
        : `${who}'s ${attacker.literal} misses.` });
      if (theirs.fainted) lines.push({ text: fight.over ? `${defender.literal} is down. That was your last kanji.`
        : `${defender.literal} is down. You send ${fight.player[fight.pi].literal}.` });
    }
    setSaid(lines.map(l => l.text).join(" "));
    if (fight.over) { finish(game, fight, lines); return; }
    setGame({ ...game, fight, step: { at: "log", lines } });
  }

  if (!ready) return null;
  // Always mounted through the fight and the result, so a screen reader hears each turn.
  const live = <p key="said" className={styles.quiet} aria-live="polite">{said}</p>;

  if (game) {
    const { fight, step } = game;
    const me = fight.player[fight.pi], target = fight.rival[fight.ri];
    const paths = strokePaths(byLiteral.get(me.literal)!.strokeSvg);
    const another = <button type="button" className={styles.plain} onClick={() => setGame({ ...game, step: { at: "move" } })}>Choose another strike</button>;
    const asked = step.at === "ask" && step.move === "recall" ? me : target;
    return <>
      {live}
      <Side title={game.rival.name} team={fight.rival} index={fight.ri} />
      <p className={styles.vs}>Turn {fight.turn}</p>
      <Side title="Your deck" team={fight.player} index={fight.pi} mine />
      <div className={styles.panel}>
        {step.at === "move" && <>
          <h2 ref={focus} tabIndex={-1}>Your strike</h2>
          <div className={styles.moves}>
            {MOVE_ORDER.map(move => {
              const spent = !canUse(fight, move);
              const open = !spent && (move === "write" || askable(byLiteral.get(target.literal)!, move));
              return <button type="button" key={move} className={`${styles.move} ${move === "write" ? styles.brush : ""}`}
                disabled={!open} onClick={() => choose(move)}>
                <span><strong>{MOVES[move].label}</strong>{open
                  ? move === "write" ? <>Write your <span lang="ja">{me.literal}</span>, stroke by stroke.</>
                    : move === "reading" ? <>Choose a reading of <span lang="ja">{target.literal}</span>.</>
                    : <>Say what <span lang="ja">{target.literal}</span> means.</>
                  : spent ? <>Already landed on <span lang="ja">{target.literal}</span>.</> : <>Not ready for this kanji.</>}</span>
                <b>{Math.round(me.power * MOVES[move].multiplier)} damage</b>
              </button>;
            })}
          </div>
          <button type="button" className={styles.plain} onClick={leave}>Leave this battle</button>
        </>}
        {step.at === "ask" && <>
          <h2 ref={focus} tabIndex={-1}>{step.move === "meaning"
            ? <>What does <span lang="ja">{asked.literal}</span> mean?</>
            : <>Choose a reading of <span lang="ja">{asked.literal}</span>.</>}</h2>
          <div className={`${styles.choices} ${step.move === "meaning" ? "" : styles.japanese}`}>
            {step.question.choices.map(choice => <button type="button" key={choice} lang={step.move === "meaning" ? undefined : "ja"}
              onClick={event => resolve(step.move, choice === step.question.answer, step.move === "meaning"
                ? `Not quite. ${asked.literal} means “${step.question.answer}”.`
                : `Not quite. ${asked.literal} can be read ${step.question.answer}.`, event.timeStamp)}>{choice}</button>)}
          </div>
          {another}
        </>}
        {step.at === "write" && <>
          <h2 ref={focus} tabIndex={-1}>Write <span lang="ja">{me.literal}</span> to strike</h2>
          <div className={styles.pad}>
            <WritingPad paths={paths} strokes={strokes} onChange={setStrokes} label={`Write ${me.literal} here, stroke by stroke`} />
          </div>
          <p className={styles.count}>{strokes.length} of {paths.length} strokes</p>
          <div className={styles.padControls}>
            <button type="button" onClick={() => setStrokes(strokes.slice(0, -1))} disabled={!strokes.length}>Undo</button>
            <button type="button" onClick={() => setStrokes([])} disabled={!strokes.length}>Clear</button>
            <button type="button" className={styles.strike} disabled={!strokes.length}
              onClick={event => resolve("write", gradeOrder(strokes, paths.map(samplePath)),
                `The brush strike missed. Follow the outline of ${me.literal}, each stroke in its order.`, event.timeStamp)}>Strike</button>
          </div>
          <button type="button" className={styles.plain} onClick={() => choose("recall")}>Can’t draw? Answer a reading instead</button>
          {another}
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
        <p>{won ? `You beat ${outcome.rival.name} in ${outcome.turns} ${outcome.turns === 1 ? "turn" : "turns"}.`
          : `${outcome.rival.name} held on. Your kanji still grew for trying.`}</p>
        <ul className={styles.grown} aria-label="Your deck after the battle">
          {outcome.deck.filter(literal => outcome.after[literal]).map(literal => {
            const was = outcome.before[literal]?.level ?? 1, now = outcome.after[literal]?.level ?? 1;
            return <li key={literal}><span lang="ja">{literal}</span>
              <div>{now > was ? <strong>Grew to Level {now}!</strong> : <>Level {now}</>} · +{BATTLE_XP[outcome.result]} XP</div></li>;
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
            <span className={styles.pickGlyph} lang="ja">{o.kanji.literal}</span>
            <span className={styles.pickMeta}>Level {o.level} · {o.kind}</span>
            <span className={styles.pickMeta}>HP {o.maxHp} · Power {o.power}</span>
            <span className={styles.pickIn}>{on ? "In deck" : ""}</span>
          </button>;
        })}
      </div>
    </section>
    <section className={styles.block} aria-labelledby="rival-title">
      <h2 id="rival-title">Your rival</h2>
      <div className={styles.rivals}>
        {RIVALS.map(r => <button type="button" key={r.id} className={styles.rival} aria-pressed={rivalId === r.id}
          onClick={() => setRivalId(r.id)}>
          <svg className={styles.mark} viewBox="0 0 34 34" aria-hidden="true"><path d={MARKS[r.id]} /></svg>
          <span><strong>{r.name}</strong><span>{r.note}</span></span>
        </button>)}
      </div>
    </section>
    <div className={styles.startBar}>
      <button type="button" className={styles.go} disabled={!validDeck(chosen, usable, collection)} onClick={start}>Start battle</button>
    </div>
    <details className={styles.info}>
      <summary className="info-toggle flex min-h-11 w-11 items-center justify-center" aria-label="How battles work">i</summary>
      <p>Every strike is a kanji question. A right answer hits; a wrong one misses.</p>
      <p>Brush strike: write your own kanji for double power. Reading and meaning strikes land once on each rival kanji.</p>
      <p>Higher-level and rarer kanji have more health and power. After a battle every kanji in your deck grows: more for a win.</p>
      <p>A few kanji have no stroke data yet and stay out of decks.</p>
    </details>
  </>;
}
