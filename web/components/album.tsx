"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { questionFor, rarity, RARITIES, readCollection, train, xpForLevel,
  type AlbumKanji, type Collection, type Question } from "@/lib/collection";
import styles from "./album.module.css";

type Set = { id: string; name: string; kanji: AlbumKanji[] };
type Encounter = { kanji: AlbumKanji; mode: "catch" | "train"; questions: Question[]; step: number;
  result?: "caught" | "escaped" | "trained"; feedback?: string };

function Face({ kanji, large = false }: { kanji: string; large?: boolean }) {
  return <span className={`${styles.glyph} ${large ? styles.large : ""}`}>
    {kanji}<span className={styles.eyes} aria-hidden="true"><i /><i /></span>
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
  const [newCatch, setNewCatch] = useState<string | null>(null);
  const visited = useRef<string[]>([]);
  const practiceRound = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);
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
    if (encounter && !dialog.current?.open) dialog.current?.showModal();
    if (!encounter && dialog.current?.open) dialog.current.close();
  }, [encounter]);

  function save(literal: string, correct?: boolean) {
    let current = collection;
    try { current = { ...readCollection(localStorage.getItem(key), set.kanji), ...pending.current }; }
    catch { /* Keep this visit's progress if storage is unavailable. */ }
    const item = correct === undefined ? (current[literal] ?? { level: 1, xp: 0 }) : train(current[literal] ?? { level: 1, xp: 0 }, correct);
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
        ? `Nice! +10 XP${item.level > previousLevel ? ` · Level ${item.level}!` : ""}`
        : `One to remember: ${q.answer}. +2 XP for trying.` });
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
    <div className={styles.counts}>
      {Object.entries(RARITIES).map(([label, color]) => {
        const members = set.kanji.filter(k => rarity(k) === label);
        return members.length ? <span key={label}><i style={{ background: color }} />{label} <b>{members.filter(k => collection[k.literal]).length}</b>/{members.length}</span> : null;
      })}
    </div>
    {saveError && <p role="alert" className={styles.warning}>{saveError}</p>}
    <button className={styles.meet} type="button" onClick={meet} disabled={!ready || count === set.kanji.length}>
      {count === set.kanji.length ? "★ Album complete!" : "✦ Meet a wild kanji"}
    </button>
    <p className={styles.hint}>{count === set.kanji.length ? "Train your friends all the way to level 10." : "Three right answers and a new friend is yours."}</p>
    <div className={styles.grid} aria-label={`${set.name} kanji cards`}>
      {set.kanji.map(k => {
        const item = collection[k.literal];
        if (!item) return <div key={k.literal} className={`${styles.card} ${styles.empty}`} aria-label={`Uncaught, ${k.strokeCount} strokes`}><span>?</span><small>{k.strokeCount} {k.strokeCount === 1 ? "stroke" : "strokes"}</small></div>;
        const tier = rarity(k);
        return <button type="button" id={`card-${k.literal}`} key={k.literal} onClick={() => practice(k)}
          className={`${styles.card} ${item.level === 10 ? styles.mastered : ""} ${newCatch === k.literal ? styles.newCard : ""}`}
          style={{ "--rarity": RARITIES[tier] } as CSSProperties}
          aria-label={`Train ${k.literal}, ${k.meanings[0]}, level ${item.level}`}>
          {item.level === 10 && <span className={styles.ribbon}>★ MASTERED</span>}
          <span className={styles.rarity}>{tier}</span><Face kanji={k.literal} />
          <span className={styles.name}>{k.meanings[0]}</span>
          <span className={styles.level}><span>Lv {item.level}</span><progress value={item.level === 10 ? 1 : item.xp / xpForLevel(item.level)} max={1} aria-label={`Level ${item.level} progress`} /></span>
        </button>;
      })}
    </div>
    <p className={styles.note}>Tap a caught card to help it grow.<br />Saved in this browser. No account needed.</p>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="encounter-title" onCancel={closeEncounter} onClose={() => setEncounter(null)}>
      {encounter && question && <div className={styles.encounter}>
        <button type="button" className={styles.close} aria-label="Back to album" onClick={closeEncounter}>×</button>
        <p className={styles.eyebrow}>{encounter.mode === "train" ? "Help your friend grow" : encounter.result ? "A little adventure" : `Question ${encounter.step + 1} of 3`}</p>
        <h2 id="encounter-title">{encounter.result === "caught" ? "A new friend!" : encounter.result === "escaped" ? "Whoosh! It ran off." : encounter.result === "trained" ? "A little stronger!" : encounter.mode === "train" ? "Time to train" : "A wild kanji appears!"}</h2>
        <div className={`${styles.stage} ${encounter.result === "caught" ? styles.celebrate : ""} ${encounter.result === "escaped" ? styles.escape : ""}`}>
          {question.kind === "kanji" && !encounter.result ? <span className={styles.mystery}>?</span> : <Face kanji={encounter.kanji.literal} large />}
        </div>
        {encounter.result ? <div aria-live="polite">
          <p className={styles.feedback}>{encounter.feedback ?? `${encounter.kanji.meanings[0]} is now in your album.`}</p>
          {encounter.result !== "escaped" && <p className={styles.reward}>{rarity(encounter.kanji)} · Level {collection[encounter.kanji.literal]?.level ?? 1}{encounter.result === "trained" ? ` · ${collection[encounter.kanji.literal]?.xp ?? 0} XP` : ""}</p>}
          <button type="button" className={styles.meet} onClick={closeEncounter}>{encounter.result === "caught" ? "See my new friend →" : "Back to my album"}</button>
        </div> : <>
          <div className={styles.steps} aria-hidden="true">{encounter.questions.map((_, i) => <i key={i} className={i <= encounter.step ? styles.stepOn : ""} />)}</div>
          <h3 aria-live="polite">{question.prompt}</h3>
          <div className={`${styles.choices} ${question.kind !== "meaning" ? styles.japanese : ""}`}>
            {question.choices.map(choice => <button type="button" key={`${encounter.step}-${choice}`} onClick={() => answer(choice)}>{choice}</button>)}
          </div>
        </>}
      </div>}
    </dialog>
  </>;
}
