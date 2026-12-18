import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { newLiveState, readLiveState, sentence, startBrush, resolveBrush, overFor, current, validName } = require('../.test-build/live-battle.js');

const kanji = new Map([
  ['山', { literal: '山', grade: 1, frequency: 100, strokeCount: 3 }],
  ['水', { literal: '水', grade: 1, frequency: 200, strokeCount: 4 }],
  ['雨', { literal: '雨', grade: 1, frequency: 900, strokeCount: 8 }],
]);
const start = () => newLiveState([{ k: '山', lv: 5 }, { k: '水', lv: 2 }], [{ k: '雨', lv: 1 }], kanji);

test('both screens build the same start from the two decks; an empty hub state means nobody has moved', () => {
  const s = start();
  assert.deepEqual(s.a.map(f => [f.literal, f.level]), [['山', 5], ['水', 2]]);
  assert.equal(s.b[0].hp, s.b[0].maxHp);
  assert.deepEqual(readLiveState({}, start), s);
  assert.equal(newLiveState([{ k: '無', lv: 1 }], [{ k: '雨', lv: 1 }], kanji), null);
});

test('a right sentence hits and passes the turn; a wrong one misses and passes it too', () => {
  const s = start();
  const miss = sentence(s, 'a', false);
  assert.equal(miss.pass, true);
  assert.equal(miss.state.b[0].hp, s.b[0].hp);
  assert.equal(miss.state.last.landed, false);
  const hit = sentence(s, 'a', true);
  assert.equal(hit.state.b[0].hp, Math.max(0, s.b[0].hp - Math.round(s.a[0].power * 1.25)));
  assert.equal(hit.state.last.attacker, '山');
  assert.equal(hit.state.last.target, '雨');
});

test('knocking out the last kanji ends the battle for both screens', () => {
  let s = start();
  while (!s.over) s = sentence(s, 'a', true, 2).state;
  assert.equal(s.over, 'a');
  assert.equal(overFor(s, 'a'), true);
  assert.equal(overFor(s, 'b'), false);
  assert.equal(overFor(start(), 'a'), null);
  assert.deepEqual(sentence(s, 'b', true).state, s);
});

test('Brush strike: once per battle; the defender writes the kanji to block it, then keeps the turn', () => {
  const s = start();
  const asked = startBrush(s, 'b');
  assert.equal(asked.pass, true);
  assert.deepEqual(asked.state.brush, { by: 'b', kanji: '雨' });
  assert.equal(startBrush(asked.state, 'b').pass, false);
  const blocked = resolveBrush(asked.state, true);
  assert.equal(blocked.pass, false);
  assert.equal(blocked.state.brush, undefined);
  assert.equal(current(blocked.state, 'a').hp, s.a[0].hp);
  const landed = resolveBrush(asked.state, false);
  assert.equal(current(landed.state, 'a').hp, Math.max(0, s.a[0].hp - Math.round(s.b[0].power * 2)));
  assert.equal(landed.state.brushUsed.b, true);
  assert.equal(startBrush(landed.state, 'b').pass, false);
  assert.equal(sentence(asked.state, 'a', true).pass, false);
});

test('names come only from the two lists', () => {
  assert.equal(validName('Swift Crane'), true);
  assert.equal(validName('Swift Smith'), false);
  assert.equal(validName('Swift Crane Two'), false);
  assert.equal(validName(''), false);
});
