import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { INTERVALS, NEW_PER_DAY, SESSION_SIZE, addDays, readSrs, review, todaysCards } = require('../.test-build/srs.js');

test('Good climbs one box, Easy two, Again starts over today; the wait grows with the box', () => {
  const t = '2026-12-17';
  let s = review(undefined, 'good', t);
  assert.deepEqual(s, { box: 1, due: '2026-12-18', seen: 1 });
  s = review(s, 'good', '2026-12-18');
  assert.deepEqual(s, { box: 2, due: '2026-12-21', seen: 2 });
  s = review(s, 'easy', '2026-12-21');
  assert.equal(s.box, 4); assert.equal(s.due, addDays('2026-12-21', INTERVALS[4]));
  assert.deepEqual(review(s, 'again', '2026-12-30'), { box: 0, due: '2026-12-30', seen: 4 });
  let top = { box: INTERVALS.length - 1, due: t, seen: 9 };
  assert.equal(review(top, 'easy', t).box, INTERVALS.length - 1, 'never past the last box');
  for (let i = 1; i < INTERVALS.length; i++) assert.ok(INTERVALS[i] > INTERVALS[i - 1]);
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-02-28', 1), '2026-03-01');
});

test("today's cards: due ones first, most overdue first, then a few new ones; never more than a session", () => {
  const log = { 日: { box: 2, due: '2026-12-15', seen: 3 }, 一: { box: 1, due: '2026-12-17', seen: 1 }, 人: { box: 3, due: '2026-12-25', seen: 4 } };
  const caught = ['日', '一', '人', '大', '山', '川', '木', '水', '火', '金'];
  const r = todaysCards(caught, log, '2026-12-17');
  assert.deepEqual(r.due, ['日', '一']);
  assert.equal(r.fresh.length, NEW_PER_DAY);
  assert.ok(r.fresh.every(k => !log[k]));
  const many = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`k${i}`, { box: 1, due: '2026-12-01', seen: 1 }]));
  const r2 = todaysCards(Object.keys(many).concat(['new']), many, '2026-12-17');
  assert.equal(r2.due.length, SESSION_SIZE); assert.equal(r2.fresh.length, 0);
  assert.deepEqual(todaysCards([], {}, '2026-12-17'), { due: [], fresh: [] });
});

test('saved states are read back safely', () => {
  assert.deepEqual(readSrs('{"日":{"box":2,"due":"2026-12-20","seen":3},"x":{"box":99,"due":"2026-12-20","seen":1},"y":{"box":1,"due":"soon","seen":1}}'),
    { 日: { box: 2, due: '2026-12-20', seen: 3 } });
  assert.deepEqual(readSrs('nope'), {});
  assert.deepEqual(readSrs(null), {});
});
