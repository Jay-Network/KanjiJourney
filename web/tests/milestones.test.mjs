import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { owedDraws, readUsed, pickRare } = require('../.test-build/milestones.js');
const { readStudy, addStudy, studySummary, formatStudy, PRACTICE } = require('../.test-build/study-time.js');
const { rarity } = require('../.test-build/collection.js');

const seeded = (seed = 5) => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const n5 = JSON.parse(readFileSync(new URL('../data/kanji/n5.json', import.meta.url)));
const RANK = { Common: 0, Uncommon: 1, Rare: 2, Epic: 3, Legendary: 4 };

test('one milestone draw per achievement earned, never negative', () => {
  assert.equal(owedDraws(4, 1), 3);
  assert.equal(owedDraws(2, 2), 0);
  assert.equal(owedDraws(1, 5), 0);
  assert.equal(readUsed('{"used":3}'), 3);
  assert.equal(readUsed('{"used":-1}'), 0);
  assert.equal(readUsed('junk'), 0);
  assert.equal(readUsed(null), 0);
});

test('a milestone draw picks the rarest kanji not caught yet; nothing rarer than Common: no pick', () => {
  const best = Math.max(...n5.map(k => RANK[rarity(k)]));
  for (let seed = 1; seed < 20; seed++) {
    const k = pickRare(n5, {}, seeded(seed));
    assert.equal(RANK[rarity(k)], best);
  }
  const caught = Object.fromEntries(n5.filter(k => RANK[rarity(k)] === best).map(k => [k.literal, { level: 1, xp: 0 }]));
  const next = pickRare(n5, caught, seeded(2));
  assert.equal(next, undefined, 'N5 holds only Common and Uncommon: once every Uncommon is caught, the usual draw decides');
  const commons = n5.filter(k => rarity(k) === 'Common');
  assert.equal(pickRare(commons, {}, seeded(1)), undefined);
});

test('study time: per day, capped, last 60 days kept; today and the last 7 days', () => {
  assert.deepEqual(readStudy('{"2026-12-17":120,"bad":5,"2026-12-16":-3,"2026-12-15":"x"}'), { '2026-12-17': 120 });
  assert.deepEqual(readStudy('[1]'), {});
  let log = addStudy({}, '2026-12-17', 15);
  log = addStudy(log, '2026-12-17', 15);
  assert.equal(log['2026-12-17'], 30);
  assert.equal(addStudy({ '2026-12-17': 86390 }, '2026-12-17', 60)['2026-12-17'], 86400);
  let many = {};
  for (let i = 1; i <= 70; i++) many = addStudy(many, `2026-01-${String(i).padStart(2, '0')}`, 1);
  assert.equal(Object.keys(many).length, 60);
  const s = studySummary({ '2026-12-17': 600, '2026-12-11': 300, '2026-12-10': 999, '2026-11-30': 5 }, '2026-12-17');
  assert.deepEqual(s, { today: 600, week: 900 });
  assert.equal(studySummary({ '2025-12-31': 60, '2026-01-01': 60 }, '2026-01-01').week, 120, 'across a year end');
  assert.equal(formatStudy(59), '0 min');
  assert.equal(formatStudy(720), '12 min');
  assert.equal(formatStudy(3900), '1 h 5 min');
  assert.equal(formatStudy(7200), '2 h');
  assert.ok(PRACTICE.test('/album') && PRACTICE.test('/radicals/build') && PRACTICE.test('/quiz'));
  assert.ok(!PRACTICE.test('/') && !PRACTICE.test('/admin') && !PRACTICE.test('/achievements') && !PRACTICE.test('/albumx'));
});
