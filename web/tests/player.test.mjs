import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { xpForLevel, playerLevel, kanjiXp, totalXp, title, nextTitle, levelProgress, readDays, addDay, streak, markPlayed, DAYS_KEY } =
  require('../.test-build/player.js');

test('player level follows the Android curve: level x level x 50', () => {
  assert.equal(playerLevel(0), 1);
  assert.equal(playerLevel(199), 1);
  assert.equal(playerLevel(200), 2, 'level 2 at 200 XP (2*2*50)');
  assert.equal(playerLevel(449), 2);
  assert.equal(playerLevel(450), 3);
  assert.equal(playerLevel(xpForLevel(37)), 37);
  for (let xp = 0; xp < 20000; xp += 137) assert.ok(playerLevel(xp + 137) >= playerLevel(xp));
});

test('a kanji gives all the XP it gathered; totals add across sets', () => {
  assert.equal(kanjiXp({ level: 1, xp: 0 }), 0);
  assert.equal(kanjiXp({ level: 1, xp: 20 }), 20);
  assert.equal(kanjiXp({ level: 2, xp: 5 }), 25 + 5, 'level 1 needed 25');
  assert.equal(kanjiXp({ level: 3, xp: 0 }), 25 + 100);
  assert.equal(totalXp([{ 日: { level: 2, xp: 5 } }, { 猫: { level: 1, xp: 10 } }]), 40);
  assert.equal(totalXp([]), 0);
});

test('titles and the next one match Android LevelProgression', () => {
  assert.equal(title(1), 'Newcomer');
  assert.equal(title(4), 'Beginner');
  assert.equal(title(9), 'Novice');
  assert.equal(title(10), 'Apprentice');
  assert.equal(title(99), 'Master');
  assert.deepEqual(nextTitle(4), { name: 'Novice', at: 5 });
  assert.deepEqual(nextTitle(6), { name: 'Apprentice', at: 10 });
  assert.equal(nextTitle(40), null);
});

test('progress inside a level; level 1 starts at zero', () => {
  assert.deepEqual(levelProgress(0), { level: 1, share: 0, toNext: 200 });
  assert.deepEqual(levelProgress(100), { level: 1, share: .5, toNext: 100 });
  const p = levelProgress(325);
  assert.equal(p.level, 2);
  assert.equal(p.share, (325 - 200) / (450 - 200));
  assert.equal(p.toNext, 125);
});

test('days: kept unique and sorted, junk ignored; the streak counts days in a row up to today', () => {
  assert.deepEqual(readDays('["2026-12-16","2026-12-15","x",3,"2026-12-16"]'), ['2026-12-15', '2026-12-16']);
  assert.deepEqual(readDays('not json'), []);
  assert.deepEqual(readDays('{"a":1}'), []);
  assert.deepEqual(readDays(null), []);
  const days = ['2026-12-13', '2026-12-15', '2026-12-16'];
  assert.equal(streak(days, '2026-12-16'), 2);
  assert.equal(streak(days, '2026-12-17'), 2, 'yesterday still counts until today is over');
  assert.equal(streak(days, '2026-12-18'), 0);
  assert.equal(streak(addDay(days, '2026-12-17'), '2026-12-17'), 3);
  assert.equal(streak(['2026-02-28', '2026-03-01'], '2026-03-01'), 2, 'across a month end');
  assert.equal(streak(['2025-12-31', '2026-01-01'], '2026-01-01'), 2, 'across a year end');
  assert.equal(addDay(days, '2026-12-16'), days, 'the same day twice is one day');
  assert.equal(addDay(Array.from({ length: 450 }, (_, i) => `2025-01-${String(i).padStart(4, '0')}`), '2026-12-17').length, 400);
});

test('markPlayed writes today once and never throws', () => {
  const store = new Map();
  const storage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  markPlayed(storage); markPlayed(storage);
  assert.equal(JSON.parse(store.get(DAYS_KEY)).length, 1);
  markPlayed({ getItem: () => null, setItem: () => { throw new Error('full'); } });
  markPlayed(undefined);
});
