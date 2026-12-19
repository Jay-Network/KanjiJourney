"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { gainXp, growthText, questionFor, rarity, RARITIES, train, xpForLevel,
  type AlbumKanji, type Collection, type Question } from "@/lib/collection";
import styles from "./album.module.css";
import { LevelBadge, rarityStyle } from "./kanji-mark";
import WritingPractice from "./writing-practice";
import FreehandPractice from "./freehand-practice";
import CalligraphyPractice from "./calligraphy-practice";
import { CALLIGRAPHY_LEVEL } from "@/lib/calligraphy";
import { strokePaths } from "@/lib/writing";
import SpeakingPractice from "./speaking-practice";
import { BOOKS_URL } from "@/lib/speaking";
import { addPoints, afterDraw, barState, buildRound, emptyStats, finishRound, pickNext, POINTS, readStats,
  recordAnswer, ROUND_SIZE, type ChallengeQuestion, type ChallengeStats } from "@/lib/challenge";
import { useAuth } from "./auth-provider";
import { queueAlbumSync, syncAlbum, SYNCED_EVENT } from "@/lib/cloud";
import { nextSentence, type ExampleSentence } from "@/lib/example-sentences";
import { MILESTONE_KEY, owedDraws, pickRare, readUsed } from "@/lib/milestones";
import { measureAll } from "@/lib/achievements";
import { readMeasures } from "@/lib/measures";
import { useSetChoice } from "./use-set-choice";
import { ALBUM_PREFIX, readMain } from "@/lib/main-collection";
import { usePrivateSets } from "./use-private-sets";
import { useLoadedSet } from "./use-set-kanji";

type Set = { id: string; name: string; kanji: AlbumKanji[]; literals?: string[]; group?: "grade" | "jlpt" };
type Encounter = { kanji: AlbumKanji; questions: Question[]; step: number;
  result?: "trained"; feedback?: string };
type Challenge = { questions: ChallengeQuestion[]; step: number; right: number; picked?: string; done?: boolean };
type Draw = { kanji: AlbumKanji; revealed: boolean; milestone?: boolean };

/** One checked example sentence; a tap shows another. A different one each time the album opens. */
function ExampleLine({ sentences }: { sentences: ExampleSentence[] }) {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * sentences.length));
  const s = sentences[Math.min(index, sentences.length - 1)];
  return <button type="button" className={styles.example} onClick={() => setIndex(i => nextSentence(sentences.length, i))}
    aria-label={`Example: ${s.sentence}, ${s.english}${sentences.length > 1 ? ". Tap for another." : ""}`}>
    <span lang="ja">{s.sentence}</span><small>{s.english}</small>
  </button>;
}

function Face({ kanji, large = false, badge }: { kanji: string; large?: boolean; badge?: React.ReactNode }) {
  return <span className={`${styles.glyph} ${large ? styles.large : ""}`}>
    {badge}{kanji}<svg className={styles.face} viewBox="0 0 28 18" aria-hidden="true"><circle cx="6" cy="5" r="1.8" /><circle cx="21" cy="5" r="1.8" /><path d="M7 11q7 7 14-1" /></svg>
  </span>;
}

export default function Album({ sets: open }: { sets: Set[] }) {
  // The school grades (and JLPT as an extra) for everyone; a practice set only for its own student, signed in (Jay 12-18 13:02).
  const own = usePrivateSets();
  const sets = useMemo<Set[]>(() => [...open, ...own], [open, own]);
  // A student opens on his own set; the owner, who sees every student's set, opens on Grade 1.
  const [setId, setSetId] = useSetChoice(sets.map(s => s.id), useAuth().owner ? undefined : own[0]?.id);
  const selected = sets.find(s => s.id === setId) ?? sets[0];
  const { set: ready, failed } = useLoadedSet(selected);
  // Signed in: the album follows the player across phones (merged, never overwritten).
  const userId = useAuth().user?.id;
  useEffect(() => { if (userId) void syncAlbum(); }, [userId]);
  return <main className={styles.page}>
    <div className={styles.shell}>
      <div className={styles.heading}><h1>My Kanji Album</h1><Link href="/" aria-label="All activities">⌂</Link></div>
      <div className={styles.tabs} role="group" aria-label="Choose an album">
        {sets.filter(s => s.group !== "jlpt").map(s => <button type="button" key={s.id} aria-pressed={setId === s.id}
          onClick={() => setSetId(s.id)}>{s.name}</button>)}
      </div>
      <div className={styles.tabs} role="group" aria-label="JLPT levels">
        <span className={styles.tabLabel}>JLPT</span>
        {sets.filter(s => s.group === "jlpt").map(s => <button type="button" key={s.id} aria-pressed={setId === s.id}
          onClick={() => setSetId(s.id)}>{s.name}</button>)}
      </div>
      {ready ? <AlbumSet key={setId} set={ready} />
        : <p className={styles.subtitle} role="status">{failed ? `${selected.name} did not load. Check the connection and open it again.` : `Opening ${selected.name}…`}</p>}
    </div>
  </main>;
}

function AlbumSet({ set }: { set: Set }) {
  const key = `kanjijourney-album-v1:${set.id}`;
  const statsKey = `kanjijourney-challenge-v1:${set.id}`;
  const [collection, setCollection] = useState<Collection>({});
  const [stats, setStats] = useState<ChallengeStats>(emptyStats());
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [draw, setDraw] = useState<Draw | null>(null);
  const challengeDialog = useRef<HTMLDialogElement>(null);
  const drawDialog = useRef<HTMLDialogElement>(null);
  const statsRef = useRef<ChallengeStats>(emptyStats());
  // One draw at a time (jworks:44's review): a second back/Escape can close the dialog mid-draw.
  const drawing = useRef(false);
  const [ready, setReady] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [encounter, setEncounter] = useState<Encounter | null>(null);
  const [writing, setWriting] = useState<{ kanji: AlbumKanji; free: boolean; brush?: boolean } | null>(null);
  const [speaking, setSpeaking] = useState<AlbumKanji | null>(null);
  const [newCatch, setNewCatch] = useState<string | null>(null);
  const practiceRound = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const writingDialog = useRef<HTMLDialogElement>(null);
  const speakingDialog = useRef<HTMLDialogElement>(null);
  const answerLock = useRef(false);
  const pending = useRef<Collection | null>(null);

  useEffect(() => {
    function load() {
      try {
        setCollection(readMain(localStorage, set.kanji));
        setSaveError("");
      } catch {
        setSaveError("Your saved album could not be opened. New catches will stay here for this visit.");
      }
      try { statsRef.current = readStats(localStorage.getItem(statsKey)); }
      catch { statsRef.current = emptyStats(); }
      setStats(statsRef.current);
      setReady(true);
    }
    load();
    const sync = (event: StorageEvent) => { if ((event.key?.startsWith(ALBUM_PREFIX) || event.key === statsKey) && !pending.current) load(); };
    const synced = () => { if (!pending.current) load(); };
    window.addEventListener("storage", sync);
    window.addEventListener(SYNCED_EVENT, synced);
    return () => { window.removeEventListener("storage", sync); window.removeEventListener(SYNCED_EVENT, synced); };
  }, [key, statsKey, set.kanji]);

  function saveStats(next: ChallengeStats) {
    statsRef.current = next;
    setStats(next);
    try { localStorage.setItem(statsKey, JSON.stringify(next)); queueAlbumSync(); } catch { /* the bar still works for this visit */ }
  }

  useEffect(() => {
    if (challenge && !challengeDialog.current?.open) {
      challengeDialog.current?.showModal();
      challengeDialog.current?.querySelector<HTMLElement>("h2")?.focus();
    }
    if (!challenge && challengeDialog.current?.open) challengeDialog.current.close();
  }, [challenge]);

  useEffect(() => {
    if (draw && !drawDialog.current?.open) {
      drawDialog.current?.showModal();
      drawDialog.current?.querySelector<HTMLElement>("h2")?.focus();
    }
    if (!draw && drawDialog.current?.open) drawDialog.current.close();
  }, [draw]);

  useEffect(() => {
    if (encounter && !dialog.current?.open) {
      dialog.current?.showModal();
      dialog.current?.querySelector<HTMLElement>("h2")?.focus();
    }
    if (!encounter && dialog.current?.open) dialog.current.close();
  }, [encounter]);

  useEffect(() => {
    if (writing && !writingDialog.current?.open) {
      writingDialog.current?.showModal();
      writingDialog.current?.querySelector<HTMLElement>("h2")?.focus();
    }
    if (!writing && writingDialog.current?.open) writingDialog.current.close();
  }, [writing]);

  useEffect(() => {
    if (speaking && !speakingDialog.current?.open) {
      speakingDialog.current?.showModal();
      speakingDialog.current?.querySelector<HTMLElement>("h2")?.focus();
    }
    if (!speaking && speakingDialog.current?.open) speakingDialog.current.close();
  }, [speaking]);

  function save(literal: string, correct?: boolean, practiceXp = 0, guidedClean = false) {
    let current = collection;
    try { current = { ...readMain(localStorage, set.kanji), ...pending.current }; }
    catch { /* Keep this visit's progress if storage is unavailable. */ }
    const previous = current[literal] ?? { level: 1, xp: 0 };
    const earned = practiceXp ? gainXp(previous, practiceXp) : correct === undefined ? previous : train(previous, correct);
    const item = guidedClean ? { ...earned, guidedClean: true as const } : earned;
    const next = { ...current, [literal]: item };
    setCollection(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      pending.current = null;
      setSaveError("");
      queueAlbumSync();
    } catch {
      pending.current = next;
      setSaveError("This browser could not save your album. Keep this tab open to keep playing.");
    }
    return item;
  }

  function practice(kanji: AlbumKanji) {
    answerLock.current = false;
    const kind = practiceRound.current++ % 2 === 0 ? "meaning" : "reading";
    setEncounter({ kanji, step: 0, questions: [questionFor(kanji, set.kanji, kind)] });
  }

  function answer(choice: string) {
    if (!encounter || encounter.result || answerLock.current) return;
    answerLock.current = true;
    const q = encounter.questions[encounter.step];
    const correct = choice === q.answer;
    const previousLevel = collection[encounter.kanji.literal].level;
    const item = save(encounter.kanji.literal, correct);
    setEncounter({ ...encounter, result: "trained", feedback: correct
      ? `Nice. ${growthText(encounter.kanji.literal, previousLevel, item.level)}`
      : `One to remember: ${q.answer}. Keep practising.` });
  }

  function closeEncounter() { setEncounter(null); }

  // Part 5: challenges fill the bar; a full bar draws a new kanji.
  function startChallenge() {
    const questions = buildRound(set.kanji, collection, statsRef.current);
    if (!questions.length) return;
    answerLock.current = false;
    setChallenge({ questions, step: 0, right: 0 });
  }

  function answerChallenge(choice: string) {
    if (!challenge || challenge.picked || challenge.done || answerLock.current) return;
    answerLock.current = true;
    const q = challenge.questions[challenge.step];
    const right = choice === q.answer;
    saveStats(recordAnswer(statsRef.current, q.literal, right));
    save(q.literal, right);
    setChallenge({ ...challenge, picked: choice, right: challenge.right + (right ? 1 : 0) });
  }

  function nextChallenge() {
    if (!challenge) return;
    answerLock.current = false;
    if (challenge.step + 1 >= challenge.questions.length) {
      saveStats(finishRound(statsRef.current));
      setChallenge({ ...challenge, picked: undefined, done: true });
    } else setChallenge({ ...challenge, step: challenge.step + 1, picked: undefined });
  }

  function startDraw() {
    if (drawing.current) return;
    if (!barState(statsRef.current, Object.keys(collection).length).full) return;
    // A milestone reached (an achievement earned, day streaks among them) turns this draw into a rarer one (Jay 12-14).
    let owed = 0;
    try { owed = owedDraws(measureAll(readMeasures()).filter(a => a.done).length, readUsed(localStorage.getItem(MILESTONE_KEY))); }
    catch { /* the usual draw */ }
    const rare = owed > 0 ? pickRare(set.kanji, collection) : undefined;
    const kanji = rare ?? pickNext(set.kanji, collection);
    if (!kanji) return;
    drawing.current = true;
    setChallenge(null);
    setDraw({ kanji, revealed: false, milestone: Boolean(rare) });
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    // A few seconds of waiting before the reveal builds the expectation Jay asked for.
    window.setTimeout(() => {
      save(kanji.literal);
      saveStats(afterDraw(statsRef.current));
      if (rare) {
        try { localStorage.setItem(MILESTONE_KEY, JSON.stringify({ used: readUsed(localStorage.getItem(MILESTONE_KEY)) + 1 })); }
        catch { /* counted again next time */ }
      }
      drawing.current = false;
      setDraw({ kanji, revealed: true, milestone: Boolean(rare) });
    }, reduce ? 800 : 3200);
  }

  function closeDraw() {
    const drawn = draw?.revealed ? draw.kanji.literal : null;
    setDraw(null);
    if (drawn) requestAnimationFrame(() => {
      document.getElementById(`card-${drawn}`)?.scrollIntoView({ block: "center" });
      setNewCatch(drawn);
    });
  }

  const count = Object.keys(collection).length;
  const question = encounter?.questions[encounter.step];
  const bar = barState(stats, count);
  const complete = count === set.kanji.length;
  const cq = challenge && !challenge.done ? challenge.questions[challenge.step] : undefined;
  return <>
    <p className={styles.subtitle}>{set.name} · <strong>{ready ? count : "…"}</strong> of {set.kanji.length} caught</p>
    <progress className={styles.progress} value={count} max={set.kanji.length} aria-label={`${set.name} collection progress`} />
    <details className={styles.info}>
      <summary className="info-toggle" aria-label="About this album">i</summary>
      <p>Saved in this browser. No account needed. Your kanji grow as you train, write and speak.</p>
      <p>Challenges fill the bar: play enough rounds and earn enough points (a right answer {POINTS.right}, a written kanji {POINTS.write}, a word said {POINTS.say}). A full bar draws a new kanji a little above your level. Each new kanji needs a little more.</p>
      <div className={styles.counts}>{Object.keys(RARITIES).map(label => {
        const members = set.kanji.filter(k => rarity(k) === label);
        return members.length ? <span key={label}>{label} <b>{members.filter(k => collection[k.literal]).length}</b>/{members.length}</span> : null;
      })}</div>
    </details>
    {saveError && <p role="alert" className={styles.warning}>{saveError}</p>}
    <section className={`${styles.bar} ${bar.full && !complete ? styles.barFull : ""}`} aria-label="Next kanji">
      <div className={styles.barTop}>
        <span>{complete ? "Album complete" : count === 0 ? "Your first kanji" : "Next kanji"}</span>
        {!complete && count > 0 && <span className={styles.barNumbers}>
          Rounds {Math.min(stats.rounds, bar.goal.rounds)}/{bar.goal.rounds} · Points {Math.min(stats.points, bar.goal.points)}/{bar.goal.points}</span>}
      </div>
      <progress className={styles.barMeter} value={complete ? 1 : bar.fill} max={1} aria-label="Bar to the next kanji" />
      <button className={styles.meet} type="button" disabled={!ready || complete}
        onClick={bar.full ? startDraw : startChallenge}>
        {complete ? "Album complete!" : bar.full ? (count === 0 ? "Draw your first kanji" : "Draw a new kanji") : "Start a challenge"}
      </button>
    </section>
    <p className={styles.hint}>{complete ? "Train your kanji all the way to level 10." : bar.full ? "The bar is full. Draw to see who joins you." : `${ROUND_SIZE} quick questions on kanji you have. Fill the bar to draw a new one.`}</p>
    <div className={styles.grid} aria-label={`${set.name} kanji cards`}>
      {set.kanji.map(k => {
        const item = collection[k.literal];
        if (!item) return <div key={k.literal} className={`${styles.card} ${styles.empty}`} aria-label={`Uncaught, ${k.strokeCount} strokes`}><svg viewBox="0 0 80 80" aria-hidden="true"><path d="M1 1h78v78H1zM40 1v78M1 40h78" /></svg><small>{k.strokeCount} {k.strokeCount === 1 ? "stroke" : "strokes"}</small></div>;
        const tier = rarity(k);
        return <article id={`card-${k.literal}`} key={k.literal}
          style={rarityStyle(tier)}
          className={`${styles.card} ${item.level === 10 ? styles.mastered : ""} ${newCatch === k.literal ? styles.newCard : ""}`}
          aria-label={`${k.literal}, ${k.meanings[0]}, level ${item.level}`}>
          {item.level === 10 && <span className={styles.ribbon}>MASTERED</span>}
          <Face kanji={k.literal} badge={<LevelBadge level={item.level} rarity={tier} />} />
          <span className={styles.name}>{k.meanings[0]}</span>
          {k.sentences?.length ? <ExampleLine sentences={k.sentences} /> : null}
          <span className={styles.level}><progress value={item.level === 10 ? 1 : item.xp / xpForLevel(item.level)} max={1} aria-label={`Level ${item.level} progress`} /></span>
          <div className={styles.actions}>
            <button type="button" onClick={() => practice(k)} aria-label={`Train ${k.literal}, ${k.meanings[0]}, level ${item.level}`}>Train</button>
            {strokePaths(k.strokeSvg).length === k.strokeCount && <button type="button" onClick={() => setWriting({ kanji: k, free: false })} aria-label={`Write ${k.literal}`}>Write</button>}
          </div>
          {item.guidedClean && strokePaths(k.strokeSvg).length === k.strokeCount && <button className={styles.readAction} type="button"
            onClick={() => setWriting({ kanji: k, free: true })} aria-label={`Free hand ${k.literal}`}>Free hand</button>}
          {item.level >= CALLIGRAPHY_LEVEL && k.strokeTypes?.length === k.strokeCount && strokePaths(k.strokeSvg).length === k.strokeCount &&
            <button className={styles.readAction} type="button" onClick={() => setWriting({ kanji: k, free: false, brush: true })}
              aria-label={`Brush ${k.literal}`}>Brush 筆</button>}
          {k.exampleWord ? <button className={styles.readAction} type="button" onClick={() => setSpeaking(k)}
            aria-label={`Say and read ${k.literal}`}>Say &amp; read</button>
            : <a className={styles.readAction} href={BOOKS_URL} target="_blank" rel="noopener noreferrer"
              aria-label={`Read a story for ${k.literal}`}>Read a story</a>}
        </article>;
      })}
    </div>
    <p className={styles.note}>A little practice, one kanji at a time.</p>
    <dialog ref={writingDialog} className={styles.dialog} aria-labelledby="writing-title" onCancel={() => setWriting(null)} onClose={() => setWriting(null)}>
      {writing?.brush && <CalligraphyPractice key={`${writing.kanji.literal}-brush`} kanji={writing.kanji}
        onClose={() => setWriting(null)} onComplete={grade => {
          const literal = writing.kanji.literal, previousLevel = collection[literal].level;
          if (grade.points > 0) saveStats(addPoints(statsRef.current, grade.points));
          if (!grade.passed) return "";
          const item = save(literal, undefined, 20);
          return growthText(literal, previousLevel, item.level);
        }} />}
      {writing && !writing.brush && (writing.free ? <FreehandPractice key={`${writing.kanji.literal}-free`} kanji={writing.kanji}
        onClose={() => setWriting(null)} onGuided={() => setWriting({ ...writing, free: false })} onComplete={() => {
          const literal = writing.kanji.literal, previousLevel = collection[literal].level;
          const item = save(literal, undefined, 30);
          saveStats(addPoints(statsRef.current, POINTS.write));
          return growthText(literal, previousLevel, item.level);
        }} /> : <WritingPractice key={writing.kanji.literal} kanji={writing.kanji} onClose={() => setWriting(null)}
        onFreeHand={() => setWriting({ ...writing, free: true })} onComplete={clean => {
          const literal = writing.kanji.literal, previousLevel = collection[literal].level;
          const item = save(literal, undefined, 20, clean);
          saveStats(addPoints(statsRef.current, POINTS.write));
          return growthText(literal, previousLevel, item.level);
        }} />)}
    </dialog>
    <dialog ref={speakingDialog} className={styles.dialog} aria-labelledby="speaking-title" onCancel={() => setSpeaking(null)} onClose={() => setSpeaking(null)}>
      {speaking?.exampleWord && <SpeakingPractice key={speaking.literal} literal={speaking.literal} word={speaking.exampleWord}
        onClose={() => setSpeaking(null)} onComplete={() => {
          const previousLevel = collection[speaking.literal].level;
          const item = save(speaking.literal, undefined, 10);
          saveStats(addPoints(statsRef.current, POINTS.say));
          return growthText(speaking.literal, previousLevel, item.level);
        }} />}
    </dialog>
    <dialog ref={challengeDialog} className={styles.dialog} aria-labelledby="challenge-title" onCancel={() => setChallenge(null)} onClose={() => setChallenge(null)}>
      {challenge && <div className={styles.encounter}>
        <button type="button" className={styles.close} aria-label="Back to album" onClick={() => setChallenge(null)}>×</button>
        <h2 id="challenge-title" tabIndex={-1}>{challenge.done ? "Round complete" : "Challenge"}</h2>
        {challenge.done ? <div aria-live="polite">
          <p className={styles.feedback}>{challenge.right} of {challenge.questions.length} right · {challenge.right * POINTS.right} points</p>
          <progress className={styles.barMeter} value={bar.fill} max={1} aria-label="Bar to the next kanji" />
          <p className={styles.reward}>{bar.full ? "The bar is full!" : `Rounds ${Math.min(stats.rounds, bar.goal.rounds)}/${bar.goal.rounds} · Points ${Math.min(stats.points, bar.goal.points)}/${bar.goal.points}`}</p>
          {bar.full ? <button type="button" className={styles.meet} onClick={startDraw}>Draw a new kanji</button>
            : <button type="button" className={styles.meet} onClick={startChallenge}>Another round</button>}
          <button type="button" className={styles.secondary} onClick={() => setChallenge(null)}>Back to my album</button>
        </div> : cq && <>
          <p className={styles.questionCount}>{challenge.step + 1} of {challenge.questions.length}</p>
          {cq.word ? <div className={styles.stage}><span className={styles.wordBlank}>{cq.word.masked}</span>
            <span className={styles.wordHint}>{cq.word.reading} · {cq.word.meaning}</span></div>
            : <div className={styles.stage}>{cq.kind === "kanji" ? <span className={styles.mystery}>?</span>
              : <Face kanji={cq.literal} large />}</div>}
          <h3 aria-live="polite">{cq.prompt}</h3>
          <div className={`${styles.choices} ${cq.kind !== "meaning" ? styles.japanese : ""}`}>
            {cq.choices.map(choice => <button type="button" key={`${challenge.step}-${choice}`} onClick={() => answerChallenge(choice)}
              className={challenge.picked ? (choice === cq.answer ? styles.right : choice === challenge.picked ? styles.wrong : "") : ""}
              disabled={!!challenge.picked}>{choice}</button>)}
          </div>
          {challenge.picked && <div aria-live="polite">
            <p className={styles.feedback}>{challenge.picked === cq.answer ? `Right. +${POINTS.right} points` : `The answer is ${cq.answer}. It will come back to you.`}</p>
            <button type="button" className={styles.meet} onClick={nextChallenge}>{challenge.step + 1 >= challenge.questions.length ? "See the round" : "Next"}</button>
          </div>}
        </>}
      </div>}
    </dialog>
    <dialog ref={drawDialog} className={styles.dialog} aria-labelledby="draw-title"
      onCancel={event => { if (!draw?.revealed) event.preventDefault(); else closeDraw(); }} onClose={() => setDraw(null)}>
      {draw && <div className={styles.encounter}>
        {draw.revealed && <button type="button" className={styles.close} aria-label="Back to album" onClick={closeDraw}>×</button>}
        <h2 id="draw-title" tabIndex={-1}>{draw.revealed ? draw.milestone ? "Milestone draw: a rarer kanji joins you" : "A new kanji joins you"
          : draw.milestone ? "Milestone reached! Drawing a rarer kanji…" : "Drawing…"}</h2>
        <div className={`${styles.drawStage} ${draw.revealed ? styles.drawRevealed : ""}`} aria-hidden={!draw.revealed}>
          <span className={`${styles.drawCard} ${styles.drawCardA}`} />
          <span className={`${styles.drawCard} ${styles.drawCardB}`} />
          <span className={`${styles.drawCard} ${styles.drawCardFront}`}>
            <span className={styles.drawBack}><svg viewBox="0 0 80 80"><path d="M1 1h78v78H1zM40 1v78M1 40h78" /></svg></span>
            {/* Rendered only at the reveal: WebKit can show a card's back face through a 3D turn. */}
            {draw.revealed && <span className={styles.drawFace}><Face kanji={draw.kanji.literal} large badge={<LevelBadge level={1} rarity={rarity(draw.kanji)} />} /></span>}
          </span>
          <span className={styles.seal} />
        </div>
        {draw.revealed ? <div aria-live="polite">
          <p className={styles.feedback}>{draw.kanji.literal} · {draw.kanji.meanings[0]}</p>
          <p className={styles.reward} style={{ color: "var(--rarity)", ...rarityStyle(rarity(draw.kanji)) }}>{rarity(draw.kanji)}</p>
          <button type="button" className={styles.meet} onClick={closeDraw}>See it in my album →</button>
        </div> : <p className={styles.hint} aria-live="polite">Shuffling the cards…</p>}
      </div>}
    </dialog>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="encounter-title" onCancel={closeEncounter} onClose={() => setEncounter(null)}>
      {encounter && question && <div className={styles.encounter}>
        <button type="button" className={styles.close} aria-label="Back to album" onClick={closeEncounter}>×</button>
        <h2 id="encounter-title" tabIndex={-1}>{encounter.result ? "A little stronger!" : "Time to train"}</h2>
        <div className={styles.stage}>
          <Face kanji={encounter.kanji.literal} large badge={<LevelBadge level={collection[encounter.kanji.literal]?.level ?? 1} rarity={rarity(encounter.kanji)} />} />
        </div>
        {encounter.result ? <div aria-live="polite">
          <p className={styles.feedback}>{encounter.feedback}</p>
          <p className={styles.reward} style={{ color: "var(--rarity)", ...rarityStyle(rarity(encounter.kanji)) }}>{rarity(encounter.kanji)}</p>
          <button type="button" className={styles.meet} onClick={closeEncounter}>Back to my album</button>
        </div> : <>
          <h3 aria-live="polite">{question.prompt}</h3>
          <div className={`${styles.choices} ${question.kind !== "meaning" ? styles.japanese : ""}`}>
            {question.choices.map(choice => <button type="button" key={`${encounter.step}-${choice}`} onClick={() => answer(choice)}>{choice}</button>)}
          </div>
        </>}
      </div>}
    </dialog>
  </>;
}
