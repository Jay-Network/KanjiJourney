import { difficultyOrder } from "./challenge";
import { gainXp, rarity, type AlbumKanji, type Collection, type Rarity } from "./collection";

// Battle mode v1 (Jay 12-16: "I need battle mode with decks"; 12-14: "practice battling with AI at different
// levels, by picking kanjis as their team"). The fight is the practice: every strike is a kanji question.
// Pure rules, so they are unit-tested; the screen keeps the state in the browser. No coins.

export const DECK_SIZE = 3;

const RANK: Record<Rarity, number> = { Common: 0, Uncommon: 1, Rare: 2, Epic: 3, Legendary: 4 };

/** A kanji's level and rarity shape its strength. */
export function strength(level: number, kind: Rarity): { maxHp: number; power: number } {
  const lv = Math.max(1, Math.min(10, Math.floor(level) || 1));
  return { maxHp: 30 + lv * 6 + RANK[kind] * 4, power: 8 + lv * 2 + RANK[kind] * 2 };
}

export type Fighter = { literal: string; level: number; rarity: Rarity; maxHp: number; hp: number; power: number };

export function fighter(kanji: AlbumKanji, level: number): Fighter {
  const kind = rarity(kanji);
  const s = strength(level, kind);
  return { literal: kanji.literal, level, rarity: kind, maxHp: s.maxHp, hp: s.maxHp, power: s.power };
}

export type RivalId = "sprout" | "lantern" | "storm";
export type Rival = { id: RivalId; name: string; note: string; level: number; accuracy: number };

/** Original rivals. Each level hits more often and brings stronger kanji. */
export const RIVALS: Rival[] = [
  { id: "sprout", name: "Sprout", note: "Easy · A gentle first battle.", level: 1, accuracy: .45 },
  { id: "lantern", name: "Lantern", note: "Medium · Hits more often. Write to win.", level: 3, accuracy: .65 },
  { id: "storm", name: "Storm", note: "Hard · Strong kanji, few misses.", level: 6, accuracy: .85 },
];

export type MoveKind = "sentence" | "write";
export const MOVES: Record<MoveKind, { label: string; note: string; multiplier: number }> = {
  // Jay 12-17 04:31: "I want battle mode to be about making sentences on the spot within time limit. Not answering
  // boring quizzes." A sentence with your kanji, checked live (lib/sentence-battle.ts): 1.25x, up to 2x when natural.
  sentence: { label: "Sentence strike", note: "Make a sentence with your kanji before time runs out.", multiplier: 1.25 },
  // Jay 12-17 04:31: "Brush strike in the battle mode should ask the opponent to write your kanji. Not writing
  // your own. Also it should only happen once." So the opponent writes the attacker's kanji: a miss lets the strike
  // land for double power, a right writing blocks it. Each side has one per battle.
  write: { label: "Brush strike", note: "Your rival must write your kanji. Once per battle. Double power.", multiplier: 2 },
};

/** The strongest kanji the player has in this set: the deck offered first, so one tap starts a battle. */
export function suggestDeck(set: AlbumKanji[], collection: Collection): string[] {
  return set.filter(k => collection[k.literal])
    .map(k => ({ literal: k.literal, ...strength(collection[k.literal].level, rarity(k)), level: collection[k.literal].level }))
    .sort((a, b) => b.level - a.level || b.power - a.power || b.maxHp - a.maxHp)
    .slice(0, DECK_SIZE).map(k => k.literal);
}

/** A deck is 1 to 3 different kanji the player has caught in this set. */
export function validDeck(deck: string[], set: AlbumKanji[], collection: Collection): boolean {
  const known = new Set(set.map(k => k.literal));
  return deck.length >= 1 && deck.length <= DECK_SIZE && new Set(deck).size === deck.length &&
    deck.every(literal => known.has(literal) && Boolean(collection[literal]));
}

/**
 * The rival's team: three kanji from the same set that are not in the player's deck. Sprout brings the
 * easiest ones; later rivals reach further up the set, so their kanji are also harder to read.
 */
export function rivalTeam(set: AlbumKanji[], rival: Rival, deck: string[], random: () => number = Math.random): Fighter[] {
  const byLiteral = new Map(set.map(k => [k.literal, k]));
  const order = difficultyOrder(set).filter(literal => !deck.includes(literal));
  if (!order.length) return [];
  const share = rival.id === "sprout" ? .25 : rival.id === "lantern" ? .6 : 1;
  const pool = order.slice(0, Math.max(DECK_SIZE, Math.ceil(order.length * share)));
  const team: Fighter[] = [];
  while (team.length < DECK_SIZE && pool.length) {
    const literal = pool.splice(Math.min(pool.length - 1, Math.floor(random() * pool.length)), 1)[0];
    team.push(fighter(byLiteral.get(literal)!, rival.level));
  }
  return team;
}

export type Battle = {
  player: Fighter[]; rival: Fighter[]; pi: number; ri: number; turn: number;
  /** Each side's one Brush strike per battle. */
  brushUsed: { player: boolean; rival: boolean }; over?: "won" | "lost";
};

export function newBattle(deck: AlbumKanji[], collection: Collection, rival: Fighter[]): Battle {
  return { player: deck.map(k => fighter(k, collection[k.literal]?.level ?? 1)), rival, pi: 0, ri: 0, turn: 1,
    brushUsed: { player: false, rival: false } };
}

/** The Sentence strike can be used every turn; the Brush strike once per battle. */
export const canUse = (battle: Battle, move: MoveKind) => !battle.over && (move !== "write" || !battle.brushUsed.player);

export type Strike = { battle: Battle; damage: number; fainted: boolean };

/**
 * The player's strike: a right answer hits for power x the multiplier (a natural sentence earns more), a wrong one misses. For the Brush
 * strike, `right` means the rival failed to write the player's kanji, so the strike lands.
 */
export function playerStrike(battle: Battle, move: MoveKind, right: boolean, multiplier = MOVES[move].multiplier): Strike {
  if (battle.over || !canUse(battle, move)) return { battle, damage: 0, fainted: false };
  const attacker = battle.player[battle.pi], target = battle.rival[battle.ri];
  const damage = right ? Math.round(attacker.power * multiplier) : 0;
  const hp = Math.max(0, target.hp - damage);
  const rival = battle.rival.map((f, i) => i === battle.ri ? { ...f, hp } : f);
  const fainted = hp === 0;
  const last = fainted && battle.ri === rival.length - 1;
  return {
    damage, fainted,
    battle: {
      ...battle, rival, ri: fainted && !last ? battle.ri + 1 : battle.ri,
      brushUsed: move === "write" ? { ...battle.brushUsed, player: true } : battle.brushUsed,
      ...(last ? { over: "won" as const } : {}),
    },
  };
}

/** Does the rival write the player's kanji correctly when the player uses the Brush strike? Stronger rivals write better. */
export const rivalWrites = (rival: Rival, random: () => number = Math.random) => random() < rival.accuracy;

/** The rival keeps its Brush strike until its current kanji is down to half health, then uses it once. */
export const rivalWantsBrush = (battle: Battle) =>
  !battle.over && !battle.brushUsed.rival && battle.rival[battle.ri].hp * 2 <= battle.rival[battle.ri].maxHp;

/** The rival's Brush strike: the player must write the rival's kanji. Written right: blocked. Otherwise double power. */
export function rivalBrush(battle: Battle, blocked: boolean): Strike {
  if (battle.over || battle.brushUsed.rival) return { battle, damage: 0, fainted: false };
  const attacker = battle.rival[battle.ri], target = battle.player[battle.pi];
  const damage = blocked ? 0 : Math.round(attacker.power * MOVES.write.multiplier);
  const hp = Math.max(0, target.hp - damage);
  const player = battle.player.map((f, i) => i === battle.pi ? { ...f, hp } : f);
  const fainted = hp === 0;
  const last = fainted && battle.pi === player.length - 1;
  return {
    damage, fainted,
    battle: {
      ...battle, player, turn: battle.turn + 1, pi: fainted && !last ? battle.pi + 1 : battle.pi,
      brushUsed: { ...battle.brushUsed, rival: true }, ...(last ? { over: "lost" as const } : {}),
    },
  };
}

/** The rival's strike: it lands as often as its accuracy says. */
export function rivalStrike(battle: Battle, rival: Rival, random: () => number = Math.random): Strike {
  if (battle.over) return { battle, damage: 0, fainted: false };
  const attacker = battle.rival[battle.ri], target = battle.player[battle.pi];
  const damage = random() < rival.accuracy ? attacker.power : 0;
  const hp = Math.max(0, target.hp - damage);
  const player = battle.player.map((f, i) => i === battle.pi ? { ...f, hp } : f);
  const fainted = hp === 0;
  const last = fainted && battle.pi === player.length - 1;
  return {
    damage, fainted,
    battle: {
      ...battle, player, turn: battle.turn + 1, pi: fainted && !last ? battle.pi + 1 : battle.pi,
      ...(last ? { over: "lost" as const } : {}),
    },
  };
}

export const BATTLE_XP = { won: 15, lost: 5 } as const;

/** After a battle every kanji in the deck grows: more for a win, a little for trying. */
export function growDeck(collection: Collection, deck: string[], result: "won" | "lost"): Collection {
  const next = { ...collection };
  for (const literal of deck) if (next[literal]) next[literal] = gainXp(next[literal], BATTLE_XP[result]);
  return next;
}
