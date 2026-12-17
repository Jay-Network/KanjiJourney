import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { POINTS, pickBonus, gradeOrder, gradeFree, gradeBonus, quizScore, freeCue } = require('../.test-build/quiz-bonus.js');

const sun = JSON.parse(readFileSync(new URL('./fixtures/sun.json', import.meta.url)));
const n5 = JSON.parse(readFileSync(new URL('../data/kanji/n5.json', import.meta.url)));
const seeded = (seed = 11) => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const quizOf = list => list.map(kanji => ({ kanji }));

test('two different kanji from the quiz: one traced in order (25), one written from memory (40)', () => {
  const quiz = quizOf(n5.slice(0, 10));
  for (let seed = 1; seed < 40; seed++) {
    const bonus = pickBonus(quiz, seeded(seed));
    assert.deepEqual(bonus.map(b => [b.kind, b.points]), [['order', 25], ['free', 40]]);
    assert.notEqual(bonus[0].kanji.id, bonus[1].kanji.id);
    for (const b of bonus) {
      assert.ok(quiz.some(q => q.kanji.id === b.kanji.id), 'bonus kanji comes from this quiz');
      assert.ok(b.paths.length > 0 && b.paths.every(p => typeof p === 'string'));
    }
    // The kanji written from memory is never the one with more strokes.
    assert.ok(bonus[1].paths.length <= bonus[0].paths.length);
  }
});

test('no bonus round without two usable kanji; broken stroke data is never offered', () => {
  const [a, b] = n5;
  assert.deepEqual(pickBonus(quizOf([a])), []);
  assert.deepEqual(pickBonus(quizOf([a, a, a])), [], 'the same kanji twice is one kanji');
  assert.deepEqual(pickBonus(quizOf([a, { ...b, strokeSvg: null }])), []);
  assert.deepEqual(pickBonus(quizOf([a, { ...b, strokeSvg: '[]' }])), []);
  assert.deepEqual(pickBonus(quizOf([a, { ...b, strokeSvg: '["<script>"]' }])), []);
  assert.deepEqual(pickBonus(quizOf([a, { ...b, strokeSvg: 'not json' }])), []);
  assert.equal(pickBonus(quizOf([a, b])).length, 2);
});

test('stroke order: right order and direction earns it; swapped, reversed, missing or extra does not', () => {
  const wobble = sun.map(s => s.map((p, i) => ({ x: p.x + Math.sin(i) * 2, y: p.y + Math.cos(i) * 2 })));
  assert.equal(gradeOrder(sun, sun), true);
  assert.equal(gradeOrder(wobble, sun), true, 'small finger variation is accepted');
  assert.equal(gradeOrder([sun[0], sun[2], sun[1], sun[3]], sun), false, 'swapped strokes');
  assert.equal(gradeOrder(sun.map((s, i) => i === 2 ? [...s].reverse() : s), sun), false, 'reversed stroke');
  assert.equal(gradeOrder(sun.slice(0, 3), sun), false, 'missing stroke');
  assert.equal(gradeOrder([...sun, sun[3]], sun), false, 'extra stroke');
  assert.equal(gradeOrder([], sun), false);
  assert.equal(gradeOrder([], []), false, 'nothing to check is not a pass');
});

test('free writing: a moved or resized drawing passes; an empty or wrong one does not', () => {
  const moved = sun.map(s => s.map(p => ({ x: (p.x - 30) * .8 + 8, y: (p.y - 24) * .8 + 8 })));
  assert.equal(gradeFree(sun, sun), true);
  assert.equal(gradeFree(moved, sun), true);
  assert.equal(gradeFree([], sun), false);
  assert.equal(gradeFree(sun.slice(0, 2), sun), false);
  assert.equal(gradeFree(sun.map(s => [...s].reverse()), sun), false);
  assert.equal(gradeBonus('order', sun, sun), true);
  assert.equal(gradeBonus('free', moved, sun), true);
  assert.equal(gradeBonus('order', moved, sun), false, 'tracing must sit on the outline');
});

test('score: 10 per right answer plus the bonuses; the most is 165', () => {
  const bonus = pickBonus(quizOf(n5.slice(0, 10)), seeded(3));
  const all = Array(10).fill(true);
  assert.deepEqual(quizScore(all, bonus, [
    { kind: 'order', earned: POINTS.order, skipped: false }, { kind: 'free', earned: POINTS.free, skipped: false }]),
    { score: 165, max: 165 });
  assert.deepEqual(quizScore([true, false, null, true, ...Array(6).fill(false)], bonus, [
    { kind: 'order', earned: 0, skipped: true }, { kind: 'free', earned: 40, skipped: false }]),
    { score: 60, max: 165 });
  assert.deepEqual(quizScore(all, [], []), { score: 100, max: 100 }, 'no bonus round: the quiz is out of 100');
});

test('the free-writing cue gives meaning and readings and never the kanji', () => {
  for (const kanji of n5) {
    const cue = freeCue(kanji);
    assert.ok(cue.meaning.length > 0, `${kanji.literal} has a meaning`);
    assert.ok(!cue.meaning.includes(kanji.literal) && !cue.reading.includes(kanji.literal));
  }
});
