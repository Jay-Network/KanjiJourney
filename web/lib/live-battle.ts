import { fighter, MOVES, type Fighter } from "./battle";
import type { AlbumKanji } from "./collection";

// Live battles between two real players (Jay 12-18 12:14: "Isn't the whole point to battle with real people, let
// players make friends, and grow our community?"). The same strikes as a battle with a computer rival (lib/battle.ts),
// played on two screens. The state lives on the sign-in hub (007_kanji_matches.sql): whoever has the turn sends the
// next state; the hub takes it only on that player's turn and at the version they read, so a move never counts twice.
// Sides are "a" and "b" as the hub stores them; each screen shows its own side below.

export type Side = "a" | "b";
export const other = (side: Side): Side => side === "a" ? "b" : "a";
export type DeckEntry = { k: string; lv: number };
export type LiveMove = { by: Side; move: "sentence" | "write"; landed: boolean; attacker: string; target: string; natural?: boolean };
export type LiveState = {
  a: Fighter[]; b: Fighter[]; ai: number; bi: number;
  /** Each side's one Brush strike per battle. */
  brushUsed: { a: boolean; b: boolean };
  /** A Brush strike waiting: the other side must write this kanji to block it. */
  brush?: { by: Side; kanji: string };
  last?: LiveMove;
  /** The winner, once one team has no kanji standing. */
  over?: Side;
};

/** The starting state, the same on both screens: each deck at its saved levels. Null if a kanji has no data here. */
export function newLiveState(aDeck: DeckEntry[], bDeck: DeckEntry[], kanji: Map<string, AlbumKanji>): LiveState | null {
  const team = (deck: DeckEntry[]) => deck.map(d => kanji.get(d.k) ? fighter(kanji.get(d.k)!, d.lv) : null);
  const a = team(aDeck), b = team(bDeck);
  if (!a.length || !b.length || a.some(f => !f) || b.some(f => !f)) return null;
  return { a: a as Fighter[], b: b as Fighter[], ai: 0, bi: 0, brushUsed: { a: false, b: false } };
}

/** A state read back from the hub: the match's own state, or the starting one while nobody has moved. */
export function readLiveState(raw: unknown, start: () => LiveState | null): LiveState | null {
  const s = raw as Partial<LiveState> | null;
  if (s && Array.isArray(s.a) && Array.isArray(s.b) && typeof s.ai === "number" && typeof s.bi === "number" && s.brushUsed) {
    return s as LiveState;
  }
  return start();
}

export const current = (state: LiveState, side: Side) => side === "a" ? state.a[state.ai] : state.b[state.bi];

function hit(state: LiveState, by: Side, damage: number): LiveState {
  const target = other(by), team = state[target], index = target === "a" ? state.ai : state.bi;
  const hp = Math.max(0, team[index].hp - damage);
  const nextTeam = team.map((f, i) => i === index ? { ...f, hp } : f);
  const fainted = hp === 0, last = fainted && index === team.length - 1;
  const nextIndex = fainted && !last ? index + 1 : index;
  return { ...state, [target]: nextTeam, ...(target === "a" ? { ai: nextIndex } : { bi: nextIndex }), ...(last ? { over: by } : {}) };
}

export type LiveStep = { state: LiveState; pass: boolean };

/** My Sentence strike: a right sentence hits for power x multiplier (a natural one earns more), a wrong one misses. The turn passes. */
export function sentence(state: LiveState, by: Side, right: boolean, multiplier = MOVES.sentence.multiplier): LiveStep {
  if (state.over || state.brush) return { state, pass: false };
  const attacker = current(state, by), target = current(state, other(by));
  const next = hit(state, by, right ? Math.round(attacker.power * multiplier) : 0);
  return { state: { ...next, last: { by, move: "sentence", landed: right, attacker: attacker.literal, target: target.literal,
    natural: multiplier > MOVES.sentence.multiplier } }, pass: true };
}

/** My Brush strike, once per battle: the other player must write my kanji. The turn passes to them to block it. */
export function startBrush(state: LiveState, by: Side): LiveStep {
  if (state.over || state.brush || state.brushUsed[by]) return { state, pass: false };
  const attacker = current(state, by);
  return { state: { ...state, brush: { by, kanji: attacker.literal }, brushUsed: { ...state.brushUsed, [by]: true } }, pass: true };
}

/**
 * Blocking a Brush strike (the defender's screen): written right, no damage; otherwise double power. Then the
 * defender takes their own move, so the turn stays with them.
 */
export function resolveBrush(state: LiveState, blocked: boolean): LiveStep {
  if (state.over || !state.brush) return { state, pass: false };
  const by = state.brush.by, attacker = current(state, by), target = current(state, other(by));
  const { brush: _, ...rest } = state;
  void _;
  const next = hit(rest, by, blocked ? 0 : Math.round(attacker.power * MOVES.write.multiplier));
  return { state: { ...next, last: { by, move: "write", landed: !blocked, attacker: attacker.literal, target: target.literal } },
    pass: false };
}

/** What the hub is told about the end, from the mover's side: true = I won, false = I lost, null = it goes on. */
export const overFor = (state: LiveState, me: Side): boolean | null => state.over ? state.over === me : null;

/** The four stamps, the only words players send each other. Japanese from JDialogs (jdialogs:0, 12-18), as one child
 *  says it to another in a friendly game. */
export const STAMPS = {
  hi: { ja: "よろしく！", en: "Hi!" },
  nice: { ja: "ナイス！", en: "Nice one!" },
  watch: { ja: "見ててね！", en: "Watch this!" },
  gg: { ja: "いい勝負だったね！", en: "Good game!" },
} as const;
export type StampId = keyof typeof STAMPS;

/** The names players pick from (the same two lists the hub checks in kanji_set_name). Never a real name. */
export const NAME_WORDS = ["Swift", "Brave", "Quiet", "Bright", "Clever", "Gentle", "Happy", "Lucky", "Mighty", "Sunny", "Calm", "Bold"] as const;
export const NAME_ANIMALS = ["Crane", "Fox", "Bear", "Cat", "Owl", "Tiger", "Rabbit", "Panda", "Turtle", "Dragon", "Deer", "Wolf"] as const;
export const validName = (name: string) => {
  const [word, animal, ...more] = name.split(" ");
  return !more.length && (NAME_WORDS as readonly string[]).includes(word) && (NAME_ANIMALS as readonly string[]).includes(animal);
};
