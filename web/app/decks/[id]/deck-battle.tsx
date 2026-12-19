"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { DeckRow } from "@/lib/decks";
import { answerFight, choices, levelOf, levelUp, newFight, rivalWords, WORD_DECK_SIZE, wordKey, type WordFight } from "@/lib/word-battle";
import { readWordLevels, saveWordLevels, useWordLevels } from "./word-levels";
import { EIGO_TEXT } from "@/lib/eigo-text";

type Pick = { at: "pick"; mine: DeckRow[] };
type Fight = { at: "fight"; mine: DeckRow[]; rival: DeckRow[]; fight: WordFight; options: string[]; picked: string | null };
type Result = { at: "result"; mine: DeckRow[]; won: boolean; before: number[]; after: number[]; saved: boolean };
type Step = Pick | Fight | Result;

/** The word over its meaning, so long terms wrap inside their own column. */
function WordName({ word }: { word: DeckRow }) {
  return <span className="min-w-0">
    <span lang="ja" className="font-kanji block text-xl leading-snug">{word.term_ja}</span>
    <span className="block text-sm text-muted">{word.en}</span>
  </span>;
}

type Key = keyof typeof EIGO_TEXT;

/** EigoJourney: JDialogs' Japanese over the English (dlg-ad4765d3); KanjiJourney: the English. */
function T({ k, eigo }: { k: Key; eigo: boolean }) {
  if (!eigo) return <>{EIGO_TEXT[k].en}</>;
  return <span className="inline-flex flex-col leading-tight"><span lang="ja">{EIGO_TEXT[k].ja}</span><span className="text-xs font-normal opacity-80">{EIGO_TEXT[k].en}</span></span>;
}

function draw(rows: DeckRow[]): DeckRow[] {
  return [...rows].sort(() => Math.random() - 0.5).slice(0, WORD_DECK_SIZE);
}

/** A word battle (Jay 12-19 00:03: "Let words level up when battle is won"): five words from this deck against five
 *  rival words. Each turn asks one of your words; the right meaning knocks out a rival word, a wrong one loses yours.
 *  Win, and every word in your deck goes up a level, shown on the result. */
export default function DeckBattle({ deckId, rows, all, japaneseFirst, eigo = false, onDone }: {
  deckId: string; rows: DeckRow[]; all: DeckRow[]; japaneseFirst: boolean; eigo?: boolean; onDone: () => void;
}) {
  const say = (k: Key) => eigo ? EIGO_TEXT[k].ja : EIGO_TEXT[k].en;
  const levels = useWordLevels();
  const [step, setStep] = useState<Step>(() => ({ at: "pick", mine: draw(rows) }));
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [step.at]);
  const answers = useMemo(() => all.map(r => japaneseFirst ? r.en : r.term_ja), [all, japaneseFirst]);
  const answerOf = (w: DeckRow) => japaneseFirst ? w.en : w.term_ja;

  function ask(mine: DeckRow[], rival: DeckRow[], fight: WordFight): Fight {
    return { at: "fight", mine, rival, fight, options: choices(answerOf(mine[fight.asked]), answers), picked: null };
  }

  function start(mine: DeckRow[]) {
    const rival = rivalWords(all, mine);
    setStep(ask(mine, rival, newFight(mine.length, rival.length)));
  }

  function pick(s: Fight, option: string) {
    if (s.picked) return;
    const right = option === answerOf(s.mine[s.fight.asked]);
    setStep({ ...s, picked: option });
    // A right answer moves on by itself; after a wrong one the right answer stays up until Next.
    if (right) window.setTimeout(() => next({ ...s, picked: option }), 700);
  }

  function next(s: Fight) {
    const fight = answerFight(s.fight, s.picked === answerOf(s.mine[s.fight.asked]));
    if (!fight.over) { setStep(ask(s.mine, s.rival, fight)); return; }
    const keys = s.mine.map(w => wordKey(deckId, w));
    const stored = readWordLevels();
    const before = keys.map(k => levelOf(stored, k));
    let saved = true;
    let after = before;
    if (fight.over === "won") {
      const grown = levelUp(stored, keys);
      saved = saveWordLevels(grown);
      after = keys.map(k => levelOf(grown, k));
    }
    setStep({ at: "result", mine: s.mine, won: fight.over === "won", before, after, saved });
  }

  if (step.at === "pick") return <div>
    <h2 ref={heading} tabIndex={-1} className="font-semibold"><T k="battle" eigo={eigo} /></h2>
    <p className="mt-1 text-sm text-muted"><T k="battle_note" eigo={eigo} /></p>
    <ul className="mt-3 border-t border-line">
      {step.mine.map(w => <li key={`${w.term_ja}|${w.en}`} className="flex items-center justify-between gap-3 border-b border-line py-2">
        <WordName word={w} />
        <span className="shrink-0 text-sm font-semibold">Lv {levelOf(levels, wordKey(deckId, w))}</span>
      </li>)}
    </ul>
    <div className="mt-4 grid grid-cols-2 gap-3">
      <button type="button" onClick={() => setStep({ at: "pick", mine: draw(rows) })} className="rounded-sm border border-line px-4"><T k="other_words" eigo={eigo} /></button>
      <button type="button" onClick={() => start(step.mine)} disabled={step.mine.length < 2} className="rounded-sm bg-accent px-4 font-semibold text-card"><T k="start" eigo={eigo} /></button>
    </div>
    <button type="button" onClick={onDone} className="mt-2 w-full text-sm text-muted"><T k="back" eigo={eigo} /></button>
  </div>;

  if (step.at === "fight") {
    const { fight, mine, picked } = step;
    const word = mine[fight.asked];
    const right = answerOf(word);
    return <div>
      <h2 ref={heading} tabIndex={-1} className="sr-only">{say("battle")}</h2>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span>{say("rival")} <span aria-label={`${fight.rival} words left`}>{"●".repeat(fight.rival)}<span className="text-line">{"●".repeat(step.rival.length - fight.rival)}</span></span></span>
        <span>{say("you")} <span aria-label={`${mine.length - fight.out.length} words left`}>{"●".repeat(mine.length - fight.out.length)}<span className="text-line">{"●".repeat(fight.out.length)}</span></span></span>
      </div>
      {japaneseFirst
        ? <><p lang="ja" className="font-kanji mt-6 text-center text-4xl leading-snug">{word.term_ja}</p><p lang="ja" className="text-center text-sm text-muted">{word.reading}</p></>
        : <p className="mt-6 text-center text-3xl leading-snug">{word.en}</p>}
      <div className="mt-5 grid gap-2" role="group" aria-label={say("choose")}>
        {step.options.map(o => {
          const mark = picked ? (o === right ? "border-ink font-semibold" : o === picked ? "border-accent text-accent" : "border-line text-muted") : "border-line";
          return <button key={o} type="button" onClick={() => pick(step, o)} disabled={!!picked} lang={japaneseFirst ? undefined : "ja"}
            className={`flex items-center justify-between gap-3 rounded-sm border bg-card px-4 text-left ${japaneseFirst ? "" : "font-kanji text-xl"} ${mark}`}>
            <span>{o}</span>{picked && o === right && <span aria-label="right answer">✓</span>}</button>;
        })}
      </div>
      <p role="status" className="mt-3 min-h-6 text-center text-sm">
        {picked ? say(picked === right ? "right" : "wrong") : ""}
      </p>
      {picked && picked !== right && <button type="button" onClick={() => next(step)} className="mt-2 w-full rounded-sm bg-accent px-4 font-semibold text-card"><T k="next" eigo={eigo} /></button>}
    </div>;
  }

  return <div className="text-center">
    <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold"><T k={step.won ? "won" : "lost"} eigo={eigo} /></h2>
    <p className="mt-1 text-sm text-muted"><T k={step.won ? "won_note" : "lost_note"} eigo={eigo} /></p>
    <ul className="mt-4 border-t border-line text-left">
      {step.mine.map((w, i) => <li key={`${w.term_ja}|${w.en}`} className="flex items-center justify-between gap-3 border-b border-line py-2">
        <WordName word={w} />
        <span className="shrink-0 text-sm">{step.won ? <>Lv {step.before[i]} → <strong className="text-accent">Lv {step.after[i]}</strong></> : `Lv ${step.before[i]}`}</span>
      </li>)}
    </ul>
    {!step.saved && <p className="mt-2 text-sm text-accent">This browser could not keep the new levels.</p>}
    <div className="mt-4 grid grid-cols-2 gap-3">
      <button type="button" onClick={() => setStep({ at: "pick", mine: draw(rows) })} className="rounded-sm bg-accent px-4 font-semibold text-card"><T k="battle_again" eigo={eigo} /></button>
      <button type="button" onClick={onDone} className="rounded-sm border border-line px-4"><T k="done" eigo={eigo} /></button>
    </div>
  </div>;
}
