import { authClient } from "./auth";
import type { DeckEntry, StampId } from "./live-battle";

// Calls to the sign-in hub for battles with real players (006_kanji_friends.sql, 007_kanji_matches.sql, applied by
// jayhub:110 12-18). Every call is a database function that answers only about the caller; no table is read directly.
// A call that fails answers null: the screen keeps polling, it is safe to call again.

async function call<T>(fn: string, args?: Record<string, unknown>): Promise<T | null> {
  const client = authClient();
  if (!client) return null;
  try {
    const { data, error } = await client.rpc(fn, args);
    return error ? null : (data as T);
  } catch { return null; }
}
/** For functions that answer nothing: did the call go through? */
async function run(fn: string, args?: Record<string, unknown>): Promise<boolean> {
  const client = authClient();
  if (!client) return false;
  try { return !(await client.rpc(fn, args)).error; } catch { return false; }
}
const first = <T,>(rows: T[] | null) => (Array.isArray(rows) ? rows[0] ?? null : null);

export type Me = { name: string | null; friend_code: string };
export type Found = { match_id: number | null; status: "matched" | "waiting" | "pick_name" | "closed" | "not_friends" };
export type MatchRow = {
  rival_name: string; i_am_a: boolean; my_deck: DeckEntry[]; rival_deck: DeckEntry[]; state: unknown; my_turn: boolean;
  version: number; status: "live" | "over"; i_won: boolean | null; end_reason: "won" | "left" | "timeout" | "blocked" | null;
  rival_stamp: StampId | null; rival_stamp_at: string | null; rival_here: boolean; friends: boolean;
};

export const me = async () => first(await call<Me[]>("kanji_me"));
export const setName = (name: string) => run("kanji_set_name", { p_name: name });
export const findRival = async (deck: DeckEntry[]) => first(await call<Found[]>("kanji_find_rival", { p_deck: deck }));
export const stopFinding = () => run("kanji_stop_finding");
export const getMatch = async (id: number) => first(await call<MatchRow[]>("kanji_match", { p_id: id }));
/** The new version, or null when it was not my turn any more or the version moved on (read the match again). */
export const sendMove = (id: number, version: number, state: unknown, pass: boolean, over: boolean | null) =>
  call<number>("kanji_match_move", { p_id: id, p_version: version, p_state: state, p_pass: pass, p_over: over });
export const sendStamp = (id: number, stamp: StampId) => run("kanji_match_stamp", { p_id: id, p_stamp: stamp });
export const leaveMatch = (id: number) => run("kanji_match_leave", { p_id: id });
export const addFriendAfter = (id: number) => call<"friends" | "waiting" | "blocked">("kanji_match_friend", { p_id: id });
export const blockRival = (id: number) => run("kanji_match_block", { p_id: id });
export const reportRival = (id: number, reason: "unkind" | "cheating" | "other") =>
  run("kanji_match_report", { p_id: id, p_reason: reason });

// Friends (006) and battling one friend (010).
export type FriendRow = { id: number; name: string; state: "friends" | "asks_you" | "you_asked"; deck: DeckEntry[] | null; here: boolean; since: string };
export type AddAnswer = "sent" | "friends" | "not_found" | "self" | "already" | "pick_name" | "slow_down";
export const friendsList = () => call<FriendRow[]>("kanji_friends_list");
export const addFriend = (code: string) => call<AddAnswer>("kanji_add_friend", { p_code: code });
export const answerFriend = (id: number, yes: boolean) => run("kanji_answer_friend", { p_id: id, p_yes: yes });
export const removeFriend = (id: number) => run("kanji_remove_friend", { p_id: id });
export const renewCode = () => call<string>("kanji_renew_code");
export const setDeck = (deck: DeckEntry[]) => run("kanji_set_deck", { p_deck: deck });
export const battleCalls = () => call<{ id: number; name: string }[]>("kanji_battle_calls");
// A friend's deck when they are away (006): one note to them after the battle, and my own notes.
export const reportDeckBattle = (link: number, won: boolean) => run("kanji_report_deck_battle", { p_id: link, p_won: won });
export const takeNews = () => call<{ name: string; kind: "beat_your_deck" | "lost_to_your_deck"; created_at: string }[]>("kanji_take_news");
export const findFriend = async (deck: DeckEntry[], link: number) =>
  first(await call<Found[]>("kanji_find_friend", { p_deck: deck, p_link: link }));

// Battling one friend on a word deck (012_kanji_word_battles.sql): {set: deck id, w: row numbers}. The battle itself
// runs through getMatch / sendMove like a kanji match; its row is a real kanji_matches row with kind = 'word'.
export type WordCall = { id: number; name: string; deck_set: string };
export const findFriendWords = async (deck: { set: string; w: number[] }, link: number) =>
  first(await call<Found[]>("kanji_find_friend_words", { p_deck: deck, p_link: link }));
export const stopFindingWords = () => run("kanji_stop_finding_words");
export const wordBattleCalls = () => call<WordCall[]>("kanji_word_battle_calls");

// The owner's Community card (013, jayhub:110): plain counts, answered only for the owner.
export type CommunityCounts = { signed_in_7d: number; players: number; battles_7d: number; battles_total: number;
  word_battles_7d: number; friend_links: number; as_of: string };
export const communityCounts = async () => first(await call<CommunityCounts[]>("kanji_community_counts"));
