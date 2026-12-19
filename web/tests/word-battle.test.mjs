import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const wb = require('../.test-build/word-battle.js');

// Jay 12-19 00:03: "Let words level up when battle is won".
test('word levels: start at 1, a win adds one to each word once, never past 10', () => {
  const a = wb.wordKey('physics', { term_ja: '質量', en: 'mass' });
  const b = wb.wordKey('physics', { term_ja: '体積', en: 'volume' });
  assert.equal(a, 'physics|質量|mass');
  assert.equal(wb.levelOf({}, a), 1);
  const once = wb.levelUp({}, [a, b, a]);
  assert.deepEqual(once, { [a]: 2, [b]: 2 });
  assert.equal(wb.levelOf(wb.levelUp({ [a]: 10 }, [a]), a), 10);
});

test('word levels: broken storage reads as no levels', () => {
  assert.deepEqual(wb.parseLevels(null), {});
  assert.deepEqual(wb.parseLevels('not json'), {});
  assert.deepEqual(wb.parseLevels('[1,2]'), {});
  assert.deepEqual(wb.parseLevels('{"x|a|b":3,"y|c|d":0,"z|e|f":"4","w|g|h":11}'), { 'x|a|b': 3 });
});

test('choices: the answer plus up to three different others', () => {
  const c = wb.choices('mass', ['mass', 'volume', 'density', 'force', 'unit', 'volume'], () => 0.3);
  assert.equal(c.length, 4);
  assert.ok(c.includes('mass'));
  assert.equal(new Set(c).size, 4);
  assert.deepEqual(wb.choices('a', ['a', 'b']).sort(), ['a', 'b']);
});

test('rival words come from the same deck and never repeat yours', () => {
  const rows = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map(x => ({ term_ja: x, reading: x, en: x.toUpperCase() }));
  const mine = rows.slice(0, 3);
  const rival = wb.rivalWords(rows, mine);
  assert.equal(rival.length, 3);
  for (const r of rival) assert.ok(!mine.some(m => m.term_ja === r.term_ja));
});

test('a fight: right answers knock out the rival, wrong answers lose the word asked', () => {
  let f = wb.newFight(3, 3);
  f = wb.answerFight(f, true);            // rival 2
  assert.equal(f.rival, 2); assert.equal(f.asked, 1); assert.equal(f.over, null);
  f = wb.answerFight(f, false);           // word 1 out
  assert.deepEqual(f.out, [1]); assert.equal(f.asked, 2);
  f = wb.answerFight(f, false);           // word 2 out
  assert.equal(f.asked, 0);               // skips the words already out
  f = wb.answerFight(f, true);
  f = wb.answerFight(f, true);
  assert.equal(f.over, 'won'); assert.equal(f.rival, 0);
  let g = wb.newFight(2, 5);
  g = wb.answerFight(wb.answerFight(g, false), false);
  assert.equal(g.over, 'lost');
  assert.equal(wb.answerFight(g, true), g);   // a finished fight does not change
});

// Two friends on one deck (hub 012): the state both browsers share through kanji_match_move.
test('friend battle: right knocks out the friend\'s first word still in, wrong loses the word asked', () => {
  const sizes = { a: 3, b: 2 };
  let s = wb.newFriendState();
  let r = wb.friendAnswer(s, 'a', true, sizes);           // a right: b loses word 0
  assert.deepEqual(r.state.out, { a: [], b: [0] }); assert.equal(r.state.ask.a, 1); assert.equal(r.winner, null);
  assert.deepEqual(r.state.last, { by: 'a', word: 0, right: true });
  r = wb.friendAnswer(r.state, 'b', false, sizes);        // b wrong on word 0: already out, b's next asked is 1
  assert.deepEqual(r.state.out.b, [0]); assert.equal(r.state.ask.b, 1);
  r = wb.friendAnswer(r.state, 'a', false, sizes);        // a wrong on word 1: out
  assert.deepEqual(r.state.out.a, [1]); assert.equal(r.state.ask.a, 2);
  r = wb.friendAnswer(r.state, 'a', true, sizes);         // a right: b's last word out, a wins
  assert.equal(r.winner, 'a');
  s = wb.newFriendState();
  r = wb.friendAnswer(wb.friendAnswer(s, 'b', false, { a: 2, b: 2 }).state, 'b', false, { a: 2, b: 2 });
  assert.equal(r.winner, 'a');                            // b lost both words
});

test('friend battle: the hub\'s state is read safely, and word decks are checked like 012', () => {
  const sizes = { a: 5, b: 5 };
  assert.deepEqual(wb.readFriendState({}, sizes), wb.newFriendState());
  assert.deepEqual(wb.readFriendState(null, sizes), wb.newFriendState());
  assert.deepEqual(wb.readFriendState({ v: 1, out: { a: [9], b: [] }, ask: { a: 0, b: 0 } }, sizes), wb.newFriendState());
  const ok = { v: 1, out: { a: [1], b: [0, 2] }, ask: { a: 2, b: 3 }, last: { by: 'b', word: 1, right: true } };
  assert.deepEqual(wb.readFriendState(ok, sizes), ok);
  assert.ok(wb.validWordDeck({ set: 'quantum', w: [0, 4, 9, 20, 61] }, 62));
  assert.ok(!wb.validWordDeck({ set: 'quantum', w: [1, 1] }, 62));
  assert.ok(!wb.validWordDeck({ set: 'quantum', w: [1] }, 62));
  assert.ok(!wb.validWordDeck({ set: 'quantum', w: [1, 62] }, 62));
  assert.ok(!wb.validWordDeck({ set: 'Quantum!', w: [1, 2] }, 62));
});
