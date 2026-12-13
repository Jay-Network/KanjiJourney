"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gainXp, growthText, questionFor, rarity, RARITIES, readCollection, train, xpForLevel,
  type AlbumKanji, type Collection, type Question } from "@/lib/collection";
import styles from "./album.module.css";
import WritingPractice from "./writing-practice";
import { strokePaths } from "@/lib/writing";
import SpeakingPractice from "./speaking-practice";
import { BOOKS_URL } from "@/lib/speaking";

type Set = { id: string; name: string; kanji: AlbumKanji[] };
type Encounter = { kanji: AlbumKanji; mode: "catch" | "train"; questions: Question[]; step: number;
  result?: "caught" | "escaped" | "trained"; feedback?: string };

function Face({ kanji, large = false }: { kanji: string; large?: boolean }) {
  return <span className={`${styles.glyph} ${large ? styles.large : ""}`}>
    {kanji}<svg className={styles.face} viewBox="0 0 28 18" aria-hidden="true"><circle cx="6" cy="5" r="1.8" /><circle cx="21" cy="5" r="1.8" /><path d="M7 11q7 7 14-1" /></svg>
  </span>;
}

export default function Album({ sets }: { sets: Set[] }) {
  const [setId, setSetId] = useState(sets[0].id);
  const selected = sets.find(s => s.id === setId)!;
  return <main className={styles.page}>
    <div className={styles.shell}>
      <div className={styles.heading}><h1>My Kanji Album</h1><Link href="/" aria-label="All activities">⌂</Link></div>
      <div className={styles.tabs} role="group" aria-label="Choose an album">
        {sets.map(s => <button type="button" key={s.id} aria-pressed={setId === s.id}
          onClick={() => setSetId(s.id)}>{s.name}</button>)}
      </div>
      <AlbumSet key={setId} set={selected} />
    </div>
  </main>;
}

function AlbumSet({ set }: { set: Set }) {
  const key = `kanjijourney-album-v1:${set.id}`;
  const [collection, setCollection] = useState<Collection>({});
  const [ready, setReady] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [encounter, setEncounter] = useState<Encounter | null>(null);
  const [writing, setWriting] = useState<AlbumKanji | null>(null);
  const [speaking, setSpeaking] = useState<AlbumKanji | null>(null);
  const [newCatch, setNewCatch] = useState<string | null>(null);
  const visited = useRef<string[]>([]);
  const practiceRound = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const writingDialog = useRef<HTMLDialogElement>(null);
  const speakingDialog = useRef<HTMLDialogElement>(null);
  const answerLock = useRef(false);
  const pending = useRef<Collection | null>(null);

  useEffect(() => {
    function load() {
      try {
        setCollection(readCollection(localStorage.getItem(key), set.kanji));
        setSaveError("");
      } catch {
        setSaveError("Your saved album could not be opened. New catches will stay here for this visit.");
      }
      setReady(true);
    }
    load();
    const sync = (event: StorageEvent) => { if (event.key === key && !pending.current) load(); };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key, set.kanji]);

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

  function save(literal: string, correct?: boolean, practiceXp = 0) {
    let current = collection;
    try { current = { ...readCollection(localStorage.getItem(key), set.kanji), ...pending.current }; }
    catch { /* Keep this visit's progress if storage is unavailable. */ }
    const previous = current[literal] ?? { level: 1, xp: 0 };
    const item = practiceXp ? gainXp(previous, practiceXp) : correct === undefined ? previous : train(previous, correct);
    const next = { ...current, [literal]: item };
    setCollection(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      pending.current = null;
      setSaveError("");
    } catch {
      pending.current = next;
      setSaveError("This browser could not save your album. Keep this tab open to keep playing.");
    }
    return item;
  }

  function meet() {
    const uncaught = set.kanji.filter(k => !collection[k.literal]);
    let candidates = uncaught.filter(k => !visited.current.includes(k.literal));
    if (!candidates.length) { visited.current = []; candidates = uncaught; }
    if (!candidates.length) return;
    const kanji = candidates[Math.floor(Math.random() * candidates.length)];
    visited.current.push(kanji.literal);
    answerLock.current = false;
    setEncounter({ kanji, mode: "catch", step: 0,
      questions: (["meaning", "reading", "kanji"] as const).map(kind => questionFor(kanji, set.kanji, kind)) });
  }

  function practice(kanji: AlbumKanji) {
    answerLock.current = false;
    const kind = practiceRound.current++ % 2 === 0 ? "meaning" : "reading";
    setEncounter({ kanji, mode: "train", step: 0,
      questions: [questionFor(kanji, set.kanji, kind)] });
  }

  function answer(choice: string) {
    if (!encounter || encounter.result || answerLock.current) return;
    answerLock.current = true;
    const q = encounter.questions[encounter.step];
    const correct = choice === q.answer;
    if (encounter.mode === "train") {
      const previousLevel = collection[encounter.kanji.literal].level;
      const item = save(encounter.kanji.literal, correct);
      setEncounter({ ...encounter, result: "trained", feedback: correct
        ? `Nice. ${growthText(encounter.kanji.literal, previousLevel, item.level)}`
        : `One to remember: ${q.answer}. Keep practising.` });
    } else if (!correct) {
      setEncounter({ ...encounter, result: "escaped", feedback: `The answer was ${q.answer}. It may come back later!` });
    } else if (encounter.step === 2) {
      save(encounter.kanji.literal);
      setEncounter({ ...encounter, result: "caught" });
    } else {
      setEncounter({ ...encounter, step: encounter.step + 1 });
      // Keep rapid double taps from answering the next question too.
      window.setTimeout(() => { answerLock.current = false; }, 250);
    }
  }

  function closeEncounter() {
    const caught = encounter?.result === "caught" ? encounter.kanji.literal : null;
    setEncounter(null);
    if (caught) requestAnimationFrame(() => {
      document.getElementById(`card-${caught}`)?.scrollIntoView({ block: "center" });
      setNewCatch(caught);
    });
  }

  const count = Object.keys(collection).length;
  const question = encounter?.questions[encounter.step];
  return <>
    <p className={styles.subtitle}>{set.name} · <strong>{ready ? count : "…"}</strong> of {set.kanji.length} caught</p>
    <progress className={styles.progress} value={count} max={set.kanji.length} aria-label={`${set.name} collection progress`} />
    <details className={styles.info}>
      <summary className="info-toggle" aria-label="About this album">i</summary>
      <p>Saved in this browser. No account needed. Your kanji grow as you train, write and speak.</p>
      <div className={styles.counts}>{Object.keys(RARITIES).map(label => {
        const members = set.kanji.filter(k => rarity(k) === label);
        return members.length ? <span key={label}>{label} <b>{members.filter(k => collection[k.literal]).length}</b>/{members.length}</span> : null;
      })}</div>
    </details>
    {saveError && <p role="alert" className={styles.warning}>{saveError}</p>}
    <button className={styles.meet} type="button" onClick={meet} disabled={!ready || count === set.kanji.length}>
      {count === set.kanji.length ? "Album complete!" : "Meet a wild kanji"}
    </button>
    <p className={styles.hint}>{count === set.kanji.length ? "Train your friends all the way to level 10." : "Three right answers and a new friend is yours."}</p>
    <div className={styles.grid} aria-label={`${set.name} kanji cards`}>
      {set.kanji.map(k => {
        const item = collection[k.literal];
        if (!item) return <div key={k.literal} className={`${styles.card} ${styles.empty}`} aria-label={`Uncaught, ${k.strokeCount} strokes`}><svg viewBox="0 0 80 80" aria-hidden="true"><path d="M1 1h78v78H1zM40 1v78M1 40h78" /></svg><small>{k.strokeCount} {k.strokeCount === 1 ? "stroke" : "strokes"}</small></div>;
        const tier = rarity(k);
        return <article id={`card-${k.literal}`} key={k.literal}
          className={`${styles.card} ${item.level === 10 ? styles.mastered : ""} ${newCatch === k.literal ? styles.newCard : ""}`}
          aria-label={`${k.literal}, ${k.meanings[0]}, level ${item.level}`}>
          {item.level === 10 && <span className={styles.ribbon}>MASTERED</span>}
          <span className={styles.rarity}>{tier}</span><Face kanji={k.literal} />
          <span className={styles.name}>{k.meanings[0]}</span>
          <span className={styles.level}><span>Lv {item.level}</span><progress value={item.level === 10 ? 1 : item.xp / xpForLevel(item.level)} max={1} aria-label={`Level ${item.level} progress`} /></span>
          <div className={styles.actions}>
            <button type="button" onClick={() => practice(k)} aria-label={`Train ${k.literal}, ${k.meanings[0]}, level ${item.level}`}>Train</button>
            {strokePaths(k.strokeSvg).length === k.strokeCount && <button type="button" onClick={() => setWriting(k)} aria-label={`Write ${k.literal}`}>Write</button>}
          </div>
          {k.exampleWord ? <button className={styles.readAction} type="button" onClick={() => setSpeaking(k)}
            aria-label={`Say and read ${k.literal}`}>Say &amp; read</button>
            : <a className={styles.readAction} href={BOOKS_URL} target="_blank" rel="noopener noreferrer"
              aria-label={`Read a story for ${k.literal}`}>Read a story</a>}
        </article>;
      })}
    </div>
    <p className={styles.note}>A little practice, one kanji at a time.</p>
    <dialog ref={writingDialog} className={styles.dialog} aria-labelledby="writing-title" onCancel={() => setWriting(null)} onClose={() => setWriting(null)}>
      {writing && <WritingPractice key={writing.literal} kanji={writing} onClose={() => setWriting(null)} onComplete={() => {
        const previousLevel = collection[writing.literal].level;
        const item = save(writing.literal, undefined, 20);
        return growthText(writing.literal, previousLevel, item.level);
      }} />}
    </dialog>
    <dialog ref={speakingDialog} className={styles.dialog} aria-labelledby="speaking-title" onCancel={() => setSpeaking(null)} onClose={() => setSpeaking(null)}>
      {speaking?.exampleWord && <SpeakingPractice key={speaking.literal} literal={speaking.literal} word={speaking.exampleWord}
        onClose={() => setSpeaking(null)} onComplete={() => {
          const previousLevel = collection[speaking.literal].level;
          const item = save(speaking.literal, undefined, 10);
          return growthText(speaking.literal, previousLevel, item.level);
        }} />}
    </dialog>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="encounter-title" onCancel={closeEncounter} onClose={() => setEncounter(null)}>
      {encounter && question && <div className={styles.encounter}>
        <button type="button" className={styles.close} aria-label="Back to album" onClick={closeEncounter}>×</button>
        <h2 id="encounter-title" tabIndex={-1}>{encounter.result === "caught" ? "A new friend!" : encounter.result === "escaped" ? "Whoosh! It ran off." : encounter.result === "trained" ? "A little stronger!" : encounter.mode === "train" ? "Time to train" : "A wild kanji appears!"}</h2>
        <div className={`${styles.stage} ${encounter.result === "caught" ? styles.celebrate : ""} ${encounter.result === "escaped" ? styles.escape : ""}`}>
          {question.kind === "kanji" && !encounter.result ? <span className={styles.mystery}>?</span> : <Face kanji={encounter.kanji.literal} large />}
        </div>
        {encounter.result ? <div aria-live="polite">
          <p className={styles.feedback}>{encounter.feedback ?? `${encounter.kanji.meanings[0]} is now in your album.`}</p>
          {encounter.result !== "escaped" && <p className={styles.reward}>{rarity(encounter.kanji)} · Level {collection[encounter.kanji.literal]?.level ?? 1}</p>}
          <button type="button" className={styles.meet} onClick={closeEncounter}>{encounter.result === "caught" ? "See my new friend →" : "Back to my album"}</button>
        </div> : <>
          {encounter.mode === "catch" && <p className={styles.questionCount}>Question {encounter.step + 1} of 3</p>}
          <h3 aria-live="polite">{question.prompt}</h3>
          <div className={`${styles.choices} ${question.kind !== "meaning" ? styles.japanese : ""}`}>
            {question.choices.map(choice => <button type="button" key={`${encounter.step}-${choice}`} onClick={() => answer(choice)}>{choice}</button>)}
          </div>
        </>}
      </div>}
    </dialog>
  </>;
}
