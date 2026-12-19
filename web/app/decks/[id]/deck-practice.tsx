"use client";

import { useState, useSyncExternalStore } from "react";
import type { DeckRow } from "@/lib/decks";
import { EIGO_TEXT } from "@/lib/eigo-text";
import pick from "@/components/level-select.module.css";
import DeckBattle from "./deck-battle";
import FriendBattle from "./friend-battle";
import { useAuth } from "@/components/auth-provider";

const LEVELS = [{ level: 0, name: "All" }, { level: 1, name: "Basic" }, { level: 2, name: "Intermediate" }, { level: 3, name: "Advanced" }];
const ROUND = 10;

type Round = { queue: DeckRow[]; done: number; total: number; shown: boolean };

// A friend's word-battle invite from the Friends page arrives as ?friend=<link>&name=<name>.
const noSubscribe = () => () => {};
function inviteFrom(search: string): { link: number; name: string } | null {
  const q = new URLSearchParams(search);
  const link = Number(q.get("friend"));
  return Number.isInteger(link) && link > 0 ? { link, name: (q.get("name") ?? "your friend").slice(0, 40) } : null;
}

/** EigoJourney: the Japanese label over the English one, so a two-language button never wraps mid-phrase. */
function Stacked({ k, en, eigo }: { k: keyof typeof EIGO_TEXT; en: string; eigo: boolean }) {
  if (!eigo || !EIGO_TEXT[k].ja) return <>{en}</>;
  return <span className="flex flex-col items-center leading-tight"><span lang="ja">{EIGO_TEXT[k].ja}</span><span className="text-xs opacity-80">{EIGO_TEXT[k].en}</span></span>;
}

/** Practice cards for a deck, either way round: the Japanese word first (a tap shows its reading and meaning) or the
 *  English first (a tap shows the Japanese and its reading). "Again" brings a card back at the end. */
export default function DeckPractice({ deckId, rows, eigo = false }: { deckId: string; rows: DeckRow[]; eigo?: boolean }) {
  // EigoJourney: Japanese first is the point (a Japanese speaker learns the English); its labels come from JDialogs.
  const say = (k: keyof typeof EIGO_TEXT, en: string) => eigo && EIGO_TEXT[k].ja ? `${EIGO_TEXT[k].ja} · ${EIGO_TEXT[k].en}` : en;
  const [level, setLevel] = useState(0);
  const [japaneseFirst, setJapaneseFirst] = useState(true);
  const [round, setRound] = useState<Round | null>(null);
  const [battle, setBattle] = useState(false);
  const signedIn = Boolean(useAuth().user);
  const search = useSyncExternalStore(noSubscribe, () => window.location.search, () => "");
  const invite = inviteFrom(search);
  const [friend, setFriend] = useState<"choose" | "closed" | null>(null);
  const friendOpen = friend === "choose" || (friend === null && invite !== null && signedIn);

  function start() {
    const pool = rows.filter(r => !level || r.level === level);
    const queue = [...pool].sort(() => Math.random() - 0.5).slice(0, ROUND);
    setRound({ queue, done: 0, total: queue.length, shown: false });
  }

  function answer(again: boolean) {
    if (!round) return;
    const [card, ...rest] = round.queue;
    setRound({ queue: again ? [...rest, card] : rest, done: round.done + (again ? 0 : 1), total: round.total, shown: false });
  }

  const card = round?.queue[0];
  return <section aria-label="Practice" className="mt-6 border border-line bg-card p-5">
    {friendOpen && <FriendBattle deckId={deckId} rows={rows} pool={rows.filter(r => !level || r.level === level)}
      japaneseFirst={japaneseFirst} eigo={eigo} start={friend === "choose" ? undefined : invite ?? undefined}
      onDone={() => { setFriend("closed"); if (invite) window.history.replaceState(null, "", window.location.pathname); }} />}
    {battle && !friendOpen && <DeckBattle deckId={deckId} rows={rows.filter(r => !level || r.level === level)} all={rows}
      japaneseFirst={japaneseFirst} eigo={eigo} onDone={() => setBattle(false)} />}
    {!round && !battle && !friendOpen && <>
      <h2 className="font-semibold">Practice</h2>
      {/* Two closed dropdowns in one row, not two rows of buttons (Jay 12-19 00:28: "Don't clutter the UI"). */}
      <div className={pick.row}>
        <span className={pick.box} data-on>
          <select aria-label="Level" value={level} onChange={e => setLevel(Number(e.target.value))}>
            {LEVELS.map(l => <option key={l.level} value={l.level}>{l.level ? l.name : "All levels"}</option>)}
          </select>
        </span>
        <span className={pick.box} data-on>
          <select aria-label="Which side first" value={japaneseFirst ? "ja" : "en"} onChange={e => setJapaneseFirst(e.target.value === "ja")}>
            <option value="ja">Japanese first</option>
            <option value="en">English first</option>
          </select>
        </span>
      </div>
      <button type="button" onClick={start} className="mt-4 w-full rounded-sm bg-accent px-4 font-semibold text-card">
        {say("practice", `Practice ${Math.min(ROUND, rows.filter(r => !level || r.level === level).length)} words`)}
      </button>
      {/* Words level up when a battle is won (Jay 12-19 00:03). */}
      <button type="button" onClick={() => setBattle(true)} disabled={rows.filter(r => !level || r.level === level).length < 2}
        className="mt-2 w-full rounded-sm border border-ink px-4 font-semibold"><Stacked k="battle" en="Word battle" eigo={eigo} /></button>
      {/* Two friends on this deck (tutoringjay:0 dlg-2e0966ed; hub 012). Friends need a sign-in. */}
      {signedIn && <button type="button" onClick={() => setFriend("choose")}
        className="mt-2 w-full rounded-sm border border-line px-4">Battle a friend</button>}
    </>}
    {round && card && <>
      <p className="text-xs text-muted">{round.done} of {round.total}</p>
      <progress className="level-bar mt-1 block h-1.5 w-full" max={round.total} value={round.done} aria-label={`${round.done} of ${round.total} words`} />
      {japaneseFirst
        ? <p lang="ja" className="font-kanji mt-6 text-center text-4xl leading-snug">{card.term_ja}</p>
        : <p className="mt-6 text-center text-3xl leading-snug">{card.en}</p>}
      {round.shown
        ? <div className="mt-3 text-center">
            {japaneseFirst
              ? <><p lang="ja" className="text-lg text-muted">{card.reading}</p><p className="mt-1 text-lg">{card.en}</p></>
              : <><p lang="ja" className="font-kanji text-3xl">{card.term_ja}</p><p lang="ja" className="mt-1 text-lg text-muted">{card.reading}</p></>}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => answer(true)} className="rounded-sm border border-line px-4"><Stacked k="again" en="Again" eigo={eigo} /></button>
              <button type="button" onClick={() => answer(false)} className="rounded-sm bg-accent px-4 font-semibold text-card"><Stacked k="got_it" en="Got it" eigo={eigo} /></button>
            </div>
          </div>
        : <button type="button" onClick={() => setRound({ ...round, shown: true })} className="mt-6 w-full rounded-sm border border-ink px-4">{japaneseFirst ? (eigo ? say("show", "Show the English") : "Show reading and meaning") : "Show the Japanese"}</button>}
    </>}
    {round && !card && <div className="text-center">
      <p className="font-semibold">Done: {round.total} words</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" onClick={start} className="rounded-sm bg-accent px-4 font-semibold text-card">Another 10</button>
        <button type="button" onClick={() => setRound(null)} className="rounded-sm border border-line px-4">Choose a level</button>
      </div>
    </div>}
  </section>;
}
