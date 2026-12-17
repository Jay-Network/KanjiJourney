import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { DECK_SIZE, RIVALS, MOVES, BATTLE_XP, strength, fighter, suggestDeck, validDeck, rivalTeam, newBattle,
  canUse, playerStrike, rivalStrike, rivalWrites, rivalWantsBrush, rivalBrush, growDeck } = require('../.test-build/battle.js');
const { difficultyOrder } = require('../.test-build/challenge.js');

const n5 = JSON.parse(readFileSync(new URL('../data/kanji/n5.json', import.meta.url)));
const seeded = (seed = 5) => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const own = (...pairs) => Object.fromEntries(pairs.map(([literal, level]) => [literal, { level, xp: 0 }]));
const [a, b, c, d] = n5;
const [sprout, lantern, storm] = RIVALS;

test('strength grows with level and with rarity', () => {
  for (let level = 1; level < 10; level++) {
    assert.ok(strength(level + 1, 'Common').maxHp > strength(level, 'Common').maxHp);
    assert.ok(strength(level + 1, 'Common').power > strength(level, 'Common').power);
  }
  const kinds = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
  for (let i = 0; i < 4; i++) {
    assert.ok(strength(3, kinds[i + 1]).maxHp > strength(3, kinds[i]).maxHp);
    assert.ok(strength(3, kinds[i + 1]).power > strength(3, kinds[i]).power);
  }
  assert.deepEqual(strength(0, 'Common'), strength(1, 'Common'), 'a bad level counts as level 1');
  assert.deepEqual(strength(99, 'Common'), strength(10, 'Common'));
});

test('deck: the strongest caught kanji are offered; only caught kanji of this set, 1 to 3, no repeats', () => {
  const collection = own([a.literal, 1], [b.literal, 4], [c.literal, 2], [d.literal, 7]);
  assert.deepEqual(suggestDeck(n5, collection), [d.literal, b.literal, c.literal]);
  assert.deepEqual(suggestDeck(n5, {}), []);
  assert.deepEqual(suggestDeck(n5, own([a.literal, 1])), [a.literal]);
  assert.equal(validDeck([a.literal], n5, collection), true);
  assert.equal(validDeck([a.literal, b.literal, c.literal], n5, collection), true);
  assert.equal(validDeck([], n5, collection), false);
  assert.equal(validDeck([a.literal, a.literal], n5, collection), false);
  assert.equal(validDeck([a.literal, b.literal, c.literal, d.literal], n5, collection), false);
  assert.equal(validDeck([n5[10].literal], n5, collection), false, 'not caught');
  assert.equal(validDeck(['猫'], n5, { 猫: { level: 1, xp: 0 } }), false, 'not in this set');
});

test('rival team: three kanji of the set, never one from the deck; Sprout brings the easiest', () => {
  const deck = [a.literal, b.literal, c.literal];
  const order = difficultyOrder(n5).filter(l => !deck.includes(l));
  for (let seed = 1; seed < 30; seed++) {
    for (const rival of RIVALS) {
      const team = rivalTeam(n5, rival, deck, seeded(seed));
      assert.equal(team.length, DECK_SIZE);
      assert.equal(new Set(team.map(f => f.literal)).size, DECK_SIZE);
      assert.ok(team.every(f => !deck.includes(f.literal) && f.level === rival.level && f.hp === f.maxHp));
    }
    const easy = order.slice(0, Math.ceil(order.length * .25));
    assert.ok(rivalTeam(n5, sprout, deck, seeded(seed)).every(f => easy.includes(f.literal)));
  }
  assert.ok(storm.level > lantern.level && lantern.level > sprout.level);
  assert.ok(storm.accuracy > lantern.accuracy && lantern.accuracy > sprout.accuracy);
});

function start(levels = [1, 1, 1], rival = sprout) {
  const deck = [a, b, c].slice(0, levels.length);
  const collection = own(...deck.map((k, i) => [k.literal, levels[i]]));
  return newBattle(deck, collection, rivalTeam(n5, rival, deck.map(k => k.literal), seeded(9)));
}

test('a right answer hits for power x the move; a wrong answer misses', () => {
  const battle = start();
  const power = battle.player[0].power;
  for (const move of ['sentence', 'write']) {
    const hit = playerStrike(battle, move, true);
    assert.equal(hit.damage, Math.round(power * MOVES[move].multiplier));
    assert.equal(hit.battle.rival[0].hp, battle.rival[0].maxHp - hit.damage);
    const miss = playerStrike(battle, move, false);
    assert.equal(miss.damage, 0);
    assert.equal(miss.battle.rival[0].hp, battle.rival[0].maxHp);
  }
  assert.ok(MOVES.write.multiplier > MOVES.sentence.multiplier);
  assert.equal(playerStrike(battle, 'sentence', true, 2).damage, Math.round(power * 2), 'a natural sentence hits harder');
});

test('the Sentence strike can be used every turn; the Brush strike once per battle, landed or not', () => {
  let battle = start();
  assert.ok(canUse(battle, 'sentence') && canUse(battle, 'write'));
  battle = playerStrike(battle, 'sentence', true).battle;
  assert.ok(canUse(battle, 'sentence'), 'a landed sentence strike can be used again');
  battle = playerStrike(battle, 'write', false).battle;
  assert.equal(canUse(battle, 'write'), false, 'a blocked brush is still used up');
  assert.equal(playerStrike(battle, 'write', true).damage, 0, 'a second brush does nothing');
  let other = playerStrike(start(), 'write', true);
  assert.equal(other.damage, Math.round(other.battle.player[0].power * 2));
  assert.equal(canUse(other.battle, 'write'), false);
  assert.ok(canUse(other.battle, 'sentence'));
});

test('the rival writes the player kanji as well as its accuracy says; stronger rivals write better', () => {
  assert.equal(rivalWrites(sprout, () => 0), true);
  assert.equal(rivalWrites(sprout, () => .99), false);
  assert.equal(rivalWrites(sprout, () => sprout.accuracy), false);
  const rate = r => { const random = seeded(4); let n = 0; for (let i = 0; i < 2000; i++) if (rivalWrites(r, random)) n++; return n / 2000; };
  assert.ok(rate(storm) > rate(lantern) && rate(lantern) > rate(sprout));
});

test('the rival keeps its Brush strike until its kanji is at half health, then uses it once; writing it right blocks it', () => {
  let battle = start([1, 1, 1]);
  assert.equal(rivalWantsBrush(battle), false, 'full health: not yet');
  while (battle.rival[0].hp * 2 > battle.rival[0].maxHp) battle = playerStrike(battle, 'sentence', true).battle;
  assert.equal(rivalWantsBrush(battle), true);
  const blocked = rivalBrush(battle, true);
  assert.equal(blocked.damage, 0);
  assert.equal(blocked.battle.player[0].hp, battle.player[0].hp);
  assert.equal(blocked.battle.turn, battle.turn + 1);
  assert.equal(rivalWantsBrush(blocked.battle), false, 'only once');
  assert.equal(rivalBrush(blocked.battle, false).damage, 0, 'a second one does nothing');
  const hit = rivalBrush(battle, false);
  assert.equal(hit.damage, battle.rival[0].power * 2);
  assert.equal(hit.battle.player[0].hp, Math.max(0, battle.player[0].hp - hit.damage));
});

test('a fainted rival kanji brings the next one and every strike back; the last one wins the battle', () => {
  let battle = start([10, 10, 10]);
  let guard = 0;
  while (!battle.over && guard++ < 50) {
    const before = battle.ri;
    const strike = playerStrike(battle, 'sentence', true);
    battle = strike.battle;
    if (strike.fainted && !battle.over) assert.equal(battle.ri, before + 1);
  }
  assert.equal(battle.over, 'won');
  assert.ok(battle.rival.every(f => f.hp === 0));
  assert.equal(playerStrike(battle, 'sentence', true).damage, 0, 'nothing happens after the end');
});

test('the rival hits as often as its accuracy; the last fainted deck kanji loses the battle', () => {
  let battle = start();
  const hit = rivalStrike(battle, sprout, () => 0);
  assert.equal(hit.damage, battle.rival[0].power);
  assert.equal(hit.battle.turn, battle.turn + 1);
  assert.equal(rivalStrike(battle, sprout, () => .99).damage, 0);
  assert.equal(rivalStrike(battle, sprout, () => sprout.accuracy).damage, 0, 'exactly at the edge is a miss');
  let guard = 0;
  while (!battle.over && guard++ < 100) battle = rivalStrike(battle, storm, () => 0).battle;
  assert.equal(battle.over, 'lost');
  assert.ok(battle.player.every(f => f.hp === 0));
});

test('whole battles end: a player who answers right beats Sprout with level-1 kanji; never answering loses', () => {
  let wins = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const random = seeded(seed);
    let battle = start(), turns = 0;
    while (!battle.over && turns++ < 200) {
      battle = playerStrike(battle, canUse(battle, 'write') ? 'write' : 'sentence', true).battle;
      if (!battle.over) battle = rivalStrike(battle, sprout, random).battle;
    }
    assert.ok(battle.over, 'the battle ends');
    assert.ok(turns <= 12, `a short fight (${turns} turns)`);
    if (battle.over === 'won') wins++;
  }
  assert.ok(wins >= 36, `Sprout is beatable by answering well: ${wins}/40`);
  let battle = start(), turns = 0;
  const random = seeded(3);
  while (!battle.over && turns++ < 500) {
    battle = playerStrike(battle, 'sentence', false).battle;
    battle = rivalStrike(battle, sprout, random).battle;
  }
  assert.equal(battle.over, 'lost');
});

test('level-1 kanji cannot finish Storm even answering every question right: growing is needed', () => {
  let losses = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const random = seeded(seed);
    let battle = start([1, 1, 1], storm), turns = 0;
    while (!battle.over && turns++ < 300) {
      battle = playerStrike(battle, canUse(battle, 'write') ? 'write' : 'sentence', true).battle;
      if (!battle.over) battle = rivalStrike(battle, storm, random).battle;
    }
    if (battle.over === 'lost') losses++;
  }
  assert.equal(losses, 30);
});

test('after a battle every deck kanji grows: more for a win', () => {
  const collection = own([a.literal, 1], [b.literal, 1], [c.literal, 3]);
  const won = growDeck(collection, [a.literal, b.literal], 'won');
  assert.equal(won[a.literal].xp, BATTLE_XP.won);
  assert.deepEqual(won[c.literal], collection[c.literal], 'kanji outside the deck do not change');
  assert.equal(growDeck(collection, [a.literal], 'lost')[a.literal].xp, BATTLE_XP.lost);
  assert.ok(BATTLE_XP.won > BATTLE_XP.lost && BATTLE_XP.lost > 0);
  let item = collection;
  for (let i = 0; i < 2; i++) item = growDeck(item, [a.literal], 'won');
  assert.equal(item[a.literal].level, 2, 'two wins take a level-1 kanji to level 2');
  assert.deepEqual(growDeck(collection, ['猫'], 'won'), collection, 'an unknown kanji is ignored');
  assert.equal(fighter(a, 2).maxHp > fighter(a, 1).maxHp, true);
});
